/**
 * Google Apps Script для учебной платформы (Школа открытий, Начальные классы, Компьютерные курсы, ОГЭ).
 * Хранит список преподавателей/учеников и весь их прогресс прямо в Google Таблице на вашем Google Диске.
 *
 * Как подключить (1 раз):
 * 1. Откройте https://sheets.new (под вашим Google-аккаунтом на 5 ТБ) и назовите таблицу «Учебная платформа — База».
 * 2. В меню сверху: Расширения → Apps Script.
 * 3. Удалите всё в редакторе и вставьте этот код целиком, нажмите Ctrl+S.
 * 4. Справа сверху нажмите: Начать развёртывание → Новое развёртывание → Тип: Веб-приложение.
 *    - Запуск от имени: «От моего имени (ваш email)»
 *    - У кого есть доступ: «Все»
 *    Нажмите «Начать развёртывание», разрешите доступ и скопируйте ссылку вида https://script.google.com/macros/s/.../exec
 */

function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('PlatformDB');
  if (!sheet) {
    sheet = ss.insertSheet('PlatformDB');
    sheet.getRange(1, 1, 1, 3).setValues([['key', 'value', 'updatedAt']]);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function readAll_() {
  var sheet = getSheet_();
  var lastRow = sheet.getLastRow();
  var data = {};
  if (lastRow < 2) return data;
  var rows = sheet.getRange(2, 1, lastRow - 1, 3).getValues();
  for (var i = 0; i < rows.length; i++) {
    var k = String(rows[i][0] || '');
    if (!k) continue;
    data[k] = { value: String(rows[i][1] || ''), updatedAt: Number(rows[i][2] || 0) };
  }
  return data;
}

function writeUpdates_(updates) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var sheet = getSheet_();
    var lastRow = sheet.getLastRow();
    var rowIndexByKey = {};
    if (lastRow >= 2) {
      var keys = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
      for (var i = 0; i < keys.length; i++) {
        var k = String(keys[i][0] || '');
        if (k) rowIndexByKey[k] = i + 2;
      }
    }
    var now = Date.now();
    var toAppend = [];
    for (var key in updates) {
      if (!Object.prototype.hasOwnProperty.call(updates, key)) continue;
      var val = updates[key];
      if (val === null) {
        if (rowIndexByKey[key]) {
          sheet.getRange(rowIndexByKey[key], 2, 1, 2).setValues([['', now]]);
        }
        continue;
      }
      var strVal = String(val);
      if (rowIndexByKey[key]) {
        sheet.getRange(rowIndexByKey[key], 2, 1, 2).setValues([[strVal, now]]);
      } else {
        toAppend.push([key, strVal, now]);
      }
    }
    if (toAppend.length) {
      sheet.getRange(sheet.getLastRow() + 1, 1, toAppend.length, 3).setValues(toAppend);
    }
    return { ok: true, updatedAt: now };
  } finally {
    lock.releaseLock();
  }
}

function jsonOut_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  try {
    var data = readAll_();
    return jsonOut_({ ok: true, data: data, serverTime: Date.now() });
  } catch (err) {
    return jsonOut_({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  try {
    var raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    var body = JSON.parse(raw);
    if (body && body.action === 'sync' && body.updates && typeof body.updates === 'object') {
      var res = writeUpdates_(body.updates);
      return jsonOut_(res);
    }
    return jsonOut_({ ok: false, error: 'Unknown action' });
  } catch (err) {
    return jsonOut_({ ok: false, error: String(err) });
  }
}
