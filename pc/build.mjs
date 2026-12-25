/* RoboUFC PC판 빌드. 저장소 어디서든 실행:
     node pc/build.mjs page    게임 화면만 만듦 (pc/app/index.html, 크롬으로 바로 열어 봄)
     node pc/build.mjs run     만들고 창으로 띄움
     node pc/build.mjs win     윈도우용 압축 파일 (pc/dist/RoboUFC-win32-x64.zip)
     node pc/build.mjs mac     맥용
     node pc/build.mjs linux   리눅스용
   하는 일: 1 준비 확인 → 2 규칙 검사 → 3 폰판 한 파일에 PC 코드를 끼움 → 4 도구 설치 → 5 실행 또는 포장
   폰판 파일(web/, game.html, latest.txt, android/)은 읽기만 하고 절대 고치지 않음 */
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const PC=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.dirname(PC),WIN=process.platform==='win32';
const at=(...p)=>path.join(PC,...p),read=f=>fs.readFileSync(f,'utf8');
const stop=t=>{console.error('\n멈춤: '+t);process.exit(1)};
const step=(n,t)=>console.log(`\n[${n}] ${t}`);
const run=(c,a,o={})=>{const r=spawnSync(c,a,{stdio:'inherit',cwd:PC,...o});if(r.error)stop(`${c} 실행 실패: ${r.error.message}`);if(r.status)stop(`${c} ${a.join(' ')} (코드 ${r.status})`)};

const TARGET={win:['win32','x64'],mac:['darwin',process.arch==='x64'?'x64':'arm64'],linux:['linux','x64']};
const cmd=process.argv[2]||'page';
if(!['page','run',...Object.keys(TARGET)].includes(cmd))stop('page, run, win, mac, linux 가운데 하나를 쓰세요');

/* ---------- 1. 준비 확인 ---------- */
step(1,'준비 확인');
const[maj,min]=process.versions.node.split('.').map(Number);
if(cmd!=='page'&&(maj<22||maj===22&&min<12))stop(`Node 22.12 이상이 필요해요 (지금 ${process.versions.node}). https://nodejs.org`);
const GAME=path.join(ROOT,'game.html');
if(!fs.existsSync(GAME))stop('game.html 이 없어요. 저장소 전체를 받았는지 확인하세요');
console.log(`Node ${process.versions.node}, 폰판 v${read(path.join(ROOT,'latest.txt')).split('\n')[0].trim()}`);

/* ---------- 2. 규칙 검사 ---------- */
step(2,'경기 규칙이 원본과 같은지 검사');
run(process.execPath,[path.join(ROOT,'docs/pc/check.mjs')],{cwd:ROOT});

/* ---------- 3. 게임 화면 만들기 ---------- */
step(3,'게임 화면 만들기');
let s=read(GAME);
/* 폰판에서 꼭 한 번만 나오는 글을 찾아 바꿈. 폰판이 바뀌어 자리를 못 찾으면 조용히 넘어가지 않고 멈춤 */
const swap=(a,b)=>{const n=s.split(a).length-1;if(n!==1)stop(`끼울 자리를 ${n}번 찾음(1번이어야 함): ${a.slice(0,70)}`);s=s.replace(a,()=>b)};
/* 그래픽 설정이 해상도 한도를 정할 수 있게 함 */
swap('Math.min(devicePixelRatio||1,[1.15,1.6,2.25][QL])','Math.min(devicePixelRatio||1,window.PC_MAXDPR||[1.15,1.6,2.25][QL])');
swap('<body>','<body class="pc">');
/* 새로 필요한 치환은 여기에 swap(...) 으로 추가 */
const css=read(at('src/pc.css')),js=read(at('src/pc.js'));
if(/<\/(style|script)/i.test(css+js))stop('pc.css, pc.js 안에 닫는 태그를 쓸 수 없어요');
swap('</style></head>',`</style><style>\n${css}\n</style></head>`);
/* 게임 코드와 같은 { } 안에 넣어야 FT, FV, press() 같은 이름을 바로 쓸 수 있음 */
const k=s.lastIndexOf('}</script>');if(k<0)stop('게임 코드의 끝을 찾지 못함');
s=s.slice(0,k)+'\n/* ===== PC판 ===== */\n'+js+'\n'+s.slice(k);
if(/(src|href)="https?:/.test(s))stop('인터넷에서 받는 파일이 남아 있어요');
fs.mkdirSync(at('app'),{recursive:true});fs.writeFileSync(at('app/index.html'),s);
console.log(`pc/app/index.html ${(s.length/1048576).toFixed(1)}MB`);
if(cmd==='page'){console.log('\n끝. 크롬에서 pc/app/index.html 을 열어 보세요');process.exit(0)}

/* ---------- 4. 도구 설치 ---------- */
step(4,'도구 설치 (처음 한 번만)');
const EL='45.8.2',PK='20.3.1',has=(n,v)=>{try{return JSON.parse(read(at('node_modules',n,'package.json'))).version===v}catch{return false}};
if(has('electron',EL)&&has('@electron/packager',PK))console.log('이미 있음');
else run('npm',['install','--no-save','--no-audit','--no-fund',`electron@${EL}`,`@electron/packager@${PK}`],{shell:WIN});

/* ---------- 5. 실행 또는 포장 ---------- */
if(cmd==='run'){step(5,'창 띄우기');
 const{default:bin}=await import('file://'+at('node_modules/electron/index.js').replaceAll('\\','/'));
 run(bin,['.',...process.argv.slice(3)]);process.exit(0)}
const[platform,arch]=TARGET[cmd];step(5,`${platform} ${arch} 포장`);
/* 윈도우 아이콘(.ico): 256x256 PNG 앞에 머리글 22바이트 */
const png=fs.readFileSync(at('src/icon.png')),h=Buffer.alloc(22);h.writeUInt16LE(1,2);h.writeUInt16LE(1,4);h.writeUInt16LE(1,10);h.writeUInt16LE(32,12);h.writeUInt32LE(png.length,14);h.writeUInt32LE(22,18);
fs.mkdirSync(at('dist'),{recursive:true});fs.writeFileSync(at('dist/icon.ico'),Buffer.concat([h,png]));
const{packager}=await import('@electron/packager');
/* 담을 것: package.json, electron/, app/, src/icon.png 뿐 */
const keep=f=>!f||/^\/(package\.json|electron|app)(\/|$)/.test(f)||f==='/src'||f==='/src/icon.png';
const[out]=await packager({dir:PC,out:at('dist'),overwrite:true,platform,arch,electronVersion:EL,asar:true,prune:false,ignore:f=>!keep(f),name:'RoboUFC',executableName:'RoboUFC',...(cmd==='win'?{icon:at('dist/icon.ico')}:{})});
const dir=path.basename(out),zip=dir+'.zip';fs.rmSync(at('dist',zip),{force:true});
const o={cwd:at('dist')};
if(WIN)run('tar',['-a','-cf',zip,dir],o);else if(process.platform==='darwin')run('ditto',['-c','-k','--keepParent',dir,zip],o);else run('zip',['-qry',zip,dir],o);
console.log(`\n끝. pc/dist/${zip} (${(fs.statSync(at('dist',zip)).size/1048576).toFixed(0)}MB)`);
