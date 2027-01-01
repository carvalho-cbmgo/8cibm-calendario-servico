const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{createHash}=require('node:crypto');
const scripts=[...fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)],read=id=>JSON.parse(scripts.find(s=>s[1].includes(`id="${id}"`))[2]),data=read('calendar-data'),ctx=vm.createContext({window:{}});
for(const name of ['ServiceRoster','ReachableOfficer','AC4Finance','ServiceLookup','ServiceChief','ServiceSimulation'])vm.runInContext(scripts.find(s=>!s[1].includes('application/json')&&s[2].includes(`window.${name}=`))[2],ctx);
const {ServiceRoster:roster,ReachableOfficer:officers,AC4Finance:f,ServiceLookup:lookup,ServiceChief:chief,ServiceSimulation:sim}=ctx.window,plain=v=>JSON.parse(JSON.stringify(v)),day=(source,date)=>source[date.slice(0,7)].days.find(d=>d.day===+date.slice(8));
const legs=[['2027-01-01','ST DA SILVA','ST PASSOS',6,'2027-02-25','ALPHA',6],['2027-02-25','ST PASSOS','ST DA SILVA',5,'2027-01-01','DELTA',4]];
const ordinary=(name,ord)=>({name,badges:[{kind:'ord',text:'ORDINÁRIO'}],notes:['Ordinário'],events:[],ord});
const previous=()=>{const source=structuredClone(data),d=day(source,'2027-01-01');d.members[d.members.findIndex(m=>m.name==='ST PASSOS')]=ordinary('ST DA SILVA',5);const feb=day(source,'2027-02-25');feb.members[feb.members.findIndex(m=>m.name==='ST DA SILVA')]=ordinary('ST PASSOS',6);return source;};
const projection=source=>{const copy=structuredClone(source);roster.extend(copy,read('ala-rosters'),read('ranking-personnel'),read('calendar-forecast-config'));officers.apply(copy,read('odd-alcancavel-config'),read('ala-rosters').absences);return copy;};

test('TS188/SEI99375711 tem duas substituições recíprocas de 24h entre PASSOS e DA SILVA em janeiro e fevereiro',()=>{
 for(const [date,replaced,name,ord,related,ala]of legs){const d=day(data,date),matches=d.members.filter(m=>m.name===name);assert.equal(matches.length,1);assert(!d.members.some(m=>m.name===replaced));assert.equal(d.ala,ala);const m=matches[0];assert.equal(m.ord,ord);assert.equal(m.events.length,0);assert.equal(m.badges.length,1);assert.equal(m.badges[0].kind,'ts');assert.equal(m.badges[0].hours,24);assert.deepEqual(m.badges[0].troca,{numero:'188',sei:'99375711',data:date,substituido:replaced,data_servico_substituido:related});assert.equal(m.notes[0],`TS nº 188 (SEI 99375711). Substitui ${replaced}. 24h.`);}
 const movements=Object.entries(data).flatMap(([period,m])=>m.days.flatMap(d=>d.members.flatMap(p=>p.badges.filter(b=>b.troca?.numero==='188').map(b=>({period,day:d.day,b})))));assert.equal(movements.length,2);
});

test('fevereiro conserva seus 28 dias previstos e o calendário anual mantém 14 meses/426 dias; somente duas escalas mudam',()=>{
 assert.equal(data['2027-02'].forecast,true);assert.equal(data['2027-02'].days.length,28);assert.deepEqual(data['2027-02'].days.map(d=>d.day),Array.from({length:28},(_,i)=>i+1));
 const before=projection(previous()),after=projection(data);assert.equal(Object.keys(after).length,14);assert.equal(Object.values(after).reduce((sum,m)=>sum+m.days.length,0),426);assert.equal(after['2027-12'].days.at(-1).day,31);assert(!after['2028-01']);
 for(const [date,replaced,name]of legs){const d=day(after,date),old=day(before,date);d.members[d.members.findIndex(m=>m.name===name)]=structuredClone(old.members.find(m=>m.name===replaced));}
 assert.deepEqual(plain(after),plain(before));assert.equal(createHash('sha256').update(JSON.stringify(previous())).digest('hex'),'151cdc005a298a79ff5962d34bf8f2a89ef6b2a3b31be8a661bb7e7545efe0d1');
 const other=scripts.filter(s=>s[1].includes('application/json')&&!s[1].includes('id="calendar-data"')).map(s=>[s[1],s[2].replace(/\r\n/g,'\n')]);assert.equal(createHash('sha256').update(JSON.stringify(other)).digest('hex'),'25da3c2d3bc69159134827fe7d965f086a5a445519c0ecea152e41d6c11ed613');
});

test('consulta registra somente o substituto como ordinário 08h–08h seguintes; lotação permanente e demais serviços permanecem iguais',()=>{
 const after=projection(data),before=projection(previous());for(const [date,replaced,name,,related,ala]of legs){const rows=lookup.month(after,date.slice(0,7)).filter(r=>r.date===date);assert(!rows.some(r=>r.member===replaced));const found=rows.filter(r=>r.member===name);assert.equal(found.length,1);const r=found[0];assert.equal(r.type,'ordinary');assert.equal(r.ala,ala);assert.equal(r.start,'08h00');assert.equal(r.end,'08h00');assert.equal(r.minutes,1440);assert.equal(r.endDate,new Date(Date.parse(date+'T00:00:00Z')+86400000).toISOString().slice(0,10));assert(r.labels.includes('TS'));
  const permanent=roster.at(read('ala-rosters'),date);assert(permanent.ALPHA.includes('ST DA SILVA'));assert(permanent.DELTA.includes('ST PASSOS'));assert(!permanent.ALPHA.includes('ST PASSOS'));assert(!permanent.DELTA.includes('ST DA SILVA'));
 }
 for(const period of ['2027-01','2027-02']){
  const old=lookup.month(before,period),now=lookup.month(after,period),affected=legs.filter(([d])=>d.startsWith(period));assert.equal(now.length,old.length);
  const unmodifiedNow=now.filter(r=>!affected.some(([date,,name])=>r.date===date&&r.member===name)),unmodifiedOld=old.filter(r=>!affected.some(([date,replaced])=>r.date===date&&r.member===replaced));assert.deepEqual(plain(unmodifiedNow),plain(unmodifiedOld));
 }
});

test('AC4, tarifas, cotas, ranking, execução e confirmações ficam intactos, inclusive SANTOS em 01/01',()=>{
 const before=projection(previous()),after=projection(data);for(const period of Object.keys(after)){assert.deepEqual(plain(f.month(after,period)),plain(f.month(before,period)));for(const d of after[period].days)assert.deepEqual(d.confirmation,before[period].days.find(p=>p.day===d.day).confirmation);}
 const santos=day(data,'2027-01-01').members.find(m=>m.name==='SD SANTOS');assert.equal(santos.events.length,1);assert.equal(santos.events[0].serviceId,'ac4-operacional-santos-2027-01-01-08h');assert.equal(f.month(data,'2027-01').committedCents,1971700);assert.equal(f.month(data,'2027-02').committedCents,0);assert.equal(f.month(data,'2027-02').quotaCents,null);const december=f.month(data,'2026-12',3842000);assert.equal(december.committedCents,3842000);assert.equal(december.remainingCents,0);assert.deepEqual(read('ac4-financial-config').monthlyQuotaCents,{'2026-11':4584000,'2026-12':3842000,'2027-01':3800000});
});

test('PASSOS assume ACA em 01/01 e DA SILVA em 25/02; recursos e simulação permanecem iguais',()=>{
 const before=projection(previous()),after=projection(data);for(const [date,,name,,,,resources]of legs){const d=day(after,date);assert.equal(sim.coverage(d,date).resources,resources);assert.deepEqual(plain(chief.select(d).assignments),[{name,start:0,end:1440}]);assert.equal(chief.select(d).warnings.length,0);}
 for(const [period,month]of Object.entries(after))for(const d of month.days){const date=`${period}-${String(d.day).padStart(2,'0')}`,old=day(before,date);assert.deepEqual(plain(sim.coverage(d,date)),plain(sim.coverage(old,date)));if(!legs.some(([iso])=>iso===date))assert.deepEqual(plain(chief.select(d)),plain(chief.select(old)));}
 for(const period of ['2026-12','2027-01','2027-02'])for(const target of [4,5,6,7,8]){const now=sim.plan(after,period,null,undefined,target),old=sim.plan(before,period,null,undefined,target);assert.equal(now.addedServices,old.addedServices);assert.equal(now.summary.committedCents,old.summary.committedCents);assert.deepEqual(plain([...now.days]),plain([...old.days]));}
});
