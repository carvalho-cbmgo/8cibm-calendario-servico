const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8'),scripts=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)],read=id=>JSON.parse(scripts.find(([,a])=>a.includes(`id="${id}"`))[2]),context=vm.createContext({window:{}});
for(const name of ['AC4Finance','AC4RankingHistory','ServiceLookup'])vm.runInContext(scripts.find(([,a,s])=>!a.includes('application/json')&&s.includes(`window.${name}=`))[2],context);
const {AC4Finance:f,AC4RankingHistory:h,ServiceLookup:lookup}=context.window,plain=v=>JSON.parse(JSON.stringify(v)),personnel=[{name:'ST TESTE',rg:'999',ord:1,includeZero:true}];
const event=extra=>({serviceId:'quota-fixture',mode:'OPERACIONAL/SOP',start:'08h00',end:'08h00',hours:24,nextDay:true,status:'planned',...extra});
const source=(date,e)=>({[date.slice(0,7)]:{days:[{day:Number(date.slice(8)),ala:'ALPHA',members:[{name:'ST TESTE',badges:[],notes:[],events:[e]}]}]}});
const rank=(data,period,first,last,asOf,extra={})=>h.rank(data,f.month(data,period),'2026-11-24',{personnel,startDate:first,endDate:last,asOf,historyMonths:0,...extra});

test('30/11 08h a 01/12 08h: 16h/R$486 em novembro e 8h/R$255 em dezembro, preservando o serviço de 24h/R$741',()=>{
 const e=event(),data=source('2026-11-30',e),before=JSON.stringify(data),nov=f.month(data,'2026-11',4584000),dec=f.month(data,'2026-12',3800000);
 for(const [s,minutes,cost,start,endDate,end]of [[nov,960,48600,'08h00','2026-12-01','00h00'],[dec,480,25500,'00h00','2026-12-01','08h00']]){assert.equal(s.records.length,1);const r=s.records[0];assert.equal(r.minutes,minutes);assert.equal(r.costCents,cost);assert.equal(r.commitmentCents,cost);assert.equal(r.start,start);assert.equal(r.endDate,endDate);assert.equal(r.end,end);assert.equal(r.originalService.minutes,1440);assert.equal(r.originalService.costCents,74100);assert.equal(r.financialMonth,s.period);assert.equal(s.daily.get(s.period==='2026-11'?'2026-11-30':'2026-12-01').committedCents,cost);}
 assert.equal(nov.committedCents+dec.committedCents,74100);assert.equal(nov.serviceRecords.length,1);assert.equal(dec.serviceRecords.length,0);assert.equal(dec.byEvent.get(e).minutes,1440);assert.equal(dec.byEvent.get(e).costCents,74100);assert.equal(JSON.stringify(data),before);
});

test('entrada de outubro e virada dezembro/janeiro mantêm a tarifa da noite inicial e a tarifa diurna da data de cada trecho',()=>{
 for(const [date,first,next]of [['2026-10-31',17000,34500],['2026-12-31',12600,28500]]){
  const data=source(date,event({start:'20h00',hours:12})),period=date.slice(0,7),following=period==='2026-10'?'2026-11':'2027-01',a=f.month(data,period),b=f.month(data,following);assert.equal(a.committedCents,first);assert.equal(b.committedCents,next);assert.equal(a.committedCents+b.committedCents,f.price(data[period].days[0].members[0].events[0],date).costCents);assert.equal(b.records[0].segments[0].nightStartDate,date);
 }
});

test('meia-noite não perde nem duplica minutos; término às 00h não cria parcela no mês seguinte',()=>{
 for(const [start,end,endDate,minutes,novCost,decCost]of [['23h59','00h01','2026-12-01',2,55,55],['23h59','00h00','2026-12-01',1,55,0],['00h00','00h01','2026-11-30',1,75,0]]){
  const e=event({start,end,endDate,hours:minutes/60}),data=source('2026-11-30',e),a=f.month(data,'2026-11'),b=f.month(data,'2026-12');assert.equal(a.committedCents,novCost);assert.equal(b.committedCents,decCost);assert.equal(a.records.reduce((s,r)=>s+r.minutes,0)+b.records.reduce((s,r)=>s+r.minutes,0),minutes);assert.equal(a.committedCents+b.committedCents,f.price(e,'2026-11-30').costCents);
 }
});

test('revisões, aliases e cancelamento são aplicados antes do rateio nos dois meses',()=>{
 const old=event(),revised=event({revision:2,end:'12h00',hours:28}),data=source('2026-11-30',old);data['2026-12']={days:[{day:1,members:[{name:'ST TESTE',events:[revised,{...revised}],badges:[],notes:[]}]}]};
 // An explicit start date identifies the same service when a canonical alias is on the following page.
 revised.startDate='2026-11-30';data['2026-12'].days[0].members[0].events[1].startDate='2026-11-30';
 assert.equal(f.month(data,'2026-11').committedCents,48600);assert.equal(f.month(data,'2026-12').committedCents,37500);assert.equal(f.month(data,'2026-12').records.length,1);assert.equal(f.month(data,'2026-12').records[0].minutes,720);
 data['2026-12'].days[0].members[0].events.push({...revised,revision:3,cancelled:true});for(const p of ['2026-11','2026-12']){const s=f.month(data,p);assert.equal(s.committedCents,0);assert.equal(s.cancelledCount,1);assert.equal(s.records.length,1);}
});

test('serviço válido que atravessa três competências conserva centavos e duração total',()=>{
 const e=event({endDate:'2026-03-01',hours:29*24}),data=source('2026-01-31',e),whole=f.price(e,'2026-01-31'),parts=['2026-01','2026-02','2026-03'].map(p=>f.month(data,p));assert.equal(whole.valid,true);assert.equal(parts.reduce((s,p)=>s+p.committedCents,0),whole.costCents);assert.equal(parts.reduce((s,p)=>s+p.records[0].minutes,0),whole.minutes);assert.deepEqual(parts.map(p=>p.records[0].minutes),[16*60,28*24*60,8*60]);
});

test('ranking e histórico usam parcelas mensais; somar meses recompõe o valor inteiro sem duplicação',()=>{
 const data=source('2026-11-30',event()),nov=rank(data,'2026-11','2026-11-30','2026-11-30','2026-11-24T22:00:00-03:00'),dec=rank(data,'2026-12','2026-12-01','2026-12-01','2026-11-24T22:00:00-03:00',{historyMonths:1,history:{}});
 assert.equal(nov.currentCents,48600);assert.equal(nov.rows[0].monthlyMinutes,960);assert.equal(dec.currentCents,25500);assert.equal(dec.historyCents,48600);assert.equal(dec.totalCents,74100);assert.equal(dec.rows[0].monthlyMinutes,480);assert.equal(dec.rows[0].records.length,1);
 const consolidated=rank(data,'2026-12','2026-12-01','2026-12-01','2026-11-24T22:00:00-03:00',{historyMonths:1,history:{'2026-11':{'999':48600}}});assert.equal(consolidated.totalCents,74100);assert.equal(consolidated.rows[0].history[0].source,'consolidated');
 const zero=rank(data,'2026-12','2026-12-02','2026-12-02','2026-11-24T22:00:00-03:00',{historyMonths:1,history:{},excludeZeroAC4:true});assert.equal(zero.rows.length,0);
});

test('consulta e ranking usam 16h/R$486 em novembro e 8h/R$255 em dezembro, preservando a referência à jornada completa',()=>{
 const data=source('2026-11-30',event());for(const[period,minutes,cost,start,end]of [['2026-11',960,48600,'08h00','00h00'],['2026-12',480,25500,'00h00','08h00']]){const rows=lookup.month(data,period).filter(r=>r.type==='ac4');assert.equal(rows.length,1);assert.equal(rows[0].minutes,minutes);assert.equal(rows[0].commitmentCents,cost);assert.equal(rows[0].start,start);assert.equal(rows[0].end,end);assert.equal(rows[0].originalService.minutes,1440);assert.equal(rows[0].originalService.costCents,74100);assert.equal(rows[0].ala,'ALPHA');const monthly=f.ranking(f.month(data,period),'2027-02-01',true,{startDate:period+'-01',endDate:period+(period==='2026-11'?'-30':'-31')});assert.equal(monthly.totalCents,cost);assert.equal(monthly.rows[0].monthlyMinutes,minutes);}
});

test('CAVALCANTE soma R$2.552/76h em novembro e R$255/8h em dezembro na consulta e no ranking sem histórico',()=>{
 const data=read('calendar-data'),before=JSON.stringify(data);for(const[period,cents,minutes,count,partMinutes,partCents]of [['2026-11',255200,4560,4,960,48600],['2026-12',25500,480,1,480,25500]]){const summary=f.month(data,period),rows=lookup.month(data,period,summary).filter(r=>r.member==='SD CAVALCANTE'&&r.type==='ac4'),last=period==='2026-11'?'30':'31',ranking=h.rank(data,summary,'2026-12-01',{startDate:period+'-01',endDate:period+'-'+last,historyMonths:0}).rows.find(r=>r.member==='SD CAVALCANTE');assert.equal(rows.length,count);assert.equal(rows.reduce((n,r)=>n+r.commitmentCents,0),cents);assert.equal(rows.reduce((n,r)=>n+r.minutes,0),minutes);assert.equal(ranking.currentCents,cents);assert.equal(ranking.totalCents,cents);assert.equal(ranking.monthlyMinutes,minutes);const part=rows.find(r=>r.event.serviceId==='ac4-operacional-cavalcante-2026-11-30-08h');assert.equal(part.minutes,partMinutes);assert.equal(part.commitmentCents,partCents);assert.equal(part.originalService.costCents,74100);assert.equal(part.originalService.minutes,1440);assert.equal(part.sourcePeriod,'2026-11');assert.equal(part.sourceDay,30);assert.equal(part.ala,'ALPHA');}assert.equal(JSON.stringify(data),before);
});

test('todos os militares têm as mesmas parcelas, horas e valores na consulta, finanças e ranking mensal',()=>{
 const data=read('calendar-data'),before=JSON.stringify(data);for(const period of Object.keys(data)){const summary=f.month(data,period),last=new Date(Date.UTC(+period.slice(0,4),+period.slice(5),0)).getUTCDate(),ranking=f.ranking(summary,'2028-01-01',true,{startDate:period+'-01',endDate:period+'-'+last}),rows=lookup.month(data,period,summary).filter(r=>r.type==='ac4'&&r.valid);assert.equal(rows.reduce((n,r)=>n+r.commitmentCents,0),summary.committedCents);assert.equal(rows.length,ranking.recordCount);for(const person of ranking.rows){const services=rows.filter(r=>r.member===person.member);assert.equal(services.reduce((n,r)=>n+r.commitmentCents,0),person.totalCents);assert.equal(services.reduce((n,r)=>n+r.minutes,0),person.monthlyMinutes);assert.equal(new Set(services.map(r=>r.key)).size,services.length);assert(services.every(r=>r.date.startsWith(period)));}}
 assert.equal(JSON.stringify(data),before);
});

test('consulta preserva centavos em viradas de ano e três competências e exclui parcelas de serviços cancelados',()=>{
 for(const[date,extra,periods]of [['2026-12-31',{start:'20h00',hours:12},['2026-12','2027-01']],['2026-01-31',{endDate:'2026-03-01',hours:29*24},['2026-01','2026-02','2026-03']]]){const e=event(extra),data=source(date,e),whole=f.price(e,date),parts=periods.flatMap(period=>lookup.month(data,period));assert.equal(parts.length,periods.length);assert.equal(parts.reduce((n,r)=>n+r.minutes,0),whole.minutes);assert.equal(parts.reduce((n,r)=>n+r.commitmentCents,0),whole.costCents);e.cancelled=true;for(const period of periods)assert.equal(lookup.month(data,period).length,0);}
});

test('saldos publicados: novembro R$10 e dezembro R$27.844; cadastro, cotas e execução confirmada preservados',()=>{
 const data=read('calendar-data'),before=JSON.stringify(data),quotas=read('ac4-financial-config').monthlyQuotaCents,nov=f.month(data,'2026-11',quotas['2026-11']),dec=f.month(data,'2026-12',quotas['2026-12']);
 assert.equal(nov.quotaCents,4584000);assert.equal(nov.committedCents,4583000);assert.equal(nov.remainingCents,1000);assert.equal(nov.executedCents,1096600);assert.equal(dec.quotaCents,3800000);assert.equal(dec.committedCents,1015600);assert.equal(dec.remainingCents,2784400);assert.equal(dec.executedCents,0);assert.equal(nov.committedCents+dec.committedCents,5598600);
 const id='ac4-operacional-cavalcante-2026-11-30-08h',a=nov.records.find(r=>r.event.serviceId===id),b=dec.records.find(r=>r.event.serviceId===id);assert.equal(a.costCents,48600);assert.equal(b.costCents,25500);assert.equal(f.documentInfo(b.event).number,'397');assert.equal(b.event.hours,24);
 const daSilva=nov.records.find(r=>r.member==='ST DA SILVA'&&r.startDate==='2026-11-19');assert.equal(daSilva.minutes,720);assert.equal(daSilva.costCents,36000);assert.equal(JSON.stringify(data),before);
});
