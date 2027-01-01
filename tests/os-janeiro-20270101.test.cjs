const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{createHash}=require('node:crypto');
const scripts=[...fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)],read=id=>JSON.parse(scripts.find(s=>s[1].includes(`id="${id}"`))[2]),data=read('calendar-data'),ctx=vm.createContext({window:{}});
for(const n of['AC4Finance','ServiceChief','ServiceSimulation','ServiceLookup'])vm.runInContext(scripts.find(s=>!s[1].includes('application/json')&&s[2].includes(`window.${n}=`))[2],ctx);
const {AC4Finance:f,ServiceChief:chief,ServiceSimulation:sim,ServiceLookup:lookup}=ctx.window,plain=v=>JSON.parse(JSON.stringify(v)),date=n=>`2027-01-${String(n).padStart(2,'0')}`,day=(s,n)=>s['2027-01'].days.find(d=>d.day===n);
const links=[[2,'ST PASSOS','1','100375817'],[2,'2º SGT GEYDSON','1','100375817'],[4,'ST DA SILVA','2','100375918'],[7,'2º SGT SCHUSSLER','5','100376104'],[7,'2º SGT CÉSAR VIEIRA','5','100376104'],[8,'1º SGT NIKHOLAS','6','100376122'],[8,'3º SGT JORGE','6','100376122']];
const additions=[[9,'2º SGT DIEGO','diego',24,'08h00','7','100376109',99500],[10,'ST AISLAN','aislan',24,'08h00','8','100376129',96500],[10,'SD MARTINS','martins',24,'08h00','8','100376129',96500],[11,'2º SGT MAURO','mauro',12,'20h00','9','100376140',38100],[12,'SD HUGO','hugo',24,'08h00','10','100376156',74100],[12,'2º SGT MAURO','mauro',12,'20h00','10','100376156',38100],[13,'2º SGT MAURO','mauro',12,'20h00','11','100376159',38100]];
const previous=()=>{const s=structuredClone(data);for(const[n,name]of additions)day(s,n).members=day(s,n).members.filter(m=>m.name!==name);for(const[n,name]of links)day(s,n).members.find(m=>m.name===name).events[0].document='OS a definir (não informada)';for(const n of[4,5,6,7,8,11,12,13,14,15])for(const m of day(s,n).sat.members)for(const e of m.events)e.document='OS a definir (não informada)';for(const[n,resources]of[[9,5],[10,5],[12,4]])day(s,n).coverage=[`${resources} recursos de 24h`,`Faltam ${6-resources} recurso${6-resources===1?'':'s'}`];return s;};

test('24AC4 SAT de04–08/11–15jan recebem OS3/4 sem alterar jornadas, valores, integrantes ou licença',()=>{
 const before=previous(),s=f.month(data,'2027-01'),records=s.records.filter(r=>r.category==='sat');assert.equal(records.length,24);assert.equal(records.reduce((n,r)=>n+r.minutes,0),135*60);assert.equal(records.reduce((n,r)=>n+r.costCents,0),438000);
 for(const r of records){assert.deepEqual(plain(f.documentInfo(r.event)),r.sourceDay<=8?{number:'3',sei:'100375919'}:{number:'4',sei:'100375922'});assert.equal(r.status,'forecast');const old=day(before,r.sourceDay).sat.members.find(m=>m.name===r.member).events.find(e=>e.serviceId===r.event.serviceId);assert(old);assert.deepEqual({...r.event,document:old.document},old);}
 assert.equal(records.filter(r=>f.documentInfo(r.event).number==='3').length,11);assert.equal(records.filter(r=>f.documentInfo(r.event).number==='4').length,13);
});

test('seteAC4 operacionais já existentes são apenas vinculados; DA SILVA permanece só em04jan e mantém ordinário05jan',()=>{
 const before=previous();for(const[n,name,number,sei]of links){const m=day(data,n).members.find(m=>m.name===name),old=day(before,n).members.find(m=>m.name===name);assert(m);assert.equal(m.events.length,1);assert.deepEqual(plain(f.documentInfo(m.events[0])),{number,sei});assert.deepEqual({...m.events[0],document:old.events[0].document},old.events[0]);}
 const services=lookup.month(data,'2027-01').filter(r=>r.member==='ST DA SILVA'&&r.type==='ac4');assert.equal(services.length,1);assert.equal(services[0].date,'2027-01-04');assert.equal(services[0].minutes,1440);assert.equal(services[0].costCents,74100);assert(day(data,5).members.find(m=>m.name==='ST DA SILVA').badges.some(b=>b.kind==='ord'));assert(!day(data,8).members.some(m=>m.name==='ST DA SILVA'));
});

test('sete novos AC4 somam132h/R$4809; MAURO tem12h e OS9 usa SEI100376140',()=>{
 const s=f.month(data,'2027-01');let minutes=0,cents=0;for(const[n,name,key,hours,start,number,sei,cost]of additions){const members=day(data,n).members.filter(m=>m.name===name);assert.equal(members.length,1);assert.deepEqual(members[0].badges,[]);const r=s.records.find(r=>r.event.serviceId===`ac4-operacional-${key}-${date(n)}-${start.slice(0,2)}h`);assert(r);assert.equal(r.member,name);assert.equal(r.startDate,date(n));assert.equal(r.endDate,date(n+1));assert.equal(r.start,start);assert.equal(r.end,'08h00');assert.equal(r.minutes,hours*60);assert.equal(r.costCents,cost);assert.equal(r.category,'operational');assert.equal(r.status,'forecast');assert.deepEqual(plain(f.documentInfo(r.event)),{number,sei});assert.equal(r.event.executionConfirmed,undefined);minutes+=r.minutes;cents+=r.costCents;}assert.equal(minutes,7920);assert.equal(cents,480900);
});

test('janeiro totaliza539h/R$19717, SATR$4380, disponívelR$18283 e simulação preservada',()=>{
 const s=f.month(data,'2027-01',3800000),old=f.month(previous(),'2027-01',3800000);assert.equal(s.committedCents,1971700);assert.equal(s.operationalCents,1533700);assert.equal(s.satCents,438000);assert.equal(s.remainingCents,1828300);assert.equal(s.records.length,43);assert.equal(s.serviceRecords.length,42);assert.equal(s.records.reduce((n,r)=>n+r.minutes,0),539*60);assert.equal(s.executedCents,0);assert.equal(s.invalidCount,0);assert.equal(s.duplicateCount,0);assert.equal(s.committedCents-old.committedCents,480900);assert.equal(s.quotaCents,old.quotaCents);
 const plan=sim.plan(data,'2027-01',3800000);assert.equal(plan.addedServices,15);assert.equal(plan.summary.committedCents,1266900);assert.equal(s.remainingCents-plan.summary.committedCents,561400);
});

test('consulta/ranking contabilizam cada serviço uma vez, sem sobreposição e dentro de192h',()=>{
 const s=f.month(data,'2027-01'),rank=f.ranking(s,'2027-01-01',true,{startDate:'2027-01-01',endDate:'2027-01-31'}),rows=lookup.month(data,'2027-01');
 for(const[name,count,hours,cents]of[['2º SGT DIEGO',1,24,99500],['ST AISLAN',1,24,96500],['SD MARTINS',1,24,96500],['2º SGT MAURO',3,36,114300],['SD HUGO',1,24,74100]]){const p=rank.rows.find(p=>p.member===name),services=rows.filter(r=>r.member===name&&r.type==='ac4');assert(p);assert.equal(p.records.length,count);assert.equal(p.monthlyMinutes,hours*60);assert.equal(p.totalCents,cents);assert.equal(p.remainingMinutes,(192-hours)*60);assert.equal(services.length,count);const stamp=(d,t)=>Date.parse(d+'T'+t.replace('h',':')+':00-03:00');for(const a of services)for(const b of rows.filter(r=>r.member===name&&r!==a))assert(stamp(a.endDate,a.end)<=stamp(b.date,b.start)||stamp(a.date,a.start)>=stamp(b.endDate,b.end));}
});

test('cobertura derivada09/10/12 é6/7/5 recursos e as chefias existentes são preservadas',()=>{
 const before=previous();for(const[n,resources,leader]of[[9,6,'ST DA SILVA'],[10,7,'ST TAVARES'],[11,6,'ST OSVALDIR'],[12,5,'1º SGT HAMILTON'],[13,5,'ST DA SILVA']]){assert.equal(sim.coverage(day(data,n),date(n)).resources,resources);assert.equal(parseInt(day(data,n).coverage[0]),resources);assert.equal(chief.select(day(data,n)).assignments[0].name,leader);assert.deepEqual(plain(chief.select(day(data,n))),plain(chief.select(day(before,n))));assert.deepEqual(day(data,n).confirmation,day(before,n).confirmation);}
 for(const n of[11,12,13]){const coverage=sim.coverage(day(data,n),date(n));assert.equal(coverage.segments[1].resources,coverage.segments[0].resources+1);}
});

test('reverter apenas os vínculos e sete inclusões recupera integralmente ff0d26c, sem alterar dezembro ou outros blocos',()=>{
 const before=previous();assert.equal(createHash('sha256').update(JSON.stringify(before)).digest('hex'),'1d9742dd7365eb0f12e1001747b6945aeb21b3961381f62792304e5442e06038');for(const period of Object.keys(data).filter(p=>p!=='2027-01'))assert.deepEqual(data[period],before[period]);
 assert.deepEqual(data['2027-01'].days.filter(d=>d.confirmation?.status==='confirmed').map(d=>d.day),Array.from({length:13},(_,i)=>i+1));assert.deepEqual(read('ac4-financial-config').monthlyQuotaCents,{'2026-11':4584000,'2026-12':3842000,'2027-01':3800000});
});

test('retirar somente MAURO12jan recupera785ae6d; OS10 preserva HUGO24h e MAURO12h',()=>{
 const before=structuredClone(data);day(before,12).members=day(before,12).members.filter(m=>m.name!=='2º SGT MAURO');assert.equal(createHash('sha256').update(JSON.stringify(before)).digest('hex'),'733e7225798cfdc0692ba204f0129bcf21569d5ad3e53aa8a761b2d281a03cee');const r=f.month(data,'2027-01').records.filter(r=>r.sourceDay===12&&r.category==='operational');assert.deepEqual(plain(r.map(r=>[r.member,r.minutes,r.costCents,f.documentInfo(r.event)])),[['SD HUGO',1440,74100,{number:'10',sei:'100376156'}],['2º SGT MAURO',720,38100,{number:'10',sei:'100376156'}]]);assert.equal(f.month(data,'2027-01').committedCents-f.month(before,'2027-01').committedCents,38100);
});
