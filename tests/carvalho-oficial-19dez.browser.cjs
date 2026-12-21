const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright'),root=path.join(__dirname,'..');
(async()=>{
 const files={'/':'index.html','/assets/cbmgo-emblema.png':'assets/cbmgo-emblema.png','/assets/whatsapp.svg':'assets/whatsapp.svg'};
 const server=http.createServer((req,res)=>{const file=files[req.url];if(!file){res.writeHead(404);res.end();return;}res.setHeader('Content-Type',file.endsWith('.png')?'image/png':file.endsWith('.svg')?'image/svg+xml':'text/html; charset=utf-8');res.end(fs.readFileSync(path.join(root,file)));});let browser;
 try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH});
  for(const width of [1280,390,320]){
   const context=await browser.newContext({viewport:{width,height:1000},timezoneId:'America/Sao_Paulo',isMobile:width<761,hasTouch:width<761}),page=await context.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));await page.clock.setFixedTime(new Date('2026-12-07T15:00:00Z'));
   await page.addInitScript(()=>{window.ClipboardItem=class{constructor(items){this.items=items;}async getType(type){return this.items[type];}};Object.defineProperty(navigator,'clipboard',{configurable:true,value:{write:async items=>window.copiedHTML=await(await items[0].getType('text/html')).text()}});});
   await page.goto(`http://127.0.0.1:${server.address().port}/`);const source=await page.evaluate(()=>JSON.stringify(window.ServiceCalendar.schedules));
   await page.evaluate(async()=>{const people=JSON.parse(document.getElementById('ranking-personnel').textContent).map(p=>{const m=p.name.match(/^(\dº SGT|ST|CB|SD|ASP OF|CAP) (.+)$/);return{identificacao_site:p.name,graduacao:`${m[1]} ${p.officer?'QOC':'QP/COMBATENTE'}`,rg:String(90000+p.ord),nome_completo:`${m[2]} MILITAR DE TESTE`,nome_guerra:m[2],ord:p.ord};});await window.ServiceDirectory.importFile(new File([JSON.stringify({pessoal_referencia:people})],'cadastro-ficticio.json'));});
   if(width<761)await page.locator('#selecionar-dia').selectOption('19');
   const card=page.locator('.day[data-day="19"]'),toggle=card.locator('[data-area-toggle="operational"]');if(await toggle.getAttribute('aria-expanded')==='false')await toggle.click();
   const carvalho=card.locator('.operational-roster .entry').filter({has:page.locator('.name',{hasText:'CARVALHO'})});
   assert.equal(await carvalho.count(),1);assert.equal(await carvalho.locator('.chip.officer').textContent(),'ODD');assert.equal(await carvalho.locator('.chip.ac4').textContent(),'AC4 24h');
   assert((await carvalho.locator('.ac4-cost').textContent()).includes('995,00'));assert((await carvalho.locator('.ac4-period').textContent()).includes('8h às 8h'));assert.equal(await carvalho.locator('.ac4-planned').count(),1);
   assert.equal(await card.locator('.resource-total').textContent(),'6 recursos de 24h');assert.equal(await card.locator('.operational-roster .entry').filter({has:page.locator('.name',{hasText:'ST PASSOS'})}).locator('.chip.chief').textContent(),'ACA');
   for(const amount of ['34.403,00','4.017,00'])assert((await page.locator('#ac4-month-summary').textContent()).includes(amount));
   assert((await page.locator('.finance-metric-quota .finance-metric-amount').textContent()).includes('38.420,00'));
   await card.locator('.operational-section [data-sei-day]').click();const es=page.locator('#sei-scale-table tbody tr').filter({has:page.locator('td:nth-child(3)',{hasText:'CARVALHO'})});
   assert.equal(await es.count(),1);assert.equal(await es.locator('td').nth(1).textContent(),'OFICIAL DE DIA');assert(!(await es.textContent()).includes('Alcançável'));
   assert.equal(await page.locator('#sei-order-table tbody tr').count(),4);const cells=await page.locator('#sei-order-table tbody tr').filter({hasText:'CARVALHO'}).locator('td').allTextContents();
   assert.deepEqual([cells[0],cells[1],cells[2],cells[3],cells[6]],['19/12/2026','08h00','20/12/2026','08h00','24h']);
   for(const kind of ['scale','order']){await page.evaluate(()=>window.copiedHTML=null);await page.locator(`#sei-copy-${kind}`).click();await page.waitForFunction(()=>typeof window.copiedHTML==='string');const copied=await page.evaluate(()=>window.copiedHTML);assert(copied.includes('CARVALHO'));if(kind==='scale'){assert(copied.includes('OFICIAL DE DIA'));assert(!copied.includes('Alcançável'));}else assert(copied.includes('20/12/2026'));}
   await page.locator('#sei-close').click();
   await page.locator('#service-lookup-button').click();await page.locator('#service-lookup-query').fill('CARVALHO');
   const paid=page.locator('#service-lookup-results [data-lookup-date="2026-12-19"]');assert.equal(await paid.count(),1);assert.equal(await paid.getAttribute('data-lookup-type'),'ac4');
   assert.equal(await paid.locator('.service-lookup-type').textContent(),'AC4 24h');assert.equal(await paid.locator('.service-lookup-function').textContent(),'Oficial de Dia');assert((await paid.locator('.ranking-service-cost').textContent()).includes('995,00'));
   assert((await paid.locator('.service-lookup-start').textContent()).includes('19/12/2026 às 08h00'));assert((await paid.locator('.service-lookup-end').textContent()).includes('20/12/2026 às 08h00'));
   assert.equal(await page.locator('#service-lookup-results [data-lookup-type="ac4"]').count(),1);assert.equal(await page.locator('#service-lookup-results [data-lookup-type="ordinary"]').count(),23);
   for(const n of [18,20])assert.equal(await page.locator(`#service-lookup-results [data-lookup-date="2026-12-${n}"][data-lookup-type="ordinary"]`).count(),1);
   await page.locator('#service-lookup-close').click();await page.locator('[data-ac4-ranking]').click();await page.locator('#ac4-ranking-history').selectOption('0');await page.locator('#ac4-ranking-start').selectOption('2026-12-01');await page.locator('#ac4-ranking-end').selectOption('2026-12-31');
   const row=page.locator('.ranking-table tbody>.ranking-row').filter({has:page.locator('.ranking-person',{hasText:'CARVALHO'})});await page.locator('#ac4-ranking-officers').uncheck();assert.equal(await row.count(),0);await page.locator('#ac4-ranking-officers').check();
   assert.equal(await row.count(),1);assert((await row.locator('.ranking-total').textContent()).includes('995,00'));assert.equal(await row.locator('.ranking-hours').getAttribute('data-monthly-minutes'),'1440');
   await row.locator('.ranking-person').click();const details=page.locator('.ranking-services-row:visible .service-card');assert.equal(await details.count(),1);assert.equal(await details.locator('.service-lookup-function').textContent(),'Oficial de Dia · OPERACIONAL');await page.locator('#ac4-ranking-close').click();
   await page.locator('[data-ac4-simulation]').click();await page.locator('#ac4-simulation-target').selectOption('6');await page.locator('#ac4-simulation-confirm').click();assert.equal(await card.locator('.simulation-entry').count(),0);
   for(const amount of ['37.100,00','1.320,00'])assert((await page.locator('#ac4-month-summary').textContent()).includes(amount));await page.locator('[data-ac4-simulation]').click();await page.locator('#ac4-simulation-disregard').click();
   await page.evaluate(()=>window.ServiceCalendar.updateAC4({period:'2026-12',day:19,member:'ASP OF CARVALHO'},{cancelled:true}));
   await page.locator('#service-lookup-button').click();await page.locator('#service-lookup-query').fill('CARVALHO');const restored=page.locator('#service-lookup-results [data-lookup-date="2026-12-19"]');assert.equal(await restored.count(),1);assert.equal(await restored.getAttribute('data-lookup-type'),'ordinary');await page.locator('#service-lookup-close').click();
   await page.evaluate(source=>{Object.assign(window.ServiceCalendar.schedules,JSON.parse(source));window.ServiceCalendar.refresh();},source);assert.equal(await page.evaluate(()=>JSON.stringify(window.ServiceCalendar.schedules)),source);assert.deepEqual(errors,[]);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await context.close();
  }
  console.log('PASS: CARVALHO Officer of the Day AC4/24h/19-20 Dec/BRL995, single duty lookup and cancellation fallback, ODD/ES/OS/copy, officer ranking, preserved coverage/chief/rotation/simulation and balances in 320/390/1280px.');
 }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
})().catch(error=>{console.error(error);process.exitCode=1;});
