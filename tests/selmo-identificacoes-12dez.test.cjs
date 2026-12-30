const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{createHash}=require('node:crypto');
const scripts=[...fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)],read=id=>JSON.parse(scripts.find(s=>s[1].includes(`id="${id}"`))[2]),data=read('calendar-data'),ctx=vm.createContext({window:{}});
for(const name of ['AC4Finance','ServiceSimulation','ServiceChief','ServiceLookup'])vm.runInContext(scripts.find(s=>!s[1].includes('application/json')&&s[2].includes(`window.${name}=`))[2],ctx);
const {AC4Finance:f,ServiceSimulation:sim,ServiceChief:chief,ServiceLookup:lookup}=ctx.window,plain=v=>JSON.parse(JSON.stringify(v)),day=s=>s['2026-12'].days.find(d=>d.day===12),previous=()=>{const copy=structuredClone(data);delete day(copy).sat;return copy;};
const member='1º TEN SELMO',id='ac4-analise-projetos-selmo-2026-12-12-08h';

test('SELMO tem um AC4 SAT de Análise de Projetos em 12/12, 12h/08h–20h/R$480, OS438/SEI99631077',()=>{
 const source=day(data).sat.members;assert.equal(source.length,1);assert.equal(source[0].name,member);assert.equal(source[0].rg,'2603');assert.deepEqual(source[0].badges,[]);assert.equal(source[0].events.length,1);
 const summary=f.month(data,'2026-12'),records=summary.records.filter(r=>r.event.serviceId===id);assert.equal(records.length,1);const r=records[0];
 assert.equal(r.member,member);assert.equal(r.category,'sat');assert.equal(r.minutes,720);assert.equal(r.costCents,48000);assert.equal(r.startDate,'2026-12-12');assert.equal(r.endDate,'2026-12-12');assert.equal(r.start,'08h00');assert.equal(r.end,'20h00');assert.equal(r.event.hours,12);assert.equal(r.event.nextDay,false);assert.equal(r.event.activity,'Análise de Projetos');assert.equal(r.event.mode,'ANÁLISE DE PROJETOS');assert.equal(r.event.integrante_operacional,false);assert.equal(r.status,'forecast');assert.equal(r.event.executionConfirmed,undefined);assert.deepEqual(plain(f.documentInfo(r.event)),{number:'438',sei:'99631077'});
});

test('somente a SAT de 12/12 é acrescentada; todas as alas, trocas, jornadas operacionais e confirmações ficam intactas',()=>{
 const before=previous();assert.equal(createHash('sha256').update(JSON.stringify(before)).digest('hex'),'70be5c5a62c15b21ef1f32748b242d7c6db566bac7c945e2e0df74ac6d3befaf');
 for(const [period,month]of Object.entries(data))for(const d of month.days){const old=before[period].days.find(o=>o.day===d.day),date=`${period}-${String(d.day).padStart(2,'0')}`;assert.deepEqual(d.members,old.members);assert.deepEqual(d.confirmation,old.confirmation);assert.deepEqual(plain(chief.select(d)),plain(chief.select(old)));assert.deepEqual(plain(sim.coverage(d,date)),plain(sim.coverage(old,date)));}
 assert.equal(chief.select(day(data)).assignments[0].name,'1º SGT AUGUSTO');assert.equal(sim.coverage(day(data),'2026-12-12').resources,6);assert.equal(day(data).confirmation.status,'confirmed');
});

test('dezembro aumenta somente R$480 na SAT: R$28722 comprometidos, saldo R$9698, 76 parcelas/75 serviços',()=>{
 const before=previous(),now=f.month(data,'2026-12',3842000),old=f.month(before,'2026-12',3842000);
 assert.equal(now.committedCents,3842000);assert.equal(now.satCents,728000);assert.equal(now.operationalCents,3114000);assert.equal(now.remainingCents,0);assert.equal(now.executedCents,0);assert.equal(now.forecastCents,3842000);assert.equal(now.records.length,90);assert.equal(now.serviceRecords.length,89);assert.equal(now.invalidCount,0);assert.equal(now.duplicateCount,0);assert.equal(now.committedCents-old.committedCents,48000);assert.equal(now.satCents-old.satCents,48000);
 for(const d of data['2026-12'].days){const date=`2026-12-${String(d.day).padStart(2,'0')}`;assert.equal(now.daily.get(date).committedCents-old.daily.get(date).committedCents,d.day===12?48000:0);assert.equal(f.asOf(now,date).committedCents-f.asOf(old,date).committedCents,d.day>=12?48000:0);}
 const canonical=r=>JSON.stringify(r,(k,v)=>k==='ordinal'?undefined:v);for(const r of old.records)assert.equal(canonical(now.records.find(n=>n.key===r.key)),canonical(r));
 for(const period of ['2026-11','2027-01'])assert.equal(canonical(f.month(data,period)),canonical(f.month(before,period)));
 assert.deepEqual(read('ac4-financial-config').monthlyQuotaCents,{'2026-11':4584000,'2026-12':3842000,'2027-01':3800000});
});

test('ranking inclui SELMO como oficial, registra35h em trêsAC4 e o filtro de oficiais o retira sem afetar os demais',()=>{
 const summary=f.month(data,'2026-12'),options={startDate:'2026-12-01',endDate:'2026-12-31'},rank=f.ranking(summary,'2026-12-09',true,options),person=rank.rows.find(p=>p.member===member);
 assert(person);assert.equal(person.officer,true);assert.equal(person.totalCents,140000);assert.equal(person.satCents,140000);assert.equal(person.operationalCents,0);assert.equal(person.monthlyMinutes,2100);assert.equal(person.remainingMinutes,9420);assert.equal(person.records.length,3);
 const filtered=f.ranking(summary,'2026-12-09',true,{...options,includeOfficers:false}),before=f.ranking(f.month(previous(),'2026-12'),'2026-12-09',true,{...options,includeOfficers:false});assert(!filtered.rows.some(p=>p.member===member));assert.equal(filtered.totalCents,before.totalCents);
});

test('consulta encontra RG2603 e nome completo e apresenta o AC4 de 12/12, sem ordinário inventado',()=>{
 const references=read('service-lookup-personnel'),directory=references.filter(p=>p.full).map(p=>({siteName:p.name,full:p.full,war:p.war,rg:p.rg,grade:p.grade})),people=lookup.people(data,references,directory);
 for(const query of ['2603','selmo','selmo pereira da silva']){const found=lookup.search(people,query);assert.equal(found.length,1);assert.equal(found[0].name,member);}
 const rows=lookup.month(data,'2026-12').filter(r=>r.member===member&&r.date==='2026-12-12');assert.equal(rows.length,1);assert.equal(rows[0].type,'ac4');assert.equal(rows[0].activity,'Análise de Projetos');assert.equal(rows[0].area,'sat');assert.equal(rows[0].minutes,720);assert.equal(rows[0].commitmentCents,48000);
});

test('identificações completas fornecidas conservam graduação/quadro, nome de guerra e RG textual sem CPF/contatos',()=>{
 const people=read('service-lookup-personnel'),expected=[['1º SGT AUGUSTO','1903','1º SGT QP/COMBATENTE','ÉDER AUGUSTO DA SILVA','AUGUSTO'],['1º SGT FERNANDES','2727','1º SGT QP/COMBATENTE','RAFAEL PEREIRA FERNANDES','FERNANDES'],['2º SGT RENNER','03693','2º SGT QP/COMBATENTE','MAKRINY RENNER DOS REIS SANTANA','RENNER'],['SD LEONARDO','4688','SD 1ª CL QP/COMBATENTE','LEONARDO REZENDE FILHO','LEONARDO'],[member,'2603','1º TEN QOA','SELMO PEREIRA DA SILVA','SELMO']];
 for(const[name,rg,grade,full,war]of expected){const found=people.filter(p=>p.name===name);assert.equal(found.length,1);assert.deepEqual(found[0],{name,rg,grade,full,war});}
 assert.equal(people.length,35);assert.equal(read('ranking-personnel').length,30);assert(!read('ranking-personnel').some(p=>p.name===member));assert(people.every(p=>Object.keys(p).every(k=>['name','rg','grade','full','war'].includes(k))));
 const operational=f.month(data,'2026-12').records.filter(r=>r.sourceDay===12&&r.category==='operational');assert.equal(operational.length,5);assert(operational.every(r=>f.documentInfo(r.event).number==='431'&&f.documentInfo(r.event).sei==='99558274'));
});

test('SAT não altera nenhum reforço simulado, inclusive a virada do mês e as regras personalizadas',()=>{
 const before=previous();for(const target of [4,6,8]){const a=sim.plan(data,'2026-12',3842000,undefined,target,{6:{day:7,night:5}}),b=sim.plan(before,'2026-12',3842000,undefined,target,{6:{day:7,night:5}});assert.equal(a.addedServices,b.addedServices);assert.equal(a.summary.committedCents,b.summary.committedCents);assert.deepEqual(plain([...a.days]),plain([...b.days]));assert.equal(a.incomingCents,b.incomingCents);assert.equal(a.outgoingCents,b.outgoingCents);}
 const scenario=sim.plan(data,'2026-12',3842000);assert.equal(scenario.addedServices,0);assert.equal(scenario.summary.committedCents,0);assert.equal(f.month(data,'2026-12',3842000).remainingCents-scenario.summary.committedCents,0);
});
