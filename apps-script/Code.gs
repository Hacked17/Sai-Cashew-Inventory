/**
 * Shri Sai Cashew Products - Google Apps Script backend
 * Paste this file into the Apps Script project attached to your spreadsheet.
 * Set ADMIN_TOKEN in Script Properties only if using the local development API.
 */
const SPREADSHEET_ID = '1oQDuhGnJtATn_2Hv0fs9Mbd6ycJ16X0fzu7Qndq7lHc';
const PRODUCTS = ['Polish kaju','Saal vale kaju','Khara kaju','Roasted salted','Pudina mirchi','Periperi kaju','Masala kaju','Mix flavour','Kaju modak','Tukada kaju','Pakali kaju','Garam masala kaju'];
const STAGES = ['Raw Kaju Received','Boiling','Kaju Cutting','Sorting','Peeling','Oven','Grading','Sorting','Packing'];
const HEADERS = {
  Sales:['Transaction ID','Date','Product Name','Quantity KG','Price Per KG','Total Amount','Created At','Updated At'],
  Raw_Inventory:['Transaction ID','Date','Transaction Type','Quantity KG','Created At'],
  Processing_Stages:['Transaction ID','Date','Processing Stage','Input Quantity KG','Output Quantity KG','Created At'],
  Finished_Stock:['Transaction ID','Date','Product Name','Quantity Added KG','Created At'],
  Stock_Movements:['Date','Transaction ID','Product or Material','Movement Type','Quantity KG','Reference Type'],
  Dashboard_Data:['Metric','Value'],
  Monthly_Reports:['Month','Revenue','Quantity KG'],
  Settings:['Key','Value']
};
function doGet(){ return HtmlService.createHtmlOutputFromFile('Index').setTitle('Shri Sai Cashew Inventory'); }
function doPost(e) {
  try {
    const body = JSON.parse((e.postData && e.postData.contents) || '{}');
    const expected = PropertiesService.getScriptProperties().getProperty('ADMIN_TOKEN');
    if (!expected || body.token !== expected) return json_({success:false,message:'Unauthorized. Configure and provide the admin API token.'});
    const result = route_(body);
    return json_({success:true,message:'OK',data:result});
  } catch(err) { return json_({success:false,message:err.message || String(err)}); }
}
function callApi(action,payload) {
  return JSON.parse(JSON.stringify(route_(Object.assign({},payload||{},{action}))));
}
function route_(b) {
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    switch(b.action) {
      case 'initialize': return initializeDatabase();
      case 'getAllData': return getAllData_();
      case 'addSale': return addSale_(b);
      case 'addRawStock': return addRawStock_(b);
      case 'addProcessing': return addProcessing_(b);
      case 'addFinishedStock': return addFinishedStock_(b);
      default: throw new Error('Unknown action: '+b.action);
    }
  } finally { lock.releaseLock(); }
}
function initializeDatabase() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  Object.keys(HEADERS).forEach(name=>{
    let sh=ss.getSheetByName(name); if(!sh) sh=ss.insertSheet(name);
    if(sh.getLastRow()===0) sh.appendRow(HEADERS[name]);
    sh.setFrozenRows(1);
    sh.getRange(1,1,1,HEADERS[name].length).setBackground('#174b38').setFontColor('#ffffff').setFontWeight('bold');
    sh.autoResizeColumns(1,HEADERS[name].length);
  });
  const settings=ss.getSheetByName('Settings');
  if(settings.getLastRow()===1) settings.appendRow(['Products',PRODUCTS.join('|')]);
  return {initialized:true,sheets:Object.keys(HEADERS)};
}
function addSale_(b) {
  const qty=positive_(b.quantityKg,'Quantity'); const price=positive_(b.pricePerKg,'Price');
  if(!PRODUCTS.includes(b.productName)) throw new Error('Invalid product.');
  const stock=finishedStock_().find(x=>x.productName===b.productName);
  if(!stock || stock.availableKg < qty) throw new Error('Insufficient finished stock for this product.');
  const id=Utilities.getUuid(), now=new Date();
  sheet_('Sales').appendRow([id,date_(b.date),b.productName,qty,price,qty*price,now,now]);
  sheet_('Stock_Movements').appendRow([date_(b.date),id,b.productName,'SALE_DEDUCTION',-qty,'Sales']);
  return {transactionId:id,totalAmount:qty*price};
}
function addRawStock_(b) {
  const qty=positive_(b.quantityKg,'Quantity'),id=Utilities.getUuid(),date=date_(b.date);
  sheet_('Raw_Inventory').appendRow([id,date,'RECEIVED',qty,new Date()]);
  sheet_('Stock_Movements').appendRow([date,id,'Raw Cashew','RECEIVED',qty,'Raw_Inventory']);
  return {transactionId:id};
}
function addProcessing_(b) {
  const input=nonnegative_(b.inputKg,'Input quantity'),output=nonnegative_(b.outputKg,'Output quantity');
  if(!STAGES.includes(b.stage)) throw new Error('Invalid processing stage.');
  const id=Utilities.getUuid();
  sheet_('Processing_Stages').appendRow([id,date_(b.date),b.stage,input,output,new Date()]);
  return {transactionId:id};
}
function addFinishedStock_(b) {
  const qty=positive_(b.quantityKg,'Quantity');
  if(!PRODUCTS.includes(b.productName)) throw new Error('Invalid product.');
  const id=Utilities.getUuid(),date=date_(b.date);
  sheet_('Finished_Stock').appendRow([id,date,b.productName,qty,new Date()]);
  sheet_('Stock_Movements').appendRow([date,id,b.productName,'FINISHED_STOCK_ADDITION',qty,'Finished_Stock']);
  return {transactionId:id};
}
function getAllData_() {
  const sales=records_('Sales').map(r=>({transactionId:r[0],date:r[1],productName:r[2],quantityKg:Number(r[3]),pricePerKg:Number(r[4]),totalAmount:Number(r[5])}));
  const raw=records_('Raw_Inventory').map(r=>({transactionId:r[0],date:r[1],transactionType:r[2],quantityKg:Number(r[3])}));
  const processing=records_('Processing_Stages').map(r=>({transactionId:r[0],date:r[1],stage:r[2],inputKg:Number(r[3]),outputKg:Number(r[4])}));
  const finished=finishedStock_();
  const now=new Date(), today=Utilities.formatDate(now,Session.getScriptTimeZone(),'yyyy-MM-dd'), month=today.slice(0,7), year=today.slice(0,4);
  const sum=(arr,fn)=>arr.reduce((a,x)=>a+fn(x),0);
  const totalRevenue=sum(sales,x=>x.totalAmount), todayRevenue=sum(sales,x=>x.date===today?x.totalAmount:0), monthRevenue=sum(sales,x=>String(x.date).slice(0,7)===month?x.totalAmount:0);
  const rawAvailable=sum(raw,x=>x.quantityKg);
  const monthly={}; sales.forEach(x=>{const m=String(x.date).slice(0,7);monthly[m]=(monthly[m]||0)+x.totalAmount});
  const productSales=PRODUCTS.map(p=>({productName:p,quantityKg:sum(sales,x=>x.productName===p?x.quantityKg:0),totalAmount:sum(sales,x=>x.productName===p?x.totalAmount:0)}));
  return {dashboard:{todayRevenue,monthRevenue,totalRevenue,rawAvailableKg:rawAvailable,rawReceivedKg:rawAvailable,monthlySales:Object.keys(monthly).sort().map(m=>({month:m,revenue:monthly[m]}))},sales,raw,processing,finished,reports:{productSales}};
}
function finishedStock_() {
  const adds=records_('Finished_Stock'),sales=records_('Sales');
  return PRODUCTS.map(p=>{
    const added=adds.reduce((a,r)=>a+(r[2]===p?Number(r[3]):0),0);
    const sold=sales.reduce((a,r)=>a+(r[2]===p?Number(r[3]):0),0);
    return {productName:p,addedKg:added,soldKg:sold,availableKg:added-sold};
  });
}
function sheet_(name){const sh=SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(name);if(!sh)throw new Error('Missing sheet '+name+'. Run initialize first.');return sh;}
function records_(name){const sh=sheet_(name);if(sh.getLastRow()<2)return [];return sh.getRange(2,1,sh.getLastRow()-1,sh.getLastColumn()).getValues();}
function positive_(v,label){const n=Number(v);if(!isFinite(n)||n<=0)throw new Error(label+' must be greater than zero.');return n;}
function nonnegative_(v,label){const n=Number(v);if(!isFinite(n)||n<0)throw new Error(label+' must be zero or greater.');return n;}
function date_(v){const d=v?new Date(v):new Date();if(isNaN(d.getTime()))throw new Error('Invalid date.');return Utilities.formatDate(d,Session.getScriptTimeZone(),'yyyy-MM-dd');}
function json_(obj){return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);}
/** Run once from Apps Script editor after setting the spreadsheet ID. */
function setup(){initializeDatabase();}
