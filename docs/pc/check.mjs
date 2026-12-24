// 규칙이 원본과 똑같이 도는지 확인.  실행: node docs/pc/check.mjs   (기준 새로 만들기: --write)
// 다른 언어나 엔진으로 옮겼다면 같은 입력을 넣고 golden.json 과 비교하면 됨
import fs from 'node:fs';
import {Match,Career,ROBOTS,AK} from './rules.mjs';
const f=new URL('golden.json',import.meta.url),out={fights:[],human:[],rankers:[]};
const mine=(r,lv,human)=>({r,g:Object.fromEntries(AK.map(k=>[k,lv])),arm:0,leg:0,name:'Me',cards:[],human});
const sum=m=>({w:m.res.w,how:m.res.how,why:m.res.why,round:m.res.round,time:+m.res.time.toFixed(2),hp:m.f.map(f=>Object.values(f.hp).map(v=>+v.toFixed(2)))});
// 1) 컴퓨터끼리 붙인 경기
ROBOTS.filter(r=>r.mine&&!r.old).forEach((r,i)=>{const id=[99,80,60,50,40,25,10,5,3,1][i%10];const m=new Match(mine(r.k,1+i),Career.spec(id),{seed:100+i,rounds:id<=10?5:3});m.run();out.fights.push({r:r.k,id,seed:100+i,...sum(m)})});
// 2) 사람 입력을 정해진 순서로 넣은 경기: 치기, 막기, 부스터, 바닥에서 흔들기, 연타
const KEY=['jab','cross','hook','Lmid','upper','low','Rjab','high','knee','grap'];
for(const[id,lv,seed]of[[99,1,1],[80,1,2],[60,2,3],[25,5,4],[9,9,5]]){const m=new Match(mine('opti',lv,true),Career.spec(id),{seed,rounds:3}),p=m.f[0];p.autoR=true;let n=0;
 while(!m.res&&n<60000){if(m.state==='corner'){m.nextRound('fix',null);continue}p.aimP=(n>>9)%2?'body':'head';const q=m.mode(0);
  if(q==='bot'){if(n%14===0)m.shake(0,n%28?1:-1)}else if(q==='down'||q==='subD'||q==='subA'){if(n%8===0)m.act(0,'cross')}
  else if(m.ex&&m.ex.a===1&&!m.ex.done&&n%3===0)m.setBlk(0,true);else{if(p.blk)m.setBlk(0,false);if(p.bst>=100&&p.arm<=m.t)m.boost(0);if(n%24===0)m.act(0,KEY[(n/24)%KEY.length])}
  m.step(.02);n++;m.ev.length=0}
 out.human.push({id,lv,seed,...sum(m)})}
// 3) 랭커 명단
for(const id of[1,3,5,10,25,50,77,100]){const x=Career.rankers()[id];out.rankers.push({id,n:x.n,nick:x.nick,r:x.r,st:x.st,g:x.g})}
if(process.argv.includes('--write')){fs.writeFileSync(f,JSON.stringify(out,null,1));console.log('기준을 새로 씀')}
else{const g=JSON.parse(fs.readFileSync(f,'utf8'));let bad=0;for(const k in out)out[k].forEach((x,i)=>{const a=JSON.stringify(x),b=JSON.stringify(g[k][i]);if(a!==b){bad++;console.log('다름',k,i,'\n 지금',a,'\n 기준',b)}});console.log(bad?bad+'곳이 다름':'모두 같음: 경기 '+(out.fights.length+out.human.length)+'판, 랭커 '+out.rankers.length+'명');process.exit(bad?1:0)}
