// 게임 원본(web/index.html)에서 규칙 부분만 떼어 rules.mjs 를 만듦.  실행: node docs/pc/extract.mjs
import fs from 'node:fs';
const here=new URL('.',import.meta.url),src=fs.readFileSync(new URL('../../web/index.html',here),'utf8');
const cut=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);if(i<0||j<0)throw Error('표시를 못 찾음: '+a);return src.slice(i,j)};
const line=a=>{const i=src.indexOf(a);if(i<0)throw Error('줄을 못 찾음: '+a);return src.slice(i,src.indexOf('\n',i)+1)};
let s=cut('/* ===== 수치 표','/* ===== 3D 도형과 로봇 만들기');
// 화면 코드에 기대는 두 가지만 여기서 채움
s='// 자동으로 만든 파일. 고치지 말고 extract.mjs 를 다시 실행하세요.\nconst lerp=(a,b,t)=>a+(b-a)*t;\nlet S=null; /* 저장 데이터 자리. 규칙 계산에는 쓰이지 않음 */\n'+s+cut('const roN=','const NICK=')+line('const NICK=').replace(/,OLDN=\{.*$/s,';\n')
 +'export{PARTS,PK,XK,AK,ROBOTS,TECH,TK,CDT,HPRE,HREC,GPK,HITP,DEF,DK,TAC,TACK,BEATS,STAGE,STYLES,BOSSES,K,H,BST,HP,T8,KO_T,WEAKQ,STOP,CRIS,AIMB,AIMH,FREE,ZONES,LIMBS,RNG,clamp,sig,lerp,walkV,avgG,xl,Fighter,Match,Career,techAvail,winProb};\n';
fs.writeFileSync(new URL('rules.mjs',here),s);console.log('rules.mjs',s.length,'글자');
