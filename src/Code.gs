/**
 * 家庭菜園トラッカー - メインスクリプト
 * Code.gs
 *
 * 事前設定（スクリプトプロパティ）:
 *   NOTIFY_EMAIL  : 月次提案メールの送信先Gmailアドレス
 *   GARDEN_NAME   : 菜園の名前（メールタイトルに使用）
 *   SPREADSHEET_ID: 対象スプレッドシートのID
 */

const CROP_SHEET_NAME = '作物記録';
const LOG_SHEET_NAME = '作業ログ';

const CROP_COL = {
  NAME: 1, VARIETY: 2, SOW_DATE: 3, PLANT_DATE: 4,
  LOCATION: 5, QUANTITY: 6, MEMO: 7,
  HARVEST_PRED: 8, STATUS: 9, STATUS_UPDATED: 10,
};

const STATUS = {
  SOWED: '播種済', GROWING: '生育中', HARVESTING: '収穫中', FINISHED: '終了',
};

function getProp_(key) {
  const v = PropertiesService.getScriptProperties().getProperty(key);
  if (!v) {
    throw new Error('スクリプトプロパティ "' + key + '" が設定されていません。');
  }
  return v;
}

function getSpreadsheet_() {
  return SpreadsheetApp.openById(getProp_('SPREADSHEET_ID'));
}

function initializeSheets() {
  const ss = getSpreadsheet_();

  let cropSheet = ss.getSheetByName(CROP_SHEET_NAME);
  if (!cropSheet) cropSheet = ss.insertSheet(CROP_SHEET_NAME);
  cropSheet.clear();
  cropSheet.getRange(1, 1, 1, 10).setValues([[
    '作物名', '品種名', '種まき日', '苗植え日', '場所',
    '数量', 'メモ', '収穫予定日', '現在の状態', '状態更新日'
  ]]).setFontWeight('bold').setBackground('#c8e6c9');
  cropSheet.setFrozenRows(1);

  let logSheet = ss.getSheetByName(LOG_SHEET_NAME);
  if (!logSheet) logSheet = ss.insertSheet(LOG_SHEET_NAME);
  logSheet.clear();
  logSheet.getRange(1, 1, 1, 5).setValues([[
    '記録日', '作物名', '作業種別', '作業内容', '収穫量'
  ]]).setFontWeight('bold').setBackground('#bbdefb');
  logSheet.setFrozenRows(1);
}

function updateCropStatus() {
  const sheet = getSpreadsheet_().getSheetByName(CROP_SHEET_NAME);
  if (!sheet) return;

  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return;

  const data = sheet.getRange(2, 1, lastRow - 1, 10).getValues();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  data.forEach((row, idx) => {
    const name = row[CROP_COL.NAME - 1];
    const sowDate = row[CROP_COL.SOW_DATE - 1];
    if (!name || !sowDate) return;

    const veg = VEGETABLE_DB[name];
    if (!veg) return;

    const sowDateObj = new Date(sowDate);
    const harvestPred = new Date(sowDateObj);
    harvestPred.setDate(harvestPred.getDate() + veg.daysToHarvest);

    let status;
    if (today < sowDateObj) {
      status = STATUS.SOWED;
    } else if (today < harvestPred) {
      status = STATUS.GROWING;
    } else {
      const finishDate = new Date(harvestPred);
      finishDate.setDate(finishDate.getDate() + 60);
      status = today < finishDate ? STATUS.HARVESTING : STATUS.FINISHED;
    }

    const rowIdx = idx + 2;
    sheet.getRange(rowIdx, CROP_COL.HARVEST_PRED).setValue(harvestPred);
    sheet.getRange(rowIdx, CROP_COL.STATUS).setValue(status);
    sheet.getRange(rowIdx, CROP_COL.STATUS_UPDATED).setValue(new Date());
  });
}

function sendMonthlyGardenAdvice() {
  const today = new Date();
  const currentMonth = today.getMonth() + 1;
  const nextMonth = currentMonth === 12 ? 1 : currentMonth + 1;
  const gardenName = getProp_('GARDEN_NAME');
  const notifyEmail = getProp_('NOTIFY_EMAIL');

  const calendar = MONTHLY_GARDEN_CALENDAR[currentMonth];
  const nextCalendar = MONTHLY_GARDEN_CALENDAR[nextMonth];

  const sheet = getSpreadsheet_().getSheetByName(CROP_SHEET_NAME);
  const growingCrops = [];
  if (sheet && sheet.getLastRow() >= 2) {
    const data = sheet.getRange(2, 1, sheet.getLastRow() - 1, 10).getValues();
    data.forEach(row => {
      const name = row[CROP_COL.NAME - 1];
      const status = row[CROP_COL.STATUS - 1];
      const harvestPred = row[CROP_COL.HARVEST_PRED - 1];
      if (name && (status === STATUS.GROWING || status === STATUS.HARVESTING)) {
        growingCrops.push({ name, variety: row[CROP_COL.VARIETY - 1], status, harvestPred });
      }
    });
  }

  const sowingSuggestions = [];
  for (const [veg, info] of Object.entries(VEGETABLE_DB)) {
    if (info.sowingMonths.includes(currentMonth)) {
      sowingSuggestions.push('・' + veg + '（収穫まで約' + info.daysToHarvest + '日 / ' + info.tips + '）');
    }
  }

  let body = '【' + gardenName + '】' + currentMonth + '月の菜園作業提案\n';
  body += '======================================\n\n';
  body += '■ ' + currentMonth + '月の作業（' + calendar.season + '）\n';
  calendar.tasks.forEach(t => { body += '・' + t + '\n'; });
  body += '\n■ 現在育成中の作物（' + growingCrops.length + '種類）\n';
  if (growingCrops.length === 0) {
    body += '（まだ何も登録されていません）\n';
  } else {
    growingCrops.forEach(c => {
      const dateStr = c.harvestPred ? Utilities.formatDate(c.harvestPred, 'Asia/Tokyo', 'yyyy/MM/dd') : '未計算';
      body += '・' + c.name + (c.variety ? '（' + c.variety + '）' : '') + ' / ' + c.status + ' / 収穫予定: ' + dateStr + '\n';
    });
  }
  body += '\n■ 今月の種まきおすすめ野菜\n';
  sowingSuggestions.slice(0, 5).forEach(s => { body += s + '\n'; });
  body += '\n======================================\n';
  body += '良い菜園ライフを！\n';

  MailApp.sendEmail({ to: notifyEmail, subject: '[' + gardenName + '] ' + currentMonth + '月の菜園作業提案', body });
}

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('🌱 菜園トラッカー')
    .addItem('シート初期化', 'initializeSheets')
    .addItem('状態を今すぐ更新', 'updateCropStatus')
    .addItem('月次提案メールを送信', 'sendMonthlyGardenAdvice')
    .addToUi();
}
