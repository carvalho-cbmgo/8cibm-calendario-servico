const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright'),root=path.join(__dirname,'..');
const legs=[
 [14,'GEYDSON','NIKHOLAS','186','99373556',15],
 [15,'NIKHOLAS','GEYDSON','186','99373556',14],
 [19,'RABELO','GEYDSON','187','99373685',20],
 [20,'GEYDSON','RABELO','187','99373685',19],
 [14,'DIEGO','HUGO','190','99441036',17],
 [17,'HUGO','DIEGO','190','99441036',14]
],date=n=>`2026-12-${String(n).padStart(2,'0')}`,display=n=>`${String(n).padStart(2,'0')}/12/2026`;
(async()=>{
 const server=http.createServer((req,res)=>{
  const file={'/':'index.html','/assets/cbmgo-emblema.png':'assets/cbmgo-emblema.png','/assets/whatsapp.svg':'assets/whatsapp.svg'}[req.url];
  if(!file){res.writeHead(404);res.end();return;}
  res.setHeader('Content-Type',file.endsWith('.png')?'image/png':file.endsWith('.svg')?'image/svg+xml':'text/html; charset=utf-8');res.end(fs.readFileSync(path.join(root,file)));
 });let browser;
 try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE_PATH,headless:true});
  for(const width of [1280,390,320]){
   const context=await browser.newContext({viewport:{width,height:1000},isMobile:width<761,hasTouch:width<761,timezoneId:'America/Sao_Paulo'}),page=await context.newPage(),errors=[];
   page.on('pageerror',error=>errors.push(error.message));await page.clock.setFixedTime(new Date('2026-12-07T15:00:00Z'));
   await page.addInitScript(()=>{
    window.ClipboardItem=class{constructor(items){this.items=items;}async getType(type){return this.items[type];}};
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>window.copiedSEI=text,write:async items=>window.copiedScale=await(await items[0].getType('text/html')).text()}});
   });
   await page.goto(`http://127.0.0.1:${server.address().port}/`);
   const source=await page.evaluate(()=>JSON.stringify(window.ServiceCalendar.schedules));
   await page.evaluate(async()=>{
    const unit=JSON.parse(document.getElementById('ranking-personnel').textContent),external=window.ServiceCalendar.schedules['2026-12'].days.find(d=>d.day===12).members.filter(m=>m.external);
    const people=[...unit,...external].map((p,i)=>{const m=p.name.match(/^(\dº SGT|ST|CB|SD|ASP OF|CAP) (.+)$/);return{identificacao_site:p.name,graduacao:`${m[1]} ${p.officer?'QOC':'QP/COMBATENTE'}`,rg:String(90000+i),nome_completo:`${m[2]} MILITAR DE TESTE`,nome_guerra:m[2],ord:p.ord};});
    await window.ServiceDirectory.importFile(new File([JSON.stringify({pessoal_referencia:people})],'cadastro-ficticio.json'));
   });
   const expand=async n=>{
    if(width<761)await page.locator('#selecionar-dia').selectOption(String(n));
    const card=page.locator(`.day[data-day="${n}"]`),toggle=card.locator('[data-area-toggle="operational"]');if(await toggle.getAttribute('aria-expanded')==='false')await toggle.click();return card;
   };
   for(const[n,name,replaced,number,sei,related]of legs){
    const card=await expand(n),member=card.locator('.operational-roster .entry').filter({has:page.locator('.name',{hasText:name})});
    assert.equal(await member.count(),1);assert.equal(await card.locator('.operational-roster .entry').filter({has:page.locator('.name',{hasText:replaced})}).count(),0);
    const badge=member.locator('.chip.ts');assert.equal(await badge.count(),1);const tooltip=await badge.getAttribute('data-exchange-tooltip');assert(tooltip.includes(sei));assert(tooltip.includes(`TS nº ${number}`));assert(tooltip.includes(display(related)));
    await card.locator('.operational-section [data-sei-day]').click();
    const row=page.locator('#sei-scale-table tbody tr').filter({has:page.locator('td:nth-child(3)',{hasText:name})});assert.equal(await row.count(),1);assert((await row.textContent()).includes(sei));assert((await row.textContent()).includes(replaced));
    assert.equal(await page.locator('#sei-order-table tbody tr').filter({hasText:name}).count(),0);
    await page.evaluate(()=>window.copiedScale=null);await page.locator('#sei-copy-scale').click();await page.waitForFunction(()=>typeof window.copiedScale==='string');assert((await page.evaluate(()=>window.copiedScale)).includes(sei));await page.locator('#sei-close').click();
    await page.locator('#service-lookup-button').click();await page.locator('#service-lookup-query').fill(name);
    const service=page.locator(`#service-lookup-results [data-lookup-date="${date(n)}"][data-lookup-type="ordinary"]`);assert.equal(await service.count(),1);assert((await service.locator('.service-lookup-function').textContent()).includes('TS'));assert((await service.locator('.service-lookup-start').textContent()).includes(display(n)+' às 08h00'));assert((await service.locator('.service-lookup-end').textContent()).includes(display(n+1)+' às 08h00'));await page.locator('#service-lookup-close').click();
   }
   for(const[n,kind,related,resources,leader]of[[12,'pay',19,6,'AUGUSTO'],[19,'disp',12,6,'ST PASSOS']]){
    const card=await expand(n),member=card.locator('.operational-roster .entry').filter({has:page.locator('.name',{hasText:'HAMILTON'})}),badge=member.locator(`.chip.${kind}`);
    assert.equal(await member.count(),1);assert.equal(await badge.count(),1);assert((await badge.getAttribute('data-exchange-tooltip')).includes(display(related)));await badge.click({button:'right'});assert.equal(await page.evaluate(()=>window.copiedSEI),'99449008');await page.keyboard.press('Escape');
    assert.equal(await card.locator('.resource-total').textContent(),`${resources} recursos de 24h`);assert.equal(await card.locator('.operational-roster .entry').filter({has:page.locator('.name',{hasText:leader})}).locator('.chip.chief').textContent(),'ACA');assert.equal(await card.locator('.scale-confirmed-label').count(),n<=16?1:0);
    await card.locator('.operational-section [data-sei-day]').click();const row=page.locator('#sei-scale-table tbody tr').filter({has:page.locator('td:nth-child(3)',{hasText:'HAMILTON'})});assert.equal(await row.count(),1);assert((await row.textContent()).includes('99449008'));assert((await row.textContent()).includes(kind==='pay'?'Pagando serviço':'Dispensado do serviço'));await page.locator('#sei-close').click();
    await page.locator('#service-lookup-button').click();await page.locator('#service-lookup-query').fill('HAMILTON');const service=page.locator(`#service-lookup-results [data-lookup-date="${date(n)}"]`);assert.equal(await service.count(),kind==='pay'?1:0);await page.locator('#service-lookup-close').click();
   }
   assert((await page.locator('#ac4-month-summary').textContent()).includes('34.403,00'));assert((await page.locator('#ac4-month-summary').textContent()).includes('4.017,00'));
   await page.locator('[data-ac4-simulation]').click();await page.locator('#ac4-simulation-target').selectOption('6');await page.locator('#ac4-simulation-confirm').click();
   assert.equal(await page.locator('.day[data-day="12"] .simulation-entry').count(),0);assert.equal(await page.locator('.day[data-day="19"] .simulation-entry').count(),0);
   await page.locator('#whatsapp-vacancies-button').click();await page.locator('#vacancy-start').selectOption(date(12));await page.locator('#vacancy-end').selectOption(date(12));assert((await page.locator('#vacancy-message').inputValue()).includes('Sem vagas de AC4 na simulação.'));
   await page.locator('#vacancy-end').selectOption(date(19));await page.locator('#vacancy-start').selectOption(date(19));const message=await page.locator('#vacancy-message').inputValue();assert(message.includes('19/12 (Sábado) - DELTA'));assert(message.includes('Sem vagas de AC4 na simulação.'));assert(!message.includes('Voluntários'));await page.locator('#vacancy-copy').click();assert.equal(await page.evaluate(()=>window.copiedSEI),message);await page.locator('#vacancy-close').click();
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.equal(await page.evaluate(()=>JSON.stringify(window.ServiceCalendar.schedules)),source);assert.deepEqual(errors,[]);await context.close();
  }
  console.log('PASS: TS 186/187/190 and HAMILTON company exchange; six substitutions and two movements; calendar, SEI/tooltips, ES/copy, ordinary lookup, resources, ACAs, simulation/vacancies, preserved AC4 data and finances in 320/390/1280px.');
 }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
})().catch(error=>{console.error(error);process.exitCode=1;});
