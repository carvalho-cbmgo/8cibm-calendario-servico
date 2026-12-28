const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{createHash}=require('node:crypto');
const scripts=[...fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)];
const read=id=>JSON.parse(scripts.find(s=>s[1].includes(`id="${id}"`))[2]),data=read('calendar-data'),personnel=read('ranking-personnel');
const ctx=vm.createContext({window:{}});for(const name of ['AC4Finance','ServiceChief','ServiceSimulation','ServiceLookup'])vm.runInContext(scripts.find(s=>!s[1].includes('application/json')&&s[2].includes(`window.${name}=`))[2],ctx);
const {AC4Finance:finance,ServiceChief:chief,ServiceSimulation:simulation,ServiceLookup:lookup}=ctx.window;
const plain=v=>JSON.parse(JSON.stringify(v)),hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex'),date=n=>`2026-12-${String(n).padStart(2,'0')}`,day=(source,n)=>source['2026-12'].days.find(d=>d.day===n);
const legs=[
 ['186','99373556',14,'1º SGT NIKHOLAS','2º SGT GEYDSON',15,'CHARLIE'],
 ['186','99373556',15,'2º SGT GEYDSON','1º SGT NIKHOLAS',14,'DELTA'],
 ['187','99373685',19,'2º SGT GEYDSON','CB RABELO',20,'DELTA'],
 ['187','99373685',20,'CB RABELO','2º SGT GEYDSON',19,'ALPHA'],
 ['190','99441036',14,'SD HUGO','2º SGT DIEGO',17,'CHARLIE'],
 ['190','99441036',17,'2º SGT DIEGO','SD HUGO',14,'BRAVO']
];
const ordinary=name=>({name,badges:[{kind:'ord',text:'ORDINÁRIO'}],notes:['Ordinário'],events:[],ord:personnel.find(p=>p.name===name).ord});
const previous=()=>{
 const copy=structuredClone(data);
 for(const[,,n,replaced,name]of legs){const members=day(copy,n).members,i=members.findIndex(m=>m.name===name);members.splice(i,1,ordinary(replaced));}
 day(copy,12).members=day(copy,12).members.filter(m=>m.name!=='1º SGT HAMILTON');
 const members=day(copy,19).members;members.splice(members.findIndex(m=>m.name==='1º SGT HAMILTON'),1,ordinary('1º SGT HAMILTON'));
 day(copy,12).coverage=['5 recursos de 24h','Faltam 1 recurso'];day(copy,19).coverage=['4 recursos de 24h','Faltam 2 recursos'];return copy;
};

test('TS 186, 187 e 190 têm seis substituições recíprocas de 24h, sem duplicar os militares substituídos',()=>{
 const rows=lookup.month(data,'2026-12');
 for(const[number,sei,n,replaced,name,related,ala]of legs){
  const d=day(data,n),members=d.members.filter(m=>m.name===name);assert.equal(d.ala,ala);assert.equal(members.length,1);assert(!d.members.some(m=>m.name===replaced));
  const m=members[0];assert.equal(m.ord,personnel.find(p=>p.name===name).ord);assert.equal(m.events.length,0);assert.equal(m.badges.length,1);assert.equal(m.badges[0].kind,'ts');assert.equal(m.badges[0].hours,24);
  assert.deepEqual(m.badges[0].troca,{numero:number,sei,data:date(n),substituido:replaced,data_servico_substituido:date(related)});
  const found=rows.filter(r=>r.member===name&&r.date===date(n));assert.equal(found.length,1);assert.equal(found[0].type,'ordinary');assert.equal(found[0].minutes,1440);assert.equal(found[0].start,'08h00');assert.equal(found[0].end,'08h00');assert.equal(found[0].endDate,date(n+1));assert(found[0].labels.includes('TS'));
  assert(!read('ala-rosters').absences.some(a=>a.name===name&&a.start<=date(n)&&a.end>=date(n)));
 }
 const fourteen=day(data,14).members.find(m=>m.name==='2º SGT GEYDSON');assert.deepEqual(fourteen.notes,['TS nº 186 (SEI 99373556). Substitui 1º SGT NIKHOLAS. 24h.']);assert(!day(data,16).members.some(m=>m.badges.some(b=>b.troca?.numero==='186')));
});

test('HAMILTON paga a TS CIA em 12/12 e fica dispensado em 19/12; SEI 99449008 não gera AC4',()=>{
 const rows=lookup.month(data,'2026-12');
 for(const[n,kind,ala]of[[12,'pay','ALPHA'],[19,'disp','DELTA']]){
  const d=day(data,n),found=d.members.filter(m=>m.name==='1º SGT HAMILTON');assert.equal(d.ala,ala);assert.equal(found.length,1);const m=found[0];assert.equal(m.events.length,0);assert.equal(m.badges.length,1);assert.equal(m.badges[0].kind,kind);assert.equal(m.badges[0].hours,24);
  assert.deepEqual(m.badges[0].troca,{numero:null,sei:'99449008',dispensa:date(19),pagamento:date(12)});
  const matches=rows.filter(r=>r.member===m.name&&r.date===date(n));assert.equal(matches.length,kind==='pay'?1:0);if(kind==='pay'){assert.equal(matches[0].type,'ordinary');assert.equal(matches[0].minutes,1440);assert(matches[0].labels.includes('TS CIA · Pagamento'));}
 }
});

test('reverter apenas as oito movimentações e duas coberturas recompõe integralmente o calendário anterior',()=>{
 const before=previous();assert.equal(hash(before),'b493cb6333b4d43dcd15749441fe1d1ae38a5ca525f97bc443ec889be23af19d');
 for(const period of Object.keys(data))assert.deepEqual(plain(finance.month(data,period)),plain(finance.month(before,period)));
 const rows=lookup.month(data,'2026-12'),oldRows=lookup.month(before,'2026-12');
 for(const name of ['1º SGT HAMILTON',...new Set(legs.flatMap(leg=>leg.slice(3,5)))]){
  const minutes=list=>list.filter(r=>r.member===name&&r.type==='ordinary').reduce((sum,r)=>sum+r.minutes,0);assert.equal(minutes(rows),minutes(oldRows));
 }
 assert.deepEqual(read('ac4-financial-config').monthlyQuotaCents,{'2026-11':4584000,'2026-12':3842000,'2027-01':3800000});
 const summary=finance.month(data,'2026-12',3842000);assert.equal(summary.committedCents,3842000);assert.equal(summary.remainingCents,0);assert.equal(summary.executedCents,0);assert.equal(summary.records.length,90);
});

test('cobertura passa a seis recursos em 12/12 e três em 19/12, mantendo os ACAs e respeitando as confirmações na simulação',()=>{
 const before=previous(),plan=simulation.plan(data,'2026-12',3842000),old=simulation.plan(before,'2026-12',3842000);
 for(const[n,resources,added,leader]of[[12,6,0,'1º SGT AUGUSTO'],[14,5,0,'ST OSVALDIR'],[15,5,0,'ST OSVALDIR'],[17,6,0,'2º SGT WANDERSON'],[19,6,0,'ST PASSOS'],[20,6,0,'ST AISLAN']]){
  const d=day(data,n);assert.equal(simulation.coverage(d,date(n)).resources,resources);assert.equal(parseInt(d.coverage[0]),resources);assert.equal(plan.days.get(n).addedServices,added);assert.equal(chief.select(d).assignments[0].name,leader);assert.deepEqual(plain(chief.select(d)),plain(chief.select(day(before,n))));
 }
 for(const n of data['2026-12'].days.map(d=>d.day).filter(n=>![12,19].includes(n)))assert.deepEqual(plain(plan.days.get(n)),plain(old.days.get(n)));
 assert.equal(plan.addedServices,0);assert.equal(plan.summary.committedCents,0);assert.equal(plan.addedServices-old.addedServices,0);assert.equal(plan.summary.committedCents-old.summary.committedCents,0);
 assert.equal(day(data,12).confirmation.status,'confirmed');assert.equal(day(data,19).confirmation.status,'confirmed');
});
