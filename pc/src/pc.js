/* PC판 코드. build.mjs 가 폰판 게임 코드의 맨 끝, 같은 { } 안에 끼움.
   그래서 아래 이름을 바로 씀 (폰판 원본: web/index.html)
     FT 지금 경기(없으면 null)   FT.m 규칙(Match)   FV 경기 화면   view 'garage' | 'fight'   S 저장 내용
     live()        지금 조작할 수 있나          press('jab')      공격 (이름 표는 docs/pc/GUIDE.md 7장)
     block(1) block(1,1) block(0)  가드, 숙여 가드, 놓기          boost()  부스터
     steer(x,y)    이동 -1..1 (y 는 위가 -1)    canShake() shake(-1|1)  바닥에서 흔들기
     pickAim('head'|'body')  겨누기             FV.aimTap(x,y)    화면 자리(-1..1)로 부위 고르기
     setView(0|1|2)  중계, 1인칭, 버드뷰        setAuto() setRange()  자동 조준, 자동 거리
     timeout()     작전 타임                    window.__back()   뒤로 (창 닫기 포함)
     FT.pause=true;hudPause()  멈춤             onEv(e)           경기 사건. e.k==='impact' 가 타격
   함수를 덧씌울 때: const old=fightUI;fightUI=function(...a){const r=old(...a);  여기에 추가  return r};
   지킬 것: 피해나 승패는 규칙만 계산. 자동 공격 금지 */
const PCV={/* 설정. 이 PC에만 저장 */
 d:{mouse:true,keys:{}},
 load(){try{Object.assign(this.d,JSON.parse(localStorage.getItem('rf_pc')||'{}'))}catch(e){}},
 save(){try{localStorage.setItem('rf_pc',JSON.stringify(this.d))}catch(e){}}};
PCV.load();window.RoboPC=1;

/* PC에는 움직임 센서가 없음 */
MO.want=false;MO.start=async()=>false;HOWTO.splice(HOWTO.findIndex(h=>h[0]==='Motion'),1);

/* ---- 할 일 1: Esc ---- 지금은 멈춤과 뒤로만 */
addEventListener('keydown',e=>{if(e.code!=='Escape'||e.repeat)return;e.preventDefault();if(view==='fight'&&FT&&!FT.tr&&!$('.ov')&&FT.phase==='fight'){FT.pause=!FT.pause;hudPause()}else window.__back()});

/* ---- 할 일 2: 키 이름 표시와 왼손·오른손 키 ---- */
/* ---- 할 일 3: 설정 창(키 바꾸기, 그래픽, 소리) ---- */
/* ---- 할 일 4: 마우스 조준과 클릭 공격 ---- */
/* ---- 할 일 5: 게임패드 ---- */
