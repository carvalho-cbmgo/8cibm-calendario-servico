const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const {chromium}=require('playwright'),root=path.join(__dirname,'..');
const cents=text=>{const match=text.match(/([-−]?)\s*R\$\s*([-−\d.]+,\d{2})/);assert(match,text);const value=Math.round(Number(match[2].replace(/−/g,'-').replace(/\./g,'').replace(',','.'))*100);return match[1]?-Math.abs(value):value;};
(async()=>{
  const server=http.createServer((req,res)=>{
    const file={'/':'index.html','/assets/cbmgo-emblema.png':'assets/cbmgo-emblema.png','/assets/whatsapp.svg':'assets/whatsapp.svg'}[req.url];
    if(!file){res.writeHead(404);res.end();return;}
    res.setHeader('Content-Type',file.endsWith('.png')?'image/png':file.endsWith('.svg')?'image/svg+xml':'text/html; charset=utf-8');res.end(fs.readFileSync(path.join(root,file)));
  });let browser;
  try{
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH});
    for(const width of [1280,390,320]){
      const context=await browser.newContext({viewport:{width,height:1000},timezoneId:'America/Sao_Paulo',isMobile:width<761,hasTouch:width<761}),page=await context.newPage(),errors=[];
      page.on('pageerror',e=>errors.push(e.message));await page.clock.setFixedTime(new Date('2026-12-08T15:00:00Z'));await page.goto(`http://127.0.0.1:${server.address().port}/`);
      // Reopen dates only in this disposable browser to exercise a hypothetical month-end deficit.
      assert.equal(await page.locator('.day.is-scale-confirmed').count(),31);await page.evaluate(()=>{for(const day of window.ServiceCalendar.schedules['2026-12'].days)if(day.day>=17)delete day.confirmation;window.ServiceCalendar.refresh();});
      const source=await page.evaluate(()=>JSON.stringify(window.ServiceCalendar.schedules)),quotas=await page.evaluate(()=>JSON.stringify(window.ServiceCalendar.quotas));
      const select=async day=>{if(width<761)await page.locator('#selecionar-dia').selectOption(String(day));return page.locator(`.day[data-day="${day}"]`);};
      const configure=async(target=6,enabled=true)=>{await page.locator('[data-ac4-simulation]').click();await page.locator('#ac4-simulation-target').selectOption(String(target));await page.locator(enabled?'#ac4-simulation-confirm':'#ac4-simulation-disregard').click();};
      const amount=async locator=>cents(await locator.evaluate(e=>{const copy=e.cloneNode(true);copy.querySelectorAll('.simulation-delta').forEach(n=>n.remove());return copy.textContent;}));
      const committed=()=>amount(page.locator('.finance-metric-committed .finance-metric-amount'));
      const openTurn=async day=>{const card=await select(day),turn=card.locator('.month-turn');assert.equal(await turn.count(),1);if(await turn.locator('.month-turn-toggle').getAttribute('aria-expanded')==='false')await turn.locator('.month-turn-toggle').click();return turn;};
      const verifyTurn=async(day,currentPeriod)=>{
        const turn=await openTurn(day),service=turn.locator('[data-simulation="true"]');assert.equal(await service.count(),1);assert.equal(await service.getAttribute('data-service-id'),'simulation-2026-12-31-1');
        assert((await service.locator('.month-turn-service-name').textContent()).includes('PREVISTO AC4'));assert(await service.evaluate(e=>e.classList.contains('month-turn-simulation')&&!e.classList.contains('simulation-entry')));assert((await service.locator('.month-turn-service-total').textContent()).includes('24h'));assert.equal(cents(await service.locator('.month-turn-service-total').textContent()),77100);
        for(const [period,hours,cost]of [['2026-12',16,48600],['2027-01',8,28500]]){const part=service.locator(`[data-period="${period}"]`);assert((await part.locator('.month-turn-amount').textContent()).startsWith(`${hours}h`));assert.equal(cents(await part.locator('.month-turn-amount').textContent()),cost);assert.equal(await part.evaluate(e=>e.classList.contains('is-current')),period===currentPeriod);}
        assert.equal(cents(await turn.locator('.month-turn-total').textContent()),currentPeriod==='2026-12'?97200:57000);
        assert(await turn.evaluate(e=>e.scrollWidth<=e.clientWidth));assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));return turn;
      };
      assert.equal(await (await select(31)).locator('.month-turn [data-simulation="true"]').count(),0);await configure();
      const last=await select(31);assert.equal(await last.locator('.month-turn-toggle').getAttribute('aria-expanded'),'false');assert(await last.locator('.month-turn-body').isHidden());
      const decTurn=await verifyTurn(31,'2026-12');assert.equal(await committed(),3998600);assert.equal(await amount(last.locator('.daily-finance-service .daily-finance-value')),97200);assert.equal(await amount(last.locator('.daily-balance .daily-finance-value')),-156600);
      assert((await page.locator('.simulation-month-turn').textContent()).includes('285,00'));await decTurn.screenshot({path:path.join(require('node:os').tmpdir(),`simulation-virada-dezembro-${width}.png`),animations:'disabled'});
      await page.locator('#mes-seguinte').click();let first=await select(1);assert.equal(await first.locator('.month-turn-toggle').getAttribute('aria-expanded'),'false');
      const janTurn=await verifyTurn(1,'2027-01');assert.equal(await committed(),3267100);assert.equal(await amount(page.locator('.finance-metric-available .finance-metric-amount')),532900);assert.equal(await amount(first.locator('.daily-finance-service .daily-finance-value')),355500);
      assert.equal(await first.locator('.operational-roster .simulation-entry').count(),0);await janTurn.screenshot({path:path.join(require('node:os').tmpdir(),`simulation-virada-janeiro-${width}.png`),animations:'disabled'});
      // A fictitious quota checks that incoming costs also affect the next month's balance.
      await page.evaluate(()=>{window.ServiceCalendar.quotas['2027-01']=3000000;window.ServiceCalendar.refresh();});assert.equal(await amount(page.locator('.finance-metric-available .finance-metric-amount')),-267100);assert.equal(await amount((await select(1)).locator('.daily-balance .daily-finance-value')),2644500);
      await page.locator('[data-finance-details]').click();assert.equal(await amount(page.locator('.finance-weekly-table tfoot [data-category="total"]')),3267100);await page.locator('#ac4-finance-close').click();
      await page.locator('[data-ac4-ranking]').click();await page.locator('#ac4-ranking-history').selectOption('0');await page.locator('#ac4-ranking-start').selectOption('2027-01-01');await page.locator('#ac4-ranking-end').selectOption('2027-01-31');
      assert(!(await page.locator('.ranking-table').textContent()).includes('PREVISTO AC4'));assert.equal(await page.locator('.ranking-row').filter({has:page.locator('.ranking-person',{hasText:'SANTOS'})}).locator('.ranking-total').evaluate(e=>e.textContent).then(cents),99500);await page.locator('#ac4-ranking-close').click();
      first=await select(1);const operationalToggle=first.locator('[data-area-toggle="operational"]');if(await operationalToggle.getAttribute('aria-expanded')==='false')await operationalToggle.click();
      await first.locator('.operational-section [data-sei-day]').click();assert.equal(await page.locator('#sei-order-table tbody tr').count(),4);assert(!(await page.locator('#sei-scale-table').textContent()).includes('PREVISTO AC4'));await page.locator('#sei-close').click();
      await page.evaluate(original=>{window.ServiceCalendar.quotas['2027-01']=JSON.parse(original)['2027-01'];window.ServiceCalendar.refresh();},quotas);
      for(let i=0;i<2;i++){await page.locator('#mes-anterior').click();await page.locator('#mes-seguinte').click();await verifyTurn(1,'2027-01');assert.equal(await committed(),3267100);}
      await configure(4);assert.equal(await (await select(1)).locator('.month-turn [data-simulation="true"]').count(),0);assert.equal(await amount((await select(1)).locator('.daily-finance-service .daily-finance-value')),327000);
      await configure(6);await verifyTurn(1,'2027-01');
      if(width===1280){
        // When a deficit starts only at 00h, all eight hours belong to January.
        await page.evaluate(()=>{const day=window.ServiceCalendar.schedules['2026-12'].days.find(d=>d.day===31);day.members=Array.from({length:5},(_,i)=>({name:`ST TESTE ${i}`,ord:i+1,badges:[{kind:'ord'}],events:[],notes:[]}));day.members.push({name:'ST ATE MEIA NOITE',ord:6,badges:[{kind:'ord',hours:16,start:'08h00',end:'00h00'}],events:[],notes:[]});window.ServiceCalendar.refresh();});
        const onlyNext=(await openTurn(1)).locator('[data-simulation="true"]');assert.equal(await onlyNext.locator('.month-turn-part').count(),1);assert.equal(cents(await onlyNext.locator('.month-turn-service-total').textContent()),28500);
        await page.locator('#mes-anterior').click();const zero=await openTurn(31);assert.equal(cents(await zero.locator('.month-turn-total').textContent()),0);assert.equal(await zero.locator('.is-current').count(),0);
        await page.evaluate(source=>{Object.assign(window.ServiceCalendar.schedules,JSON.parse(source));window.ServiceCalendar.refresh();},source);await page.locator('#mes-seguinte').click();
      }
      await configure(6,false);assert.equal(await committed(),1971700);assert.equal(await (await select(1)).locator('.month-turn [data-simulation="true"]').count(),0);
      await page.locator('#mes-anterior').click();const realTurn=await openTurn(1);assert.equal(await realTurn.locator('[data-simulation="true"]').count(),0);assert((await realTurn.textContent()).includes('SD CAVALCANTE'));
      assert.equal(await page.evaluate(()=>JSON.stringify(window.ServiceCalendar.schedules)),source);assert.equal(await page.evaluate(()=>JSON.stringify(window.ServiceCalendar.quotas)),quotas);assert.deepEqual(errors,[]);await context.close();
    }
    console.log('PASS: simulação na Virada de mês, 16h/R$486 em dezembro e 8h/R$285 em janeiro, cota/saldo/semana seguintes, sem duplicação ao navegar, metas/desativação, reforço iniciado à meia-noite, ranking/ES/OS/cadastro preservados; 1280/390/320px.');
  }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
})().catch(error=>{console.error(error);process.exitCode=1;});
