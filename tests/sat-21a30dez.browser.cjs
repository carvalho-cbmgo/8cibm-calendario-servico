const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.join(__dirname,'..'),days=[21,22,23,28,29,30];
const entries=day=>[['ROBERTO',4,120],...(day<=23?[['BERTONCELLO',5,150]]:[]),...(day>=29?[['WANDERSON',10,300]]:[])];

(async()=>{
 const files={'/':'index.html','/assets/cbmgo-emblema.png':'assets/cbmgo-emblema.png','/assets/whatsapp.svg':'assets/whatsapp.svg'};
 const server=http.createServer((req,res)=>{
  const file=files[req.url];if(!file){res.writeHead(404);res.end();return;}
  res.setHeader('Content-Type',file.endsWith('.png')?'image/png':file.endsWith('.svg')?'image/svg+xml':'text/html; charset=utf-8');
  res.end(fs.readFileSync(path.join(root,file)));
 });
 let browser;
 try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH});
  for(const width of [1280,390,320]){
   const context=await browser.newContext({viewport:{width,height:1000},timezoneId:'America/Sao_Paulo',isMobile:width<761,hasTouch:width<761});
   const page=await context.newPage(),errors=[];page.on('pageerror',error=>errors.push(error.message));
   await page.clock.setFixedTime(new Date('2026-12-07T15:00:00Z'));
   await page.addInitScript(()=>{
    window.ClipboardItem=class{constructor(items){this.items=items;}async getType(type){return this.items[type];}};
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{write:async items=>window.copiedSAT=await(await items[0].getType('text/html')).text()}});
   });
   await page.goto(`http://127.0.0.1:${server.address().port}/`);
   assert.equal(await page.locator('#competencia-selecionada').textContent(),'Dezembro/2026');
   const source=await page.evaluate(()=>JSON.stringify(window.ServiceCalendar.schedules));
   await page.evaluate(async()=>{
    const roster=JSON.parse(document.getElementById('ranking-personnel').textContent);
    const people=roster.filter(p=>/ROBERTO|WANDERSON|BERTONCELLO|VALÉRIA/.test(p.name)).map(p=>{
     const m=p.name.match(/^(\dº SGT) (.+)$/);
     return{identificacao_site:p.name,graduacao:`${m[1]} QP/COMBATENTE`,rg:String(90000+p.ord),nome_completo:`${m[2]} MILITAR DE TESTE`,nome_guerra:m[2],ord:p.ord};
    });
    await window.ServiceDirectory.importFile(new File([JSON.stringify({pessoal_referencia:people})],'cadastro-ficticio.json',{type:'application/json'}));
   });
   const summary=await page.locator('#ac4-month-summary').textContent();assert(summary.includes('25.802,00'));assert(summary.includes('12.618,00'));
   for(const day of days){
    if(width<761)await page.locator('#selecionar-dia').selectOption(String(day));
    const card=page.locator(`.day[data-day="${day}"]`),toggle=card.locator('[data-area-toggle="sat"]');
    if(await toggle.getAttribute('aria-expanded')==='false')await toggle.click();
    assert.equal(await card.locator('.scale-confirmed-label').count(),0);
    for(const[name,hours,cost]of entries(day)){
     const shift=hours===5?'vespertino':'matutino';
     const entry=card.locator(`.sat-shift[data-shift="${shift}"] .sat-activity[data-activity="Vistoria"] .entry`).filter({has:page.locator('.name',{hasText:name})});
     assert.equal(await entry.count(),1);assert.equal(await entry.locator('.chip.ac4').textContent(),`AC4 ${hours}h`);
     assert((await entry.locator('.ac4-cost').textContent()).includes(`${cost},00`));assert.equal(await entry.locator('.ac4-planned').count(),1);
     if(hours===10){
      const continuation=card.locator('.sat-shift[data-shift="vespertino"] .sat-activity[data-activity="Vistoria"] .entry').filter({has:page.locator('.name',{hasText:name})});
      assert.equal(await continuation.count(),1);assert((await continuation.textContent()).includes('Mesmo AC4 10h'));assert.equal(await continuation.locator('.ac4-cost').count(),0);
     }
    }
    for(const[name,activity]of [['ROBERTO','Vistoria'],['VALÉRIA','Protocolo']]){
     const entry=card.locator(`.sat-shift[data-shift="vespertino"] .sat-activity[data-activity="${activity}"] .entry`).filter({has:page.locator('.name',{hasText:name})});
     assert.equal(await entry.count(),1);assert((await entry.locator('.chip.ord').textContent()).includes('ORDINÁRIO'));assert.equal(await entry.locator('.ac4-cost').count(),0);
    }
    await card.locator('.sat-section [data-sei-day]').click();assert(await page.locator('#sei-scale-section').isHidden());
    assert.equal(await page.locator('#sei-order-table tbody tr').count(),entries(day).length);
    for(const[name,hours]of entries(day)){
     const cells=await page.locator('#sei-order-table tbody tr').filter({hasText:name}).locator('td').allTextContents();
     assert.deepEqual([cells[0],cells[1],cells[2],cells[3],cells[6]],[`${day}/12/2026`,hours===5?'13h00':'08h00',`${day}/12/2026`,hours===4?'12h00':'18h00',`${hours}h`]);
    }
    if(day===30){
     await page.locator('#sei-order-start').fill('2026-12-21');await page.locator('#sei-order-end').fill('2026-12-30');
     assert.equal(await page.locator('#sei-order-table tbody tr').count(),11);
     await page.locator('#sei-copy-order').click();await page.waitForFunction(()=>typeof window.copiedSAT==='string');
     const copy=await page.evaluate(()=>{
      const doc=new DOMParser().parseFromString(window.copiedSAT,'text/html');
      return{rows:[...doc.querySelectorAll('tr')].map(r=>[...r.cells].map(c=>c.textContent)),headerCount:doc.querySelectorAll('th,thead').length,text:doc.body.textContent};
     });
     assert.equal(copy.rows.length,11);assert.equal(copy.headerCount,0);assert(!copy.text.includes('VALÉRIA'));
     assert.equal(copy.rows.filter(r=>r[4].includes('WANDERSON')).length,2);
     assert.equal(copy.rows.reduce((sum,r)=>sum+Number.parseInt(r[6]),0),59);
    }
    await page.locator('#sei-close').click();
   }
   for(const[name,count,ordinary,cost]of [['ROBERTO',17,20,'2.160,00'],['BERTONCELLO',13,null,'2.050,00'],['WANDERSON',7,null,'2.000,00'],['VALÉRIA',0,20,'0,00']]){
    await page.locator('#service-lookup-button').click();await page.locator('#service-lookup-query').fill(name);
    assert.equal(await page.locator('#service-lookup-results [data-lookup-type="ac4"]').count(),count);
    if(ordinary!==null)assert.equal(await page.locator('#service-lookup-results [data-lookup-type="ordinary"]').count(),ordinary);
    assert((await page.locator('.service-lookup-ac4-total').textContent()).includes(cost));
    await page.locator('#service-lookup-close').click();
   }
   await page.locator('[data-ac4-ranking]').click();await page.locator('#ac4-ranking-history').selectOption('0');
   await page.locator('#ac4-ranking-start').selectOption('2026-12-01');await page.locator('#ac4-ranking-end').selectOption('2026-12-31');
   for(const[name,minutes,cost]of [['ROBERTO',4080,'2.160,00'],['BERTONCELLO',3900,'2.050,00'],['WANDERSON',3900,'2.000,00']]){
    const row=page.locator('.ranking-table tbody>.ranking-row').filter({has:page.locator('.ranking-person',{hasText:name})});
    assert.equal(await row.locator('.ranking-hours').getAttribute('data-monthly-minutes'),String(minutes));assert((await row.locator('.ranking-total').textContent()).includes(cost));
   }
   await page.locator('#ac4-ranking-start').selectOption('2026-12-21');await page.locator('#ac4-ranking-end').selectOption('2026-12-30');
   for(const[name,count]of [['ROBERTO',6],['BERTONCELLO',3],['WANDERSON',2]]){
    const button=page.locator('.ranking-table tbody>.ranking-row').filter({has:page.locator('.ranking-person',{hasText:name})}).locator('.ranking-person');
    await button.click();const cards=page.locator('.ranking-services-row:visible .service-card');assert.equal(await cards.count(),count);
    for(const card of await cards.all())assert((await card.textContent()).includes('SAT · Vistoria'));
    await button.click();
   }
   await page.locator('#ac4-ranking-close').click();
   assert.equal(await page.evaluate(()=>JSON.stringify(window.ServiceCalendar.schedules)),source);
   assert.deepEqual(errors,[]);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await context.close();
  }
  console.log('PASS: SAT Dec 21-23/28-30, 11 AC4/59h/R$1770, 12 ordinary shifts, single continuous AC4, pending OS, daily/period OS and copy, lookup/ranking and balances in 320/390/1280px.');
 }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
})().catch(error=>{console.error(error);process.exitCode=1;});
