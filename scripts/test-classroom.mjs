// Run with node --test scripts/test-classroom.mjs. Each tab has independent session storage.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import { webcrypto } from 'node:crypto';

const source = await readFile(new URL('../catalog/accounts/store.js', import.meta.url), 'utf8');
class Storage extends Map {
  get length() { return this.size; }
  key(i) { return [...this.keys()][i]; }
  getItem(k) { return this.get(k) ?? null; }
  setItem(k, v) { this.set(k, String(v)); }
  removeItem(k) { this.delete(k); }
}
function tab(localStorage, search = '') {
  return runInNewContext(source + '\nClassroom', {
    localStorage, sessionStorage: new Storage(), crypto: webcrypto, URL, URLSearchParams, TextEncoder, TextDecoder, btoa, atob,
    document: { currentScript: { src:'https://example.test/catalog/accounts/store.js' } },
    location: { search, replace() {} }, navigator: { locks: { request: (_, action) => Promise.resolve().then(action) } }
  });
}
test('roles, per-seat records, revocation, legacy assignment and portable class', async () => {
  const local = new Storage(), staff = tab(local), adminPassword = webcrypto.randomUUID();
  await staff.setup('Учитель', adminPassword);
  assert.equal(staff.read().users.length,1);
  const cards = [];
  for (const name of ['Ученик 1','Ученик 2']) {
    const password = webcrypto.randomUUID();
    cards.push({ id:await staff.addAccount('student',name,password), name, password });
  }
  const secondPassword = webcrypto.randomUUID();
  const second = await staff.addAccount('teacher','Второй учитель',secondPassword);
  assert.ok(cards.every(c => !local.getItem(staff.rosterKey).includes(c.password)));
  const legacy = {profiles:[{id:'p1', name:'Имя из архива', grade:2},{id:'p2', name:'Другой ученик', grade:1}]};
  local.setItem('eduquest_platform', JSON.stringify(legacy));
  await staff.assignSchoolProfile(cards[0].id, 'p1');
  await assert.rejects(staff.assignSchoolProfile(cards[0].id, 'p2'));
  assert.equal(JSON.parse(local.getItem('eduquest_platform')).profiles.length,2);
  const learner = tab(local, '?student=' + cards[1].id);
  await assert.rejects(learner.login(cards[0].name, cards[0].password, true));
  await learner.login(cards[0].name, cards[0].password, false);
  assert.throws(() => staff.teacher());
  assert.throws(() => learner.teacher());
  assert.equal(JSON.parse(local.getItem(learner.dataKey('eduquest_platform'))).profiles.length,1);
  const topic = 'computer-skills:progress:v1:excel';
  local.setItem(learner.dataKey(topic), 2);
  await assert.rejects(learner.update(cards[1].id,'Чужая запись','',false));
  const other = tab(local);
  await other.login(cards[1].name,cards[1].password,false);
  assert.equal(local.getItem(other.dataKey(topic)),null);
  assert.throws(() => learner.dataKey(topic));
  await staff.login('учитель',adminPassword,true);
  await assert.rejects(staff.update(cards[0].id,'ученик 2','',false));
  const replacement = webcrypto.randomUUID();
  await staff.update(cards[0].id,'Анна',replacement,false);
  await staff.update(cards[1].id,'Ученик 2','',true);
  await assert.rejects(other.login('Ученик 2',cards[1].password,false));
  await assert.rejects(learner.login('Анна',cards[0].password,false));
  await staff.login('Второй учитель',secondPassword,true);
  assert.equal(staff.teacher().id,second);
  await assert.rejects(staff.update(second,'Второй учитель','',true));
  await assert.rejects(staff.addAccount('teacher','Ещё учитель','short'));
  await assert.rejects(staff.addAccount('student',' АННА ',replacement));
  await assert.rejects(learner.addAccount('teacher','Обход',replacement));
  await staff.addAccount('student','Третий ученик',replacement);
  const file = new Blob([await staff.exportClass(secondPassword)]);
  assert.ok(!(await file.text()).includes('Анна'));
  const restoredStorage = new Storage(), restored = tab(restoredStorage);
  await assert.rejects(restored.importClass(file,'ошибка'));
  assert.equal(restoredStorage.size,0);
  await restored.importClass(file,secondPassword);
  await assert.rejects(restored.importClass(file,secondPassword));
  assert.equal(restored.teacher().id,second);
  await restored.login('анна',replacement,false);
  assert.equal(restoredStorage.getItem(restored.dataKey(topic)),'2');
  assert.equal(restoredStorage.getItem('eduquest_platform'),null);
});

test('existing rosters retain names, progress keys and teacher permissions', async () => {
  const local = new Storage(), staff = tab(local), pw = webcrypto.randomUUID();
  await staff.setup('Первый',pw);
  await staff.addAccount('student','Зоя',pw);
  const db = staff.read();
  db.users[1].id = 'seat-7';
  for (const u of db.users) delete u.role;
  local.setItem(staff.rosterKey, JSON.stringify(db));
  const key = staff.rosterKey + ':seat-7:computer-skills:progress:v1:excel';
  local.setItem(key, '2');
  await staff.login('Зоя',pw,false);
  assert.equal(staff.dataKey('computer-skills:progress:v1:excel'),key);
  await assert.rejects(staff.login('Зоя',pw,true));
  await staff.login('Первый',pw,true);
  await staff.addAccount('teacher','Новый учитель',pw);
  assert.equal(local.getItem(key),'2');
  assert.equal(staff.read().users.length,3);
});

test('roster supports thirty teachers and thirty students', async () => {
  const staff = tab(new Storage()), pw = webcrypto.randomUUID();
  await staff.setup('Учитель 1',pw);
  for (let i = 1; i <= 30; i++) {
    await staff.addAccount('student','Ученик ' + i,pw);
    if (i > 1) await staff.addAccount('teacher','Учитель ' + i,pw);
  }
  await staff.login('Учитель 30',pw,true);
  const users = staff.read().users;
  assert.equal(users.filter(staff.isTeacher).length,30);
  assert.equal(users.filter(u => u.role === 'student').length,30);
  assert.equal(new Set(users.map(u => u.id)).size,60);
});

test('student FIO login preserves progress across logins and renames', async () => {
  const local = new Storage(), staff = tab(local), pw = webcrypto.randomUUID();
  await staff.setup('Карина', pw);
  const id = await staff.addAccount('student', 'Алина Некрасова', '', { fioLogin: true, grade: 2 });
  const initialSchool = JSON.parse(local.getItem(staff.prefix(id) + 'eduquest_platform'));
  assert.equal(initialSchool.profiles.length, 1);
  assert.equal(initialSchool.profiles[0].name, 'Алина Некрасова');
  assert.equal(initialSchool.profiles[0].grade, 2);

  const studentTab = tab(local);
  await studentTab.login('Алина Некрасова', 'Алина Некрасова', false);
  const schoolKey = studentTab.dataKey('eduquest_platform');
  const saved = JSON.parse(local.getItem(schoolKey));
  saved.profiles[0].stars = 15;
  local.setItem(schoolKey, JSON.stringify(saved));
  await studentTab.logout();

  // Re-login in lowercase and reversed word order preserves all progress
  const secondTab = tab(local);
  await secondTab.login('алина некрасова', 'алина некрасова', false);
  assert.equal(JSON.parse(local.getItem(secondTab.dataKey('eduquest_platform'))).profiles[0].stars, 15);
  await secondTab.logout();

  const thirdTab = tab(local);
  await thirdTab.login('Некрасова Алина', 'Некрасова Алина', false);
  assert.equal(JSON.parse(local.getItem(thirdTab.dataKey('eduquest_platform'))).profiles[0].stars, 15);
});

test('two teachers create student with custom password and cross-device invite link', async () => {
  const teacherStorage = new Storage(), karina = tab(teacherStorage), pw1 = webcrypto.randomUUID(), pw2 = webcrypto.randomUUID();
  await karina.setup('Карина Андреевна', pw1);
  await karina.addAccount('teacher', 'Влад', pw2);
  const studentId = await karina.addAccount('student', 'Иван Петров', '2026', { grade: 3 });

  // Student logs in on the teacher's computer
  const samePc = tab(teacherStorage);
  await samePc.login('Иван Петров', '2026', false);
  assert.equal(samePc.current().name, 'Иван Петров');

  // Teacher generates invite link for student's home computer
  await karina.login('Влад', pw2, true);
  const inviteUrl = new URL(karina.createInvite(studentId));
  const token = inviteUrl.searchParams.get('invite');
  assert.ok(token && !inviteUrl.href.includes('2026'));

  // Brand-new browser on student's home device
  const homeStorage = new Storage(), homeTab = tab(homeStorage);
  const info = await homeTab.acceptInvite(token);
  assert.equal(info.name, 'Иван Петров');
  await homeTab.login('Иван Петров', '2026', false);
  homeStorage.setItem(homeTab.dataKey('oge-prep:v1'), JSON.stringify({ points: 40, modules: { 'math-numbers': { done: true } } }));
  await homeTab.logout();

  // Re-login on home device preserves all progress
  const homeAgain = tab(homeStorage);
  await homeAgain.login('иван петров', '2026', false);
  assert.equal(JSON.parse(homeStorage.getItem(homeAgain.dataKey('oge-prep:v1'))).points, 40);
});

test('per-student course permissions and remembered teacher login on phone', async () => {
  const phoneStorage = new Storage(), karinaPhone = tab(phoneStorage);
  await karinaPhone.activateOwner('Карина Андреевна', 'karina99', true);
  // Closing and reopening browser tab on phone remembers Karina automatically
  const reopenedPhone = tab(phoneStorage);
  await reopenedPhone.restore();
  assert.equal(reopenedPhone.teacher().name, 'Карина Андреевна');

  // Create student with access ONLY to OGE Prep
  const sid = await reopenedPhone.addAccount('student', 'Дмитрий 9А', 'oge2026', { courses: ['oge-prep'] });
  const inviteUrl = new URL(reopenedPhone.createInvite(sid));

  // Student opens invite link on home device
  const studentHome = new Storage(), stTab = tab(studentHome);
  await stTab.acceptInvite(inviteUrl.searchParams.get('invite'));
  await stTab.login('Дмитрий 9А', 'oge2026', false, true);
  assert.equal(stTab.canAccessCourse(stTab.current(), 'oge-prep'), true);
  assert.equal(stTab.canAccessCourse(stTab.current(), 'school-discoveries'), false);
  assert.equal(stTab.canAccessCourse(stTab.current(), 'computer-skills'), false);
});
