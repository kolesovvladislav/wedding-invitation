const SPREADSHEET_ID = '1pEe5FEz6F0LPQcsKvLGX6hW8UAwn0eoLcqAkbl5u9JY';
const SHEET_ID = 1727860342;

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Анна и Владислав — приглашение на свадьбу')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function saveRsvp(data) {
  const allowed = ['Водка', 'Виски', 'Коньяк', 'Игристое', 'Вино белое', 'Вино красное', 'Безалкогольные напитки'];
  if (!data || typeof data.name !== 'string' || typeof data.song !== 'string' ||
      !data.name.trim() || data.name.trim().length > 150 || data.song.length > 300 ||
      !['yes', 'no'].includes(data.presence) || !Array.isArray(data.drinks) ||
      data.drinks.length > 2 || new Set(data.drinks).size !== data.drinks.length ||
      data.drinks.some(drink => !allowed.includes(drink))) throw new Error('Проверьте данные анкеты.');
  const asText = value => /^[\s]*[=+\-@]/.test(value) ? "'" + value : value;
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheets().find(s => s.getSheetId() === SHEET_ID);
    if (!sheet) throw new Error('Лист ответов не найден.');
    // Колонки A:E предназначены для ответов, справа расположена сводка.
    const headers = sheet.getRange(1, 1, 1, 5).getDisplayValues()[0];
    const values = {
      'Дата ответа': Utilities.formatDate(new Date(), 'Europe/Moscow', 'dd.MM.yyyy HH:mm:ss'),
      'Имя и фамилия': asText(data.name.trim()),
      'Присутствие': data.presence === 'yes' ? 'Приду' : 'Не смогу',
      'Напитки': data.drinks.join(', '),
      'Песня': asText(data.song.trim())
    };
    for (const header of Object.keys(values)) {
      if (headers.filter(h => h === header).length !== 1) throw new Error('Проверьте заголовок: ' + header);
    }
    const row = headers.map(h => Object.prototype.hasOwnProperty.call(values, h) ? values[h] : '');
    const scanRows = Math.max(0, sheet.getLastRow() - 1);
    const existing = scanRows ? sheet.getRange(2, 1, scanRows, 5).getValues() : [];
    let lastAnswer = 1;
    existing.forEach((cells, i) => { if (cells.some(value => value !== '')) lastAnswer = i + 2; });
    if (lastAnswer >= sheet.getMaxRows()) throw new Error('В таблице закончились строки для ответов.');
    sheet.getRange(lastAnswer + 1, 1, 1, 5).setValues([row]);
    SpreadsheetApp.flush();
    return { ok: true };
  } catch (error) {
    console.error('Ошибка записи анкеты: ' + error);
    throw error;
  } finally { lock.releaseLock(); }
}

// Обработчик запросов от сайта. Существующая страница Apps Script продолжает работать.
function doPost(event) {
  try {
    if (!event || !event.postData || !event.postData.contents) throw new Error('Нет данных');
    const data = JSON.parse(event.postData.contents);
    saveRsvp(data);
    return ContentService.createTextOutput(JSON.stringify({ok:true})).setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    console.error('Ошибка приёма ответа: ' + error);
    return ContentService.createTextOutput(JSON.stringify({ok:false})).setMimeType(ContentService.MimeType.JSON);
  }
}
