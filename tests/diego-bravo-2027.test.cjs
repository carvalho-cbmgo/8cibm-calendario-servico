const {test}=require('node:test');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{createHash}=require('node:crypto');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8'),scripts=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)];
const read=id=>JSON.parse(scripts.find(s=>s[1].includes(`id="${id}"`))[2]),data=read('calendar-data'),rosters=read('ala-rosters'),forecast=read('calendar-forecast-config'),personnel=read('ranking-personnel'),quotas=read('ac4-financial-config').monthlyQuotaCents,ctx=vm.createContext({window:{}});
for(const name of ['ServiceRoster','ReachableOfficer','AC4Finance','ServiceChief','ServiceSimulation','ServiceLookup'])vm.runInContext(scripts.find(s=>s[2].includes(`window.${name}=`))[2],ctx);
const {ServiceRoster:roster,ReachableOfficer:officers,AC4Finance:finance,ServiceChief:chief,ServiceSimulation:sim,ServiceLookup:lookup}=ctx.window;
const name='2º SGT DIEGO',plain=x=>JSON.parse(JSON.stringify(x)),ordinary=()=>({name,badges:[{kind:'ord',text:'ORDINÁRIO'}],notes:['Ordinário'],events:[],ord:13});
const restore=()=>{
 const before=structuredClone(data);
 for(const period of ['2026-12','2027-01'])for(const day of before[period].days){
  if(day.ala==='BRAVO')day.members=day.members.filter(m=>m.name!==name);
  if(day.ala==='ALPHA'){const index=day.members.findIndex((m,i)=>i>0&&m.ord>13);day.members.splice(index<0?day.members.length:index,0,ordinary());}
  if(period==='2026-12'&&day.day===1)delete day.shiftStart;
  if(['ALPHA','BRAVO'].includes(day.ala)){const resources=sim.coverage(day,`${period}-${String(day.day).padStart(2,'0')}`).resources,missing=Math.max(0,6-resources);day.coverage=[`${resources} recursos de 24h`,missing?`Faltam ${missing} recurso${missing===1?'':'s'}`:'Meta de 6 recursos'];}
 }
 return before;
};
const projection=()=>{const schedules=structuredClone(data);roster.extend(schedules,rosters,personnel,forecast);officers.apply(schedules,read('odd-alcancavel-config'),rosters.absences);return schedules;};

test('DIEGO permanece na Alpha em novembro e integra somente a Bravo a partir de 01/12',()=>{
 const source=JSON.stringify(rosters);
 for(const [date,from,to]of [['2026-11-30','ALPHA','BRAVO'],['2026-12-01','BRAVO','ALPHA'],['2027-12-31','BRAVO','ALPHA']]){const map=roster.at(rosters,date);assert(map[from].includes(name));assert(!map[to].includes(name));assert.equal(Object.values(map).flat().filter(n=>n===name).length,1);assert.equal(Object.values(map).flat().length,21);}
 assert.deepEqual(rosters.transfers.filter(t=>t.name===name),[{name,from:'ALPHA',to:'BRAVO',effectiveFrom:'2026-12-01'}]);assert.equal(JSON.stringify(rosters),source);
});

test('01/12 tem um único ordinário de 6h/08h–14h e os plantões seguintes da Bravo têm 24h',()=>{
 const rows=lookup.month(data,'2026-12').filter(r=>r.member===name&&r.type==='ordinary');assert.deepEqual(plain(rows.map(r=>Number(r.date.slice(8)))),[1,5,6,13,14,21,22,25,26]);assert(rows.every(r=>r.type==='ordinary'&&r.ala===(['2026-12-06','2026-12-14','2026-12-22','2026-12-26'].includes(r.date)?'CHARLIE':'BRAVO')));
 assert.equal(rows[0].minutes,360);assert.equal(rows[0].start,'08h00');assert.equal(rows[0].end,'14h00');assert.equal(rows[0].endDate,'2026-12-01');assert(rows.slice(1).every(r=>r.minutes===1440&&r.start==='08h00'&&r.end==='08h00'));
 for(const period of ['2026-12','2027-01'])for(const day of data[period].days){const found=day.members.filter(m=>m.name===name);assert.equal(found.length,(period==='2026-12'&&[6,14,20,22,26].includes(day.day)||period==='2027-01'&&day.day===9)?1:(period==='2026-12'&&[9,17,29].includes(day.day)||period==='2027-01'&&day.day===2)?0:day.ala==='BRAVO'?1:0);if(found.length){assert.equal(found[0].ord,13);assert.equal(found[0].events.length,(period==='2026-12'&&day.day===20||period==='2027-01'&&day.day===9)?1:0);}}
});

test('restaurar somente a transferência, o ordinário parcial e a cobertura recupera integralmente o calendário anterior',()=>{
 const before=restore();assert.equal(createHash('sha256').update(JSON.stringify(before)).digest('hex'),'410b17358557efc83920e0a0311d85ac270f6c3a0b06f07cb71f36402d69ba34');
 for(const period of Object.keys(data)){const actual=finance.month(data,period,quotas[period]),old=finance.month(before,period,quotas[period]);assert.deepEqual(plain(actual.records),plain(old.records));assert.equal(actual.committedCents,old.committedCents);assert.equal(actual.executedCents,old.executedCents);assert.equal(actual.remainingCents,old.remainingCents);}
 assert.equal(finance.month(data,'2026-11',quotas['2026-11']).committedCents,4583000);assert.equal(finance.month(data,'2026-12',quotas['2026-12']).committedCents,3842000);assert.deepEqual(quotas,{'2026-11':4584000,'2026-12':3842000,'2027-01':3800000});
});

test('previsão completa tem 14 meses/426 dias até 31/12/2027 e mantém o rodízio contínuo e o Oficial de Dia',()=>{
 const schedules=projection(),anchor=Date.parse('2026-11-30T00:00:00Z'),order=['ALPHA','BRAVO','CHARLIE','DELTA'];assert.equal(Object.keys(schedules).length,14);assert.equal(Object.values(schedules).reduce((sum,m)=>sum+m.days.length,0),426);assert.equal(schedules['2027-02'].days.length,28);assert.equal(schedules['2027-12'].days.at(-1).day,31);assert(!schedules['2028-01']);
 for(const [period,month]of Object.entries(schedules).filter(([p])=>p>='2027-02')){
  assert.equal(month.forecast,true);assert.equal(month.days.length,new Date(Date.UTC(+period.slice(0,4),+period.slice(5),0)).getUTCDate());
  for(const day of month.days){const date=`${period}-${String(day.day).padStart(2,'0')}`,offset=Math.round((Date.parse(date+'T00:00:00Z')-anchor)/86400000);assert.equal(day.ala,order[((offset%4)+4)%4]);assert.equal(day.confirmation,undefined);assert.equal(day.sat,undefined);assert.equal(day.shiftStart,'08h00');assert(day.members.every(m=>m.events.length===0));assert.equal(new Set(day.members.map(m=>m.name)).size,day.members.length);
   const listed=day.members.filter(m=>m.badges.some(b=>b.kind==='officer'));assert.equal(listed.length,1);assert.equal(listed[0].name,officers.resolve(date,read('odd-alcancavel-config'),rosters.absences).assigned);
   const squares=day.members.filter(m=>m.badges.some(b=>['ord','ts'].includes(b.kind))),expected=roster.at(rosters,date)[day.ala].filter(member=>!rosters.absences.some(a=>a.name===member&&a.start<=date&&a.end>=date)).map(member=>date==='2027-02-10'&&member==='ST AISLAN'?'ST TAVARES':date==='2027-02-25'&&member==='ST PASSOS'?'ST DA SILVA':date==='2027-02-01'&&member==='ST PASSOS'?'1º SGT HAMILTON':member);assert.deepEqual(plain(squares.map(m=>m.name)).sort(),plain(expected).sort());assert.equal(squares.some(m=>m.name===name),day.ala==='BRAVO');assert.equal(sim.coverage(day,date).resources,squares.length);assert.equal(chief.select(day).status,'selected');
  }
  const total=finance.month(schedules,period,quotas[period]);assert.equal(total.records.length,0);assert.equal(total.committedCents,0);assert.equal(total.quotaCents,null);
 }
});

test('geração preserva objetos já cadastrados, não duplica ao reaplicar e respeita afastamentos informados',()=>{
 const schedules=structuredClone(data),old=JSON.stringify(schedules),references=new Map(Object.entries(schedules));roster.extend(schedules,rosters,personnel,forecast);for(const [period,month]of references)assert.equal(schedules[period],month);assert.equal(JSON.stringify(Object.fromEntries([...references.keys()].map(p=>[p,schedules[p]]))),old);const once=JSON.stringify(schedules);roster.extend(schedules,rosters,personnel,forecast);assert.equal(JSON.stringify(schedules),once);
 const extra=structuredClone(rosters);extra.absences.push({name,type:'Férias',start:'2027-02-03',end:'2027-02-03'});const copy={};roster.extend(copy,extra,personnel,forecast);const day=copy['2027-02'].days.find(d=>d.day===3);assert.equal(day.ala,'BRAVO');assert.equal(day.members.find(m=>m.name===name).badges[0].kind,'disp');
});

test('cobertura de 01/12 inclui DIEGO somente até 14h; chefia, confirmações e finanças são preservadas',()=>{
 const day=data['2026-12'].days[0],coverage=sim.coverage(day,'2026-12-01');assert.equal(coverage.resources,6);assert.equal(coverage.segments.find(s=>s.start===0).resources,7);assert(coverage.segments.filter(s=>s.start>=360).every(s=>s.resources===6));assert.equal(chief.select(day).assignments[0].name,'ST TAVARES');assert.equal(day.confirmation.status,'confirmed');assert.equal(sim.plan(data,'2026-12',quotas['2026-12']).days.get(1).addedServices,0);
 const december=sim.plan(data,'2026-12',quotas['2026-12']);assert.equal(december.addedServices,0);assert.equal(december.summary.committedCents,0);assert.equal(sim.plan(data,'2027-01').summary.committedCents,1266900);
});

test('datas e transferências inválidas são rejeitadas antes de alterar as previsões existentes',()=>{
 assert.throws(()=>roster.at(rosters,'2027-02-30'),/Data inválida/);const bad=structuredClone(rosters);bad.transfers.push({name:'SD INEXISTENTE',from:'ALPHA',to:'BRAVO',effectiveFrom:'2027-07-01'});const schedules=structuredClone(data),source=JSON.stringify(schedules);assert.throws(()=>roster.extend(schedules,bad,personnel,forecast),/Transferência/);assert.equal(JSON.stringify(schedules),source);assert.throws(()=>roster.extend(schedules,rosters,personnel,{...forecast,from:'2028-01'}),/Intervalo/);
});
