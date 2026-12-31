// Suggestion engine tests. Run with: npm test
const E=require('./load-engine.cjs');
const H=(date,sets,extra)=>Object.assign({key:date+'_d1',date,deload:false,light:false,rating:null,hurt:false,sets:sets.map(([w,r])=>({w,r,done:true}))},extra||{});
const ex={id:'pull-up',name:'Assisted pull-up',load:'machine',kind:'straight',sets:3,lo:6,hi:10,step:2.5};
const o=(x)=>Object.assign({unit:'kg',step:2.5,fine:2.5,goal:{direction:'lose'},date:'2026-12-30',actual:[]},x||{});
let fails=0; const ok=(c,m,p)=>{ if(!c){fails++; console.log('FAIL',m, JSON.stringify(p&&{tag:p.tag,text:p.text,sets:p.sets.map(s=>s.w+'x'+s.r)}));} else console.log('ok  ',m); };
E.setBodyKg(78);
ok(E.isAssist(ex)&&E.isAssist({load:'assist',name:'Pull-up'})&&!E.isAssist({load:'machine',name:'Leg press'}),'assisted machines are detected');
let p=E.planAssist(ex,[H('2026-12-21',[[40,10],[40,10],[40,10]])],o()); ok(p.sets.every(s=>s.w===37.5)&&p.tag==='up'&&/Every set/.test(p.text),'all sets at top -> 2.5 less help everywhere',p);
p=E.planAssist(ex,[H('2026-12-21',[[30,8],[30,7],[30,7]])],o()); ok(p.sets.every(s=>s.w===30)&&p.tag==='stay','mid-range -> same help, more reps',p);
p=E.planAssist(ex,[H('2026-12-21',[[30,7],[30,5],[30,3]])],o()); ok(p.sets[0].w===30 && p.sets[2].w>30,'fatigue on set 3 -> more help on set 3 only',p);
p=E.planAssist(ex,[H('2026-12-14',[[20,4],[20,3],[20,3]]),H('2026-12-21',[[20,3],[20,3],[20,2]])],o()); ok(p.sets.every(s=>s.w>20)&&p.label==='More help','way too hard twice -> more help',p);
p=E.planAssist(ex,[],o()); ok(p.tag==='new'&&/Less assistance is harder/.test(p.text),'first time',p);
p=E.planAssist(ex,[H('2026-12-21',[[2.5,10],[2.5,10],[2.5,10]])],o()); ok(p.sets.every(s=>s.w===0)&&/outgrown/.test(p.text),'help reaches 0 -> outgrown the machine',p);
p=E.planAssist(ex,[H('2026-12-21',[[30,8],[30,8],[30,8]])],o({deload:true})); ok(p.sets.every(s=>s.w>30)&&p.tag==='deload','deload -> more help',p);
p=E.planAssist(ex,[H('2026-12-21',[[30,8],[30,8],[30,8]])],o({light:true})); ok(p.sets.every(s=>s.w>30)&&p.tag==='light','light day -> more help',p);
p=E.planAssist(ex,[H('2026-11-01',[[30,8],[30,8],[30,8]])],o({date:'2026-12-30'})); ok(p.sets.every(s=>s.w>30)&&p.tag==='back','comeback after 2 months -> more help',p);
p=E.planAssist(ex,[H('2026-12-21',[[80,10],[80,10],[80,10]])],o({unit:'lb',step:5,fine:5})); ok(p.sets.every(s=>s.w===75),'lb: 80 lb x10 all -> 75 lb',p);
p=E.planAssist(ex,[H('2026-12-21',[[50,8],[50,10],[40,8]])],o()); ok(p.sets[0].w===50&&p.sets[1].w===47.5&&p.sets[2].w===40,'your real last session',p);
p=E.planAssist(ex,[H('2026-12-21',[[30,8],[30,8],[30,8]])],o({actual:[{w:30,r:3,done:true}]})); ok(p.sets[1].w>30,'today: set 1 way short -> more help on set 2',p);
E.setBodyKg(null);
p=E.planAssist(ex,[H('2026-12-21',[[40,10],[40,10],[40,10]])],o()); ok(p.sets.every(s=>s.w===37.5)&&/weigh-in/.test(p.text),'no body weight: simple rule still lowers help',p);
p=E.planAssist(ex,[H('2026-12-21',[[40,8],[40,8],[40,8]])],o()); ok(p.sets.every(s=>s.w===40),'no body weight: stay',p);
E.setBodyKg(78);
// metric: less help = higher strength
const m1=E.sessionMetric(ex,[{w:50,r:8,u:'kg',done:true}]), m2=E.sessionMetric(ex,[{w:40,r:8,u:'kg',done:true}]);
ok(m2.value>m1.value,'progress: 40 kg help scores higher than 50 kg help');
ok(E.sessionMetric(ex,[{w:78,r:8,u:'kg',done:true}])==null,'progress: help ~ body weight ignored');
// other types still behave
const reg={id:'lp',name:'Leg press',load:'machine',kind:'straight',sets:3,lo:10,hi:12,step:5};
p=E.planSession(reg,[H('2026-12-21',[[100,12],[100,12],[100,12]])],o({step:5,fine:5})); ok(p.sets.every(s=>s.w===105)&&p.tag==='up','normal machine still goes up',p);
const main={id:'sq',name:'Squat',load:'barbell',kind:'main',sets:3,lo:5,hi:7,step:2.5};
p=E.planSession(main,[H('2026-12-21',[[100,7],[90,9],[80,11]])],o()); ok(p.sets[0].w>100&&p.tag==='up','main lift top set at top -> up',p);
const bw={id:'pu',name:'Pull-up',load:'bw',kind:'straight',sets:3,lo:6,hi:10,step:2.5};
p=E.planSession(bw,[H('2026-12-21',[[0,10],[0,10],[0,10]])],o()); ok(p.sets.every(s=>s.w===2.5),'bodyweight all at top -> add 2.5 on a belt',p);
const tm={id:'pl',name:'Plank',load:'time',kind:'straight',sets:3,lo:30,hi:60,step:0};
p=E.planSession(tm,[H('2026-12-21',[[0,60],[0,60],[0,60]])],o({step:0,fine:1})); ok(p.tag==='up'&&/harder|Raise/i.test(p.text),'timed hold at top -> make it harder',p);

{
const sq={id:'sq',name:'Squat',load:'barbell',kind:'main',sets:3,lo:5,hi:7,step:5};
let q=E.planSession(sq,[H('2026-12-24',[[165,8],[165,3],[135,10]])],o({unit:'lb',step:5,fine:5,date:'2026-12-30'}));
ok(q.sets[1].w<165&&q.sets[1].r>=q.sets[1].lo,'squat back-off way short -> lighter, in range',q);
const bs={id:'bss',name:'Bulgarian split squat',load:'db',kind:'straight',sets:3,lo:8,hi:10,step:5};
q=E.planSession(bs,[H('2026-11-30',[[20,9],[20,9],[20,9]])],o({unit:'lb',step:5,fine:5,date:'2026-12-30'}));
ok(q.sets.every(x=>x.w===20&&x.r===8)&&/same weight/.test(q.text),'comeback with coarse step keeps 20 lb, fewer reps',q);
q=E.planSession(bs,[H('2026-11-30',[[100,9],[100,9],[100,9]])],o({unit:'lb',step:5,fine:5,date:'2026-12-30'}));
ok(q.sets.every(x=>x.w===90)&&/lighter/.test(q.text),'comeback with fine steps still 10% lighter',q);
}

// ---- Starting weights (first time, from body weight 80 kg) ----
E.setBodyKg(80);
const sq={id:'sq',name:'Barbell back squat',load:'barbell',kind:'main',sets:3,lo:5,hi:7,step:2.5};
p=E.planSession(sq,[],o()); ok(p.sets[0].w===40&&p.label==='Starting guess'&&p.sets[1].w<40,'first squat: 40 kg guess, lighter back-offs',p);
p=E.planSession(sq,[],o({unit:'lb',step:5,fine:5})); ok(p.sets[0].w===85,'first squat in lb: 85 lb',p);
const lat={id:'lr',name:'Dumbbell lateral raise',load:'db',kind:'straight',sets:3,lo:12,hi:15,step:2};
p=E.planSession(lat,[],o({step:2,fine:2})); ok(p.sets.every(x=>x.w===2),'first lateral raise: 2 kg dumbbells',p);
p=E.planSession(sq,[],o({actual:[{w:60,r:5,done:true}]})); ok(p.label!=='Starting guess'&&p.sets[1].w>45,'typed weight wins over the guess (back-offs follow 60 kg)',p);
E.setBodyKg(null);
p=E.planSession(sq,[],o()); ok(p.sets[0].w===null,'no body weight: no guess',p);
const ohp={id:'pu',name:'Push-up',load:'bw',kind:'straight',sets:3,lo:8,hi:20,step:2.5};
ok(E.starterWeight(ohp,'kg',2.5)===null,'bodyweight exercises get no guess');
// ---- Warm-up sets ----
let wu=E.warmupSets(Object.assign({},sq),100,'kg',2.5); ok(wu.length===4&&wu[0].w===20&&wu[0].r===10&&wu[3].w===85,'100 kg squat: bar, 50%, 70%, 85%',{tag:'',text:'',sets:wu});
wu=E.warmupSets(Object.assign({},sq),40,'kg',2.5); ok(wu.length===2&&wu[0].w===20,'light squat: just the bar and one more',{tag:'',text:'',sets:wu});
wu=E.warmupSets({name:'Machine chest press',load:'machine',kind:'main'},60,'kg',2.5); ok(wu.length===2&&wu[0].w===30&&wu[1].w===45,'machine main: 50% and 75%',{tag:'',text:'',sets:wu});
ok(E.warmupSets({name:'Curl',load:'db',kind:'straight'},12,'kg',2).length===0,'no warm-ups for accessories');
E.setBodyKg(78);
console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
