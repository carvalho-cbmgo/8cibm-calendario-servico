const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{createHash}=require('node:crypto');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const scripts=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)];
const read=id=>JSON.parse(scripts.find(s=>s[1].includes(`id="${id}"`))[2]);
const data=read('calendar-data'),ctx=vm.createContext({window:{}});
for(const name of ['AC4Finance','ServiceLookup','ServiceChief','ServiceSimulation'])vm.runInContext(scripts.find(s=>!s[1].includes('application/json')&&s[2].includes(`window.${name}=`))[2],ctx);
const {AC4Finance:finance,ServiceLookup:lookup,ServiceChief:chief,ServiceSimulation:simulation}=ctx.window;
const day=(source,n)=>source['2026-12'].days.find(d=>d.day===n);
const member=(source,n,name,sat=false)=>(sat?day(source,n).sat.members:day(source,n).members).find(m=>m.name===name);
const plain=value=>JSON.parse(JSON.stringify(value));
const links=[[3,'2º SGT LUIZ ANTONIO',false,'411','99233754'],[9,'3º SGT ROBERTO',true,'420','99351607'],[9,'3º SGT BERTONCELLO',true,'420','99351607'],[19,'ASP OF CARVALHO',false,'445','99916265'],[21,'2º SGT LUIZ ANTONIO',false,'447','99916863'],[21,'SD MARTINS',false,'447','99916863']];

test('OS444 determina DA SILVA24h, LUIZ12h noturnas e RABELO12h diurnas, sem AC4 de MAURO em17/12',()=>{
 const summary=finance.month(data,'2026-12');
 for(const[name,hours,start,end,endDate,cost]of [['ST DA SILVA',24,'08h00','08h00','2026-12-18',77100],['2º SGT LUIZ ANTONIO',12,'20h00','08h00','2026-12-18',41100],['CB RABELO',12,'08h00','20h00','2026-12-17',36000]]){
  const rows=summary.records.filter(r=>r.member===name&&r.startDate==='2026-12-17');assert.equal(rows.length,1);const r=rows[0];
  assert.equal(r.minutes,hours*60);assert.equal(r.start,start);assert.equal(r.end,end);assert.equal(r.endDate,endDate);assert.equal(r.costCents,cost);assert.equal(r.status,'forecast');
  assert.deepEqual(plain(finance.documentInfo(r.event)),{number:'444',sei:'99915989'});
 }
 assert(!day(data,17).members.some(m=>m.name==='2º SGT MAURO'));
 assert.equal(member(data,17,'2º SGT LUIZ ANTONIO').events[0].serviceId,'ac4-operacional-luiz-antonio-2026-12-17-20h');
 assert.equal(member(data,17,'CB RABELO').events[0].serviceId,'ac4-operacional-rabelo-2026-12-17-08h');
 assert.equal(member(data,17,'ST DA SILVA').ord,5);
});

test('seis referências coincidem com as OS411/420/445/447 e a errata de CARVALHO é preservada',()=>{
 for(const[n,name,sat,number,sei]of links)assert.deepEqual(plain(finance.documentInfo(member(data,n,name,sat).events[0])),{number,sei});
 assert(member(data,19,'ASP OF CARVALHO').events[0].document.includes('Errata SEI 100099475'));
 for(const name of ['2º SGT MAURO','2º SGT CÉSAR VIEIRA','CB RABELO','3º SGT HENRIQUE'])assert.deepEqual(plain(finance.documentInfo(member(data,9,name).events[0])),{number:'418',sei:'99300792'});
});

test('OS397/398 permanecem iguais; virada de CAVALCANTE inclui apenas8h/R$255 em dezembro',()=>{
 const summary=finance.month(data,'2026-12');
 for(const[name,start,end,hours,cost,number,sei]of [['SD CAVALCANTE','00h00','08h00',8,25500,'397','98894435'],['ST AISLAN','08h00','20h00',12,36000,'398','98894440'],['2º SGT LUIZ ANTONIO','20h00','08h00',12,38100,'398','98894440']]){
  const r=summary.records.find(r=>r.member===name&&r.startDate==='2026-12-01');assert(r);assert.equal(r.start,start);assert.equal(r.end,end);assert.equal(r.minutes,hours*60);assert.equal(r.costCents,cost);assert.deepEqual(plain(finance.documentInfo(r.event)),{number,sei});
 }
});

test('corte22/12 às12h30 coincide com a planilha:70 parcelas,813h/R$29472 e quatro classes de horas exatas',()=>{
 const records=finance.rankingRecords(finance.month(data,'2026-12'),'2026-12-22T12:30:00-03:00');
 assert.equal(records.length,70);assert.equal(records.reduce((n,r)=>n+r.minutes,0),813*60);assert.equal(records.reduce((n,r)=>n+r.costCents,0),2947200);
 const totals={da:0,dv:0,na:0,nv:0};for(const r of records)for(const s of r.segments)totals[(s.night?'n':'d')+(s.scale==='Azul'?'a':'v')]+=s.minutes/60;
 assert.deepEqual(totals,{da:295,dv:324,na:89,nv:105});
 assert.equal(records.filter(r=>r.member==='3º SGT BERTONCELLO'&&r.startDate==='2026-12-22').length,1);
 assert(!records.some(r=>r.startDate==='2026-12-22'&&r.start>='13h00'));
});

test('mês completo tem R$37980/R$440 disponíveis; ranking/consulta conservam horas individuais e o limite192h',()=>{
 const summary=finance.month(data,'2026-12',3842000),rank=finance.ranking(summary,'2026-12-22',true,{startDate:'2026-12-01',endDate:'2026-12-31'}),rows=lookup.month(data,'2026-12');
 assert.equal(summary.committedCents,3842000);assert.equal(summary.operationalCents,3114000);assert.equal(summary.satCents,728000);assert.equal(summary.remainingCents,0);assert.equal(summary.records.length,90);assert.equal(summary.serviceRecords.length,89);assert.equal(summary.invalidCount,0);assert.equal(summary.duplicateCount,0);assert.equal(summary.executedCents,0);
 for(const[name,count,hours,cents]of [['ST DA SILVA',1,24,77100],['2º SGT LUIZ ANTONIO',8,96,313800],['2º SGT MAURO',8,96,304800],['CB RABELO',2,24,72000]]){
  const p=rank.rows.find(r=>r.member===name),services=rows.filter(r=>r.member===name&&r.type==='ac4');assert(p);assert.equal(p.records.length,count);assert.equal(p.monthlyMinutes,hours*60);assert.equal(p.totalCents,cents);assert.equal(p.remainingMinutes,(192-hours)*60);assert.equal(services.length,count);assert.equal(services.reduce((n,r)=>n+r.commitmentCents,0),cents);
 }
});

test('OS444 recompõe seis recursos; WANDERSON mantém a chefia expressa e a escala permanece confirmada',()=>{
 const d=day(data,17);assert.equal(simulation.coverage(d,'2026-12-17').resources,6);assert.deepEqual(d.coverage,['6 recursos de 24h','Meta de 6 recursos']);
 assert.deepEqual(plain(chief.select(d).assignments),[{name:'2º SGT WANDERSON',start:0,end:1440}]);assert.equal(d.chiefSeniorityConfirmed,true);assert.equal(d.confirmation.status,'confirmed');
 const plan=simulation.plan(data,'2026-12',3842000);assert.equal(plan.addedServices,0);assert.equal(plan.summary.committedCents,0);
});

test('reverter apenas as correções comprovadas recupera integralmente a basec361913',()=>{
 const before=structuredClone(data),d=day(before,17);d.members=d.members.filter(m=>m.name!=='ST DA SILVA');
 const luiz=member(before,17,'2º SGT LUIZ ANTONIO');luiz.name='2º SGT MAURO';luiz.ord=12;luiz.events[0].document='OS a definir (não informada)';
 Object.assign(member(before,17,'CB RABELO').events[0],{hours:24,end:'08h00',endDate:'2026-12-18',nextDay:true});d.coverage=['5 recursos de 24h','Faltam 1 recurso'];
 for(const[n,name,sat]of links)member(before,n,name,sat).events[0].document=n===9?'OS nº 418 (SEI 99300792)':name==='SD MARTINS'?'OS nº 445 (SEI 99916863)':'OS a definir (não informada)';
 assert.equal(createHash('sha256').update(JSON.stringify(before)).digest('hex'),'6771a4f85e440297ef06fb11d88b409475b1e72eb4f0b750afe604054de12098');
 for(const period of Object.keys(data).filter(p=>p!=='2026-12'))assert.deepEqual(data[period],before[period]);
 assert.deepEqual(read('ac4-financial-config').monthlyQuotaCents,{'2026-11':4584000,'2026-12':3842000,'2027-01':3800000});
});
