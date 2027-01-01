const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{createHash}=require('node:crypto');
const scripts=[...fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)];
const read=id=>JSON.parse(scripts.find(s=>s[1].includes(`id="${id}"`))[2]),data=read('calendar-data'),ctx=vm.createContext({window:{}});
for(const name of ['AC4Finance','ServiceLookup','ServiceChief','ServiceSimulation'])vm.runInContext(scripts.find(s=>!s[1].includes('application/json')&&s[2].includes(`window.${name}=`))[2],ctx);
const {AC4Finance:f,ServiceLookup:lookup,ServiceChief:chief,ServiceSimulation:sim}=ctx.window,plain=v=>JSON.parse(JSON.stringify(v));
const day=s=>s['2026-12'].days.find(d=>d.day===26),previous=()=>{const copy=structuredClone(data);delete day(copy).sat;return copy;},id='ac4-analise-projetos-selmo-2026-12-26-08h';

test('SELMO2603 tem um único AC4 SAT/Análise de Projetos em26/12,08h–19h,11h,OS461/SEI100185847',()=>{
 const sat=day(data).sat;assert.equal(sat.ordinaryStatus,'not-informed');assert.deepEqual(sat.alerts,[]);assert.equal(sat.members.length,1);
 const m=sat.members[0];assert.equal(m.name,'1º TEN SELMO');assert.equal(m.rg,'2603');assert.deepEqual(m.badges,[]);assert.deepEqual(m.notes,[]);assert.equal(m.events.length,1);
 const e=m.events[0];assert.equal(e.serviceId,id);assert.equal(e.startDate,'2026-12-26');assert.equal(e.endDate,'2026-12-26');assert.equal(e.start,'08h00');assert.equal(e.end,'19h00');assert.equal(e.hours,11);assert.equal(e.nextDay,false);assert.equal(e.activity,'Análise de Projetos');assert.equal(e.mode,'ANÁLISE DE PROJETOS');assert.equal(e.integrante_operacional,false);assert.equal(e.status,'planned');assert.equal(e.executionConfirmed,undefined);assert.equal(e.document,'OS nº 461 (SEI 100185847)');
 assert.equal(Object.values(data).flatMap(s=>s.days.flatMap(d=>[...d.members,...(d.sat?.members||[])].flatMap(m=>m.events||[]))).filter(e=>e.serviceId===id).length,1);
 assert(!Object.keys(m).some(k=>/cpf|contato|telefone/i.test(k)));assert(!Object.keys(e).some(k=>/cpf|contato|telefone/i.test(k)));
});

test('as11h contínuas do sábado são diurnas vermelhas/R$440, sem descontar intervalo nem confirmar execução',()=>{
 const s=f.month(data,'2026-12'),r=s.records.find(r=>r.event.serviceId===id);assert(r);assert.equal(r.valid,true);assert.equal(r.category,'sat');assert.equal(r.status,'forecast');assert.equal(r.minutes,660);assert.equal(r.costCents,44000);assert.equal(r.commitmentCents,44000);assert.equal(r.segments.length,1);assert.equal(r.segments[0].scale,'Vermelha');assert.equal(r.segments[0].night,false);assert.equal(r.segments[0].rateCents,4000);assert.equal(r.segments[0].minutes,660);assert.deepEqual(plain(f.documentInfo(r.event)),{number:'461',sei:'100185847'});
});

test('dezembro somaR$38420, SATR$7280 e saldozero; SELMO acumula35h/R$1400 em trêsAC4',()=>{
 const now=f.month(data,'2026-12',3842000),before=f.month(previous(),'2026-12',3842000);assert.equal(now.committedCents,3842000);assert.equal(now.satCents,728000);assert.equal(now.operationalCents,3114000);assert.equal(now.remainingCents,0);assert.equal(now.quotaCents,3842000);assert.equal(now.executedCents,0);assert.equal(now.records.length,90);assert.equal(now.serviceRecords.length,89);assert.equal(now.invalidCount,0);assert.equal(now.duplicateCount,0);assert.equal(now.committedCents-before.committedCents,44000);assert.equal(now.satCents-before.satCents,44000);
 const options={startDate:'2026-12-01',endDate:'2026-12-31'},rank=f.ranking(now,'2026-12-22',true,options),p=rank.rows.find(p=>p.member==='1º TEN SELMO');assert(p);assert.equal(p.records.length,3);assert.equal(p.monthlyMinutes,2100);assert.equal(p.totalCents,140000);assert.equal(p.satCents,140000);assert.equal(p.operationalCents,0);assert.equal(p.remainingMinutes,9420);assert.equal(p.officer,true);assert(!f.ranking(now,'2026-12-22',true,{...options,includeOfficers:false}).rows.some(p=>p.member==='1º TEN SELMO'));
});

test('consulta contém um serviço único de26/12 e preserva os dois AC4 anteriores deSELMO',()=>{
 const rows=lookup.month(data,'2026-12').filter(r=>r.member==='1º TEN SELMO');assert.equal(rows.length,3);assert.deepEqual(plain(rows.map(r=>r.date)),['2026-12-12','2026-12-13','2026-12-26']);const r=rows.find(r=>r.date==='2026-12-26');assert.equal(r.type,'ac4');assert.equal(r.area,'sat');assert.equal(r.activity,'Análise de Projetos');assert.equal(r.minutes,660);assert.equal(r.start,'08h00');assert.equal(r.end,'19h00');assert.equal(r.endDate,'2026-12-26');assert.equal(r.commitmentCents,44000);assert.deepEqual(plain(rows.filter(r=>r.date!=='2026-12-26')),plain(lookup.month(previous(),'2026-12').filter(r=>r.member==='1º TEN SELMO')));
});

test('remover apenas a SAT26 recupera integralmente99f6a40; Operacional, cobertura, chefia, confirmações e outros meses são iguais',()=>{
 const before=previous();assert.equal(createHash('sha256').update(JSON.stringify(before)).digest('hex'),'c324a83d4d847c717437b406e07311b89d03b1f42051b07fc844ed33787f9295');
 for(const[period,s]of Object.entries(data))for(const d of s.days){const prior=before[period].days.find(p=>p.day===d.day),date=`${period}-${String(d.day).padStart(2,'0')}`;assert.deepEqual(d.members,prior.members);assert.deepEqual(d.confirmation,prior.confirmation);assert.deepEqual(d.coverage,prior.coverage);assert.deepEqual(plain(chief.select(d)),plain(chief.select(prior)));assert.deepEqual(plain(sim.coverage(d,date)),plain(sim.coverage(prior,date)));if(period!=='2026-12'||d.day!==26)assert.deepEqual(d,prior);}
 assert.equal(sim.coverage(day(data),'2026-12-26').resources,6);assert.equal(chief.select(day(data)).assignments[0].name,'1º SGT HAMILTON');assert.equal(day(data).confirmation.status,'confirmed');
});

test('corte22/12às12h30 permanece70parcelas/813h/R$29472; SAT26 não cria reforço nem altera cotas ou tarifas',()=>{
 const records=f.rankingRecords(f.month(data,'2026-12'),'2026-12-22T12:30:00-03:00');assert.equal(records.length,70);assert.equal(records.reduce((n,r)=>n+r.minutes,0),813*60);assert.equal(records.reduce((n,r)=>n+r.costCents,0),2947200);assert(!records.some(r=>r.event.serviceId===id));
 assert.deepEqual(read('ac4-financial-config').monthlyQuotaCents,{'2026-11':4584000,'2026-12':3842000,'2027-01':3800000});for(const target of[4,6,8]){const a=sim.plan(data,'2026-12',3842000,undefined,target),b=sim.plan(previous(),'2026-12',3842000,undefined,target);assert.equal(a.addedServices,b.addedServices);assert.equal(a.summary.committedCents,b.summary.committedCents);assert.deepEqual(plain([...a.days]),plain([...b.days]));}
});
