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
    localStorage, sessionStorage: new Storage(), crypto: webcrypto, URL, URLSearchParams, TextEncoder, TextDecoder,
    document: { currentScript: { src:'https://example.test/catalog/accounts/store.js' } },
    location: { search, replace() {} }, navigator: { locks: { request: (_, action) => Promise.resolve().then(action) } }
  });
}
test('roles, per-seat records, revocation, legacy assignment and portable class', async () => {
  const local = new Storage(), staff = tab(local), adminPassword = webcrypto.randomUUID();
  const cards = await staff.setup('Учитель', adminPassword);
  assert.equal(cards.length, 7);
  assert.equal(new Set(cards.map(c => c.password)).size, 7);
  assert.ok(cards.every(c => !local.getItem(staff.rosterKey).includes(c.password)));
  const legacy = {profiles:[{id:'p1', name:'Имя из архива', grade:2},{id:'p2', name:'Другой ученик', grade:1}]};
  local.setItem('eduquest_platform', JSON.stringify(legacy));
  await staff.assignSchoolProfile(cards[0].id, 'p1');
  await assert.rejects(staff.assignSchoolProfile(cards[0].id, 'p2'));
  assert.equal(JSON.parse(local.getItem('eduquest_platform')).profiles.length,2);
  const learner = tab(local, '?student=seat-2');
  await assert.rejects(learner.login(cards[0].name, cards[0].password, true));
  await learner.login(cards[0].name, cards[0].password, false);
  assert.throws(() => staff.teacher());
  assert.throws(() => learner.teacher());
  assert.equal(JSON.parse(local.getItem(learner.dataKey('eduquest_platform'))).profiles.length,1);
  const topic = 'computer-skills:progress:v1:excel';
  local.setItem(learner.dataKey(topic), 2);
  await assert.rejects(learner.update('seat-2','Чужая запись','',false));
  const other = tab(local);
  await other.login(cards[1].name,cards[1].password,false);
  assert.equal(local.getItem(other.dataKey(topic)),null);
  assert.throws(() => learner.dataKey(topic));
  await staff.login('учитель',adminPassword,true);
  await assert.rejects(staff.update('seat-1','ученик 2','',false));
  const replacement = webcrypto.randomUUID();
  await staff.update('seat-1','Анна',replacement,false);
  await staff.update('seat-2','Ученик 2','',true);
  await assert.rejects(other.login('Ученик 2',cards[1].password,false));
  await assert.rejects(learner.login('Анна',cards[0].password,false));
  const file = new Blob([await staff.exportClass(adminPassword)]);
  assert.ok(!(await file.text()).includes('Анна'));
  const restoredStorage = new Storage(), restored = tab(restoredStorage);
  await assert.rejects(restored.importClass(file,'ошибка'));
  assert.equal(restoredStorage.size,0);
  await restored.importClass(file,adminPassword);
  await assert.rejects(restored.importClass(file,adminPassword));
  await restored.login('анна',replacement,false);
  assert.equal(restoredStorage.getItem(restored.dataKey(topic)),'2');
  assert.equal(restoredStorage.getItem('eduquest_platform'),null);
});
