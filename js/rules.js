// 결석·결시 신고의 규칙(학사운영 규정 제35조, 학칙 제33조). 화면과 시험(test/)이 함께 쓴다.
// 사람·과목·학부는 모두 지어낸 것이다.
globalThis.RULES=(()=>{
// 확인 중인 규칙. 답을 받으면 여기만 바꾼다. 신고기한: 마지막 날부터 며칠 안(null=제한 없음), 학부장반려: 학부(과)장이 반려할 수 있는지
// 결시사후신고: 결시는 시험 시작 전 신고가 원칙(학칙 제33조 제3항). true=늦어도 이유를 받고 '사후 신고'로 표시, false=받지 않음
const P={신고기한:null,학부장반려:true,결시사후신고:true};
// 학부(과)장·학장은 학생 소속 기준. 학사운영 규정 제35조. ex: 결시 신고 가능, must: 반드시 승인, max: 기간 한도(일)
const R={
1:{n:'병사 관계(예비군·병역판정검사 등)',short:'병사 관계',ex:1,must:1,doc:'소집통지서 등',tip:'증빙서류에 적힌 시간만 인정합니다.'},
2:{n:'군입대',short:'군입대',ex:1,must:1,doc:'입영통지서',tip:'학기의 3분의 2 이상 출석하고 중간시험을 마친 뒤 입대하는 경우입니다. 별도 시험은 생략할 수 있습니다.'},
3:{n:'생리',short:'생리',ex:0,must:1,max:1,doc:'',tip:'월 1일, 학기당 4일까지이며 시험 기간에는 쓸 수 없습니다.'},
4:{n:'본인 결혼, 가족 사망',short:'경조사',ex:1,must:0,max:7,doc:'청첩장·사망확인서 등',tip:'1주일까지 인정합니다.'},
5:{n:'질병·부상',short:'질병·부상',ex:1,must:0,doc:'진료확인서 등',tip:'학기 총 수업시간의 3분의 1 미만까지 인정할 수 있습니다. 병명은 적지 않아도 됩니다.'},
6:{n:'공공기관 요청 행사',short:'공공기관 행사',ex:1,must:0,doc:'협조 공문',tip:'학생지원처장이 인정한 기간입니다.'},
7:{n:'현장견학·실습·답사',short:'견학·실습',ex:1,must:0,doc:'참가 확인서',tip:'학부장이 인정한 기간입니다.'},
8:{n:'조기취업(졸업예정자)',short:'조기취업',ex:1,must:0,doc:'재직증명서 등',tip:'한 학기만 인정합니다. 결석은 학사관리팀 확인을 먼저 받습니다.'},
9:{n:'체육특기자 대회·국가대표 훈련',short:'체육특기자',ex:1,must:1,doc:'출전·소집 확인서',tip:'학기 총 수업시간의 2분의 1까지 인정합니다. 인정되는 대회인지 확인이 필요합니다.'},
'9b':{n:'체육특기자 일반 훈련',short:'체육 훈련',ex:0,must:1,doc:'훈련 확인서',tip:'결시 사유로는 쓸 수 없습니다. 비육성종목은 국가대표 소집 훈련만 인정합니다.'},
10:{n:'기타(면접·동아리 행사 등)',short:'기타',ex:1,must:0,doc:'관련 확인서',tip:'담당교수가 부득이하다고 인정한 기간만 해당합니다.'}};
const C={a:{n:'열역학(01)',p:'한바다',w:[[1,'2교시'],[1,'3교시']]},b:{n:'유체역학(02)',p:'윤슬빛',w:[[1,'5교시'],[3,'5교시']]},c:{n:'기계요소설계(01)',p:'서가온',w:[[2,'3교시'],[4,'3교시']]},d:{n:'전산기계제도(03)',p:'한바다',w:[[3,'2교시'],[3,'3교시']]},e:{n:'공학윤리(05)',p:'문다솜',w:[[5,'4교시']]},
f:{n:'마케팅원론(01)',p:'남다온',w:[[1,'3교시'],[3,'3교시']]},g:{n:'재무관리(02)',p:'류가람',w:[[2,'5교시'],[4,'5교시']]},i:{n:'조직행동론(01)',p:'남다온',w:[[5,'2교시']]},j:{n:'지방자치론(01)',p:'류가람',w:[[2,'2교시']]},k:{n:'정책분석평가론(01)',p:'남다온',w:[[4,'4교시']]}};
const U={eng:'가상공학부',biz:'가상경영공공학부'},EN=['a','b','c','d','e'],ST={h:{n:'김하늘',no:'20990001',y:3,u:'eng',m:'기계공학',cl:EN},m:{n:'이마루',no:'20990002',y:4,u:'eng',m:'기계공학',cl:EN},s:{n:'박새봄',no:'20990003',y:3,u:'eng',m:'기계공학',cl:EN},n:{n:'정노을',no:'20990004',y:2,u:'biz',m:'경영학',cl:['f','g','i']},y:{n:'한여울',no:'20990005',y:3,u:'biz',m:'행정학',cl:['j','k']}},DW='일월화수목금토',PR=[...new Set(Object.values(C).map(c=>c.p))];
const RO={stu:'학생',acad:'학사관리팀',prof:'담당교수',office:'학과사무실',chair:'학부(과)장',dean:'단과대학'},SG=['담당','팀(실)장','부학장','학장'];
const dt=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)},iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,today=()=>iso(new Date()),gap=(a,b)=>Math.round((dt(b)-dt(a))/864e5),md=s=>{const d=dt(s);return`${d.getMonth()+1}. ${d.getDate()}.`};
const path=a=>[...(a.type==='결석'&&a.r==='8'?['acad']:[]),'prof','office','chair','dean'];
const L=(t,w,x,y)=>({t,w,x,y});
const nextMon=()=>{const d=dt(today());d.setDate(d.getDate()+((8-d.getDay())%7||7));return iso(d)};
// 과목별 첫 시험일과 신고일을 비교한다. 시험 시각은 모르므로 당일 신고는 승인자가 확인한다.
const exam=(id,f,t)=>{for(let i=0,n=Math.min(gap(f,t),6);i<=n;i++){const d=dt(f);d.setDate(d.getDate()+i);if(C[id].w.some(w=>w[0]===d.getDay()))return iso(d)}};
const timing=a=>{if(a.type!=='결시'||!a.from||!a.to||a.from>a.to)return null;const x=a.cs.map(c=>({c:c.c,d:exam(c.c,a.from,a.to)})).filter(v=>v.d),late=x.filter(v=>v.d<a.at),day=x.filter(v=>v.d===a.at),nm=l=>l.map(v=>`${C[v.c].n} ${md(v.d)}`).join(', ');return late.length?{k:'late',t:'사후 신고',m:nm(late)}:day.length?{k:'day',t:'시험 당일 신고',m:nm(day)}:x.length?{k:'pre',t:'시험 전에 신고',m:''}:null};
const isLate=a=>timing(a)?.k==='late';
const seed=()=>({role:'stu',view:'new',sel:101,prof:PR[0],lp:'',next:107,draft:{type:'결시',r:'5',from:nextMon(),to:nextMon(),why:'입원 예정',late:'',doc:'입원확인서(예시).pdf',off:[]},apps:[
{id:101,who:'h',type:'결석',r:'1',from:'2026-11-04',to:'2026-11-04',why:'예비군 훈련',doc:'소집통지서(예시).pdf',at:'2026-11-05',st:2,sg:0,cs:[{c:'b',s:'ok',t:'2026-11-05'},{c:'d',s:'ok',t:'2026-11-06'}],log:[L('2026-11-05','학생','신고'),L('2026-11-05','윤슬빛 교수','유체역학(02) 승인'),L('2026-11-06','한바다 교수','전산기계제도(03) 승인'),L('2026-11-06','학과사무실','접수')]},
{id:102,who:'m',type:'결석',r:'8',from:'2026-11-23',to:'2026-12-18',why:'11월 23일 입사',doc:'재직증명서(예시).pdf',at:'2026-11-23',st:0,sg:0,cs:[{c:'a',s:'wait'},{c:'e',s:'wait'}],log:[L('2026-11-23','학생','신고')]},
{id:103,who:'s',type:'결시',r:'4',from:'2026-12-15',to:'2026-12-17',why:'가족 장례',late:'장례를 치르느라 시험 전에 신고하지 못했습니다',doc:'사망확인서(예시).pdf',at:'2026-12-18',st:0,sg:0,cs:[{c:'c',s:'wait'},{c:'d',s:'wait'}],log:[L('2026-12-18','학생','사후 신고','장례를 치르느라 시험 전에 신고하지 못했습니다')]},
{id:104,who:'n',type:'결시',r:'5',from:'2026-12-14',to:'2026-12-14',why:'입원 치료',doc:'입원확인서(예시).pdf',at:'2026-12-11',st:1,sg:0,cs:[{c:'f',s:'ok',t:'2026-12-11'}],log:[L('2026-12-11','학생','신고'),L('2026-12-11','남다온 교수','마케팅원론(01) 승인')]},
{id:105,who:'y',type:'결석',r:'6',from:'2026-11-17',to:'2026-11-17',why:'지역 행사 지원',doc:'협조 공문(예시).pdf',at:'2026-11-13',st:4,sg:4,cs:[{c:'j',s:'ok',t:'2026-11-13'}],log:[L('2026-11-13','학생','신고'),L('2026-11-13','류가람 교수','지방자치론(01) 승인'),L('2026-11-16','학과사무실','접수'),L('2026-11-16','학부(과)장','확인'),...SG.map(x=>L('2026-11-18','단과대학',x+' 결재'))]},
{id:106,who:'y',type:'결시',r:'1',from:'2026-12-17',to:'2026-12-17',why:'예비군 훈련',doc:'소집통지서(예시).pdf',at:'2026-12-10',st:4,sg:4,cs:[{c:'k',s:'ok',t:'2026-12-10'}],log:[L('2026-12-10','학생','신고'),L('2026-12-10','남다온 교수','정책분석평가론(01) 승인'),L('2026-12-11','학과사무실','접수'),L('2026-12-11','학부(과)장','확인'),...SG.map(x=>L('2026-12-14','단과대학',x+' 결재'))]}]});
const slots=(id,f,t)=>{const o=[];if(!f||!t||f>t)return o;const n=Math.min(gap(f,t),6);for(const w of C[id].w)for(let i=0;i<=n;i++){const d=dt(f);d.setDate(d.getDate()+i);if(d.getDay()===w[0]){o.push(w);break}}return o};
const now=a=>a.dead||a.st>=path(a).length?null:path(a)[a.st];
const state=a=>a.dead?'반려':a.hold?'보완 요청':now(a)?RO[now(a)]+(now(a)==='dean'?' '+SG[a.sg]:'')+' 차례':'승인 완료';

// 학과사무실·학부(과)장·단과대학은 자기 소속 학생의 신고만 처리한다. unit을 비우면 소속을 가리지 않는다(관리자).
// 단과대학 결재는 sign으로 나눈다. staff: 부학장까지, top: 학장만, 비우면 모두(관리자).
const mine=(a,r,prof,unit,sign)=>!a.hold&&now(a)===r&&(r!=='dean'||!sign||(sign==='top')===(a.sg===SG.length-1))&&(r==='prof'?a.cs.some(c=>c.s==='wait'&&C[c.c].p===prof):r==='acad'||!unit||ST[a.who].u===unit);
const follow=a=>!now(a)&&!a.dead&&a.type==='결시'?a.cs.filter(c=>c.s==='ok'&&!c.mk):[];
const LATE='시험 전에 신고하지 못한 이유를 적어 주세요.',filed=(d,apps)=>apps.find(a=>a.id===d.edit)?.at||today();
// 생리 결석은 월 1일(제35조 제1항 제3호). 같은 달에 이미 낸 신고를 찾는다. 반려된 신고와 지금 고치는 신고는 세지 않는다.
const monthly=(d,apps,who)=>d.type==='결석'&&d.r==='3'&&d.from?apps.find(a=>a.who===who&&a.r==='3'&&!a.dead&&a.id!==d.edit&&a.from.slice(0,7)===d.from.slice(0,7)):undefined;
function check(d,apps,who){const e=[],r=R[d.r],cs=ST[who].cl.filter(c=>slots(c,d.from,d.to).length&&!d.off.includes(c));
if(!d.from||!d.to)e.push('기간을 넣어 주세요.');else if(d.from>d.to)e.push('끝나는 날이 시작하는 날보다 빠릅니다.');else{const n=gap(d.from,d.to)+1;
if(r.max&&n>r.max)e.push(`이 사유는 한 번에 ${r.max}일까지 신고할 수 있습니다.`);
if(d.r==='3'){const p=apps.filter(a=>a.who===who&&a.r==='3'&&!a.dead&&a.id!==d.edit);const m=monthly(d,apps,who);if(m)e.push(`${dt(m.from).getMonth()+1}월에 이미 생리 결석을 신고했습니다(${m.id}번, ${md(m.from)}). 월 1일까지만 신청할 수 있습니다.`);if(p.length>=4)e.push('이번 학기 4일을 모두 썼습니다.')}
if(P.신고기한!=null&&gap(d.to,today())>P.신고기한)e.push(`마지막 날부터 ${P.신고기한}일 안에 신고해야 합니다.`);
if(!cs.length)e.push('신고할 과목이 없습니다. 기간이나 과목 선택을 확인해 주세요.');
const dup=apps.find(a=>a.who===who&&!a.dead&&a.id!==d.edit&&a.type===d.type&&a.from<=d.to&&a.to>=d.from&&a.cs.some(c=>c.s!=='no'&&cs.includes(c.c)));if(dup)e.push(`같은 기간과 과목의 신고(${dup.id}번)가 이미 있습니다.`)}
if(d.type==='결시'&&!r.ex)e.push(`${r.short} 사유로는 결시 신고를 할 수 없습니다(제35조 제2항).`);
if(r.doc&&!d.doc)e.push('증빙서류를 붙여 주세요.');const tm=timing({...d,at:filed(d,apps),cs:cs.map(c=>({c}))});if(tm?.k==='late'){if(!P.결시사후신고)e.push('결시는 시험 시작 전에 신고해야 합니다(학칙 제33조 제3항).');else if(!d.late?.trim())e.push(LATE)}return{e,cs,tm}}
const asApp=(d,apps,who)=>({id:'새 신고',who,type:d.type,r:d.r,from:d.from,to:d.to,why:d.why,late:d.late||'',doc:d.doc,at:filed(d,apps),st:0,sg:0,log:[],cs:check(d,apps,who).cs.map(c=>({c,s:'wait'}))});
// 신고를 내거나 보완해서 다시 낸다. 새 신고면 번호를 붙이지 않고 돌려준다.
function submit(d,apps,who){const {e}=check(d,apps,who);if(e.length)throw new Error(e[0]);const n=asApp(d,apps,who);
if(!d.edit){n.log=[L(today(),'학생',isLate(n)?'사후 신고':'신고',isLate(n)?n.late:'')];return n}
const a=apps.find(x=>x.id===d.edit&&x.who===who);if(!a?.hold)throw new Error('보완 요청을 받은 신고만 고칠 수 있습니다');
const same=['type','r','from','to'].every(k=>a[k]===n[k])&&a.cs.map(c=>c.c).sort().join()===n.cs.map(c=>c.c).sort().join();
if(same){a.why=n.why;a.late=n.late;a.doc=n.doc}else Object.assign(a,{...n,id:a.id,at:a.at,log:a.log});
delete a.hold;a.log.push(L(today(),'학생','보완해서 다시 제출',same?'':'신고 내용이 바뀌어 처음부터 승인받습니다'));return a}
// 승인·보완 요청·반려. k: ok, all(단과대학 남은 결재. 직원은 부학장까지), hold, no
function act(a,r,prof,k,cid,y,unit,sign){const w=r==='prof'?prof+' 교수':RO[r],t=today(),rule=R[a.r];y=(y||'').trim();
if(!['ok','all','hold','no'].includes(k)||!mine(a,r,prof,unit,sign))throw new Error('지금 처리할 차례가 아닙니다');
if(r==='dean'&&sign)hear(a,r,prof,unit,sign);// 단과대학 직원이 결재를 시작했으면 남은 직원 결재를 다시 알리지 않는다
const c=r==='prof'?a.cs.find(c=>c.c===cid&&c.s==='wait'&&C[c.c].p===prof):null,nm=c?C[c.c].n+' ':'';
if(r==='prof'&&!c)throw new Error('이미 처리한 과목이거나 담당 과목이 아닙니다');
if(k==='all'&&r!=='dean')throw new Error('지금 처리할 차례가 아닙니다');
if(k==='no'&&(rule.must||r==='office'||r==='chair'&&!P.학부장반려))throw new Error('이 신고는 반려할 수 없습니다. 증빙이 부족하면 보완을 요청하세요');
if((k==='hold'||k==='no')&&!y)throw new Error('사유를 적어 주세요');
let m;
if(k==='hold'){a.hold={w,y};a.log.push(L(t,w,nm+'보완 요청',y));m='학생에게 보완을 요청했습니다'}
else if(k==='no'){a.log.push(L(t,w,nm+'반려',y));if(c){c.s='no';c.t=t}else a.dead=1;m='반려했습니다'}
else if(r==='prof'){c.s='ok';c.t=t;a.log.push(L(t,w,nm+'승인'));m=nm+'승인했습니다'}
else if(r==='dean'){do{a.log.push(L(t,w,SG[a.sg]+' 결재'));a.sg++}while(k==='all'&&a.sg<(sign==='staff'?3:4));if(a.sg===4)a.st++;m=a.sg===4?'최종 승인되었습니다':SG[a.sg]+' 차례로 넘어갔습니다'}
else{a.log.push(L(t,w,r==='office'?'접수':'확인'));a.st++;m='다음 단계로 보냈습니다'}
if(r==='prof'&&!a.hold&&a.cs.every(c=>c.s!=='wait')){if(a.cs.some(c=>c.s==='ok'))a.st++;else a.dead=1}
return m}
// 반려 알림. 처리 기록의 반려 줄을 그대로 쓰고, 학생이 확인하면 그 줄에 seen을 남긴다. 과목 하나만 반려되어도 알린다.
const rejects=a=>a.log.filter(l=>l.w!=='학생'&&/(^| )반려$/.test(l.x));
const unread=(apps,who)=>apps.filter(a=>a.who===who).flatMap(a=>rejects(a).filter(l=>!l.seen).map(l=>({a,l})));
function seen(a,who){if(a?.who!==who)throw new Error('내 신고만 확인할 수 있습니다');for(const l of rejects(a))l.seen=1}
// 승인 요청 알림. 앞 단계가 승인해 차례가 된 신고를 그 단계의 승인자에게 알린다. 확인하면 heard에 그때까지 학생이 낸 횟수를 적어, 보완해서 다시 내면 또 알린다.
const filings=a=>a.log.filter(l=>l.w==='학생').length,desk=(r,prof,sign)=>r==='prof'?prof:r+(sign||'');
// l은 이 차례로 넘긴 기록이다. 교수끼리는 순서가 없으므로 교수에게는 다른 교수의 처리를 빼고 보여 준다.
const asks=(apps,r,prof,unit,sign)=>apps.filter(a=>mine(a,r,prof,unit,sign)&&filings(a)>(a.heard?.[desk(r,prof,sign)]||0)).map(a=>({a,l:a.log.filter(l=>r!=='prof'||!/ 교수$/.test(l.w)).at(-1),cs:r==='prof'?a.cs.filter(c=>c.s==='wait'&&C[c.c].p===prof):[]}));
function hear(a,r,prof,unit,sign){if(!a||!mine(a,r,prof,unit,sign))throw new Error('내 차례의 신고만 확인할 수 있습니다');a.heard={...a.heard,[desk(r,prof,sign)]:filings(a)}}
// 결시 승인 뒤 별도 시험·과제 안내
function mark(a,prof,cid,k,day,m){const c=follow(a).find(c=>c.c===cid&&C[c.c].p===prof);if(!c)throw new Error('안내할 과목이 아닙니다');
if(!['별도 시험','과제물',...(a.r==='2'?['생략']:[])].includes(k))throw new Error('방법을 골라 주세요');if(k!=='생략'&&!day)throw new Error('날짜를 골라 주세요');
c.mk={k,d:day||'',m:(m||'').trim()};a.log.push(L(today(),prof+' 교수',C[c.c].n+' '+k+' 안내'))}
return{P,R,C,U,ST,DW,PR,RO,SG,dt,iso,today,gap,md,path,L,exam,timing,isLate,seed,slots,now,state,mine,follow,LATE,filed,monthly,check,asApp,submit,act,rejects,unread,seen,asks,hear,mark}})();
