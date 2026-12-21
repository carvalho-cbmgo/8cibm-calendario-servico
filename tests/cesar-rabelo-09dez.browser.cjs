const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright'),root=path.join(__dirname,'..');
(async()=>{
 const files={'/':'index.html','/assets/cbmgo-emblema.png':'assets/cbmgo-emblema.png','/assets/whatsapp.svg':'assets/whatsapp.svg'};
 const server=http.createServer((req,res)=>{const file=files[req.url];if(!file){res.writeHead(404);res.end();return;}res.setHeader('Content-Type',file.endsWith('.png')?'image/png':file.endsWith('.svg')?'image/svg+xml':'text/html; charset=utf-8');res.end(fs.readFileSync(path.join(root,file)));});
 let browser;
 try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH});
  for(const width of [1280,390,320]){
   const context=await browser.newContext({viewport:{width,height:1000},isMobile:width<761,hasTouch:width<761,timezoneId:'America/Sao_Paulo'}),page=await context.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));await page.clock.setFixedTime(new Date('2026-12-07T15:00:00Z'));
   await page.addInitScript(()=>{
    window.ClipboardItem=class{constructor(items){this.items=items;}async getType(type){return this.items[type];}};
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>window.copiedSEI=text,write:async items=>window.copiedHTML=await(await items[0].getType('text/html')).text()}});
   });
   await page.goto(`http://127.0.0.1:${server.address().port}/`);
   const source=await page.evaluate(()=>JSON.stringify(window.ServiceCalendar.schedules)),quota=await page.evaluate(()=>JSON.stringify(window.ServiceCalendar.quotas));
   assert.equal(await page.locator('#competencia-selecionada').textContent(),'Dezembro/2026');
   assert((await page.locator('.finance-metric-quota .finance-metric-amount').textContent()).includes('38.420,00'));
   for(const amount of ['34.403,00','4.017,00'])assert((await page.locator('#ac4-month-summary').textContent()).includes(amount));
   await page.evaluate(async()=>{
    const people=JSON.parse(document.getElementById('ranking-personnel').textContent).map(p=>{
     const m=p.name.match(/^(\dº SGT|ST|CB|SD|ASP OF|CAP) (.+)$/);
     return{identificacao_site:p.name,graduacao:`${m[1]} ${p.officer?'QOC':'QP/COMBATENTE'}`,rg:String(90000+p.ord),nome_completo:`${m[2]} MILITAR DE TESTE`,nome_guerra:m[2],ord:p.ord};
    });
    await window.ServiceDirectory.importFile(new File([JSON.stringify({pessoal_referencia:people})],'cadastro-ficticio.json',{type:'application/json'}));
   });
   if(width<761)await page.locator('#selecionar-dia').selectOption('9');
   const day=page.locator('.day[data-day="9"]'),toggle=day.locator('[data-area-toggle="operational"]');if(await toggle.getAttribute('aria-expanded')==='false')await toggle.click();
   assert.equal(await day.locator('.resource-total').textContent(),'6 recursos de 24h');assert.equal(await day.locator('.scale-confirmed-label').count(),1);
   assert.equal(await day.locator('.operational-roster .entry').filter({has:page.locator('.name',{hasText:'ST TAVARES'})}).locator('.chip.chief').textContent(),'ACA');
   for(const name of ['CÉSAR VIEIRA','RABELO']){
    const entry=day.locator('.operational-roster .entry').filter({has:page.locator('.name',{hasText:name})});
    assert.equal(await entry.count(),1);assert.equal(await entry.locator('.chip.ac4').textContent(),'AC4 12h');assert((await entry.locator('.ac4-cost').textContent()).includes('360,00'));
    assert((await entry.locator('.ac4-period').textContent()).includes('8h às 20h'));assert.equal(await entry.locator('.ac4-planned').count(),0);assert.equal(await entry.locator('.chip.ord').count(),0);const document=entry.locator('[data-copy-sei="99300792"]');assert.equal(await document.count(),1);await document.click();await page.waitForFunction(()=>window.copiedSEI==='99300792');
   }
   await day.locator('.operational-section [data-sei-day]').click();assert.equal(await page.locator('#sei-order-table tbody tr').count(),4);
   for(const name of ['CÉSAR VIEIRA','RABELO']){
    const os=page.locator('#sei-order-table tbody tr').filter({hasText:name}),cells=await os.locator('td').allTextContents();
    assert.deepEqual([cells[0],cells[1],cells[2],cells[3],cells[6]],['09/12/2026','08h00','09/12/2026','20h00','12h']);
    const es=page.locator('#sei-scale-table tbody tr').filter({has:page.locator('td:nth-child(3)',{hasText:name})});assert.equal(await es.count(),1);assert((await es.textContent()).includes('REFORÇO OPERACIONAL'));
   }
   const mauro=await page.locator('#sei-order-table tbody tr').filter({hasText:'MAURO'}).locator('td').allTextContents();assert.deepEqual([mauro[0],mauro[1],mauro[2],mauro[3],mauro[6]],['09/12/2026','20h00','10/12/2026','08h00','12h']);
   await page.locator('#sei-copy-order').click();await page.waitForFunction(()=>typeof window.copiedHTML==='string');
   const copied=await page.evaluate(()=>{const d=new DOMParser().parseFromString(window.copiedHTML,'text/html');return{rows:d.querySelectorAll('tr').length,text:d.body.textContent};});assert.equal(copied.rows,4);for(const name of ['CÉSAR VIEIRA','RABELO','MAURO'])assert(copied.text.includes(name));
   await page.locator('#sei-close').click();
   for(const[name,ordinaryCount]of [['CÉSAR VIEIRA',7],['RABELO',6]]){
    await page.locator('#service-lookup-button').click();await page.locator('#service-lookup-query').fill(name);
    const ac4=page.locator('#service-lookup-results [data-lookup-type="ac4"][data-lookup-date="2026-12-09"]');assert.equal(await ac4.count(),1);assert.equal(await ac4.getAttribute('data-lookup-date'),'2026-12-09');
    assert.equal(await ac4.locator('.service-lookup-type').textContent(),'AC4 12h');assert((await ac4.locator('.ranking-service-cost').textContent()).includes('360,00'));
    assert((await ac4.locator('.service-lookup-start').textContent()).includes('09/12/2026 às 08h00'));assert((await ac4.locator('.service-lookup-end').textContent()).includes('09/12/2026 às 20h00'));
    assert.equal(await page.locator('#service-lookup-results [data-lookup-type="ordinary"]').count(),ordinaryCount);await page.locator('#service-lookup-close').click();
   }
   await page.locator('[data-ac4-ranking]').click();await page.locator('#ac4-ranking-history').selectOption('0');await page.locator('#ac4-ranking-start').selectOption('2026-12-01');await page.locator('#ac4-ranking-end').selectOption('2026-12-31');
   for(const name of ['CÉSAR VIEIRA','RABELO']){
    const row=page.locator('.ranking-table tbody>.ranking-row').filter({has:page.locator('.ranking-person',{hasText:name})});
    assert.equal(await row.locator('.ranking-hours').getAttribute('data-monthly-minutes'),name==='RABELO'?'2160':'1440');assert((await row.locator('.ranking-total').textContent()).includes(name==='RABELO'?'1.131,00':'720,00'));
    await row.locator('.ranking-person').click();const cards=page.locator('.ranking-services-row:visible .service-card');assert.equal(await cards.count(),2);assert((await cards.allTextContents()).every(t=>t.includes('OPERACIONAL')));await row.locator('.ranking-person').click();
   }
   await page.locator('#ac4-ranking-close').click();await page.locator('[data-ac4-simulation]').click();await page.locator('#ac4-simulation-target').selectOption('6');await page.locator('#ac4-simulation-confirm').click();
   assert.equal(await day.locator('.simulation-entry').count(),0);for(const amount of ['37.100,00','1.320,00'])assert((await page.locator('#ac4-month-summary').textContent()).includes(amount));
   await page.locator('[data-ac4-simulation]').click();await page.locator('#ac4-simulation-disregard').click();for(const amount of ['34.403,00','4.017,00'])assert((await page.locator('#ac4-month-summary').textContent()).includes(amount));
   assert.equal(await page.evaluate(()=>JSON.stringify(window.ServiceCalendar.schedules)),source);assert.equal(await page.evaluate(()=>JSON.stringify(window.ServiceCalendar.quotas)),quota);assert.deepEqual(errors,[]);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await context.close();
  }
  console.log('PASS: CESAR/RABELO 12h/08-20 on Dec9, BRL360 each/OS418/SEI99300792, quota BRL38420, balances, coverage/chief/confirmation, ES/OS/copy, lookup/ranking and simulation at 320/390/1280px.');
 }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
})().catch(error=>{console.error(error);process.exitCode=1;});
