const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.join(__dirname,'..');
(async()=>{
 const files={'/':'index.html','/assets/cbmgo-emblema.png':'assets/cbmgo-emblema.png','/assets/whatsapp.svg':'assets/whatsapp.svg'};
 const server=http.createServer((req,res)=>{const file=files[req.url];if(!file){res.writeHead(404);res.end();return;}res.setHeader('Content-Type',file.endsWith('.png')?'image/png':file.endsWith('.svg')?'image/svg+xml':'text/html; charset=utf-8');res.end(fs.readFileSync(path.join(root,file)));});
 let browser;
 try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH});
  for(const width of [1280,390,320]){
   const context=await browser.newContext({viewport:{width,height:1000},timezoneId:'America/Sao_Paulo',isMobile:width<761,hasTouch:width<761}),page=await context.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));await page.clock.setFixedTime(new Date('2026-12-22T15:30:00Z'));
   await page.addInitScript(()=>{window.ClipboardItem=class{constructor(items){this.items=items;}async getType(type){return this.items[type];}};Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async value=>window.copiedSEI=value,write:async items=>window.copiedHTML=await(await items[0].getType('text/html')).text()}});});
   await page.goto(`http://127.0.0.1:${server.address().port}/`);const source=await page.evaluate(()=>JSON.stringify(window.ServiceCalendar.schedules));
   await page.evaluate(async()=>{const people=JSON.parse(document.getElementById('ranking-personnel').textContent).map(p=>{const m=p.name.match(/^(CAP|ASP OF|[12]º TEN|ST|[123]º SGT|CB|SD(?: [12]ª CL)?) (.+)$/);return{identificacao_site:p.name,rg:String(90000+p.ord),graduacao:`${m[1]} ${p.officer?'QOC':'QP/COMBATENTE'}`,nome_completo:`${m[2]} CADASTRO FICTÍCIO`,nome_guerra:m[2],ord:p.ord};});await window.ServiceDirectory.importFile(new File([JSON.stringify({pessoal_referencia:people})],'conferencia-ficticia-os.json'));});
   const card=async(n,area='operational')=>{if(width<761)await page.locator('#selecionar-dia').selectOption(String(n));const d=page.locator(`.day[data-day="${n}"]`),toggle=d.locator(`[data-area-toggle="${area}"]`);if(await toggle.getAttribute('aria-expanded')==='false')await toggle.click();return d;};
   const entry=(d,name,area='operational')=>d.locator(area==='sat'?'.sat-section .entry':'.operational-roster .entry').filter({has:page.locator('.name',{hasText:name})});
   const d17=await card(17);
   for(const[name,hours,cost]of [['ST DA SILVA',24,'771,00'],['LUIZ ANTONIO',12,'411,00'],['RABELO',12,'360,00']]){
    const row=entry(d17,name);assert.equal(await row.count(),1);assert.equal(await row.locator('.chip.ac4').textContent(),`AC4 ${hours}h`);assert((await row.locator('.ac4-cost').textContent()).includes(cost));await row.locator('.chip.ac4').click();assert.equal(await page.evaluate(()=>window.copiedSEI),'99915989');
   }
   assert.equal(await entry(d17,'MAURO').count(),0);assert.equal(await d17.locator('.resource-total').textContent(),'6 recursos de 24h');assert.equal(await entry(d17,'WANDERSON').locator('.chip.chief').textContent(),'ACA');
   await d17.locator('.operational-section [data-sei-day]').click();assert.equal(await page.locator('#sei-order-table tbody tr').count(),3);
   for(const[name,finish,end,hours]of [['DA SILVA','18/12/2026','08h00',24],['LUIZ ANTONIO','18/12/2026','08h00',12],['RABELO','17/12/2026','20h00',12]]){const cells=await page.locator('#sei-order-table tbody tr').filter({hasText:name}).locator('td').allTextContents();assert.equal(cells[0],'17/12/2026');assert.equal(cells[2],finish);assert.equal(cells[3],end);assert.equal(cells[6],`${hours}h`);}
   for(const kind of ['scale','order']){await page.evaluate(()=>window.copiedHTML=null);await page.locator(`#sei-copy-${kind}`).click();await page.waitForFunction(()=>typeof window.copiedHTML==='string');const copied=await page.evaluate(()=>window.copiedHTML);for(const name of ['DA SILVA','LUIZ ANTONIO','RABELO'])assert(copied.includes(name));assert(!copied.includes('MAURO'));}
   await page.locator('#sei-close').click();
   for(const[n,name,area,sei]of [[3,'LUIZ ANTONIO','operational','99233754'],[9,'ROBERTO','sat','99351607'],[9,'BERTONCELLO','sat','99351607'],[19,'CARVALHO','operational','99916265'],[21,'LUIZ ANTONIO','operational','99916863'],[21,'MARTINS','operational','99916863']]){const d=await card(n,area),row=entry(d,name,area).filter({has:page.locator('.chip.ac4')});assert.equal(await row.count(),1);await row.locator('.chip.ac4').click();assert.equal(await page.evaluate(()=>window.copiedSEI),sei);}
   await page.locator('#service-lookup-button').click();
   for(const[name,date,count,hours,end]of [['DA SILVA','2026-12-17',1,24,'18/12/2026 às 08h00'],['RABELO','2026-12-17',2,12,'17/12/2026 às 20h00']]){await page.locator('#service-lookup-query').fill(name==='DA SILVA'?'90005':name);assert.equal(await page.locator('#service-lookup-results [data-lookup-type="ac4"]').count(),count);const row=page.locator(`#service-lookup-results [data-lookup-date="${date}"][data-lookup-type="ac4"]`);assert.equal(await row.locator('.service-lookup-type').textContent(),`AC4 ${hours}h`);assert((await row.locator('.service-lookup-end').textContent()).includes(end));}
   await page.locator('#service-lookup-query').fill('MAURO');assert.equal(await page.locator('#service-lookup-results [data-lookup-date="2026-12-17"]').count(),0);await page.locator('#service-lookup-close').click();
   await page.locator('[data-ac4-ranking]').click();await page.locator('#ac4-ranking-history').selectOption('0');await page.locator('#ac4-ranking-start').selectOption('2026-12-01');await page.locator('#ac4-ranking-end').selectOption('2026-12-31');
   for(const[name,minutes,cost]of [['DA SILVA','1440','771,00'],['LUIZ ANTONIO','6480','3.519,00'],['MAURO','5040','2.667,00'],['RABELO','1440','720,00']]){const row=page.locator('.ranking-table tbody>.ranking-row').filter({has:page.locator('.ranking-person',{hasText:name==='DA SILVA'?'90005':name})});assert.equal(await row.count(),1,name+': '+JSON.stringify(await row.locator('.ranking-person').allTextContents()));assert.equal(await row.locator('.ranking-hours').getAttribute('data-monthly-minutes'),minutes);assert((await row.locator('.ranking-total').textContent()).includes(cost));}
   await page.locator('#ac4-ranking-close').click();const summary=await page.locator('#ac4-month-summary').textContent();assert(summary.includes('37.980,00')&&summary.includes('440,00'));
   const cutoff=await page.evaluate(()=>{const records=window.AC4Finance.rankingRecords(window.AC4Finance.month(window.ServiceCalendar.schedules,'2026-12'),'2026-12-22T12:30:00-03:00');return{count:records.length,hours:records.reduce((n,r)=>n+r.minutes/60,0),cents:records.reduce((n,r)=>n+r.costCents,0)};});assert.deepEqual(cutoff,{count:70,hours:813,cents:2947200});
   await card(17);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.deepEqual(errors,[]);assert.equal(await page.evaluate(()=>JSON.stringify(window.ServiceCalendar.schedules)),source);
   if(process.env.AC4_EVIDENCE_DIR){fs.mkdirSync(process.env.AC4_EVIDENCE_DIR,{recursive:true});await page.screenshot({path:path.join(process.env.AC4_EVIDENCE_DIR,`conferencia-os-${width}.png`),fullPage:false});}
   await context.close();
  }
  console.log('PASS: OS444, seis documentos, consulta, ranking, ES/OS/cópia, 70 parcelas/813h/R$29472; 1280/390/320px.');
 }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
})().catch(error=>{console.error(error);process.exitCode=1;});
