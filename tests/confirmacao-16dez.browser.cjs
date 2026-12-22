const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{chromium}=require('playwright'),root=path.join(__dirname,'..');
(async()=>{
 const files={'/':'index.html','/assets/cbmgo-emblema.png':'assets/cbmgo-emblema.png','/assets/whatsapp.svg':'assets/whatsapp.svg'},server=http.createServer((req,res)=>{const file=files[req.url];if(!file){res.writeHead(404);res.end();return;}res.setHeader('Content-Type',file.endsWith('.png')?'image/png':file.endsWith('.svg')?'image/svg+xml':'text/html; charset=utf-8');res.end(fs.readFileSync(path.join(root,file)));});let browser;
 try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH});
  for(const width of[1280,390,320]){
   const context=await browser.newContext({viewport:{width,height:1000},timezoneId:'America/Sao_Paulo',isMobile:width<761,hasTouch:width<761}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.clock.setFixedTime(new Date('2026-12-08T15:00:00Z'));await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>window.copiedConfirmation=text}}));
   await page.goto(`http://127.0.0.1:${server.address().port}/`);const source=await page.evaluate(()=>JSON.stringify(window.ServiceCalendar.schedules));
   assert.deepEqual(await page.locator('.day.is-scale-confirmed').evaluateAll(cards=>cards.map(c=>Number(c.dataset.day))),Array.from({length:31},(_,i)=>i+1));
   for(const n of[1,9,10,12,13,16,17,22,31]){
    if(width<761)await page.locator('#selecionar-dia').selectOption(String(n));const card=page.locator(`.day[data-day="${n}"]`);assert.equal(await card.locator('.scale-confirmed-label').count(),1);const toggle=card.locator('[data-area-toggle="operational"]');if(await toggle.getAttribute('aria-expanded')==='false')await toggle.click();await card.locator('.operational-section [data-details]').click();
    const date=n<=2?'28/11/2026':n<=9?'04/12/2026':n<=16?'08/12/2026':'22/12/2026';assert((await page.locator('.scale-confirmation-note').textContent()).includes(date));await page.locator('#fechar-detalhes').click();
   }
   for(const amount of['37.980,00','440,00'])assert((await page.locator('#ac4-month-summary').textContent()).includes(amount));
   assert.equal(await page.evaluate(()=>window.AC4Finance.month(window.ServiceCalendar.schedules,'2026-12',3842000).executedCents),0);
   for(const target of[4,5,6,7,8]){await page.locator('[data-ac4-simulation]').click();await page.locator('#ac4-simulation-target').selectOption(String(target));await page.locator('#ac4-simulation-confirm').click();assert.equal(await page.locator('.simulation-entry').count(),0);}
   await page.locator('[data-ac4-simulation]').click();await page.locator('#ac4-simulation-target').selectOption('6');await page.locator('#ac4-simulation-confirm').click();for(const amount of['37.980,00','440,00'])assert((await page.locator('#ac4-month-summary').textContent()).includes(amount));
   await page.locator('#whatsapp-vacancies-button').click();await page.locator('#vacancy-start').selectOption('2026-12-01');await page.locator('#vacancy-end').selectOption('2026-12-31');const message=await page.locator('#vacancy-message').inputValue();assert.equal((message.match(/Sem vagas de AC4 na simulação\./g)||[]).length,31);assert(!message.includes('Voluntários'));await page.locator('#vacancy-copy').click();assert.equal(await page.evaluate(()=>window.copiedConfirmation),message);
   await page.locator('#vacancy-end').selectOption('2026-12-17');await page.locator('#vacancy-start').selectOption('2026-12-17');assert((await page.locator('#vacancy-message').inputValue()).includes('Sem vagas de AC4 na simulação.'));await page.locator('#vacancy-close').click();await page.locator('[data-ac4-simulation]').click();await page.locator('#ac4-simulation-disregard').click();assert((await page.locator('#ac4-month-summary').textContent()).includes('37.980,00'));assert.equal(await page.locator('.simulation-entry').count(),0);
   await page.locator('#mes-seguinte').click();assert.equal(await page.locator('.day.is-scale-confirmed').count(),0);await page.locator('#mes-anterior').click();assert.equal(await page.locator('.day.is-scale-confirmed').count(),31);
   assert.equal(await page.evaluate(()=>JSON.stringify(window.ServiceCalendar.schedules)),source);assert.deepEqual(errors,[]);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await context.close();
  }
  console.log('PASS: all 31 December scales confirmed, preserved history and Dec22 metadata, January forecast, targets4-8 without virtual reinforcements, unchanged finances/execution, vacancies/copy and source in 320/390/1280px.');
 }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
})().catch(error=>{console.error(error);process.exitCode=1;});
