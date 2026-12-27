// 자동으로 만든 파일. 고치지 말고 extract.mjs 를 다시 실행하세요.
const lerp=(a,b,t)=>a+(b-a)*t;
let S=null; /* 저장 데이터 자리. 규칙 계산에는 쓰이지 않음 */
/* ===== 수치 표: 부품, 로봇, 기술, 수비, 작전, 보스 ===== */
const PARTS={
 tq:{n:'Actuator Torque',s:'Torque',t:['120N·m','250N·m','360N·m','450N·m'],d:'Strike damage, grappling power'},
 sp:{n:'Actuator Speed',s:'Speed',t:['Basic gearbox','Planetary gear','Quasi-direct drive','Direct drive'],d:'Attack speed, combos'},
 jt:{n:'Joint Freedom',s:'Joints',t:['23 DOF','31 DOF','43 DOF','56 DOF'],d:'Unlocks moves, submissions'},
 bt:{n:'Battery',s:'Battery',t:['Li-ion','NCM','Semi-solid','Solid-state'],d:'Max power, recovery'},
 cl:{n:'Cooling System',s:'Cooling',t:['Passive','Fan','Liquid','Phase change'],d:'Slower overheating'},
 fr:{n:'Frame Material',s:'Frame',t:['Reinforced plastic','Aircraft aluminum','Mg-Al alloy','Titanium-carbon'],d:'Durability, impact absorption'},
 ar:{n:'Arm Module',s:'Arms',t:['Short arms','Standard arms','Long arms','Telescopic arms'],d:'Punch reach, accuracy, clinch'},
 lg:{n:'Leg Module',s:'Legs',t:['Short legs','Standard legs','Long legs','Telescopic legs'],d:'Kick reach, speed, TD defense'},
 ai:{n:'AI Brain',s:'AI',t:['Reactive','Pattern learning','Opponent prediction','World model'],d:'Move choice, tactics, reads'},
 sn:{n:'Sensors',s:'Sensors',t:['Camera','Stereo + IMU','LiDAR','360° sensor fusion'],d:'Accuracy, evasion, recovery'}};
const PK=Object.keys(PARTS);
/* 세부 부품. 기본 10개와 달리 상대 수치에는 없고, 없으면 평균 등급으로 봄 */
Object.assign(PARTS,{hd:{n:'Hands',s:'Hands',t:['2-finger grip','3-finger fist','Armored fist','Titanium fist'],d:'Punch and ground strike damage'},
 ft:{n:'Feet',s:'Feet',t:['Flat sole','Split toe','Spring sole','Titanium blade sole'],d:'Kick and knee damage'},
 sk:{n:'Armor Skin',s:'Skin',t:['Mild steel','Hardened steel','Titanium plate','Ceramic-carbon'],d:'Less damage taken'}});
const XK=['hd','ft','sk'],AK=PK.concat(XK),KX=.02;

/* mod=부품 보정(합계 0), pref=성향, tune=체격 특성(시뮬레이션으로 맞춘 작은 보정) */
const ROBOTS=[
 {k:'volt',mv:1,n:'Bolt',h:1.73,kg:75,mod:{},style:'All-Rounder',sh:'각진 금속 장갑, 가로 띠 눈, 노출된 무릎 구동부',col:['#d8dde2','#2b3138','#ffb020'],pref:'press',tune:[-0.072,-0.04,-0.041,-0.033]},
 {k:'spark',mv:1.35,n:'Spark',h:1.68,kg:35,mod:{sp:2,sn:1,fr:-2,tq:-1},style:'Speed Striker',sh:'작고 둥근 머리, 가는 팔다리, 고리형 조명',col:['#f4f6f8','#ff6a2b','#35e0ff'],pref:'out',tune:[-0.004,0.009,0.012,0.005]},
 {k:'long',mv:1.12,n:'Longhorn',h:1.82,kg:70,mod:{ar:1,lg:1,fr:-1,bt:-1},style:'Out-Fighter',sh:'긴 팔다리, 좁은 허리, 매끈한 가면 얼굴',col:['#b9402f','#e9e2d3','#ffe28a'],pref:'out',tune:[0.023,0.035,0.022,0.018]},
 {k:'colo',mv:0.76,n:'Colossus',h:1.90,kg:90,mod:{tq:2,jt:1,sp:-2,bt:-1},style:'Power Wrestler',sh:'넓은 어깨, 360도 관절, 원반형 머리',col:['#4a5a66','#c9a24a','#7dffb0'],pref:'ground',tune:[-0.049,-0.07,-0.07,-0.083]},
 {k:'velv',mv:0.95,n:'Velvet',h:1.72,kg:61,mod:{cl:1,bt:1,tq:-2},style:'Endurance',sh:'충격 흡수 직물 외피, 관절이 가려진 부드러운 윤곽',col:['#8d6e8f','#3a2c3f','#ff9ec4'],pref:'rest',tune:[0.007,0.015,0.003,0.009]},
 {k:'pris',mv:1.08,n:'Prism',h:1.73,kg:57,mod:{jt:2,ai:1,fr:-2,tq:-1},style:'Submission',sh:'흑백 유광 외피, 정교한 다섯 손가락',col:['#f7f7f7','#101114','#b58cff'],pref:'ground',tune:[-0.001,-0.106,-0.035,-0.035]},
 {k:'anvi',mv:0.66,n:'Anvil',h:1.70,kg:95,mod:{fr:3,sp:-2,lg:-1},style:'Counter Tank',sh:'낮은 무게중심, 두꺼운 가슴 장갑, 굵은 다리',col:['#5c6b3c','#23271c','#ff5a3c'],pref:'counter',tune:[-0.02,-0.06,-0.06,-0.061]},
 {k:'nohd',nh:1,mv:0.88,n:'No-Head',h:1.68,kg:68,mod:{sn:1,fr:1,ai:-1,ar:-1},style:'Trickster, no head',sh:'머리 없이 센서가 가슴에 박힌 몸통',col:['#2f6f7a','#d7d2c4','#ffe95c'],pref:'counter',tune:[0.213,0.251,0.149,0.157]},
 {k:'mant',mv:1.24,n:'Mantis',h:1.78,kg:54,mod:{lg:2,sn:1,fr:-2,cl:-1},style:'Kick Specialist',sh:'세모 머리에 큰 겹눈, 더듬이, 팔에 달린 날개판',col:['#7fae3a','#26301c','#ffd23c'],pref:'out',tune:[-0.036,-0.012,-0.017,-0.017]},
 {k:'boil',mv:.84,n:'Boiler',h:1.70,kg:84,mod:{bt:2,tq:1,cl:-2,sn:-1},style:'Pressure Puncher',sh:'둥근 통 몸통에 톱니바퀴, 외눈, 등 뒤 굴뚝 두 개',col:['#b5703a','#2e3a40','#ff8a2a'],pref:'press',tune:[-0.022,-0.043,-0.034,-0.04]},
 /* 내가 고르는 로봇: 능력은 위 로봇과 같은 줄기, 겉모습은 전용 */
 {k:'opti',mine:1,mv:1,n:'Opti',h:1.73,kg:57,mod:{},style:'All-Rounder',sh:'매끈한 검은 얼굴, 흰 장갑판, 마디마디 움직이는 손가락',col:["#eceeef", "#1a1c1f", "#a8e4ff"],pref:'press',tune:[-0.072,-0.04,-0.041,-0.033]},
 {k:'atls',mine:1,mv:0.76,n:'Atlo',h:1.9,kg:90,mod:{tq:2,jt:1,sp:-2,bt:-1},style:'Power Wrestler',sh:'원반 얼굴에 고리 조명, 360도 도는 원통 관절, 세 손가락',col:["#d3d9dc", "#2c6bc9", "#eaf7ff"],pref:'ground',tune:[-0.049,-0.07,-0.07,-0.083]},
 {k:'jett',mine:1,old:1,mv:1.35,n:'Jet',h:1.68,kg:35,mod:{sp:2,sn:1,fr:-2,tq:-1},style:'Speed Striker',sh:'경주용 헬멧, 등의 분사구 두 개, 뒤로 뻗은 날개',col:["#f1f4f6", "#e0362a", "#3ff0ff"],pref:'out',tune:[-0.004,0.009,0.012,0.005]},
 {k:'falc',mine:1,old:1,mv:1.12,n:'Falcon',h:1.82,kg:70,mod:{ar:1,lg:1,fr:-1,bt:-1},style:'Out-Fighter',sh:'날카로운 부리, 겹겹이 깃 모양 어깨, 발톱 발',col:["#40516e", "#eadfc8", "#ffb52e"],pref:'out',tune:[0.023,0.035,0.022,0.018]},
 {k:'luna',mine:1,old:1,mv:0.95,n:'Luna',h:1.72,kg:61,mod:{cl:1,bt:1,tq:-2},style:'Endurance',sh:'금빛 우주 헬멧, 생명유지 배낭, 주름 관절 우주복',col:["#f0eee6", "#dd5f28", "#ffd166"],pref:'rest',tune:[0.007,0.015,0.003,0.009]},
 {k:'musa',mine:1,old:1,mv:1.08,n:'Musa',h:1.73,kg:57,mod:{jt:2,ai:1,fr:-2,tq:-1},style:'Submission',sh:'초승달 투구, 줄로 엮은 비늘 갑옷, 금테 장식',col:["#a81c22", "#17191f", "#ffd166"],pref:'ground',tune:[-0.001,-0.106,-0.035,-0.035]},
 {k:'dozr',mine:1,old:1,mv:0.66,n:'Dozer',h:1.70,kg:95,mod:{fr:3,sp:-2,lg:-1},style:'Counter Tank',sh:'어깨 궤도, 조종실 머리, 경고 줄무늬와 배기관',col:["#f0b210", "#24282c", "#ffe9b0"],pref:'counter',tune:[-0.02,-0.06,-0.06,-0.061]},
 {k:'sona',mine:1,old:1,nh:1,mv:0.88,n:'Sonar',h:1.68,kg:68,mod:{sn:1,fr:1,ai:-1,ar:-1},style:'Trickster, no head',sh:'머리 대신 회전 감지기 돔, 가슴에 접시 안테나',col:["#dfe6e2", "#17756a", "#5cffc6"],pref:'counter',tune:[0.213,0.251,0.149,0.157]},
 {k:'chee',mine:1,old:1,mv:1.24,n:'Cheetah',h:1.78,kg:54,mod:{lg:2,sn:1,fr:-2,cl:-1},style:'Kick Specialist',sh:'점무늬 외피, 뾰족한 귀, 용수철 종아리와 꼬리',col:["#e6a13a", "#2c1d12", "#8dff6a"],pref:'out',tune:[-0.036,-0.012,-0.017,-0.017]},
 {k:'knig',mine:1,old:1,mv:.84,n:'Knight',h:1.70,kg:84,mod:{bt:2,tq:1,cl:-2,sn:-1},style:'Pressure Puncher',sh:'십자 투구와 깃털 장식, 겹어깨 갑옷, 왼팔 방패',col:["#b9c2ca", "#2a4596", "#ff6a3a"],pref:'press',tune:[-0.022,-0.043,-0.034,-0.04]},
 {k:'pist',mine:1,mv:1.05,n:'Piston',h:1.80,kg:68,mod:{tq:1,jt:1,bt:-1,cl:-1},style:'Hydraulic Striker',sh:'붉은 눈의 금속 두개골, 속을 채운 강철 몸통, 드러난 유압 실린더',col:["#a7afb5", "#3a4148", "#ffa02e"],pref:'press',tune:[-0.091,-0.075,-0.065,-0.054]},
 {k:'hamr',mine:1,mv:.94,n:'Hammer',h:1.82,kg:88,mod:{fr:1,tq:1,sp:-1,sn:-1},style:'In-Fighter',sh:'낡은 강철판, 철망 얼굴, 챔피언 벨트, 큰 주먹 보호대',col:["#a9abae", "#5c544e", "#4fe3ff"],pref:'press',tune:[-0.063,-0.05,-0.03,-0.027]},
 {k:'jade',mine:1,mv:.96,n:'Jade',h:1.85,kg:86,mod:{ai:1,fr:1,bt:-1,sp:-1},style:'Counter Tank',sh:'벌집 발광판 가슴, 육각 동력로, 높이 솟은 방패 어깨',col:["#5fa79a", "#39463a", "#52ff4a"],pref:'counter',tune:[-0.109, -0.103, -0.032, -0.039]},
 {k:'shrf',mine:1,mv:1.1,n:'Sheriff',h:1.86,kg:74,mod:{ar:1,sn:1,fr:-1,cl:-1},style:'Out-Fighter',sh:'챙 넓은 철모자와 콧수염, 탄창 팔, 별 장식, 박차',col:["#4f8f86", "#b9a88a", "#ff9a2a"],pref:'out',tune:[-0.049, -0.034, -0.005, -0.031]},
 {k:'chro',mine:1,mv:1.3,n:'Chrome',h:1.72,kg:55,mod:{sp:2,sn:1,fr:-2,tq:-1},style:'Speed Striker',sh:'거울처럼 매끈한 몸, 한 줄로 이어진 노란 눈 띠',col:["#d5dadd", "#6d7880", "#ffe23a"],pref:'out',tune:[-0.012, 0.031, 0.009, -0.003]},
 {k:'furn',mine:1,mv:.76,n:'Furnace',h:1.82,kg:98,mod:{tq:2,fr:1,cl:-2,sp:-1},style:'Hard Puncher',sh:'붉은 장갑, 가슴 계기 세 개, 달아오른 코일, 냉각핀 주먹',col:["#a3262b", "#34302f", "#ff6a1c"],pref:'press',tune:[-0.089, -0.117, -0.084, -0.097]},
 {k:'onyx',mine:1,mv:1,n:'Onyx',h:1.86,kg:84,mod:{jt:2,bt:1,sn:-1,cl:-2},style:'Submission',sh:'검은 유광 갑옷 틈으로 비치는 초록 속살',col:["#14181f", "#222a30", "#3dff9a"],pref:'ground',tune:[-0.004, -0.133, -0.045, -0.051]},
 {k:'skul',mine:1,mv:1.16,n:'Skull',h:1.82,kg:74,mod:{lg:2,tq:1,fr:-2,bt:-1},style:'Kick Specialist',sh:'검은 몸에 도드라진 흰 뼈, 해골 가면, 붉은 눈',col:["#15161a", "#dcdad2", "#ff2a1a"],pref:'press',tune:[-0.053, -0.05, -0.014, -0.037]},
 /* 상대 전용. 능력은 위 기본형과 같은 줄기 */
 {k:'capt',nw:1,mv:1,n:'Captain',h:1.8,kg:75,mod:{},style:'All-Rounder',sh:'자줏빛 베레모, 턱이 각진 강철 얼굴, 어깨 미사일통, 계급 줄무늬',col:['#59626a','#2a2e33','#ff8a2a'],ac:'#8e1f3c',pref:'press',tune:[-0.072,-0.04,-0.041,-0.033]},
 {k:'gour',nw:1,mv:.84,n:'Gourd',h:1.86,kg:84,mod:{bt:2,tq:1,cl:-2,sn:-1},style:'Pressure Puncher',sh:'호박 머리에 크게 휜 뿔, 가시 박힌 어깨, 앞가리개',col:['#363c5c','#8a3a32','#ffcf2e'],ac:'#d9822b',pref:'press',tune:[-0.022,-0.043,-0.034,-0.04]},
 {k:'jack',nw:1,mv:1.12,n:'Pharaoh',h:1.84,kg:70,mod:{ar:1,lg:1,fr:-1,bt:-1},style:'Out-Fighter',sh:'솟은 귀와 긴 주둥이, 줄무늬 두건, 기둥 모양 팔뚝',col:['#d8923a','#2f4f8f','#ff4a3a'],ac:'#dfe3e4',pref:'out',tune:[0.023,0.035,0.022,0.018]},
 {k:'scor',nw:1,mv:1.24,n:'Scorpio',h:1.82,kg:54,mod:{lg:2,sn:1,fr:-2,cl:-1},style:'Kick Specialist',sh:'머리 위로 휘어 올라온 전갈 꼬리, 송곳니 가면, 발톱 발',col:['#474c56','#b0833f','#38e0d0'],ac:'#d9d6cc',pref:'out',tune:[-0.036,-0.012,-0.017,-0.017]},
 {k:'turb',nw:1,mv:.84,n:'Turbine',h:1.8,kg:84,mod:{bt:2,tq:1,cl:-2,sn:-1},style:'Pressure Puncher',sh:'가슴 한가운데 큰 터빈, 뒤로 넘긴 금속 볏, 둥근 주먹',col:['#d9541e','#34383d','#ffd21f'],ac:'#f0c020',pref:'press',tune:[-0.022,-0.043,-0.034,-0.04]},
 {k:'glad',nw:1,mv:1,n:'Gladius',h:1.8,kg:75,mod:{},style:'All-Rounder',sh:'부채처럼 선 붉은 볏의 투구, 황동 가슴판, 정강이 보호대',col:['#c9a24a','#7a3b2c','#ffe04a'],ac:'#e0561c',pref:'press',tune:[-0.072,-0.04,-0.041,-0.033]},
 {k:'brui',nw:1,mv:0.66,n:'Bruiser',h:1.78,kg:95,mod:{fr:3,sp:-2,lg:-1},style:'Counter Tank',sh:'둥근 철모, 갈비뼈 같은 입마개, 주름관 허리, 장화 발',col:['#8f2a26','#2b2d31','#ff5a2a'],ac:'#c79a3a',pref:'counter',tune:[-0.02,-0.06,-0.06,-0.061]},
 {k:'rony',nw:1,mv:1.08,n:'Ronin',h:1.8,kg:57,mod:{jt:2,ai:1,fr:-2,tq:-1},style:'Submission',sh:'초승달 뿔 투구, 층층이 겹친 갑옷, 날 세운 어깨',col:['#d3dade','#17786f','#4af0e0'],ac:'#1d2a2e',pref:'ground',tune:[-0.001,-0.106,-0.035,-0.035]},
 {k:'goal',nw:1,mv:0.66,n:'Goalie',h:1.86,kg:95,mod:{fr:3,sp:-2,lg:-1},style:'Counter Tank',sh:'구멍 뚫린 가면, 네모난 큰 어깨, 네모난 주먹',col:['#e4e8ec','#2457b8','#c8f03a'],ac:'#1c2530',pref:'counter',tune:[-0.02,-0.06,-0.06,-0.061]},
 {k:'totm',nw:1,mv:0.95,n:'Totem',h:1.82,kg:61,mod:{cl:1,bt:1,tq:-2},style:'Endurance',sh:'뿔 달린 가면과 이빨, 가슴의 해 모양 조각, 붉은 주먹',col:['#7d8088','#3f4a86','#ff5a2a'],ac:'#8f2f2a',pref:'rest',tune:[0.007,0.015,0.003,0.009]},
 {k:'ampr',nw:1,mv:.84,n:'Amp',h:1.82,kg:84,mod:{bt:2,tq:1,cl:-2,sn:-1},style:'Pressure Puncher',sh:'가슴 가득한 스피커, 어깨 조명, 가시 팔찌, 등에 멘 기타',col:['#34373f','#7a66b0','#ff4a1f'],ac:'#c8b89a',pref:'press',tune:[-0.022,-0.043,-0.034,-0.04]},
 {k:'ranc',nw:1,mv:1.12,n:'Rancher',h:1.86,kg:70,mod:{ar:1,lg:1,fr:-1,bt:-1},style:'Out-Fighter',sh:'양옆이 말린 카우보이모자, 큰 허리띠 장식, 나팔바지 다리',col:['#2f7a45','#8a6a4a','#ff9a2a'],ac:'#b9a27c',pref:'out',tune:[0.023,0.035,0.022,0.018]},
 {k:'dive',nw:1,mv:0.76,n:'Diver',h:1.84,kg:90,mod:{tq:2,jt:1,sp:-2,bt:-1},style:'Power Wrestler',sh:'크고 둥근 물안경, 구리 주름통 허리, 굵은 팔',col:['#3d7a6c','#4a3a72','#ffb03a'],ac:'#c0743a',pref:'ground',tune:[-0.049,-0.07,-0.07,-0.083]},
 {k:'kage',nw:1,mv:1.35,n:'Kage',h:1.78,kg:35,mod:{sp:2,sn:1,fr:-2,tq:-1},style:'Speed Striker',sh:'뾰족한 삿갓, 어두운 얼굴에 빛나는 눈, 팔다리의 빛나는 고리',col:['#36414e','#5c6a78','#ffb21e'],ac:'#2f8dff',pref:'out',tune:[-0.004,0.009,0.012,0.005]},
 {k:'rhin',nw:1,mv:0.76,n:'Rhino',h:1.86,kg:90,mod:{tq:2,jt:1,sp:-2,bt:-1},style:'Power Wrestler',sh:'이마의 외뿔, 고리 동력로, 가시 박힌 둥근 주먹',col:['#2f5f8f','#23282e','#3ff0e0'],ac:'#c3cacf',pref:'ground',tune:[-0.049,-0.07,-0.07,-0.083]},
 {k:'trop',nw:1,mv:0.66,n:'Trooper',h:1.82,kg:95,mod:{fr:3,sp:-2,lg:-1},style:'Counter Tank',sh:'철모와 방독 입마개, 한쪽 어깨 경고 줄무늬, 구멍 뚫린 팔 덮개',col:['#4a5148','#8a5a38','#d8f03a'],ac:'#e0b020',pref:'counter',tune:[-0.02,-0.06,-0.06,-0.061]},
 {k:'ingo',nw:1,mv:1,n:'Ingot',h:1.8,kg:75,mod:{},style:'All-Rounder',sh:'금괴처럼 각진 머리, 촘촘한 못, 틈으로 비치는 푸른 빛',col:['#b08a2e','#5e4a1c','#3fc0ff'],ac:'#e0c060',pref:'press',tune:[-0.072,-0.04,-0.041,-0.033]},
 {k:'wing',nw:1,mv:1.24,n:'Skipper',h:1.84,kg:54,mod:{lg:2,sn:1,fr:-2,cl:-1},style:'Kick Specialist',sh:'양옆 날개 투구, 어깨 흡기구, 비스듬한 줄무늬, 둥근 큰 주먹',col:['#1f6f7a','#c9702a','#4aff8a'],ac:'#d8dde0',pref:'out',tune:[-0.036,-0.012,-0.017,-0.017]},
 {k:'stok',nw:1,mv:0.95,n:'Stoker',h:1.8,kg:61,mod:{cl:1,bt:1,tq:-2},style:'Endurance',sh:'동그란 눈의 방독면, 등에 선 안테나, 가슴의 불꽃 무늬, 손잡이 달린 팔뚝',col:['#e6d6ae','#c9602a','#3fc8ff'],ac:'#8f979c',pref:'rest',tune:[0.007,0.015,0.003,0.009]},
 {k:'crok',nw:1,mv:0.76,n:'Gator',h:1.86,kg:90,mod:{tq:2,jt:1,sp:-2,bt:-1},style:'Power Wrestler',sh:'길고 납작한 턱과 줄지은 이빨, 등에 선 비늘 가시, 굵은 꼬리',col:['#4d6b2c','#2c3326','#ff7a1a'],ac:'#d8c98a',pref:'ground',tune:[-0.049,-0.07,-0.07,-0.083]}];
const MYR=ROBOTS.filter(r=>r.mine&&!r.old),myR=()=>{const o=ROBOTS.filter(r=>r.old&&(r.k===S?.me?.r||S?.gar?.[r.k]));return o.length?[...MYR,...o]:MYR},MIG={"volt": "opti", "colo": "atls", "spark": "jett", "long": "falc", "velv": "luna", "pris": "musa", "anvi": "dozr", "nohd": "sona", "mant": "chee", "boil": "knig"};
/* 걸음 속도(m/s). 직접 조종할 때와 컴퓨터가 움직일 때 기본값이 다름 */
const walkV=(R,lg,hum)=>(hum?1.15+.05*lg:.95+.035*lg)*R.mv;

/* 기술: dmg 피해, bat 배터리, heat 열, jt 해금, rng 거리(p 펀치 k 킥 c 근접), pre 준비초, rec 회수초, w 기본 선택 비중 */
const TECH={
 jab:{n:'Jab',at:['head'],dmg:2.6,bat:2,heat:1,jt:1,limb:'arm',rng:'p',pre:.2,rec:.22,w:3,acc:.55},
 cross:{n:'Straight',at:['head'],dmg:8,bat:4,heat:3,jt:1,limb:'arm',rng:'p',pre:.28,rec:.32,w:2.2,acc:.2},
 hook:{n:'Hook',at:['head'],dmg:11,bat:6,heat:4,jt:1,limb:'arm',rng:'p',pre:.40,rec:.46,w:1.5,acc:0},
 upper:{n:'Upper',at:['head','body'],dmg:12,bat:6,heat:5,jt:2,limb:'arm',rng:'c',pre:.40,rec:.46,w:1.1,acc:0},
 calf:{n:'Low Kick',at:['leg'],dmg:7,bat:4,heat:3,jt:1,limb:'leg',rng:'k',pre:.32,rec:.4,w:1.6,acc:.3},
 body:{n:'Mid Kick',at:['body'],dmg:12,bat:7,heat:5,jt:3,limb:'leg',rng:'k',pre:.45,rec:.52,w:1.3,acc:.05},
 knee:{n:'Knee',at:['body','head'],dmg:13,bat:7,heat:5,jt:3,limb:'leg',rng:'c',pre:.34,rec:.42,w:.8,acc:.1},
 high:{n:'High Kick',at:['head'],dmg:20,bat:11,heat:9,jt:5,limb:'leg',rng:'k',pre:.56,rec:.64,w:.8,acc:-.45},
 elb:{n:'Elbow',at:['head'],dmg:11,bat:5,heat:4,jt:2,limb:'arm',rng:'c',pre:.32,rec:.38,w:.8,acc:.05},
 sback:{n:'Back Fist',at:['head'],dmg:16,bat:9,heat:7,jt:4,limb:'arm',rng:'p',pre:.54,rec:.58,w:.45,acc:-.3},
 skick:{n:'Spin Kick',at:['head','body'],dmg:23,bat:13,heat:10,jt:6,limb:'leg',rng:'k',pre:.66,rec:.70,w:.4,acc:-.5},
 slk:{n:'Spin Low Kick',at:['leg'],dmg:15,bat:9,heat:7,jt:4,limb:'leg',rng:'k',pre:.58,rec:.64,w:0,acc:-.3},
 double:{n:'Double Leg',g:1,bat:7,heat:4,jt:1,td:1,rng:'k',pre:.42,rec:.55,w:.8},
 single:{n:'Body Lock',g:1,bat:6,heat:4,jt:2,td:1,rng:'c',pre:.42,rec:.55,w:.7},
 pound:{n:'Ground & Pound',g:1,at:['head','body'],dmg:8,bat:4,heat:3,jt:1,limb:'arm',pre:.32,rec:.4,w:3},
 rnc:{n:'Rear Naked Choke',g:1,sub:1,aim:'Neck cable',bat:6,heat:4,jt:3,rate:1.2},
 guil:{n:'Guillotine',g:1,sub:1,aim:'Neck cable',bat:6,heat:4,jt:3,rate:.95},
 armb:{n:'Armbar',g:1,sub:1,aim:'Arm joint',bat:6,heat:4,jt:4,rate:1.05},
 tri:{n:'Triangle',g:1,sub:1,aim:'Neck, shoulder',bat:6,heat:4,jt:5,rate:1},
 heel:{n:'Heel Hook',g:1,sub:1,aim:'Knee, ankle',bat:6,heat:4,jt:6,rate:1.35}};
const TK=Object.keys(TECH);

/* 기술별로 노릴 수 있는 부위 */
const AIMB=.8,AIMH=1.2;
/* 직접 조종할 때 기술별 대기 시간(초). 잽과 밀어내기는 늘 가능. 왼손과 오른손은 따로 잼 */
/* 쉬지 않는 공격과, 다른 때리기 뒤에 모두 함께 쉬는 시간, 부스터 길이 */
/* 서서 치던 주먹은 바닥에서도 같은 주먹으로 */
const FAM=t=>({gjab:'jab',pound:'cross',pbot:'cross',elbow:'elb',belb:'elb'}[t]||t);
/* 펀치 두 가지. t: 걸리는 시간, d: 힘, b: 배터리, r: 상대가 읽을 확률에 더함 */
const PUN=[{n:'Normal',t:1,d:1,b:1,r:0},{n:'Quick',t:.7,d:.68,b:.8,r:-.05},{n:'Power',t:1.4,d:1.38,b:1.35,r:.06}];
/* Steps. V: 속도, P: 상대가 단계 사이에 쉬는 시간(경기 시간, 실제 0.3초), tw: 연타 한 번의 값(기본 속도 70% 와 같은 실제 시간 기준), wg/wp: 한 걸음과 멈춤,
   dm/dt: 내가 주는, 받는 피해, rst: 상대가 다음 공격까지 쉬는 시간, sg: 상대 필살기를 노리기 시작하는 남은 시간, bz: 상대가 부스터를 켜는 빠르기, rp/rd: 같은 기술 반복 감점과 읽힘, sb: 내 조르기 빠르기, idl: 내가 멈춰 있을 때 바닥에서 상대가 끼어들기까지 */
const STC={kv:.6,sv:.6,V:.5,P:.15,os:[3.6,1.4,5],oj:[1.2,5],nc:0,nx:0,gn:.1,up:.95,tw:.5/.7,wg:.25,wp:.15,dm:1.5,dt:.29,rst:0,rx:5,ru:.8,rk:1,rs:.8,kt:.2,km:1.6,sg:1.7,bz:1.6,rp:.24,rd:.3,sb:1,idl:.12,pf:1};
const QK={jab:1,calf:1,gjab:1},GCD=1.5,BZ=5,FCD={clinch:1,up:1,pass:1,press:1,sweep:1,stand:1,hug:1,push:1};
const CDT={double:3,single:3,pass:2.2,press:2.6,rnc:5,guil:5,armb:5,tri:5,heel:5};
/* 직접 누른 공격의 준비 시간(초). 상대 공격은 보고 막을 수 있게 느린 값을 그대로 둠 */
/* 내 공격의 준비와 회수: 상대(H.tele)와 비슷한 빠르기라 느린 속도에서도 같이 느려 보임 */const HPRE={jab:.19,cross:.26,hook:.35,upper:.35,elb:.29,calf:.29,body:.39,knee:.31,high:.48,sback:.47,skick:.57,slk:.50},HREC={jab:.18,cross:.24,hook:.32,upper:.33,elb:.27,calf:.29,body:.37,knee:.31,high:.48,sback:.46,skick:.54,slk:.49},CRIS=.25;
const GPK={gjab:{z:'head',mul:.36,slow:.72,acc:.25},pound:{z:'head',mul:1},elbow:{z:'head',mul:1.5,slow:1.45,acc:-.4,elbow:1},pbody:{z:'body',mul:1.15,slow:1.1},pbot:{z:'head',mul:.65},belb:{z:'head',mul:.9,slow:1.3,acc:-.2,elbow:1}};
const HITP={jab:['head','body','al','ar'],cross:['head','body','al','ar'],hook:['head','body','al','ar'],upper:['head','body','al','ar'],calf:['ll','lr'],slk:['ll','lr'],body:['body'],knee:['body','head'],high:['head','body','al','ar'],elb:['head','body','al','ar'],sback:['head','body','al','ar'],skick:['head','body','al','ar'],gjab:['head','body','al','ar'],belb:['head','body'],pound:['head','body','al','ar'],elbow:['head','body','al','ar']};
const zoneOf=k=>k==='head'||k==='body'?k:k[0]==='a'?'arm':'leg';
const DEF={
 guard:{n:'High Guard',vs:['hook','cross','high','elb','sback','skick'],e:'-70% damage',bad:['calf','body','knee']},
 parry:{n:'Parry',vs:['jab','cross'],e:'Counter: Straight',bad:['hook']},
 slip:{n:'Slip',vs:['jab','cross','hook','sback'],e:'Counter: Hook',bad:['knee','upper']},
 back:{n:'Backstep',vs:['upper','high','elb','sback','skick'],e:'No damage, +power',bad:[]},
 check:{n:'Leg Check',vs:['calf'],e:'Hurts their leg',bad:['jab','cross','hook']},
 catch:{n:'Kick Catch',vs:['body'],e:'Into takedown',bad:[]},
 frame:{n:'Clinch Escape',vs:['knee','clinch'],e:'Resets range',bad:[]},
 sprawl:{n:'Sprawl',vs:['double','single'],e:'Takes top',bad:[]},
 under:{n:'Underhook',vs:['single'],e:'Stays standing',bad:[]},
 cguard:{n:'Closed Guard',vs:['pound'],e:'-60% damage',bad:[]},
 hands:{n:'Hand Fight',vs:['rnc','guil'],e:'Slows choke',bad:[]},
 stack:{n:'Stack Out',vs:['armb','tri'],e:'Escape to top',bad:[]},
 kneeout:{n:'Knee Roll',vs:['heel'],e:'Frees leg',bad:[]},
 bridge:{n:'Bridge',vs:['pound','mount'],e:'Sweep or stand',bad:[]}};
const DK=Object.keys(DEF);

/* 작전: int 공격 간격, dist 선호 거리, w 기술 비중, def 수비 보정, dmg 피해, ctr 반격 */
const TAC={
 press:{n:'Pressure',d:'Close combos. Weak to Counter',int:.8,dist:.95,def:.1,dmg:1.1,ctr:1,rest:1,
  w:{jab:1.1,cross:1.3,hook:1.5,upper:1.7,calf:.7,body:.9,high:.7,double:.5,single:.7,clinch:1.3}},
 counter:{n:'Counter',d:'Wait and punish. Beats Pressure',int:1.32,dist:1.2,def:.1,dmg:1,ctr:1.15,rest:1.1,
  w:{jab:1,cross:1.4,hook:1,upper:1,calf:1,body:.9,high:.8,double:.4,single:.4,clinch:.4}},
 out:{n:'Outfight',d:'Long jabs and kicks. Beats takedowns',int:1,dist:1.5,def:.16,dmg:1.03,ctr:1,rest:1.05,
  w:{jab:1.5,cross:.8,hook:.4,upper:.2,calf:1.8,body:1.6,high:1.5,double:.15,single:.15,clinch:.1}},
 ground:{n:'Ground',d:'Take down and control. Beats kickers',int:.92,dist:1.05,def:.14,dmg:1.05,ctr:1,rest:1,
  w:{jab:.9,cross:.7,hook:.5,upper:.5,calf:.5,body:.3,high:.2,double:4.2,single:3.2,clinch:2.2}},
 rest:{n:'Recover',d:'Defend, restore power and heat',int:1.75,dist:1.65,def:.34,dmg:.95,ctr:1.1,rest:1.9,
  w:{jab:1.5,cross:.8,hook:.4,upper:.3,calf:1.2,body:.7,high:.3,double:.3,single:.3,clinch:.5}}};
for(const k in TAC){const w=TAC[k].w;w.elb=w.upper;w.sback=w.hook;w.skick=w.high}
const TACK=Object.keys(TAC);
/* 상성: 앞이 뒤에게 유리 */
const BEATS={counter:'press',out:'ground',ground:'counter',press:'rest',rest:'out'};
const COUNTER_OF=Object.fromEntries(Object.entries(BEATS).map(([a,b])=>[b,a]));

const ZONES={head:'Head',body:'Body',leg:'Legs'};
const LIMBS={head:'Head',body:'Body',al:'L Arm',ar:'R Arm',ll:'L Leg',lr:'R Leg'};
const STAGE={guard:'Guard',half:'Half Guard',side:'Side',mount:'Mount',back:'Back'};
const STK=Object.keys(STAGE);

const STYLES={
 box:{n:'Boxer',pref:'press',up:['ar','sp'],dn:['jt','lg'],bias:{jab:1.4,cross:1.5,hook:2.1,upper:1.9,sback:1.8,elb:1.3,calf:.6,body:.6,double:.5,single:.5}},
 kick:{n:'Kickboxer',pref:'out',up:['lg','sp'],dn:['jt','fr'],bias:{calf:1.9,body:3,high:7,knee:2.2,skick:12,jab:.55,cross:.5,hook:.5,upper:.6,elb:.6,sback:1}},
 wres:{n:'Wrestler',pref:'ground',up:['tq','lg'],dn:['ar','cl'],bias:{double:5,single:4,clinch:3.4,pound:1.4,jab:.8,hook:1.2}},
 subm:{n:'Submission Ace',pref:'ground',up:['jt','ai'],dn:['fr','tq'],bias:{single:7,double:6,clinch:5,calf:1.3,knee:1.3}},
 coun:{n:'Counter',pref:'counter',up:['sn','ai'],dn:['bt','tq'],bias:{cross:1.1,hook:1.6,upper:1.5,elb:1.5,sback:2,body:1.3}},
 tank:{n:'Tank',pref:'press',up:['fr','bt'],dn:['sp','sn'],bias:{hook:2,upper:2,clinch:2,elb:1.7,knee:1.6,jab:.7,body:1.3}}};

const BOSSES={
 50:{n:'Rustking',nick:'King of Scrap',st:'tank',r:'anvi',col:['#8a4b22','#3b2a20','#ff7a1a'],d:'Old heavy armor',weak:{calf:1.8},wk:'low kicks',tip:'calf'},
 25:{n:'Mirror',nick:'Your Reflection',st:'coun',r:'pris',col:['#cfd8e0','#7d8a96','#ffffff'],d:'Copies your favorite moves',mirror:1,wk:'predictable, block and counter',tip:null},
 10:{n:'Hydra',nick:'Six-Foot Arms',st:'box',r:'long',col:['#1f6b4a','#0f2a22','#8dff5a'],arm:10,d:'Extremely long arms',weak:{armb:1.7},wk:'armbars',tip:'armb'},
 5:{n:'Blackout',nick:'Power Cut',st:'subm',r:'nohd',col:['#15161a','#2c2e36','#ff2e4d'],d:'Drains battery with body shots, chokes',drain:1,bias:{body:2.2,knee:1.8},wk:'weak frame, big hits',tip:'hook'},
 3:{n:'Tempest',nick:'Spinning Storm',st:'kick',r:'long',col:['#2b4fd0','#dfe8ff','#59f0ff'],d:'Spinning kick combos',spin:1,bias:{skick:6,sback:3,high:1.8,body:1.4},wk:'counter after missed kicks',tip:'cross'},
 1:{n:'Zero',nick:'Champion',st:'coun',r:'volt',col:['#f2f0ea','#0c0c0f','#ff3b1f'],d:'Changes style every round',shift:1,wk:'slow defense 5s after style change',tip:null}};

/* ===== 경기 계산 (화면과 분리, 시드 고정 가능) ===== */
const clamp=(v,a,b)=>v<a?a:v>b?b:v, sig=x=>1/(1+Math.exp(-x));
function RNG(a){a|=0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const avgG=g=>PK.reduce((s,k)=>s+g[k],0)/10,xl=(g,k)=>g[k]??Math.round(avgG(g)*10)/10;
/* 밸런스 상수 */
const K={dmg:1.03,tq:.025,fr:.034,acc:.025,evd:.018,sp:.026,bat:.085,heat:.085,td:.042,sub:.034,kd:.84,subRate:1.0,ai:.03,edge:.12};
const BST={mul:2.4,fill:1.5,bat:9,heat:9};
/* 필살기: 서서 Boost 를 누르면 바로 나감. t 바탕 기술, s 쓰는 쪽, z 부위(aim 이면 고른 부위), pr 준비초, rc 회수초, d 맞는 순간 거리 */
const SIG={
 opti:{n:'Triple Nova',t:'skick',s:'r',z:'head',pr:1.0,rc:.6,d:1.12,ko:'왼손, 오른손을 번개처럼 치고 뛰어올라 한 바퀴 돌려차기'},
 atls:{n:'Gyro Lariat',t:'sback',s:'r',z:'head',pr:.95,rc:.6,d:1.02,ko:'360도 관절로 팽이처럼 두 바퀴 돌며 팔로 후려치기'},
 pist:{n:'Pile Bunker',t:'cross',s:'r',z:'body',aim:1,pr:1.0,rc:.65,d:1.0,ko:'유압을 세 번 채운 주먹을 박고, 한 번 더 밀어 넣기'},
 hamr:{n:'Titan Drop',t:'hook',s:'r',z:'head',pr:.95,rc:.65,d:.95,ko:'높이 뛰어올라 두 주먹을 모아 머리로 내리찍기'},
 jade:{n:'Core Blast',t:'cross',s:'r',z:'body',aim:1,pr:1.1,rc:.65,d:.95,ko:'가슴 동력로의 빛을 두 손에 모아 한꺼번에 터뜨리기'},
 shrf:{n:'Six Shooter',t:'cross',s:'r',z:'head',aim:1,pr:1.25,rc:.55,d:1.0,ko:'총을 뽑듯 손을 내렸다가 주먹 여섯 발을 연달아 쏘기'},
 chro:{n:'Phantom Dash',t:'hook',s:'r',z:'head',aim:1,pr:1.0,rc:.55,d:.95,ko:'잔상을 남기며 좌우로 미끄러지다 파고들어 훅'},
 furn:{n:'Magma Upper',t:'upper',s:'r',z:'head',pr:1.0,rc:.7,d:.88,ko:'바닥까지 웅크려 주먹을 달군 뒤 솟아오르며 올려 치기'},
 onyx:{n:'Viper Drill',t:'body',s:'r',z:'body',pr:1.0,rc:.7,d:1.12,ko:'몸을 눕혀 뛰어들며 드릴처럼 두 바퀴 돌아 두 발로 뚫기'},
 skul:{n:'Skull Splitter',t:'high',s:'r',z:'head',pr:1.0,rc:.7,d:1.05,ko:'앞으로 공중제비를 돌며 뒤꿈치로 정수리 내려찍기'}};
/* 상대 로봇. 보고 막을 수 있게 준비가 더 긺. av: 피하는 법 */
Object.assign(SIG,{
 volt:{n:'Thunder Knee',t:'knee',s:'r',z:'head',pr:1.25,rc:.7,d:.92,ko:'두 주먹을 부딪쳐 전기를 일으킨 뒤 달려들어 뛰며 무릎 찍기',av:'Guard로 막기. 숙이면 그대로 맞음'},
 spark:{n:'Breaker Spin',t:'skick',s:'r',z:'head',pr:1.25,rc:.7,d:1.02,ko:'물구나무로 서서 헬리콥터처럼 돌며 두 다리로 후려치기',av:'Guard로 막거나 Duck으로 숙이기'},
 long:{n:'Horn Rush',bk:1.85,t:'cross',s:'r',z:'body',pr:1.35,rc:.7,d:.92,ko:'황소처럼 발을 구르고 돌진해 긴 두 팔로 들이받기',av:'Guard로 막거나 Back으로 물러나 피하기'},
 colo:{n:'Avalanche Press',bk:1.85,t:'hook',s:'r',z:'head',pr:1.35,rc:.75,d:.98,ko:'몸을 던져 날아올라 온몸으로 덮치기',av:'Guard로 막거나 Duck으로 숙이기'},
 velv:{n:'Waltz Clap',t:'hook',s:'r',z:'head',pr:1.3,rc:.65,d:.88,ko:'춤추듯 두 바퀴 돌고 양 손바닥으로 머리를 짝 치기',av:'Guard로 막거나 Duck으로 숙이기'},
 pris:{n:'Prism Wheel',t:'high',s:'r',z:'head',pr:1.3,rc:.7,d:1.02,ko:'옆으로 재주를 넘으며 다리를 크게 돌려 내려차기',av:'Guard로 막거나 Duck으로 숙이기'},
 anvi:{n:'Cannonball',bk:1.85,t:'upper',s:'r',z:'body',pr:1.4,rc:.7,d:.88,ko:'몸을 공처럼 말아 굴러 와 튀어 오르며 두 주먹 올려 치기',av:'Guard로 막기. 숙이면 그대로 맞음'},
 nohd:{n:'Possum Kick',t:'high',s:'r',z:'head',pr:1.4,rc:.75,d:.95,ko:'뒤로 쓰러진 척하다가 두 발을 솟구쳐 턱 차기',av:'Guard로 막거나 Duck으로 숙이기'},
 mant:{n:'Reaper Cross',t:'hook',s:'r',z:'head',pr:1.25,rc:.65,d:.95,ko:'사마귀처럼 두 팔을 들고 노려보다 뛰어들어 엇갈려 베기',av:'Guard로 막거나 Duck으로 숙이기'},
 boil:{n:'Locomotive',bk:1.85,t:'cross',s:'r',z:'body',pr:1.45,rc:.7,d:.92,ko:'증기를 뿜고 두 팔을 기차 바퀴처럼 돌리며 밀고 들어와 두 주먹 치기',av:'Guard로 막거나 Back으로 물러나 피하기'}});
{const N={capt:['volt','Air Strike','두 주먹을 맞부딪쳐 신호를 보내고 뛰어올라 무릎 찍기'],
 gour:['colo','Harvest Fall','몸을 던져 날아올라 온몸으로 덮치기'],
 jack:['spark','Sand Twister','물구나무로 모래바람처럼 돌며 두 다리로 후려치기'],
 scor:['mant','Venom Cross','두 팔을 집게처럼 들고 노려보다 뛰어들어 엇갈려 치기'],
 turb:['boil','Turbo Train','두 팔을 터빈처럼 돌리며 밀고 들어와 두 주먹 치기'],
 glad:['pris','Arena Wheel','옆으로 재주를 넘으며 다리를 크게 돌려 내려차기'],
 brui:['anvi','Wrecking Roll','몸을 공처럼 말아 굴러 와 튀어 오르며 두 주먹 올려 치기'],
 rony:['mant','Twin Blades','두 팔을 칼처럼 들고 뛰어들어 엇갈려 베기'],
 goal:['long','Ice Charge','빙판을 가르듯 발을 구르고 돌진해 두 팔로 들이받기'],
 totm:['velv','Spirit Clap','춤추듯 두 바퀴 돌고 양 손바닥으로 머리를 짝 치기'],
 ampr:['nohd','Stage Dive','뒤로 쓰러진 척하다가 두 발을 솟구쳐 턱 차기'],
 ranc:['long','Rodeo Rush','발을 구르고 돌진해 긴 두 팔로 들이받기'],
 dive:['colo','Deep Drop','몸을 던져 날아올라 온몸으로 덮치기'],
 kage:['spark','Shadow Spin','물구나무로 그림자처럼 돌며 두 다리로 후려치기'],
 rhin:['long','Rhino Rush','뿔을 앞세우고 돌진해 두 팔로 들이받기'],
 trop:['boil','Tank Push','두 팔을 바퀴처럼 돌리며 밀고 들어와 두 주먹 치기'],
 ingo:['pris','Gold Wheel','옆으로 재주를 넘으며 다리를 크게 돌려 내려차기'],
 wing:['volt','Gale Knee','달려들어 바람처럼 뛰어오르며 무릎 찍기'],
 stok:['anvi','Fire Ball','몸을 공처럼 말아 굴러 와 튀어 오르며 두 주먹 올려 치기'],
 crok:['anvi','Death Roll','몸을 말아 빙글빙글 굴러 와 튀어 오르며 두 주먹 올려 치기']};for(const k in N){const[m,n,ko]=N[k];SIG[k]={...SIG[m],m,n,ko}}}
for(const[k,m,n]of[['jett','chro','Jet Rush'],['falc','skul','Talon Dive'],['luna','onyx','Moon Drill'],['musa','opti','Blade Storm'],['dozr','pist','Dozer Punch'],['sona','atls','Sonar Spin'],['chee','opti','Cheetah Rush'],['knig','hamr','Royal Smash']])SIG[k]={...SIG[m],m,n};
const T8=150,KO_T=10,WEAKQ=.35,STOP={n:5,d:16};
const HP={head:160,body:135,al:85,ar:85,ll:88,lr:88};

/* 직접 조종 상수: tele 상대 준비동작 늘림, dmg 피해 보정 */
const H={tele:1.3,dmg:0.2,gd:1,idle:1.5,ai:[0.25,0.37,0.62],cost:0.42,pun:2.5,kic:2.05,opp:[2.27,2.05,1.03],stg:0.035,kd:0.055,rub:1,mo:2.2,nh:1.5,pg:.5,esc:10,end:[0.65,0.25,0.08],moa:2.4,mda:0.6,md:0.55,def:0.3,
 /* v52. lv: 순위(1,5,10,30,60,80위)별 상대 타격 힘, win: 완벽 막기 창, dk: 숙이기 배터리와 다시 숙일 때까지, gb: 막을 때 배터리, rp: 같은 기술 반복 감점, cb: 이어치기 보너스, rd: 라운드마다 힘 */
 lv:[4.8,4.4,3.4,3.25,2.85,1.25],win:[.2,.008,.011],dk:[2.5,.8],gb:[2,.45],grd:.36,rp:.1,cb:.11,read:.16,rds:.74,pc:[.6,.84,.88,1.06,1.38,1.52],fx:.56,fxl:.55,kdo:.63,ko:9.4,fk:.6,sg:7,chip:.1,chg:.8,gdt:4,op:[.95,.97],jf:.08,cap:[.32,.4,.5,.2],escb:[.3,.8],gap:.15,gpt:.09,dge:[.6,1.1,.45],aimh:.98,aimb:.8};
/* 직접 조종할 때 처음부터 쓰는 기술 */
const FREE=['body','high','knee','upper','elb','sback','skick','slk','guil','rnc','armb','tri','heel'];
class Fighter{
 constructor(sp,i){
  this.i=i;this.sp=sp;const R=ROBOTS.find(r=>r.k===sp.r);this.R=R;this.st=STYLES[sp.st]||null;
  this.e={};for(const k of PK)this.e[k]=sp.g[k]+(R.mod[k]||0);
  this.la=(sp.arm||0)/100;this.ll=(sp.leg||0)/100;{const u=R.tune;if(Array.isArray(u)){const q=clamp((avgG(sp.g)-1)/3,0,2.999),i=Math.floor(q);this.tune=u[i]+(u[i+1]-u[i])*(q-i)}else this.tune=u||0}
  this.nohead=!!R.nh;
  this.max={};this.hp={};for(const k in HP)this.max[k]=this.hp[k]=HP[k];
  this.bmax=100*Math.exp(K.bat*.5*(this.e.bt-(this.e.tq+this.e.sp)/2));this.bat=this.bmax;
  this.heat=0;this.bal=100;this.hot=0;this.over=false;
  this.x=i?1.6:-1.6;this.z=0;this.next=.6;this.tac=sp.tac||(this.st?this.st.pref:R.pref);this.tacAt=-9;this.pend=null;
  this.bst=25;this.arm=0;this.aim='any';this.order=null;this.fdef=null;this.force=null;this.plan=null;
  this.auto=sp.auto!==false;this.autoAt=3;this.seen={};this.cards=sp.cards||[];this.cd={};
  this.downs=0;this.low=false;this.headoff=false;this.combo=0;
  this.s={att:0,land:0,dmg:0,td:0,tda:0,kd:0,ctrl:0,suba:0,zone:{head:0,body:0,arm:0,leg:0},use:{},def:{},taken:0,tact:{},whiff:0,slipfall:0,hotT:0,lowT:0};
  this.rs={dmg:0,kd:0,ctrl:0};
  this.hum=!!sp.human;if(this.hum){this.auto=false;this.tac='out'}this.stick=null;this.blk=false;this.crh=false;this.blkAt=-9;this.blkOk=true;this.inp=-9;this.buf=null;this.dg=null;this.ctrT=-9;this.ch=0;this.chT=-9;this.rep=0;this.last='';this.hug=0;this.styl='rest';this.win=.17+.013*this.e.ai;
  this.react=clamp(1.2-(this.e.ai-1)*(1/9),.2,1.3);
 }
 can(t){const T=TECH[t];if(!T)return true;if(!this.free&&Math.max(1,this.e.jt)<T.jt&&!(this.hum&&FREE.includes(t))&&!(this.sp.st==='kick'&&(t==='high'||t==='body')))return false;
  if(T.limb==='arm'&&this.hp.al<=0&&this.hp.ar<=0)return false;return true}
 legs(){return .5+.5*Math.min(1,(this.hp.ll/this.max.ll+this.hp.lr/this.max.lr)/2+.25)}
 mult(){let m=1;if(this.low)m*=.6;if(this.heat>80)m*=1-.35*clamp((this.heat-80)/20,0,1);return m}
}

class Match{
 constructor(a,b,o={}){
  this.o=o;this.r=RNG(o.seed??(Math.random()*2**31));this.f=[new Fighter(a,0),new Fighter(b,1)];
  this.rounds=o.rounds||3;this.len=o.len||60;this.round=1;this.t=0;this.rt=0;this.ex=null;this.g=null;this.sub=null;this.count=null;
  this.state='fight';this.cards=[];this.ev=[];this.res=null;this.idle=0;this.hm=!!this.f[0].hum;this.bg=null;this.f.forEach(f=>this.mkPlan(f));
  if(this.hm&&!o.train)this.f.forEach(f=>f.tune+=H.gpt*this.gapOf(f));this.f[1].mirrorTac=o.mirrorTac;if(this.hm)this.f[0].win=o.train&&o.train.mode!=='spar'?.24:clamp(H.win[0]+H.win[1]*this.f[0].e.ai-H.win[2]*this.f[1].e.ai,.09,.26);
  if(o.train)this.f[0].free=true;
 }
 emit(k,d={}){if(this.ev.length>400)this.ev.shift();this.ev.push({k,t:this.t,...d})}
 R(a,b){return a+this.r()*(b-a)}
 pick(o){let s=0;for(const k in o)s+=o[k];let x=this.r()*s;for(const k in o){x-=o[k];if(x<=0)return k}return Object.keys(o)[0]}
 dist(){const[a,b]=this.f;return Math.hypot(a.x-b.x,a.z-b.z)}
 edge(A,D){if(A.hum||D.hum)return 0;let v=0;if(BEATS[A.tac]===D.tac)v+=K.edge;if(BEATS[D.tac]===A.tac)v-=K.edge;return v}
 /* --- 지시 --- */
 setTac(i,t,free){const f=this.f[i];if(!TAC[t]||t===f.tac&&!f.pend)return false;if(!free&&this.t-f.tacAt<5)return false;f.tacAt=this.t;f.pend={t,at:this.t+f.react};return true}
 setAim(i,z){this.f[i].aim=z}
 card(i,t){const f=this.f[i];if((f.cd[t]||0)>this.t||!f.can(t))return false;f.order={t,at:this.t+f.react,till:this.t+f.react+9};f.cd[t]=this.t+9+(TECH[t].dmg||12)*.5;this.emit('order',{a:i,tech:t});return true}
 forceDef(i,d){this.f[i].fdef={d,till:this.t+6}}
 forceCounter(i){const f=this.f[i];f.ctrBoost=this.t+6}
 /* --- 직접 조종 --- */
 /* 오토 타겟: 많이 상한 곳, 공격하느라 비운 곳을 고르고, 같은 곳만 때려서 읽히면 다른 곳으로 */
 openPart(A,L){const D=this.f[1-A.i],x=this.ex,W={head:H.op[0],body:H.op[1],al:.62,ar:.62,ll:.56,lr:.56};let b=null,bs=-9;for(const k of L||Object.keys(W)){if(!(D.hp[k]>0)||k==='head'&&D.nohead||this.g&&k[0]==='l')continue;const q=D.hp[k]/D.max[k];let s=W[k]+(1-q)*.75+(q<WEAKQ?.3:0);if(x&&x.a===D.i&&x.type==='atk'){const lg=TECH[x.tech]?.limb==='leg';s+=k==='head'?(lg?0:.16):k==='body'?(lg?.16:.05):0}if(A.lastP===k)s-=Math.min(.4,(A.same||0)*.1);if(k===A.openK)s+=.08;if(s>bs){bs=s;b=k}}return b}
 /* 오토 거리: 주먹과 킥이 모두 바로 닿는 거리. 이동 단추를 놓고 1초 지나면 다시 맞춤 */
 reach(f){return Math.max(.96,this.range(f,'cross')*.94)}
 isAuto(){return false}
 /* 기본 자세는 가드: 공격, 이동 입력이 없어도 두 손이 올라가 있어 절반쯤은 막음. Guard 를 누르면 확실히 막음 */
 pgd(f){return !this.o.train&&f.hum&&!f.blk&&!f.hot&&!f.buf&&!f.chase&&!((f.stag||0)>this.t)&&!this.count&&!this.sub&&!(this.g&&this.g.top===f.i)&&![this.ex,this.bg].some(e=>e&&e.a===f.i&&this.t<e.te)}
 /* ===== 바닥에서 흔들어 빠져나오기 =====
    왼쪽, 오른쪽을 번갈아 흔들면 게이지가 참. 반쯤 차면 나쁜 자세에서 빠지고, 다 차면 일어섬. 흔드는 동안은 가드가 느슨함 */
 shake(i,d){const f=this.f[i],g=this.g;if(this.res)return 0;f.inp=this.t;if(this.stm&&!this.sub&&!this.count&&this.g&&this.ex&&this.ex.a===i&&this.ex.hd&&d!==f.shD){f.shD=d;f.shT=this.t;return this.stPress(f,'shake')?1:0}const was=f.shD,dt=this.t-(f.shT??-9);if(this.sub||this.count){if(d!==was||dt>.3){f.shD=d;f.shT=this.t;this.tap(f)}return 1}
  if(!g||g.top===i||dt<.12*(this.stm?STC.tw:1))return 0;f.shD=d;f.shT=this.t;return this.escAdd(i,1)}
 /* 탈출 게이지: 가득 차면 반드시 빠져나옴 */
 escAdd(i,w){const f=this.f[i],g=this.g;if(!g||g.top===i||this.sub||this.res||this.t-(f.escT??-9)<.1*(this.stm?STC.tw:1))return 0;if(this.stm)w*=STC.tw;f.escT=this.t;const T=this.f[g.top],lv=STK.indexOf(g.st),adv=K.td*(f.e.jt*.5+f.e.sn*.3+f.e.lg*.2-T.e.jt*.4-T.e.tq*.4-T.e.ai*.2)+f.tune-T.tune;
  f.bat=Math.max(0,f.bat-.3);f.esc=Math.min(100,(f.esc||0)+w*clamp(H.esc*Math.exp(.5*adv),6,12)*(H.escb[0]+H.escb[1]*f.bat/f.bmax)*(1-.07*lv)*(f.low?.7:1)*(g.stun>this.t?.4:1));
  if(this.ex&&this.ex.a===i&&this.ex.ok)return 1;
  if(f.esc>=100){f.esc=0;f.buf=null;f.q=[];f.s.def.bridge=(f.s.def.bridge||0)+1;this.gAct(f,'bridge',.7,()=>{this.ex=null;this.emit('scr',{a:i});this.toStand(i,'Scramble')},{ok:true,def:'bridge'});return 2}
  if(f.esc>=50&&lv>=2&&!f.escH){f.escH=1;this.gAct(f,'bridge',.55,()=>{this.setPos('half');this.emit('scr',{a:i,half:1})},{ok:true,def:'bridge'})}
  return 1}
 setStick(i,x,y){const f=this.f[i];if(Math.hypot(x,y)<.22){if(f.stick)f.stT=this.t;f.stick=null;f.fl=0;return}f.inp=this.t;f.stick={x,y};
  if(f.blk&&!f.fl&&Math.hypot(x,y)>.6&&(!f.dg||this.t-f.dg.t>.65)){f.fl=1;f.dg={d:x<-.5?'back':'slip',s:y<0?-1:1,t:this.t};f.bat=Math.max(0,f.bat-1);this.emit('dodge',{a:i,d:f.dg.d})}}
 /* 피하기: slip 은 좌우로 흔들기, back 은 실제로 물러나며 피하기. 잠깐 뒤 다시 할 수 있고 배터리를 씀 */
 dodge(i,d){const f=this.f[i];if(this.stm&&f.hum){if(this.stRel(f))return true;this.stLow(f);this.stCut()}if(this.g||this.cl||this.sub||this.count||this.res||this.state!=='fight'||f.hot||(f.stag||0)>this.t||f.dg&&this.t-f.dg.t<H.dge[2]||[this.ex,this.bg].some(e=>e&&e.a===i&&!e.done))return false;
  const s=f.dg?-f.dg.s:1;f.dg={d,s,t:this.t,mv:1,no:d==='back'&&f.caged};f.inp=this.t;f.chase=null;f.bat=Math.max(0,f.bat-(d==='back'?H.dge[1]:H.dge[0]));f.next=Math.max(f.next,this.t+(d==='back'?.25:.1));if(d==='back')f.stT=this.t;this.emit('dodge',{a:i,d});return true}
 /* 누르고 있는 동안 좌우로 번갈아 흔듦 */
 setWv(i,on){const f=this.f[i];if(this.stm&&f.hum){if(on&&!this.stRel(f)){this.stLow(f);this.stCut();this.dodge(i,'slip')}return}f.wv=!!on;if(on)this.dodge(i,'slip')}
 special(i){const f=this.f[i];return this.bz(f)?this.boost(i):false}
 dgStep(dt){for(const f of this.f){if(f.wv&&f.hum&&!this.stm)this.dodge(f.i,'slip');const q=f.dg;if(!q||!q.mv||this.stm&&(q.hl||q.rl)||q.d!=='back'||this.t-q.t>.42||this.g||this.cl)continue;const D=this.f[1-f.i],x=f.x-D.x,z=f.z-D.z,d=Math.hypot(x,z)||.01,v=(this.stm?3:1.5)*f.legs()*dt;f.x+=x/d*v;f.z+=z/d*v;const r=Math.hypot(f.x,f.z);f.caged=r>2.75;if(r>3.05){f.x*=3.05/r;f.z*=3.05/r}}}
 setBlk(i,on,low=0){const f=this.f[i];low=!!(on&&low);if(this.stm&&f.hum)return this.stBlk(f,on,low);if(on===f.blk&&low===f.crh)return;f.inp=this.t;f.crh=low;if(low)this.antiDuck(f,this.f[1-i]);if(on){f.blkOk=this.t-f.blkAt>.5;f.blkAt=this.t;f.fl=0;if(this.sub&&this.sub.a===i||this.count)this.tap(f)}f.blk=on}
/* 숙이는 것을 본 상대: 머리로 오던 공격을 멈추고 어퍼컷이나 니킥으로 바꿈. 똑똑할수록 자주 */
 antiDuck(f,A){if(!this.hm||this.gcT(A,'upper')>0||A.hum||this.g||this.cl||this.sub||this.count||this.o.train&&this.o.train.mode!=='spar'||A.hot||(A.stag||0)>this.t)return;const e=[this.ex,this.bg].find(e=>e&&e.a===A.i&&!e.done);if(this.r()>.34+.004*A.e.ai)return;
  if(e){if(e.type!=='atk'||e.zone!=='head'||e.sig||e.boost||['upper','knee'].includes(e.tech)||(this.t-e.t0)/(e.ti-e.t0)>.75)return;this.drop(A.i)}else if(this.t<A.next-.35)return;
  const t=A.can('knee')&&A.hp.ll>0&&A.hp.lr>0&&this.r()<.4?'knee':'upper';if(this.dist()>this.range(A,t)+.3){A.force={t,b:.2};A.next=Math.min(A.next,this.t+.05);return}
  const o=this.ex;this.attack(A,t,{});const n=[this.ex,this.bg].find(x=>x&&x!==o&&x.a===A.i&&!x.done);if(n&&!n.sig){n.ti=this.t+.44;n.te=n.ti+.4;n.sw=1;if(!QK[n.tech])this.gc(A,n.ti)}}
 /* 부스터: 게이지가 다 차면 다음 공격 한 번이 초강타 */
 boost(i){const f=this.f[i];if(this.sub||this.res)return false;f.inp=this.t;if(this.bz(f)){if(!f.sgL||!this.sgOk(f))return false;f.sgW=this.t+1.5;this.trySig(f);return true}if(f.bst<100)return false;f.bst=0;f.fz=this.t+(this.stm?BZ*STC.V:BZ);f.sgL=1;f.gcd=0;f.cd={};f.s.boost=(f.s.boost||0)+1;this.emit('boost',{a:i,on:true});return true}
 /* 상대도 게이지가 차면 싸우는 거리에서 켬 */
 bzAI(f,dt){const D=this.f[0];if(f.bst<100||f.hum||this.o.train||this.state!=='fight'||this.res||this.sub||this.count||f.hot||(f.stag||0)>this.t||this.dist()>2.2||this.r()>dt*(this.stm?STC.bz:1.6))return;this.boost(f.i)}
 /* 필살기를 쓸 수 있는 때인지: 서 있고, 쓸 팔이나 다리가 있어야 함 */
 sgSide(f){const g=SIG[f.sp?.r],l=g&&(TECH[g.t].limb==='leg'?'l':'a');return!g?null:f.hp[l+g.s]>0?g.s:f.hp[l+(g.s==='r'?'l':'r')]>0?(g.s==='r'?'l':'r'):null}
 sgOk(f){return this.hm&&(f.i===1||f.hum)&&!this.g&&!this.cl&&!this.sub&&!!this.sgSide(f)&&(TECH[SIG[f.sp.r].t].limb==='arm'||f.hp.ll>0&&f.hp.lr>0)}
 /* 상대: 부스터가 찼을 때 공격하려던 순간에 씀. 내가 치는 중이거나 넘어졌거나 휘청일 때는 안 씀 */
 sgAI(f){const D=this.f[0];if(!this.bz(f)||!f.sgL||!this.o.train?.sg&&f.fz-this.t>(this.stm?STC.sg:3.2)||this.o.train&&this.o.train.mode!=='spar'&&!this.o.train.sg||!this.sgOk(f)||this.count||(D.stag||0)>this.t||f.hot||this.dist()>2.4||[this.ex,this.bg].some(e=>e&&!e.done&&!(this.stm&&e.a===0&&e.hd))||!this.o.train?.sg&&this.r()>.7)return false;const g=SIG[f.sp.r];f.sgL=0;f.force=null;f.chase=null;this.ex=this.bg=null;
  this.attack(f,g.t,{side:this.sgSide(f),sg:1});const e=this.ex;e.sig=g.m||f.sp.r;e.sn=g.n;e.ctr=false;const z=D.nohead&&g.z==='head'?'chest':g.z;e.zone=z;e.tp=z==='chest'?null:z;e.ti=this.t+g.pr;e.te=e.ti+g.rc;e.dd=g.d;e.pw*=H.sg*.7/TECH[g.t].dmg*(D.crh?.8:1);this.bzEnd(f,e);return true}
 bzEnd(f,e){f.fz=0;f.bst=0;this.gc(f,e.ti)}
 trySig(f){if(!this.sgOk(f)||!f.sgL||!this.bz(f)){f.sgW=0;return}const x=this.ex,D=this.f[1];if(this.count||this.res||this.state!=='fight'||f.hot||(f.stag||0)>this.t)return;
  if([x,this.bg].some(e=>e&&(e.a===0&&!e.done&&e.type!=='atk'||e.a===0&&!e.done&&(e.ti-this.t)<.12||e.a===1&&e.type!=='atk'&&e.type!=='td')))return;
  const g=SIG[f.sp.r],z=g.aim&&['head','body'].includes(f.aimP)?f.aimP:g.z;f.sgW=0;f.sgL=0;f.q=[];f.chase=null;this.drop(1);this.ex=this.bg=null;f.arm=this.t+1;f.buf={z:z==='head'&&D.nohead?'body':z};this.attack(f,g.t,{side:this.sgSide(f)});f.buf=null;
  const e=this.ex;e.sig=g.m||f.sp.r;e.sn=g.n;if(z==='head'&&!D.nohead){e.zone='head';e.tp='head'}else if(!D.nohead){e.zone='body';e.tp='body'}
  e.def=this.r()<.18+(this.stm?STC.rs*this.stRep(f):0)?'guard':null;e.res=e.def||'hit';e.ctr=false;const far=Math.max(0,this.dist()-1.7);e.ti=this.t+g.pr+far*.1;e.te=e.ti+g.rc;e.dd=g.d;e.pw*=H.sg/TECH[g.t].dmg;this.bzEnd(f,e);D.force=null;D.chase=null;D.next=Math.max(D.next,e.ti+.35)}
 /* 때리는 순간 알맞은 거리가 되게 파고듦 */
 sgMove(e,dt){if(e.a===1&&this.f[0].hum){const A=this.f[1],D=this.f[0],p=(this.t-e.t0)/(e.ti-e.t0),dx=D.x-A.x,dz=D.z-A.z,d=Math.hypot(dx,dz)||.01,bk=SIG[e.sig].bk||1.4,m=p<.4?(d<bk&&Math.hypot(A.x,A.z)<2.8?-Math.min(bk-d,1.9*dt):0):clamp(d-e.dd,-.8*dt,Math.min((d-e.dd)*dt/Math.max(dt,(e.ti-this.t)*.8)+1e-4,2.6*dt));A.x+=dx/d*m;A.z+=dz/d*m;return}const A=this.f[e.a],D=this.f[1-e.a],p=(this.t-e.t0)/(e.ti-e.t0);if(p<.3)return;const dx=D.x-A.x,dz=D.z-A.z,d=Math.hypot(dx,dz)||.01,m=(d-e.dd)*Math.min(1,dt/Math.max(dt,(e.ti-this.t)*.8));if(d>e.dd||d<e.dd-.12){A.x+=dx/d*m;A.z+=dz/d*m}}
 useBoost(f,d,sg){const on=!!sg||f.arm>this.t;f.arm=0;return on}
 /* 부스터가 켜져 있으면 쉬는 시간이 없음 */
 bz(f){return f.fz>this.t}
 /* 큰 공격 뒤: 잽과 로우킥 말고는 모두 쉼. 상대는 그동안 쓸 가벼운 공격을 정해 둠 */
 setNcd(v){v=!!v;if(!!this.ncd===v)return;this.ncd=this.stm=v;this.hz=0;this.sq=null;for(const f of this.f){if(f.fz>this.t)f.fz=this.t+(f.fz-this.t)*(v?STC.V:1/STC.V);if(v)f.gcd=0;f.wp=0;f.gT=-9;if(f.hum&&!v){f.blk=f.crh=false;f.dg=null}}for(const e of[this.ex,this.bg])if(e){e.hd=null;e.sk=undefined}}
 /* ===== Steps: 동작을 단계로 나누기 ===== */
 stM(e){if(e.type==='getup')return[[2,'Rise']];const leg=e.type==='atk'&&TECH[e.tech].limb!=='arm',J=e.type==='atk'&&e.tech==='jab'&&!e.sig||e.type==='gnp'&&e.gt==='gjab';
  if(J)return[[1,'Extend'],[2,'Return']];if(e.sig)return[[.55,'Charge'],[1,'Strike'],[2,'Return']];
  if(e.type==='atk')return[[.46,leg?(e.tech==='skick'||e.tech==='slk'?'Spin':e.tech==='knee'?'Grab':'Lift Leg'):e.tech==='sback'?'Spin':'Pull Back'],[1,leg?(e.tech==='knee'?'Knee Up':'Kick'):e.tech==='cross'?'Extend':e.tech==='upper'?'Rise':'Swing'],[2,leg?'Set Down':'Return']];
  if(e.type==='gnp')return[[.5,'Raise'],[1,'Strike'],[2,'Return']];if(e.type==='td')return[[.35,'Level Change'],[.7,'Shoot'],[2,'Drive']];if(e.type==='cl')return[[1,'Reach'],[2,'Lock']];
  return e.def||e.name==='hug'?[[.7,'Push'],[2,'Turn']]:[[.5,'Set'],[1,'Slide'],[2,'Settle']]}
 stE(e,u){return u<1?e.t0+(e.ti-e.t0)*u:u===1?e.ti+.035:e.ti+(e.te-e.ti)*(u-1)}
 stN(e){return e.sig?SIG[e.sig].n:e.type==='gnp'?({gjab:'Ground Jab',gelb:'Ground Elbow'}[e.gt]||(e.elbow?'Ground Elbow':'Ground Punch')):e.type==='cl'?'Clinch':e.type==='g'?({bridge:'Escape',hug:'Hold',pass:'Pass'}[e.name]||'Ground Move'):TECH[e.tech]?.n||'Move'}
 stMy(){return[this.ex,this.bg].find(e=>e&&e.a===0)}
 /* 단계가 끝나면 그 자리에서 멈춤. 상대는 0.3초 뒤 저절로, 나는 다음을 눌러야 이어짐 */
 stRun(dt){for(const e of[this.ex,this.bg]){if(!e)continue;const L=this.stM(e);if(e.sk===undefined){e.sk=0;for(;e.sk<L.length-1&&this.t-dt>=this.stE(e,L[e.sk][0]);)e.sk++;e.sT=this.t;this.emit('stg',{a:e.a,i:e.sk,ex:e})}
   const mv=d=>{e.t0+=d;e.ti+=d;e.te+=d;if(e.done&&!e.a&&this.f[0].hum)this.f[0].chT=e.te},go=()=>{e.sk++;e.hd=null;e.sT=this.t;this.emit('stg',{a:e.a,i:e.sk,ex:e})};
   /* 상대의 치기: 팔 빼기와 돌아오기는 빠르게, 막아야 하는 휘두르기는 보이게 */
   e.sv=1;if(!e.hd&&e.a&&e.type==='atk'&&!e.sig&&!this.cl){e.sv=L.length===2?STC.oj[e.sk]:STC.os[e.sk];mv(dt*(1-e.sv))}
   if(e.hd){mv(dt);e.hd.n+=dt;if(e.a||e.auto?e.hd.n>=STC.P-1e-6:e.adv>0){if(!e.a&&e.adv>0)e.adv--;go()}}
   else if(e.sk<L.length-1){const k=this.stE(e,L[e.sk][0]);if(this.t>=k){mv(this.t-k);if(!e.a&&e.adv>0){e.adv--;go()}else{e.hd={n:0};this.emit('stp',{a:e.a})}}}}
  for(const f of this.f){const q=f.dg;if(!q||!f.hum)continue;if(q.hl){q.t+=dt;if(q.d==='slip')f.bat=Math.max(0,f.bat-dt*.7);if(f.bat<=0)this.stRel(f)}else if(!q.rl&&this.t-q.t>=.21){q.t=this.t-.21;q.hl=1;this.emit('stp',{a:f.i})}else if(this.t-q.t>=.5)f.dg=null}}
 /* 최근 8번 가운데 한 기술에 몰린 정도 (0~1). 상대가 읽고 더 세게 받아침 */
 stRep(f){const H=f.hist||[];if(H.length<6)return 0;let m=0;for(const t of H)m=Math.max(m,H.filter(x=>x===t).length);return clamp((m/H.length-.6)/.4,0,1)}
 stRel(f){if(f.dg&&f.dg.hl){f.dg.hl=0;f.dg.rl=1;this.emit('stg',{a:f.i,i:1});return true}return false}
 stLow(f){if(!f.blk)return;f.blk=f.crh=false;f.gE=this.t;this.emit('stg',{a:f.i,i:1})}
 /* 멈춰 있거나 움직이는 내 동작을 접음. 수비가 먼저 */
 stCut(){const e=this.stMy();if(!e||!['atk','td'].includes(e.type)||this.g||this.cl)return;if(this.ex===e){this.ex=this.bg||null;this.bg=null}else this.bg=null;if(!e.done)this.emit('cancel',{a:0,ex:e,st:1,g:1})}
 /* 누른 것이 다음 단계로 쓰였으면 true */
 stPress(f,k){if(this.count||this.sub)return false;const e=this.stMy();if(e){const n=this.stM(e).length-1-e.sk-(e.adv||0);if(n>0){e.adv=(e.adv||0)+1;f.inp=this.t;this.emit('adv',{a:0,b:k});return true}return false}
  this.stRel(f);if(f.blk)this.stLow(f);const b=f.buf;if(b&&b.k===k&&(b.adv||0)<2&&b.md===this.mode(0)){b.adv=(b.adv||0)+1;f.inp=this.t;this.emit('adv',{a:0,b:k});return true}return false}
 /* 지금 때리는 단계인지: 이때 가드를 누르면 완벽 막기 */
 stHit(e){if(!e||e.done||e.hd||!['atk','gnp','td'].includes(e.type))return false;const L=this.stM(e);return e.type==='td'?e.sk===2:e.sk===(L.length===2?0:1)}
 stBlk(f,on,low){if(!on){if(f.bs){f.bs=0;f.blk=f.crh=false}return}f.inp=this.t;if(this.sub||this.count){f.bs=1;f.blk=true;f.crh=false;f.blkAt=this.t;this.tap(f);return}
  this.stRel(f);const hit=[this.ex,this.bg].some(e=>e&&e.a===1&&this.stHit(e));if(f.blk&&f.crh===low&&!hit){this.stLow(f);return}
  this.stCut();if(!f.blk||f.crh!==low){f.gT=this.t;this.emit('stg',{a:0,i:0})}f.crh=low;if(low)this.antiDuck(f,this.f[1]);f.blk=true;f.blkOk=true;f.blkAt=this.t;f.fl=0}
 /* 두 로봇이 함께 멈추는 순간: 넘어지기와 일어서기 */
 stSeq(a,t,L){if(this.stm)this.sq={a,t,L,k:0,t0:this.t}}
 stSq(){const q=this.sq,c=this.count;if(c){const r=(this.t-c.t0)/(c.up-c.t0),k=r<.42?this.t-c.t0<.4?0:1:r<.66?2:r<.86?3:4;if(c.sk===undefined)c.sk=0;else if(k>c.sk){c.sk=k;this.hz=STC.P;this.emit('stp',{a:c.a})}return}
  if(q&&this.t>=q.t0+q.L[q.k][0]){if(q.k<q.L.length-1){q.k++;this.hz=STC.P;this.emit('stp',{a:q.a})}else this.sq=null}}
 /* 걷기: 한 걸음(0.5초)마다 0.3초 멈춤. 평균 빠르기는 같음 */
 stW(f,dt,on=1){if(!this.stm)return 1;const c=STC.wg+STC.wp;if(!on){f.wp=0;return 1}if(this.t-(f.wt??-9)>.1)f.wp=0;f.wt=this.t;const o=f.wp||0;f.wp=(o+dt)%c;if(o<STC.wg&&f.wp>=STC.wg)this.emit('stp',{a:f.i,w:1});return o<STC.wg?c/STC.wg:0}
 /* 내가 단계 사이에 서 있는 동안에도 상대는 움직이고 침 */
 stIdle(dt){const e=this.ex,E=this.f[1];if(!e||e.a!==0||!e.hd||this.o.train&&this.o.train.mode!=='spar')return;
  if(this.g||this.cl){if(e.hd.n<STC.idl)return;const g=this.g,c=this.cl;this.ex=null;g?this.ground():this.clinch();if(this.ex||this.sub||g&&!this.g||c&&!this.cl){if(!e.done)this.emit('cancel',{a:0,ex:e,st:1})}else this.ex=e;return}
  if(this.bg)return;const t=E.plan,far=this.t>=E.next&&!E.hot&&this.dist()>this.range(E,TECH[t]?t:'clinch');E.chase=far?t:null;this.mvE=1;this.move(dt);this.mvE=0}
 /* 단계판에 보일 것: 이름, 지금 단계, 다음 단계 */
 stNow(i){if(!this.stm||this.res)return null;const f=this.f[i],o=(t,L,k,x={})=>({t,s:L[k],i:k,n:L.length,nx:L[k+1]||'',key:t+k,...x}),c=this.count,s=this.sub,q=this.sq;
  if(c&&c.a===i){const r=c.sk||0;return o(r<2?'Knocked Down':'Get Up',['Fall','Land','Knees','Rise','Stand'],r,{hold:this.hz>0})}
  if(s)return s.a===i?o(TECH[s.t].n,['Grip','Squeeze','Crush'],Math.min(2,Math.floor(s.p/34)),{hold:!s.mv,my:1}):null;
  const e=[this.ex,this.bg].find(e=>e&&e.a===i&&e.sk!==undefined);if(e){const L=this.stM(e).map(x=>x[1]);return o(this.stN(e),L,Math.min(e.sk,L.length-1),{hold:!!e.hd,hit:this.stHit(e),wait:i===1&&!e.done&&!!e.hd&&e.sk===(e.type==='td'?1:0)&&L.length>2,key:e.t0?(e._id||(e._id=++this.sid||(this.sid=1)))+'_'+e.sk:'',e})}
  if(q&&q.a===i)return o(q.t,q.L.map(x=>x[1]),q.k,{hold:this.hz>0});
  if(f.dg&&f.hum)return o(f.dg.d==='back'?'Back Dodge':'Sway',[f.dg.d==='back'?'Step Back':'Lean','Return'],f.dg.rl?1:0,{hold:!!f.dg.hl,def:1});
  if(f.blk&&!f.bs)return o(f.crh?'Duck':'Guard',[f.crh?'Drop':'Arms Up',f.crh?'Rise':'Lower'],0,{hold:this.t-f.gT>.1,def:1});if(f.hum&&this.t-(f.gE??-9)<.15)return o('Guard',['Arms Up','Lower'],1,{def:1});
  if(this.t-(f.wt??-9)<.06)return o('Walk',['Step','Pause'],(f.wp||0)<STC.wg?0:1,{w:1});return null}
 gc(f,ti){if(!this.hm||this.ncd||this.bz(f))return;f.gcd=ti+GCD;if(!f.hum)f.alt=this.r()<.6||f.hp.ll<=0||f.hp.lr<=0?'jab':'calf'}
 gcT(f,t){return this.hm&&!this.ncd&&!QK[t]&&!FCD[t]&&!this.bz(f)?Math.max(0,(f.gcd||0)-this.t):0}
 lite(f,t){return this.gcT(f,t)>0?f.alt||'jab':t}
 /* 2=정확한 타이밍, 1=막는 중 */
 hblk(f,e){if(this.stm&&e&&f.blk)return f.blkAt>=e.sT+(1-STC.pf)*(e.ti-e.sT)-1e-6?2:1;return f.blk?(f.blkOk&&this.t-f.blkAt<=f.win?2:1):this.pgd(f)&&this.r()<H.pg*(this.t-(f.shT??-9)<.4?.5:1)?1:0}
 tap(f){const tw=this.stm?STC.tw:1;if(this.t-(f.tapT??-9)<.1*tw)return;f.tapT=this.t;f.inp=this.t;
  if(this.count){if(this.count.a===f.i)this.count.up=Math.max(this.t+.25,this.count.up-.16*tw);return}
  const s=this.sub;if(!s)return;const o=this.f[1-f.i],adv=K.sub*(f.e.jt-o.e.jt);
  if(s.a===f.i){s.p+=1.8*Math.exp(adv)*tw;s.go=Math.min(.45,(s.go||0)+.3)}else if(s.e!==undefined)this.subTap(f,o,s,adv,tw);else{s.p-=2.1*Math.exp(adv)*tw;if(s.p<=0)this.subEsc(f,o)}}
 act(i,k,z){const f=this.f[i];if(this.stm&&i===0&&f.hum&&this.stPress(f,k))return;/* 손을 놓았다가 다시 누르면 기다리지 않고 바로 */if(this.hm&&this.isAuto(f)&&!(this.ex&&this.ex.a===i))f.next=Math.min(f.next,this.t);f.inp=this.t;if(f.hum&&this.g&&this.g.top!==i&&!this.sub&&!this.count){const u=this.slots(i).find(q=>q.k===k);if(u&&['sweep','stand','hug'].includes(u.t)&&this.escAdd(i,1.15)===2)return}if(this.sub||this.count&&this.count.a===i){this.tap(f);return}const q=f.hum&&this.slots(i).find(q=>q.k===k);if(this.count){if(this.count.a!==i){this.pnc=1;if(f.hum&&!(q&&q.ok))return;if(f.hum&&!(q.cd>.45))f.pq={k,z:z||f.aimP,vo:f.vo}}return}if(q&&q.cd>.45){this.emit('cool',{a:i,b:k});return}if(f.hum&&!(q&&q.ok)){this.emit('drop',{a:i,b:k,why:'na'});return}
  /* 누를 때의 상황과 기술을 함께 기억. 기다리는 입력은 둘까지, 더 누르면 새것이 앞 것을 대신함 */
  const b={k,t:f.vt||q?.t,md:this.mode(i),till:this.t+.75,at:this.t,tn:this.turn(f),z:z||f.aimP,vo:f.vo},Q=f.q||(f.q=[]);if(f.buf&&this.hm&&this.ncd){this.rej(f,f.buf,'swap');f.buf=b;f.chase=null}else if(f.buf&&this.hm){if(Q.length>2)this.rej(f,Q.pop(),'over');Q.push(b)}else f.buf=b}
 /* 버린 입력은 단추가 흔들리게 알림 */
 rej(f,b,why){if(b&&f.hum)this.emit('drop',{a:f.i,b:b.k,id:b,why})}
eat(f){if(!f.hum)return false;const L=[f.buf,...(f.q||[])].filter(b=>b&&!b.vo&&!b.sg);if(!L.length||this.isAuto(f))return false;f.buf=null;f.q=[];return true}
 clr(f,why){if(f.buf)this.rej(f,f.buf,why);for(const b of f.q||[])this.rej(f,b,why);f.buf=null;if(f.q)f.q.length=0}
 /* 상황이 바뀌면 앞 상황에서 누른 입력은 버림 */
 sync(f){const md=this.mode(f.i),SL=this.slots(f.i,null),HT=t=>!!GPK[t]||!!TECH[t]?.dmg&&!TECH[t].sub,bad=b=>{if(!b.md||b.md===md)return false;/* 같은 자리의 때리기로 이어 줌. 음성 명령은 말한 그대로만 */
  if(md==='subA'&&!b.vo&&HT(b.t))return 1;if(['subA','subD','down','wait'].includes(md))return true;const L=b.k[0]==='L'||b.k==='jab',q=SL.find(q=>q.ok&&(q.k[0]==='L'||q.k==='jab')===L&&FAM(q.t)===FAM(b.t))||SL.find(q=>q.ok&&!q.side&&q.t===b.t);
  if(q&&!(b.vo&&q.t!==b.t)&&HT(q.t)&&HT(b.t)){b.md=md;b.k=q.k;b.t=q.t;b.go=0;b.fr=this.t;return false}return true};if(!SL)return;const rj=b=>bad(b)===1?this.tap(f):this.rej(f,b,'mode');if(f.buf&&bad(f.buf)){rj(f.buf);f.buf=null;f.chase=null}if(f.q&&f.q.some(bad))f.q=f.q.filter(b=>!bad(b)||(rj(b),false));if(!f.buf&&f.q&&f.q.length){f.buf=f.q.shift();f.buf.till=this.t+.75}}
 mode(i){if(this.count)return this.count.a===i?'down':'wait';if(this.sub)return this.sub.a===i?'subA':'subD';if(this.g)return this.g.top===i?'top':'bot';return this.cl?'cl':'stand'}
 topSub(f){const lv=this.g?STK.indexOf(this.g.st):0,D=this.f[1-f.i];return lv===4&&!D.nohead?'rnc':lv>=2?'armb':'heel'}
 /* 상황별 단추 7개: [자리, 기술, 이름] */
 /* 옆으로 도는 중이면 그쪽. 이때 훅과 하이킥이 뒤돌아치기와 뒤돌려차기로 바뀜 */
 turn(f){const s=f.stick;return s&&!f.nt&&Math.abs(s.y)>.6?(s.y<0?'l':'r'):null}
 slots(i,tn=this.turn(this.f[i])){const f=this.f[i],m=this.mode(i),near=this.dist()<1.0;
  const LR=z=>['l','r'].flatMap(h=>z.map(([k,t,n])=>[k==='jab'?(h==='l'?'jab':'Rjab'):(h==='l'?'L':'')+k,t,n,h]));
  const L=m==='wait'?[...LR([['jab','gjab','Jab'],['cross','pound','Pound'],['hook','elbow','Elbow'],['upper','pbody','Body Shot']]),['mid','heel',null],['grap','press','Jump On'],['guil','guil','Guillotine'],['sub2','armb',null]]:m==='top'?[...LR([['jab','gjab','Jab'],['cross','pound','Pound'],['hook','elbow','Elbow'],['upper','pbody','Body Shot']]),['low','pass','Pass'],['mid',this.topSub(f),null],['high','up','Get Up'],['grap','press','Press']]
  :m==='bot'?[...LR([['jab','gjab','Jab'],['cross','pbot','Punch Up'],['hook','belb','Elbow']]),['Llow','sweep','Sweep'],['Lhigh','stand','Stand Up'],['low','armb','Armbar'],['mid','tri','Triangle'],['high','heel','Heel Hook'],['grap','hug','Hold']]
  :m==='cl'?[['jab','push','Push'],['Rjab','guil','Guillotine'],...['l','r'].flatMap(h=>{const p=h==='l'?'L':'';return[[p+'hook','hook','Short Hook',h],[p+'upper','upper','Upper',h],[p+'cross','elb','Elbow',h],[p+'knee','knee','Knee',h]]}),['low','single','Body Lock'],['grap','double','Takedown']]
  :[...['l','r'].flatMap(h=>{const p=h==='l'?'L':'';return[[p?'jab':'Rjab','jab','Jab',h],tn?[p+'cross','elb','Elbow',h,1]:[p+'cross','cross','Straight',h],tn?[p+'hook','sback','Back Fist',tn,1]:[p+'hook','hook','Hook',h],[p+'upper','upper','Upper',h],[p+'low','calf','Low Kick',h],[p+'mid','body','Mid Kick',h],tn?[p+'high','skick','Spin Kick',tn,1]:[p+'high','high','High Kick',h],[p+'knee','knee','Knee',h]]}),['elb','elb','Elbow',tn||'r'],['sback','sback','Back Fist',tn||'r'],['skick','skick','Spin Kick',tn||'r'],['slk','slk','Spin Low',tn||'r'],['Lelb','elb','Elbow','l'],['Lskick','skick','Spin Kick','l'],['Lslk','slk','Spin Low','l'],['grap',near?'clinch':'double',near?'Clinch':'Takedown'],['cln','clinch','Clinch'],['tdn','double','Takedown']];
  const nm={upper:'Upper',hook:'Hook',knee:'Knee',body:'Mid Kick',rnc:'Choke',armb:'Armbar',heel:'Heel Hook'};
  if(m==='top'){const lv=STK.indexOf(this.g.st);L.push(['guil','guil','Guillotine'],['sub2',lv===2||lv===3?'heel':'armb',null])}if(m==='bot')L.push(['guil','guil','Guillotine']);return L.map(([k,t,n,side,sp])=>{const T=TECH[t],D=this.f[1-i];let ok=!T||f.can(t);const lock=ok?0:T.jt;if(D.nohead&&['tri','guil','rnc'].includes(t))ok=false;if(m==='bot'){const lv=STK.indexOf(this.g.st);if((t==='tri'||t==='armb')&&lv>0||(t==='heel'||t==='guil')&&lv>1)ok=false}const cd=f.hum?Math.max(0,(f.cd?.[t+(side||'')]||0)-this.t,this.gcT(f,t)):0;return{k,t,side,sp,cd,cm:CDT[t]||(QK[t]||FCD[t]?0:GCD),n:n||nm[t]||t,ok,lock,def:['sweep','stand','hug','up','push'].includes(t)}})}
 doAct(f){
  if(f.force){f.ctrT=this.t+1.3;f.force=null}
  let b=f.buf;if(this.hm&&!b&&f.q&&f.q.length){b=f.buf=f.q.shift();b.till=this.t+.8}if(!b)return false;if(this.hm&&(f.hot||(f.stag||0)>this.t)){b.fr=this.t;b.till=Math.max(b.till,this.t+.35);return false}if(f.hot||this.t<f.next){b.fr=Math.max(f.next,f.hot||0);b.till=Math.max(b.till,b.fr+.35);return false}
  if(this.t>b.till&&!b.go){this.rej(f,b,'late');f.buf=null;f.chase=null;return false}
  if(b.md==='stand'&&!b.vo&&!b.go&&!f.chase&&this.t-Math.max(b.at+.25,b.fr||0)>.35){this.rej(f,b,'late');f.buf=null;return false}
  let s=this.slots(f.i,b.tn).find(q=>q.k===b.k);const D=this.f[1-f.i];if(s&&b.t&&s.t!==b.t){if(b.k==='grap'&&b.md==='stand')s={...s,t:b.t};else s=null}if(!s||!s.ok){this.rej(f,b,s?'na':'mode');f.buf=null;return false}if(s.cd>0){/* 앞 기술이 아직 쉬는 중이면 준비된 다음 입력부터 */const L=f.q&&f.q.length?this.slots(f.i,b.tn):null,n=L?f.q.findIndex(z=>{const w=L.find(q=>q.k===z.k);return w&&w.ok&&!(w.cd>0)}):-1;if(n<0&&s.cd>.45){this.rej(f,b,'cool');f.buf=null;f.chase=null;return false}if(n>=0){f.buf=f.q[n];f.q[n]=b;f.buf.till=this.t+.8}if(s.cd<.8)b.fr=this.t;b.till=Math.max(b.till,this.t+.35);return false}
  const t=s.t,ctr=this.t<f.ctrT,done=()=>{f.buf=null;if(f.q&&f.q.length){f.buf=f.q.shift();f.buf.till=this.t+.8}f.chase=null;f.ctrT=-9;if(this.stm){const e=this.stMy();if(e&&!e.done&&e.sk===undefined){e.adv=b.adv||0;if(b.vo)e.auto=1}}if(CDT[t]&&(!this.ncd||TECH[t]?.sub))(f.cd||(f.cd={}))[t+(s.side||'')]=this.t+CDT[t];return true};
  if(this.g){const g=this.g,lv=STK.indexOf(g.st),adv=K.td*(f.e.jt*.4+f.e.tq*.4+f.e.lg*.2-D.e.jt*.5-D.e.sn*.3-D.e.lg*.2)+f.tune-D.tune+(ctr?.8:0),nx=x=>{f.next=this.t+x};
   if(GPK[t]){const P=GPK[t],bt=g.top!==f.i;this.pound(f,{...P,mul:P.mul*(t==='gjab'&&bt?.7:1),side:s.side,gt:t});nx(.02);return done()}
   if(TECH[t]?.sub){this.startSub(f,t,f.i,0);return done()}
   if(t==='pass'){if(lv>=4){this.rej(f,b);f.buf=null;return false}const ok=this.r()<sig(.05+adv)||this.o.train?.mode==='still';f.bat=Math.max(0,f.bat-1.6);this.gAct(f,'pass',.95,()=>{if(ok)this.setPos(STK[lv+1]);else this.emit('gfail',{a:f.i,pass:1});nx(.25)},{ok});return done()}
   if(t==='up'){this.toStand(f.i,'Backed off');nx(1);return done()}
   if(t==='press'){this.gAct(f,'pass',.9,()=>{f.bat=Math.min(f.bmax,f.bat+1);D.bat=Math.max(0,D.bat-3.5);f.heat=Math.max(0,f.heat-3);g.next=Math.max(g.next,this.t+.5)});return done()}
   if(t==='hug'){f.hug=this.t+2.6;this.gAct(f,'hug',.4,()=>{});nx(.5);return done()}
   if(t==='sweep'||t==='stand'){const ok=this.r()<sig((t==='sweep'?-1.15:-.75)-lv*.2+adv-(f.low?.4:0)-1.4*(1-f.bat/f.bmax)+(f.esc||0)*.035)||this.o.train?.mode==='still';if(ok)f.esc=0;f.s.def.bridge=(f.s.def.bridge||0)+1;f.bat=Math.max(0,f.bat-2);
    this.gAct(f,'bridge',.9,()=>{nx(.35);if(!ok){this.emit('gfail',{a:f.i});return}if(lv>=2&&t==='stand')this.setPos(lv>=3?'half':'guard');else if(t==='sweep')this.setPos('guard',f.i);else{this.ex=null;this.toStand(f.i,'Technical stand-up')}},{ok,def:'bridge'});return done()}
   this.rej(f,b);f.buf=null;return false}
  if(t==='push'){this.cl=null;this.push(f,D,.6);this.emit('break',{a:f.i});D.next=Math.max(D.next,this.t+.5);f.next=this.t+.2;return done()}
  if(t==='guil'){this.cl=null;this.startSub(f,'guil',f.i,1);return done()}
  if(this.cl){if(TECH[t].td){this.takedown(f,t);return done()}this.hAtk(f,t,ctr,s.side);return done()}
  /* 멀면 짧게 파고들고, 그래도 닿지 않으면 헛침 */
  const d=this.dist(),rg=this.range(f,t);
  /* 훈련에서는 스스로 다가가지 않음 */
  if(this.o.train&&f.hum&&d>rg+.3){if(TECH[t].td||t==='clinch'){this.emit('no',{a:f.i,why:'Too far. Go Forward'});f.buf=null;return false}this.attack(f,t,{whiff:1,side:s.side});f.ch=0;return done()}
  if(!b.go&&(t==='clinch'||TECH[t].td))b.till=Math.max(b.till,this.t+1.7);b.go=1;f.chase=t;
  if(d>rg+.04){if(this.t<=b.till)return false;if(t==='clinch'){this.rej(f,b,'far');f.buf=null;f.chase=null;return false}if(!TECH[t].td){this.attack(f,t,{whiff:1,side:s.side});f.ch=0;return done()}if(d>rg+.35){this.rej(f,b,'far');f.buf=null;f.chase=null;return false}}
  if(t==='clinch'){this.enterClinch(f);return done()}
  if(TECH[t].td){if(ctr)f.force={t,b:.8};this.takedown(f,t);return done()}
  this.hAtk(f,t,ctr,s.side);return done()}
 hAtk(f,t,ctr,side){const key=t+(side||''),link=this.t-f.chT<.75;f.ch=link?f.ch+1:1;f.rep=key===f.last&&link?f.rep+1:0;const H8=f.hist||[],sm=H8.slice(-6).filter(x=>x===t).length,nt=new Set(H8.slice(-4)).size,cb=link&&f.hitL&&t!==f.lt;f.lt=t;f.last=key;
  this.attack(f,t,{ctr,side,bonus:(cb?.3:0)-Math.min(.9,f.rep*.28)});this.ex.combo=cb?f.ch:0;if(cb)this.ex.pw*=1+H.cb*Math.min(5,f.ch);this.ex.rq=Math.max(.1,1-H.rp*(t==='upper'||t==='calf'?2.4:1.6)*Math.max(0,sm-1));this.ex.pw*=Math.max(TECH[t].dmg>=9?.3:.5,1-H.rp*(t==='calf'||t==='upper'?2.6:TECH[t].dmg>=12?2.3:TECH[t].dmg>=9?1.8:1)*Math.max(0,sm-1))*(1+H.cb*Math.max(0,nt-2));if(this.stm&&sm>2)this.ex.pw*=Math.max(.2,1-STC.rp*(sm-2))}
 /* 상대 타격이 닿는 순간 막기, 피하기 판정 */
 resolveH(e,A,D){const T=TECH[e.tech],q=this.hblk(D,e),dg=D.dg&&this.t-D.dg.t<.45&&!(this.stm&&(D.dg.ev||D.dg.rl))?D.dg:null;if(dg&&this.stm)dg.ev=1;const set=r=>{e.res=r;e.def=r;D.s.def[r]=(D.s.def[r]||0)+1};
  if(D.fdef&&this.t<D.fdef.till&&DEF[D.fdef.d]?.vs.includes(e.tech)){const d=D.fdef.d;D.fdef=null;if(this.r()<.93){set(d);D.ctrT=this.t+1.4;return}}
  if(!e.cl&&this.dist()>(e.sig?e.dd+.12:this.range(A,e.tech))+.32){e.res='miss';e.def=null;return}
  if(dg&&!e.cl){const bad=dg.d==='slip'?['knee','upper','calf']:[];if(!bad.includes(e.tech)&&!dg.no&&this.r()<(dg.d==='back'?.85:dg.mv?.92:.93)){if(dg.mv){D.bst=Math.min(100,D.bst+6);D.ctrT=this.t+(dg.d==='slip'?1.3:.8)}set(dg.d);return}}
  /* 숙여 방어: 머리 공격은 위로 지나가고, 어퍼컷과 니킥에는 그대로 걸림 */
  if(q&&D.crh&&!e.cl){if(e.tech==='upper'||e.tech==='knee'){e.pw*=.85;return}D.gdR=Math.max(0,(D.gdR||0)-.06);/* 잇달아 숙이면 자세가 덜 돌아와 막기만 됨 */if(e.zone==='head'&&this.t-(D.dkT??-9)>=H.dk[1]){D.dkT=this.t;set('slip');e.duck=q===1;D.bat=Math.max(0,D.bat-H.dk[0]);if(q===2){D.bst=Math.min(100,D.bst+12);this.emit('perfect',{a:D.i})}return}}
  if(q===2){set(e.cl?'frame':e.tech==='calf'||e.tech==='slk'?'check':e.tech==='body'&&!e.sig?'catch':e.tech==='high'||e.tech==='skick'||e.tech==='sback'?'back':'parry');D.bst=Math.min(100,D.bst+12);this.emit('perfect',{a:D.i});return}
  if(q===1){if(this.weak(D,e.zone)){e.pw*=.45;D.s.def.guard=(D.s.def.guard||0)+1;e.cover=1}if(e.zone==='head'||T.limb==='arm'||e.tech==='high')set('guard');else{e.pw*=e.tech==='calf'||e.tech==='slk'?.42:.45;if(e.res!=='hit')return;e.half=1}D.bat=Math.max(0,D.bat-H.gb[0]-e.pw*H.gb[1]*(e.half?.5:1))}}
 style(f){const u=f.s.use,p=(u.jab||0)+(u.cross||0)+(u.hook||0)+(u.upper||0)+(u.elb||0)+(u.sback||0),k=(u.calf||0)+(u.body||0)+(u.high||0)+(u.knee||0)+(u.skick||0)+(u.slk||0),g=((u.double||0)+(u.single||0)+(u.clinch||0))*3;f.styl=p+k+g<4?'rest':g>=p&&g>=k?'ground':k>=p?'out':'press'}
 moveH(f,dt){const D=this.f[1-f.i];let dx=D.x-f.x,dz=D.z-f.z;const d=Math.hypot(dx,dz)||.01;dx/=d;dz/=d;let v=walkV(f.R,f.e.lg,1)*f.legs()*(f.low?.6:1)*(f.hot?0:1)*(f.crh?.4:f.blk?.55:1),x=0,y=0;
  if(f.chase&&d>.9){x=1;v*=2.6}else if(f.stick){x=f.stick.x;y=f.stick.y;if(x<0)v*=.85}else if(f.autoR&&!f.chase&&this.t-(f.stT??-9)>1){const e=d-this.reach(f);if(Math.abs(e)>.03)x=clamp(e*4,-.8,1.1)}
  if(x>0&&d<.9)x=0;if(this.stm)v*=this.stW(f,dt,x||y?1:0);f.x+=(dx*x-dz*y)*v*dt;f.z+=(dz*x+dx*y)*v*dt;const r=Math.hypot(f.x,f.z);f.caged=r>2.75;if(r>3.05){f.x*=3.05/r;f.z*=3.05/r}}
 /* --- 계획 --- */
 mkPlan(f){
  const D=this.f[1-f.i],T=TAC[f.tac],w={};
  for(const t of['jab','cross','hook','upper','elb','sback','calf','body','high','skick','double','single','clinch']){
   if(t!=='clinch'&&!f.can(t))continue;
   let v=(t==='clinch'?.55:TECH[t].w)*(T.w[t]??1)*(f.st?.bias[t]||1)*(f.sp.bias?.[t]||1);
   const TT=TECH[t];
   if(TT?.limb==='leg'&&(f.hp.ll<=0||f.hp.lr<=0))v*=.12;
   if(f.aim!=='any'&&TT?.at)v*=TT.at.includes(f.aim)?2.6:.45;
   if(TT?.dmg&&f.bat/f.bmax<.25)v*=TT.bat>5?.5:1.2;
   /* 똑똑한 두뇌는 상대 약점 부위를 노림 */
   if(TT?.at&&this.r()<f.e.ai*.05){const z=TT.at[0];const h=z==='leg'?Math.min(D.hp.ll/D.max.ll,D.hp.lr/D.max.lr):D.hp[z]/D.max[z];v*=1+(1-h)*1.3}
   if(D.sp.weak?.[t]&&f.e.ai>4)v*=1.2;
   w[t]=v}
  if(D.hum&&D.blk&&D.crh){for(const t in w)w[t]*=t==='upper'?6:t==='calf'?3:t==='body'?1.6:TECH[t]?.at?.[0]==='head'?.35:.7;if(f.can('knee'))w.knee=2.2}
  if(D.hum&&D.wv)for(const t in w)w[t]*=t==='upper'||t==='calf'?1.5:t==='knee'?1.3:1;
  if(D.hum&&D.gdR>.3){const q=D.gdR;for(const t of['double','single','clinch'])if(w[t])w[t]*=1+H.gdt*q;for(const t of['calf','body'])if(w[t])w[t]*=1+1.2*q}
  if(D.hum&&f.sp.mirror){let n=0;for(const t in w)n+=D.s.use[t]||0;if(n>5)for(const t in w)w[t]*=.3+6*(D.s.use[t]||0)/n}
  if(f.hum){f.plan=f.e.lg>0&&this.r()<.25?'calf':'jab';return}
  f.plan=this.pick(w)}
 range(f,t){const T=TECH[t],k=t==='clinch'?'c':T.rng;return k==='p'?1.12*(1+f.la):k==='k'?1.38*(1+f.ll*.8):.98}
 autoCoach(f){
  if(!f.auto||this.t<f.autoAt)return;f.autoAt=this.t+this.R(7,13);
  const D=this.f[1-f.i],pref=f.st?f.st.pref:f.R.pref;
  if(f.sp.shift){if(this.t-(this.rstart||0)<8)return}
  if(D.hum)this.style(D);if(f.sp.mirror&&D.hum){if(f.tac!==D.styl)this.setTac(f.i,D.styl,1);return}
  if(f.sp.mirror&&this.o.mirrorTac){if(f.tac!==this.o.mirrorTac)this.setTac(f.i,this.o.mirrorTac,1);return}
  let t;const need=Math.max(1-f.bat/f.bmax*1.4,(f.heat-55)/45);
  if(need>.35&&this.r()<.55+f.e.ai*.03)t='rest';
  else if(this.r()<.12+f.e.ai*.035){const c=Object.entries(D.s.tact).sort((a,b)=>b[1]-a[1])[0];t=D.hum?COUNTER_OF[D.styl]:c?COUNTER_OF[this.r()<.5?D.tac:c[0]]:pref}
  else{const w={press:1,counter:1,out:1,ground:1,rest:.25};w[pref]+=4;t=this.pick(w)}
  this.setTac(f.i,t,1)}
 /* --- 훈련: 경기가 끝나지 않고, 부위는 쉬면 저절로 회복 --- */
 trTick(dt){const[a,b]=this.f,o=this.o.train;for(const f of this.f){f.bat=f.bmax;f.heat=0;f.bal=100;f.low=false;f.hot=0;if(this.t-(f.hitT??-9)>2.5)for(const k in f.hp)f.hp[k]=Math.min(f.max[k],f.hp[k]+f.max[k]*.5*dt)}
  a.bst=Math.min(100,a.bst+dt*9);if(this.g){this.g.un=this.g.ud=this.g.quiet=this.g.age=this.g.dl=0}
  if(o.mode!=='spar'){b.next=this.t+9;b.force=b.chase=null;if(this.g)this.g.next=this.t+9}else b.bst=0}
 trPos(p){this.ex=this.sub=null;this.cl=null;this.f.forEach(f=>{f.force=f.buf=f.chase=null;f.next=this.t+.3});if(p==='stand'){if(this.g)this.toStand(0,'')}else if(p==='choke'){const T=(this.f[0].nohead?['armb','heel']:['rnc','guil','armb','tri','heel']),t=T[this.chN=((this.chN??-1)+1)%T.length];this.toGround(t==='tri'?0:1,t==='rnc'?'back':t==='armb'?'mount':'guard');this.f.forEach(f=>{f.bat=f.bmax;f.heat=0});this.startSub(this.f[1],t,1,0)}else this.toGround(p==='top'?0:1,p==='top'?'half':'guard')}
 /* --- 진행 --- */
 step(dt){
  if(this.res||this.state!=='fight')return;
  if(this.stm&&this.hz>0){this.hz-=dt;for(const f of this.f)f.fz-=dt;return}this.t+=dt;this.rt+=dt;if(this.stm){this.stRun(dt);this.stSq();const E=this.f[1];if((!this.o.train||this.o.train.mode==='spar')&&!this.g&&!this.cl&&!this.sq&&!this.count&&!((E.stag||0)>this.t)){const x=this.stMy();if(x&&x.sig&&!x.done)E.next=Math.max(E.next,x.ti+.3);else E.next=Math.min(E.next,this.t+STC.nc)}}if(this.hm)this.dgStep(dt);if(this.o.train)this.trTick(dt);
  if(this.hm){const f=this.f[0],x=this.ex;if(f.sgW>this.t)this.trySig(f);for(const e of[x,this.bg])if(e&&e.sig&&!e.done&&!e.hd)this.sgMove(e,dt)}
  const me=this.hm?this.f[0]:null,mine=()=>me&&[this.ex,this.bg].find(e=>e&&e.a===0&&e.type==='atk'&&!e.done),my=mine();if(me){const x=this.ex;if(x&&!this.stm&&x.a===0&&x.done&&(x.type==='gnp'&&this.g||x.type==='atk'&&x.cl&&this.cl)&&this.t>=x.ti+.09&&(me.buf||me.q&&me.q.length)){this.ex=null;me.next=Math.min(me.next,this.t)}this.sync(me);if(this.ex&&(this.g||this.cl)&&me.buf)me.buf.till=Math.max(me.buf.till,this.ex.te+.4)}
  for(const f of this.f){
   if(f.pend&&this.t>=f.pend.at){f.tac=f.pend.t;f.pend=null;this.mkPlan(f);this.emit('tac',{a:f.i,tac:f.tac})}
   f.s.tact[f.tac]=(f.s.tact[f.tac]||0)+dt;
   this.autoCoach(f);
   const T=TAC[f.tac];
   f.heat=Math.max(0,f.heat-dt*.55*Math.exp(K.heat*(f.e.cl-(f.e.tq+f.e.sp)/2))*T.rest*(f.hp.body/f.max.body*.3+.7));
   f.bat=Math.min(f.bmax,f.bat+dt*.1*T.rest);f.bst=this.bz(f)?0:Math.min(100,f.bst+dt*BST.fill*(this.hm?.55:1));if(this.hm&&f.i)this.bzAI(f,dt);
   f.bal=Math.min(100,f.bal+dt*9*Math.exp(.02*f.e.sn)*f.legs());if(f.esc>0&&this.t-f.shT>.6)f.esc=Math.max(0,f.esc-dt*7);
   if(!f.low&&f.bat<=.5){f.low=true;this.emit('low',{a:f.i})}else if(f.low&&f.bat>14)f.low=false;
   if(f.low)f.s.lowT+=dt;if(f.heat>80)f.s.hotT+=dt;
   if(f.heat>=100&&!f.hot){const w=this.hm?.8:2;f.hot=this.t+w;f.heat=this.hm?62:88;this.emit('overheat',{a:f.i});f.next=Math.max(f.next,this.t+w)}
   if(f.hot&&this.t>f.hot)f.hot=0;if(f.gdR)f.gdR=Math.max(0,f.gdR-dt*.02)}
  if(this.g){const T=this.f[this.g.top];const v=dt*(1+STK.indexOf(this.g.st)*.3);T.s.ctrl+=dt;T.rs.ctrl+=v;this.g.age+=dt;this.g.quiet+=dt;this.g.dl=(this.g.dl||0)+dt;const x=this.ex;if(this.g.dl>=(this.gl||10)&&!this.sub&&!this.count&&(!x||x.done||x.hd)){if(x&&!x.done)this.emit('cancel',{a:x.a,ex:x,g:1});this.ex=this.bg=null;this.toStand(null,'Referee stand-up')}}
  if(this.sub)this.tickSub(dt);
  else if(this.count)this.tickCount();
  else if(this.ex){if(this.stm){this.stIdle(dt);if(this.sub||!this.ex||this.res)return}if(this.hm&&!this.g&&!this.cl){this.human(dt);if(!this.ex)this.doAct(this.f[0]);if(this.ex)this.rival()}if(!this.ex)return;const h=this.f[0].hum?this.f[0]:null,x=this.ex;if(h&&!this.g&&!this.cl){if(x.a!==0&&x.type==='atk'&&!x.done){if(h.stick)this.moveH(h,dt*.75)}
}this.tickEx()}
  else if(this.f[0].hum&&this.doAct(this.f[0])){}
  else if(this.g)this.ground();
  else this.stand(dt);
  if(!this.res&&this.rt>=this.len&&!this.count&&!(this.ex&&!this.ex.done&&this.t<this.ex.ti))this.endRound();
  if(my&&!my.done&&this.ex!==my&&this.bg!==my&&!this.res)this.emit('cancel',{a:0,ex:my});
  if(this.hm&&!this.res&&!this.o.train)this.watch()
 }
 /* 위기와 역전 살피기 */
 watch(){for(const f of this.f)for(const k of['head','body']){if(k==='head'&&f.nohead)continue;const q=f.hp[k]/f.max[k];if(q>0&&q<CRIS&&!(f.crs||(f.crs={}))[k]){f.crs[k]=1;if(!f.cr1){f.cr1=1;f.bst=Math.min(100,f.bst+45);f.bat=Math.min(f.bmax,f.bat+f.bmax*.1);f.heat*=.4;f.rally=this.t+14}this.emit('crisis',{a:f.i,part:k})}}
  const d=this.vit(this.f[0])-this.vit(this.f[1]),[f0,f1]=this.f;if(f0.mo&&d>.07||f1.mo&&d<-.07)f0.mo=f1.mo=0;if(!f0.mo&&!f1.mo){if(d<-.075)f0.mo=1;else if(d>.075)f1.mo=1}const l=d>.03?0:d<-.03?1:null;if(l!==null&&l!==this.ld){if(this.ld!=null){this.f[l].s.turn=(this.f[l].s.turn||0)+1;this.emit('turn',{a:l})}this.ld=l}}
 move(dt){
  const[a,b]=this.f;let dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)||.01;dx/=d;dz/=d;
  for(const f of this.f){if(f.hum&&!this.isAuto(f)){if(!this.mvE)this.moveH(f,dt);continue}if(this.o.train&&this.o.train.mode!=='spar')continue;const s=f.i?-1:1,T=TAC[f.tac];
   let want=f.hum?(f.autoR?this.reach(f):1.62):T.dist;if(f.chase)want=Math.min(this.range(f,f.chase)*.93,want);if(f.hot)continue;
   const v=walkV(f.R,f.e.lg)*f.legs()*(f.low?.6:1)*(f.chase?1.45:1)*this.stW(f,dt);
   let m=clamp((d-want)*2.2,-1,1)*v*dt;if(m<0)m*=f.hum?1.25:.72;
   f.x+=dx*s*m;f.z+=dz*s*m;
   const c=Math.sin(this.t*.37+f.i*2.1)*.32*dt*v;f.x+=-dz*c*s;f.z+=dx*c*s}
  dx=b.x-a.x;dz=b.z-a.z;d=Math.hypot(dx,dz)||.01;
  const mn=.86;if(d<mn){const p=(mn-d)/2;a.x-=dx/d*p;a.z-=dz/d*p;b.x+=dx/d*p;b.z+=dz/d*p}
  for(const f of this.f){const r=Math.hypot(f.x,f.z);f.caged=r>2.75;if(r>3.05){f.x*=3.05/r;f.z*=3.05/r}}
 }
 stand(dt){
  if(this.cl){this.clinch();return}
  this.move(dt);const d=this.dist();
  const L=[...this.f].sort((a,b)=>a.next-b.next);
  for(const f of L){
   if(f.hum&&!this.isAuto(f)){if(!f.buf)f.chase=null;continue}
   if(f.hot){f.chase=null;continue}
   if(this.t<f.next){f.chase=null;continue}
   let t=f.force?.t;const ord=f.order&&this.t>=f.order.at?f.order:null;
   if(ord&&this.t>ord.till)f.order=null;
   if(!t&&ord&&this.usable(ord.t,'stand')){t=ord.t}
   if(!t)t=f.plan;t=this.lite(f,t);
   const rg=this.range(f,t);
   if(d>rg){
    const mis=.05*Math.exp(-.3*(f.e.ai-1));/* 거리 오판 */
    if(this.r()<mis*dt*18&&TECH[t]?.dmg){this.attack(f,t,{whiff:1});return}
    f.chase=t;continue}
   f.chase=null;
   if(t==='clinch'){this.enterClinch(f);return}
   if(TECH[t].td){this.takedown(f,t);return}
   this.attack(f,t,{bonus:f.force?.b||0,ctr:!!f.force});return}
 }
 usable(t,w){const T=TECH[t];if(!T)return false;if(w==='stand')return!T.g||T.td||t==='guil'&&false;return false}
 rest(f,m=1){const T=TAC[f.tac];return(this.R(.55,1.15))*T.int*m*Math.exp(-K.sp*(f.e.sp-(this.f[1-f.i].e.sp)))*(f.low?1.35:1)*(f.heat>80?1.2:1)*(this.hm?.8:1)}
 rst(f){const r=this.rest(f)*(this.bz(f)?.5:1);return this.hm?Math.min(.8,r)*(this.stm?STC.rst:1):r}
 cost(f,T,m=1){if(this.bz(f))return;if(f.hum)m*=H.cost;else if(this.hm)m*=.8;f.bat=Math.max(0,f.bat-T.bat*.7*m);f.heat=Math.min(100,f.heat+T.heat*1.12*m)}
 useCard(f,t){if(f.order&&f.order.t===t&&this.t>=f.order.at){f.order=null;this.emit('cardhit',{a:f.i,tech:t});return true}return false}
 tempo(f){return clamp(Math.exp(-.025*(f.e.sp-4)),.72,1.25)*(f.low?1.25:1)}
 /* 수비 선택 */
 chooseDef(D,A,t){
  if(this.o.train&&D.i&&this.o.train.mode!=='spar')return{d:this.o.train.mode==='guard'&&this.r()<.6?(TECH[t].limb==='leg'&&t==='calf'?'check':'guard'):null};
  if(D.fdef&&this.t<D.fdef.till){const q=D.fdef.d;if(q!=='ctr'){D.fdef=null;return{d:q,forced:1}}}
  if(D.hot||D.hum&&!this.isAuto(D)||D.hum&&this.r()<.4)return{d:null};
  const T=TAC[D.tac];let p=sig(.05+T.def*1.2+K.evd*(D.e.sn-A.e.sn)+K.ai*.7*(D.e.ai-A.e.ai)+K.sp*.6*(D.e.sp-A.e.sp)-(D.low?.6:0)+(A.hum&&A.aimP?Math.min(1.1,(A.same||0)*.15)*(.4+.06*D.e.ai):0)-(D.headoff?.5:0)-(D.sp.shift&&this.t-(this.rstart||0)<5?.9:0));
  if(this.r()>p)return{d:null};
  const right=DK.filter(d=>DEF[d].vs.includes(t)&&!(d==='back'&&D.caged&&this.r()<.7));
  const pr=sig(.55+K.ai*1.1*(D.e.ai-A.e.ai));
  if(right.length&&this.r()<pr)return{d:right[Math.floor(this.r()*right.length)]};
  const pool=TECH[t]?.td?['back','guard']:['guard','parry','slip','back','check'];return{d:pool[Math.floor(this.r()*pool.length)]}}
 accL(A,D,t){const T=TECH[t],lk=T.limb==='leg'?A.e.lg:A.e.ar;
  let v=.35+(T.acc||0)+K.acc*(lk-(D.e.ar+D.e.lg)/2)+K.acc*(A.e.sn-D.e.sn)+K.sp*(A.e.sp-D.e.sp)+this.edge(A,D)+A.tune-D.tune;
  if(A.headoff)v-=.9;if(A.low)v-=.25;if(D.low)v+=.2;if(D.hot)v+=1.2;if(T.limb==='leg')v+=Math.log(A.legs())*1.2;return v}
 attack(A,t,o={}){if(this.hm&&A.i===1&&!A.hum&&!o.sg&&!o.whiff&&!this.cl&&!this.g&&this.bz(A)&&A.sgL&&this.sgAI(A))return;
  let sp2=1;const D=this.f[1-A.i],T=TECH[t],card=this.useCard(A,t),hd=this.f[1-A.i].hum,fast=A.hum&&!this.cl,sp=fast?(A.low?1.2:1):this.tempo(A)*(o.ctr?.75:1)*(hd?H.tele:1),PM=A.hum&&!o.sg&&T.limb==='arm'?PUN[A.pm|0]:null,PR=(fast?HPRE[t]||T.pre:T.pre)*(PM?PM.t:1),RC=(fast?HREC[t]||T.rec:T.rec)*(PM?PM.t:1);
  let zone=T.at[0];if(T.at.length>1){zone=A.aim!=='any'&&T.at.includes(A.aim)?A.aim:T.at[this.r()<.6?0:1]}
  let tp=null;if(A.hum&&HITP[t]){const z=A.buf?.z||A.aimP;tp=z&&HITP[t].includes(z)&&D.hp[z]>0&&!(z==='head'&&D.nohead)?z:this.openPart(A,HITP[t]);if(tp){zone=zoneOf(tp);A.same=A.lastP===tp?(A.same||0)+1:0;A.lastP=tp}}
  if(zone==='head'&&(D.headoff||D.nohead))zone=D.nohead?'chest':'body';
  let side=this.r()<.5?'l':'r';if(t==='jab')side='l';if(t==='cross')side='r';if(o.side)side=o.side;
  if(T.limb==='arm'){if(A.hp['a'+side]<=0)side=side==='l'?'r':'l'}
  if(T.limb==='leg'&&A.hp['l'+side]<=0)side=side==='l'?'r':'l';
  /* 로우킥은 차는 발과 마주 보는 다리로 */
  if(t==='calf'||t==='slk'){const k=side==='l'?'lr':'ll';tp=D.hp[k]>0?k:k==='ll'?'lr':'ll'}
  if(D.hum&&this.weak(D,zone))sp2=1.18;const bo=!o.whiff&&this.useBoost(A,T.dmg,o.sg);if(bo)sp2*=1.4;const e={type:'atk',a:A.i,tech:t,zone,tp,side,t0:this.t,ti:this.t+PR*sp*sp2,te:this.t+(PR*sp2+RC)*sp,def:null,res:'hit',ctr:!!o.ctr,card,cl:!!this.cl,boost:bo};if(!QK[t]&&!o.sg)this.gc(A,e.ti);
  this.cost(A,T,PM?PM.b:1);A.s.att++;A.s.use[t]=(A.s.use[t]||0)+1;
  if(o.whiff){e.res='whiff';A.s.whiff++}
  else if(this.hm&&!this.cl&&(A.hum||!this.isAuto(D))){e.def=A.hum?this.readDef(D,A,t):null;e.res=e.def||'hit'}
  else{
   const c=this.cl&&t==='knee'&&this.o.train?.mode!=='still'?{d:this.r()<sig(-1+K.ai*(D.e.ai-A.e.ai)+TAC[D.tac].def)?'frame':null}:o.ctr&&this.r()<.6?{d:null}:this.chooseDef(D,A,t);
   if(this.cl&&!['guard','frame',null].includes(c.d))c.d='guard';
   e.def=c.d;let acc=this.accL(A,D,t)+(card?.4:0)+(bo?.3:0)+(o.bonus||0)+(A.ctrBoost>this.t&&o.ctr?.5:0);if(this.hm&&this.cl&&A.hum)acc+=1;
   if(this.cl)acc+=.5;if(A.combo&&t==='cross')acc+=.35;
   const good=c.d&&DEF[c.d].vs.includes(t);
   if(good&&this.r()<(c.forced?.93:sig(1.05-acc*.35+K.sp*(D.e.sp-A.e.sp))))e.res=c.d;
   else{if(c.d&&DEF[c.d].bad.includes(t))acc+=.5;else if(c.d&&!good)acc-=c.d==='back'?.5:.1;
    e.res=this.r()<sig(acc)||this.o.train?.mode==='still'&&D.i?'hit':'miss'}}
  if(c_d(e))D.s.def[e.def]=(D.s.def[e.def]||0)+1;
  e.pw=T.dmg*K.dmg*this.xm(A,D,T.limb)*Math.exp(K.tq*A.e.tq-K.fr*D.e.fr+(K.fr-K.tq)*(D.e.fr*0+5))*A.mult()*TAC[A.tac].dmg*(this.hm?this.R(.88,1.14)*this.press(A,D):this.R(.75,1.3))*(A.hum?H.dmg:1)*(this.hm?this.pow(A,T.limb==='arm'):1)*(o.ctr?TAC[A.tac].ctr*1.12:1)*(1+(D.sp.weak?.[t]?D.sp.weak[t]-1:0));
  if(t==='upper'){e.pw*=1-1.2*A.la;if(D.plan==='double'||D.plan==='single')e.pw*=1.15}
  if(t==='knee'&&this.cl)e.pw*=1.12;
  /* 직접 고른 부위: 가슴 장갑이 두꺼워 머리용 주먹은 몸통에 덜 박힘 */
  if(tp==='body'&&!T.at.includes('body')&&!D.nohead)e.pw*=H.aimb;if(tp==='head')e.pw*=H.aimh;
  if(D.hot)e.pw*=1.25;if(bo)e.pw*=BST.mul;if(PM&&PM.d!==1){e.pw*=PM.d;e.pm=A.pm}
  if(this.hm&&this.ex&&this.ex.a!==A.i&&!this.cl&&!this.g){if(A.i===0){this.bg=this.ex;this.ex=e}else this.bg=e}else this.ex=e;this.emit('start',{ex:e})}
 /* 고장 직전 부위인지 */
 weak(f,z){const w=k=>f.hp[k]>0&&f.hp[k]/f.max[k]<WEAKQ;return z==='head'?w('head')&&!f.nohead:z==='body'||z==='chest'?w('body'):z==='arm'?w('al')||w('ar'):w('ll')||w('lr')}
 xm(A,D,l){const a=A.sp.g,b=D.sp.g;return a.sk===undefined&&b.sk===undefined?1:Math.exp(KX*(xl(a,l==='leg'?'ft':'hd')-xl(b,'sk')))}
 /* 밀리는 쪽, 위기에서 버티는 쪽은 더 세게 침 */
 /* 순위에 맞춘 상대 힘: 10위, 60위, 80위 사이를 이음 */
 rk(A,T=H.lv){const i=A.sp.id??80,P=[1,5,10,30,60,80];if(i<=1)return T[0];for(let n=1;n<6;n++)if(i<=P[n])return lerp(T[n-1],T[n],(i-P[n-1])/(P[n]-P[n-1]));return T[5]}
 aid(A,T=H.ai){const i=A.sp.id??80,[a,b,c]=T;return i<=10?a:i<=60?lerp(a,b,(i-10)/50):i<=80?lerp(b,c,(i-60)/20):c}
 /* 타격 힘: 1라운드 KO가 절반을 넘게. 상대는 순위에 맞춤 */
 /* 나와 상대의 평균 등급 차이 */
 gapOf(A){if(!this.hm||this.o.train)return 0;const D=this.f[1-A.i];return clamp(avgG(A.sp.g)-avgG(D.sp.g),-6,6)}
 pow(A,arm){return Math.exp(H.gap*this.gapOf(A))*(A.hum?arm?H.pun:H.kic:this.rk(A)*(arm?1:.9))*this.pace()}
 /* 경기 빠르기: 양쪽에 똑같이. 상위권일수록 길게 */
 pace(){return(this.f[1].i===1&&this.hm&&!this.o.train?this.rk(this.f[1],H.pc):1)*Math.pow(H.rds,Math.min(4,this.round-1))}
 press(A,D){const d=this.vit(D)-this.vit(A);return(A.mo?A.hum?H.mo:H.moa:D.mo?A.hum?H.md:H.mda:1)*(A.hum&&D.nohead?H.nh:1)*(!A.hum&&this.vit(D)<.45?this.aid(A,H.end):1)*(1+clamp(d*H.rub,-.4,.8))*((A.rally||0)>this.t?1.35:1)*((D.stag||0)>this.t?1.2:1)*(D.low?D.hum?1.2:1.7:1)}/* 배터리가 바닥난 쪽은 더 크게 다침 */
 hurt(D,A,z,dm,e){
  let k=z;if(z==='chest')k='body',dm*=.92;if(e&&e.tp&&e.res!=='guard'&&D.hp[e.tp]>0&&zoneOf(e.tp)===z)k=e.tp;
  if(k==='leg'){k=D.hp.ll<=0?'lr':D.hp.lr<=0?'ll':(e?.side==='l'?'lr':'ll');if(D.hp[k]<=0)k='body'}
  if(k==='arm'){k=e&&e.side?(e.side==='l'?'ar':'al'):this.r()<.5?'al':'ar';if(D.hp[k]<=0)k=k==='al'?'ar':'al'}
  /* 막은 충격은 팔을 많이 상하게 해도 부수지는 못함 */if(e&&e.res==='guard'&&k[0]==='a')dm=Math.min(dm,Math.max(0,D.hp[k]-D.max[k]*.3));/* 잽은 어느 부위도 끝내지 못함 */if(e&&(e.gt==='gjab'||e.tech==='jab'&&!e.sig))dm=Math.min(dm,Math.max(0,D.hp[k]-D.max[k]*H.jf));/* 한 방으로 깎는 양의 한도: 보통, 부스터, 필살기, 바닥 주먹 */
  if(this.stm&&e)dm*=D.hum?STC.dt*(1+STC.rx*this.stRep(D)):STC.dm;const kv=this.stm&&(k==='head'||k==='body')?STC.kv:1;if(e)dm*=kv;if(this.hm&&e&&(k==='head'||k==='body')){const c=kv*D.max[k]*H.cap[e.sig?2:e.type==='gnp'?3:e.boost?1:0],q=.6*c;if(dm>q)dm=q+(c-q)*(1-Math.exp((q-dm)/(c-q)))}
  const was=D.hp[k];D.red=this.redV(D);D.redk=(k==='head'||k==='body')&&was/D.max[k]<WEAKQ;const ok1=this.o.train||(k==='head'||k==='body')&&was/D.max[k]>=WEAKQ;D.hp[k]=Math.max(ok1?D.max[k]*.06:0,was-dm);D.hitT=this.t;
  A.bst=Math.min(100,A.bst+dm*.75);D.bst=Math.min(100,D.bst+dm*.4);A.s.dmg+=dm;A.rs.dmg+=dm;D.s.taken+=dm;A.s.zone[k==='head'?'head':k==='body'?'body':k[0]==='a'?'arm':'leg']+=dm;
  if(was>0&&D.hp[k]<=0)this.broke(D,A,k);return k}
 broke(D,A,k){
  this.emit('broke',{a:D.i,part:k});
  if(k==='body')return this.finish(A.i,'KO','Body Shutdown');
  if(k==='head'){D.headoff=true;return this.finish(A.i,'KO','Head Destroyed')}
  if(D.hp.al<=0&&D.hp.ar<=0)return this.finish(A.i,'TKO','Arms Destroyed');
  if(D.hp.ll<=0&&D.hp.lr<=0)return this.finish(A.i,'TKO','Legs Destroyed')}
 /* ===== 동시에 치고받기 =====
    ex 는 지금 화면의 중심 공격, bg 는 그때 함께 진행 중인 다른 쪽 공격 */
 drop(i){if(this.ex&&this.ex.a===i&&(this.ex.type==='atk'||this.ex.type==='td')){this.ex=this.bg||null;this.bg=null}else if(this.bg&&this.bg.a===i)this.bg=null}
 live(){return this.hm&&!this.g&&!this.cl&&!this.sub&&!this.count&&!this.res}
 /* 상대가 공격하는 중에도 내 공격은 바로 나감 */
 human(dt){const f=this.f[0],e=this.ex;if(!f.buf&&!(f.q&&f.q.length))return;/* 내 동작이나 넘어뜨리기를 기다린 시간은 늦은 것으로 치지 않음 */if(e.a===0||this.bg||e.type!=='atk')for(const b of[f.buf,...(f.q||[])])if(b)b.fr=this.t;if(f.buf)f.buf.till=Math.max(f.buf.till,this.t+.12);
  if(e.a===0){if(!this.stm&&e.type==='atk'&&e.done&&this.t>=e.ti+(f.q&&f.q.length?.14:.3)*(e.te-e.ti)&&f.next<=e.te+.05){f.next=Math.min(f.next,this.t);this.ex=this.bg||null;this.bg=null;if(this.ex)this.human(dt)}else if(f.buf)f.buf.till=Math.max(f.buf.till,e.te+.35);return}
  if(this.bg||e.type!=='atk'&&e.type!=='td'){if(f.buf)f.buf.till=Math.max(f.buf.till,e.te+.35);return}
  const b=f.buf||f.q[0],q=this.slots(0,b.tn).find(q=>q.k===b.k),T=q&&TECH[q.t];if(!T||!T.dmg){b.fr=this.t;if(f.buf)f.buf.till=Math.max(f.buf.till,e.te+.35);return}
  this.doAct(f);if(f.chase)this.moveH(f,dt)}
 /* 스타일에 맞는 되받아치기 */
 stk(f){const st=f.sp.st,L=(st==='kick'?['calf','body','body','high','skick','knee']:st==='wres'||st==='subm'?['cross','hook','knee','calf']:st==='tank'?['hook','upper','elb']:st==='coun'?['cross','hook','upper','sback']:['cross','hook','upper']).filter(t=>f.can(t)&&(TECH[t].limb!=='leg'||f.hp.ll>0&&f.hp.lr>0));return L.length?L[Math.floor(this.r()*L.length)]:'cross'}
 /* 내가 치는 중에도 상대는 자기 차례가 되면 침 */
 rival(){const f=this.f[1],e=this.ex;if(this.bg||!e||e.a!==0||e.type!=='atk'&&!(this.stm&&e.hd&&(e.type==='td'||e.type==='cl'))||this.t<f.next||f.hot||(f.stag||0)>this.t||this.o.train&&this.o.train.mode!=='spar')return;
  const o=f.order&&this.t>=f.order.at?f.order.t:null;let t=this.lite(f,f.force?.t||o||f.plan);if(TECH[t]?.td||t==='clinch'){/* 넘어뜨리기는 내 공격이 끝난 틈에 들어감 */if(!e.done&&!(this.stm&&e.hd)||this.dist()>this.range(f,t)||this.o.train)return;if(t==='clinch')this.enterClinch(f);else this.takedown(f,t);return}if(!TECH[t]?.dmg)t=this.lite(f,this.stk(f));if(this.dist()>this.range(f,t))return;this.attack(f,t,{bonus:f.force?.b||0,ctr:!!f.force})}
 /* 체력: 머리와 몸통 가운데 더 위험한 쪽을 크게 봄 */
 /* 머리나 몸통이 빨간지. KO는 이 상태에서 맞았을 때만 */
 redV(f){return f.hp.body/f.max.body<WEAKQ||!f.nohead&&f.hp.head/f.max.head<WEAKQ}
 vit(f){const b=f.hp.body/f.max.body,h=f.nohead?b:f.hp.head/f.max.head;return Math.min(h,b)*.65+(h+b)*.175}
 /* 휘청임: 잠깐 공격도 못 하고 잘 막지도 못함. 한 번 휘청이면 얼마 동안은 다시 안 걸림 */
 stagger(D,d,why){if(!this.live()||this.o.train&&D.i===0||this.t<(D.stI||0))return false;D.stag=this.t+d;D.stI=D.stag+10;D.next=Math.max(D.next,D.stag);D.force=null;D.chase=null;this.drop(D.i);this.emit('stagger',{a:D.i,d,why});return true}
 /* 다운: 연타하면 빨리 일어남. 늦으면 상대가 덮침 */
 tickCount(){const c=this.count,D=this.f[c.a],A=this.f[1-c.a],q=this.t-c.t0;
  if(this.pnc&&c.a===1&&q>.6||c.a===0&&q>c.pn){this.count=null;this.pnc=0;this.emit('up',{a:c.a,quiet:1});this.toGround(A.i,this.r()<.5?'half':'guard');this.g.stun=this.t+.8;this.g.next=this.t+.6;A.next=this.t+.55;D.next=Math.max(D.next,this.g.stun);const p=A.pq;A.pq=null;if(A.hum&&p&&p.k!=='grap'){const u=this.slots(A.i,null).find(q=>q.k===p.k&&q.ok);if(u)A.buf={k:u.k,t:u.t,md:'top',till:this.t+2,at:this.t,tn:null,z:p.z,vo:p.vo}}return}
  if(this.t>=c.up){this.count=null;this.pnc=0;A.pq=null;D.stI=this.t+3;D.kdI=this.t+9;D.bal=80;const d=this.dist();if(d<1.25)this.push(A,D,1.25-d);A.next=Math.max(A.next,this.t+.35);D.next=this.t+.3;D.inp=A.inp=this.t;this.emit('up',{a:c.a})}}
 readDef(D,A,t){
  if(this.o.train)return D.i&&this.o.train.mode==='guard'&&this.r()<.6?(t==='calf'||t==='slk'?'check':'guard'):this.o.train.mode==='still'?null:this.r()<.25?'guard':null;
  /* 상대가 내 습관을 읽음: 같은 기술을 이어 쓸수록, 자주 쓸수록 잘 막음 */
  const H8=A.hist||(A.hist=[]);let n=1;for(let i=H8.length-1;i>=0&&H8[i]===t;i--)n++;const fr=H8.length>5?H8.filter(x=>x===t).length/H8.length:0;H8.push(t);if(H8.length>8)H8.shift();if(this.stm&&this.stRep(A)>.3){if(this.t-(A.rdT??-99)>12){A.rdT=this.t;this.emit('read',{a:A.i})}}
  let p=H.def+TAC[D.tac].def*.25+.012*(D.e.ai-3)+.01*(D.e.sn-A.e.sn);if(n>=3)p+=.24+.12*(n-3);if(this.stm&&n>=3)p+=STC.rd;if(fr>.5)p+=H.read+(fr-.5)*.5;if(this.vit(D)<.4)p+=.05;
  if(t==='high'||t==='skick'||t==='sback')p+=.1;if(t==='jab')p-=.05;if(A.pm&&TECH[t].limb==='arm')p+=PUN[A.pm].r;if(this.bg||this.ex&&this.ex.a===D.i&&!this.ex.done)p*=.4;if((D.stag||0)>this.t||D.hot)p*=.12;if(D.low)p*=.6;p=clamp(p,.02,.82);
  if(this.r()>p)return null;D.readN=n;
  const S=DK.filter(d=>DEF[d].vs.includes(t)&&d!=='frame'&&d!=='guard'&&!(d==='back'&&D.caged)),ct=n>=3?.6:.38;
  return S.length&&this.r()<ct?S[Math.floor(this.r()*S.length)]:'guard'}
 tickEx(){
  const e=this.ex,b=this.bg;if(!e.done&&this.t>=e.ti){e.done=1;e.type==='atk'?this.hitAtk(e):e.fn(e)}
  if(this.res)return;if(b&&this.bg===b){if(!b.done&&this.t>=b.ti){b.done=1;b.type==='atk'?this.hitAtk(b):b.fn(b)}if(this.bg===b&&this.t>=b.te&&b.done)this.bg=null}
  if(this.bg&&(this.g||this.cl||this.sub||this.count||this.res))this.bg=null;
  if(this.ex===e&&this.t>=e.te&&e.done){this.ex=this.bg||null;this.bg=null;if(e.after)e.after()}}
 hitAtk(e){
  const A=this.f[e.a],D=this.f[1-e.a],T=TECH[e.tech];let dm=0;
  if(D.hum&&e.res!=='whiff'&&(!this.isAuto(D)||D.fdef))this.resolveH(e,A,D);
  if(this.hm&&!e.cl&&!e.sig&&A.hum&&e.res==='hit'&&this.dist()>this.range(A,e.tech)+.25)e.res='miss';
  const V=this.ex===e?this.bg:this.ex,wind=this.hm&&V&&V.a===D.i&&!V.done&&(V.type==='atk'||V.type==='td')&&(this.t-V.t0)/(V.ti-V.t0)>.72;e.cnt=this.hm&&!e.cl&&e.res==='hit'&&T.dmg>=(D.hum?11:7)&&this.t>(A.cnT||0)&&(wind||e.ctr||(D.whf||0)>this.t);if(this.hm&&!e.cl)e.pw*=e.sig?1.2:T.dmg<7?.6:T.dmg<11?.8:1.2;if(e.cnt){e.pw*=1.5;A.cnT=this.t+5}
  A.next=this.t+(this.hm&&!A.hum?this.rst(A):this.rest(A));D.next=Math.max(D.next,this.t+(this.hm?T.dmg<6?.1:T.dmg<12?.2:.3:.15)*(this.stm&&!D.hum?STC.nx:1));A.combo=0;
  const cont=()=>{if(this.r()<sig(-.5+K.sp*4*(A.e.sp-D.e.sp)*.6+(TAC[A.tac].int<.9?.45:0))){A.next=e.te+.02;A.combo=1}};
  switch(e.res){
   case'hit':dm=e.pw;if(this.hm)D.gdR=Math.max(0,(D.gdR||0)-(e.half?-.1:.08));A.s.land++;cont();if(wind&&e.cnt||e.boost){this.drop(D.i);D.force=null;D.next=Math.max(D.next,this.t+.3)}break;
   case'guard':dm=e.pw*(e.boost?.42:H.grd);if(this.hm){D.gdR=Math.min(1,(D.gdR||0)+.12);e.chip=e.pw*(H.chip+H.chg*D.gdR)*(D.low?1.8:1)}if(this.hm&&A.hum&&D.readN>=3){D.force={t:'cross',b:.4};D.next=this.t+.05}break;
   case'parry':D.force={t:'cross',b:.7};D.next=this.t;break;
   case'slip':if(!e.duck){D.force={t:'hook',b:.6};D.next=this.t}break;
   case'back':D.bat=Math.min(D.bmax,D.bat+1);this.push(A,D,.35);if(TAC[D.tac].ctr>1.2){D.force={t:'cross',b:.3};D.next=this.t+.1}break;
   case'check':{const k='l'+e.side;const r=e.pw*.6;A.hp[k]-=0;e.back=r;this.hurt(A,D,'leg',r,{side:e.side==='l'?'r':'l'});break}
   case'catch':D.force={t:this.hm&&this.r()<.6?'hook':'single',b:.9};D.next=this.t;D.bat-=1;break;
   case'frame':D.bat=Math.max(0,D.bat-2.5);this.cl=null;this.push(D,A,.5);this.emit('break',{a:D.i});break;
   default:{if(this.hm&&!e.cl){A.whf=this.t+.5;if(!D.hum&&!D.hot&&this.r()<.75){D.force={t:D.can('hook')&&this.r()<.5?'hook':'cross',b:.3};D.next=this.t}break}const hi=e.tech==='high'||e.tech==='skick';if(hi||e.res==='whiff'){const p=(hi?.2:.05)*Math.exp(-.1*(A.e.sn+A.e.ai*.5-2));if(this.r()<p){A.s.slipfall++;this.emit('impact',{ex:e,dm:0});this.mkPlan(A);A.force=null;return this.slip(A,D,'self')}}
    if(T.dmg>=11){D.force=this.r()<.35+(A.sp.spin&&(e.tech==='high'||e.tech==='skick')?.4:0)?{t:'cross',b:A.sp.spin?1:.35}:null;if(D.force)D.next=this.t}}}
  if(D.hum&&D.force){D.ctrT=this.t+1.3;D.force=null}if(this.hm&&!D.hum&&D.force&&['cross','hook'].includes(D.force.t)&&!e.cl){if(['wres','subm'].includes(D.sp.st)&&this.r()<.3&&!this.o.train)D.force.t=D.can('single')&&this.r()<.4?'single':'double';else if(this.r()<H.fk)D.force.t=this.stk(D)}
  if(A.hum){A.chT=e.te;A.hitL=e.res==='hit';A.combo=0;if(this.isAuto(A))A.next=this.t+this.R(1.7,3.1);else{A.next=e.te+(A.ch>=4?.1:.01);if(A.ch>=4&&!((D.stag||0)>this.t)){A.ch=0;D.next=Math.min(D.next,this.t+.05)}}}
  A.force=null;if(A.i===e.a)this.mkPlan(A);if(e.res==='hit'&&A.sp.spin&&(e.tech==='high'||e.tech==='skick')&&this.r()<.4){A.force={t:e.tech,b:-.1};A.next=e.te}
  if(this.count||this.res)return;
  e.dm=dm;
  if(dm>0){
   if(e.res==='guard'){e.part=this.hurt(D,A,e.zone==='leg'?'leg':'arm',dm,e);if(e.chip&&!this.res){this.hurt(D,A,e.zone,e.chip,{side:e.side,tech:e.tech,sig:e.sig});if(this.res)return}e.arm=1;D.bal-=dm*.7;this.emit('impact',{ex:e,dm})}
   else{
    const k=this.hurt(D,A,e.zone,dm,e);e.part=k;if(e.boost&&!this.res&&!this.cl)this.push(A,D,.75);
    this.emit('impact',{ex:e,dm,part:k});if(this.res)return;
    if(this.live()){if(k==='body'){D.bat=Math.max(0,D.bat-dm*.28)}const hh=this.vit(D),big=T.dmg>=11||e.boost||e.cnt&&T.dmg>=8,hd=e.zone==='head';
     D.bal-=dm*(e.tech==='calf'?1.6*(e.rq??1):.7);if(e.cnt)this.emit('counter',{a:A.i,ex:e});
     if(big&&!this.o.train&&this.t>(D.kdI||0)&&this.r()<(this.stm?D.hum?STC.kt*(1+STC.rx*this.stRep(D)):STC.km*(1-STC.rk*this.stRep(this.f[0])):1)*(H.kd*(1.7-hh)*(hd?1.3:.8)*(e.rq??1)+(e.boost?.25:0)+((D.stag||0)>this.t?.1:0))*(T.dmg>=16?1.5:1))return this.knock(D,A,dm,hh);
     if(e.boost||e.cnt&&this.r()<.25*(e.rq??1)||big&&this.r()<H.stg*(1.5-hh*.6)*(e.rq??1)||D.bal<=0){if(D.bal<=0)D.bal=60;this.stagger(D,D.hum?.5:e.boost?1:.7,e.cnt?'ctr':'')}else if(D.hum&&T.dmg>=11&&this.ex&&this.ex.a===0&&!this.ex.done)this.drop(0);return}
    if(k==='body'){D.bat=Math.max(0,D.bat-dm*(.28+(A.sp.drain?.28:0)));D.heat=Math.min(99,D.heat+dm*.22)}
    D.bal-=dm*(e.tech==='calf'?2.1:1.25)*Math.exp(-.02*(D.e.sn-A.e.sn));
    if(e.zone==='head'||e.zone==='chest'||(k==='body'&&dm>13)){
     const hh=e.zone==='head'?D.hp.head/D.max.head:D.hp.body/D.max.body;
     const p=clamp((dm-8.5)/38*K.kd*(1.75-hh*1.15)*(e.zone==='head'?1:.6),0,.75);
     if(this.r()<p)return this.knock(D,A,dm,hh)}
    if(D.bal<=0)return this.slip(D,A,'bal')}
  }else this.emit('impact',{ex:e,dm:0});
  if(this.cl&&e.res!=='frame')this.cl.n++}
 push(f,from,m){/* f 반대로 from 이동 */const dx=from.x-f.x,dz=from.z-f.z,d=Math.hypot(dx,dz)||1;from.x+=dx/d*m;from.z+=dz/d*m;const r=Math.hypot(from.x,from.z);if(r>3.05){from.x*=3.05/r;from.z*=3.05/r}}
 /* UFC에는 카운트가 없음: 쓰러지면 상대가 바로 위로 들어가 그라운드가 이어짐 */
 knock(D,A,dm,hh){if(this.o.train){this.emit('trdown',{a:D.i});return}
  this.cl=null;this.ex=null;A.s.kd++;A.rs.kd++;D.bal=55;D.force=A.force=null;
  const T=(this.R(2.2,7.4)+(1-hh)*4.2+dm*.05)*Math.exp(-.045*(D.e.sn-A.e.tq*.5-A.e.sn*.5));
  this.emit('knock',{a:D.i});
  if(T>(this.hm?H.ko:KO_T)&&(!this.hm||hh<H.kdo)&&D.redk)return this.finish(A.i,'KO','Strikes');
  if(this.hm){this.bg=null;D.kdI=this.t+9;this.pnc=0;const w=D.hum?2.7:clamp(2.1+(1-hh)*.8-.05*D.e.sn,1.5,2.6);this.count={a:D.i,t0:this.t,up:this.t+w,pn:D.hum?1.9:9};if(A.hum){A.gcd=0;A.pq=null}const pb=A.buf;if(this.eat(D))this.count.up-=.16;if(this.eat(A)){this.pnc=1;const u=pb&&this.slots(A.i,null).find(q=>q.k===pb.k&&q.ok);A.pq={k:u?u.k:'jab',z:pb&&pb.z}}this.clr(D,'mode');this.clr(A,'mode');D.stag=0;this.drop(0);this.drop(1);return}
  this.toGround(A.i,this.r()<.45?'half':'guard');this.g.stun=this.t+clamp(T*.32,.8,2.6);this.g.next=this.t+.6;A.next=this.t+(A.hum?.55:.7);D.next=Math.max(D.next,this.g.stun)}
 slip(D,A,why){if(this.o.train){D.bal=100;return}this.cl=null;this.ex=null;D.bal=60;this.emit('fall',{a:D.i,why});D.force=A.force=null;
  this.toGround(A.i,this.r()<.75?'guard':'half');A.next=this.t+.8;D.next=Math.max(D.next,this.t+.5)}
 /* --- 클린치 --- */
 enterClinch(A){const D=this.f[1-A.i];this.useCard(A,'clinch');A.s.use.clinch=(A.s.use.clinch||0)+1;
  let esc=this.r()<sig(-.7+K.td*.6*(D.e.lg+D.e.ar-A.e.ar-A.e.tq)*.5+TAC[D.tac].def-(A.hum?.35:0));
  if(this.o.train&&D.i&&this.o.train.mode==='still')esc=false;
  const e={type:'cl',a:A.i,t0:this.t,ti:this.t+.35,te:this.t+.6,esc,fn:()=>{A.next=this.t+this.rest(A);D.next=Math.max(D.next,this.t+.4);this.mkPlan(A);
   if(esc){D.s.def.frame=(D.s.def.frame||0)+1;this.push(D,A,.45);this.emit('break',{a:D.i})}
   else{this.cl={a:A.i,n:0,till:this.t+this.R(3.5,6.5),next:this.t+.35};this.emit('clinch',{a:A.i})}}};
  this.ex=e;this.emit('start',{ex:e})}
 clinch(){const c=this.cl;
  const[a,b]=this.f;const d=this.dist();if(d>.62){const dx=(b.x-a.x)/d,dz=(b.z-a.z)/d,m=(d-.62)*.12;a.x+=dx*m;a.z+=dz*m;b.x-=dx*m;b.z-=dz*m}
  if(this.t<c.next)return;c.next=this.t+this.R(.5,.95)*(this.stm?STC.gn:1);
  if(this.t>c.till||c.n>4){this.cl=null;this.push(a,b,.35);this.emit('break',{a:1-c.a});a.next=this.t+.5;b.next=this.t+.6;return}
  const A=this.stm?this.f[1]:this.r()<.66?this.f[c.a]:this.f[1-c.a],D=this.f[1-A.i];if(A.hot||A.hum||this.gcT(A,'knee')>0||this.o.train&&this.o.train.mode!=='spar')return;
  const w={};if(A.can('knee')&&!(A.hp.ll<=0||A.hp.lr<=0))w.knee=1.6*(A.st?.bias.knee||1)*(A.sp.bias?.knee||1);if(A.can('upper'))w.upper=1;else w.hook=.8;if(A.can('elb'))w.elb=.8*(A.st?.bias.elb||1);
  if(A.can('single'))w.single=.8*(TAC[A.tac].w.single||1);w.double=A.can('single')?.1:.5*TAC[A.tac].w.double;if(A.can('guil'))w.guil=.1*(A.tac==='ground'?2.2:1)*(A.sp.st==='subm'?2:1);if(this.t<(A.subN||0))delete w.guil;
  if(D.nohead)delete w.guil;
  let t=this.pick(w);const o=A.order;if(o&&this.t>=o.at&&['knee','upper','elb','hook','single','guil'].includes(o.t)&&(w[o.t]||o.t==='hook'))t=o.t;
  if(t==='guil'){this.cl=null;this.startSub(A,'guil',A.i,1);return}
  if(TECH[t].td)return this.takedown(A,t);
  this.attack(A,t)}
 /* --- 테이크다운 --- */
 takedown(A,t){const D=this.f[1-A.i],T=TECH[t],card=this.useCard(A,t);this.cost(A,T);A.s.tda++;A.s.use[t]=(A.s.use[t]||0)+1;
  const fb=A.force?.b||0;A.force=null;
  let v=-.12+(A.tac==='ground'?.42:0)+K.td*(A.e.tq*.65+A.e.lg*.35-D.e.lg*.6-D.e.sn*.4)+this.edge(A,D)*1.3+fb+(card?.4:0)+D.ll*3-A.ll*1+(1-D.bal/100)*1.1+(D.low?.4:0)-(A.low?.4:0)+(this.cl?.35:0)+(D.tac==='ground'?-.2:0)+A.tune-D.tune;
  if(D.hot)v+=1.5;
  let def=null;if(D.fdef&&this.t<D.fdef.till&&D.fdef.d!=='ctr'){def=D.fdef.d;D.fdef=null;if(DEF[def].vs.includes(t))v-=1.7}
  if(D.hum&&!this.isAuto(D))v+=.35;
  let ok=this.r()<sig(v)||this.o.train?.mode==='still'&&D.i===1;
  if(!ok&&(!def||!DEF[def].vs.includes(t)))def=t==='single'&&this.r()<.6?'under':'sprawl';if(ok)def=null;
  if(def)D.s.def[def]=(D.s.def[def]||0)+1;
  const e={type:'td',a:A.i,tech:t,ok,def,t0:this.t,ti:this.t+T.pre*this.tempo(A)*(D.hum?H.tele:1),te:this.t+T.pre*this.tempo(A)*(D.hum?H.tele:1)+T.rec,fn:()=>{
   if(D.hum&&ok){const q=this.hblk(D,e),dg=D.dg&&this.t-D.dg.t<.45;if(q===2&&this.r()<.93||q===1&&this.r()<(dg?.75:D.crh?.62:.38)||this.dist()>this.range(A,t)+.4){ok=false;def='sprawl';e.def=def;D.s.def[def]=(D.s.def[def]||0)+1;if(q===2)this.emit('perfect',{a:D.i})}}
   this.mkPlan(A);A.next=this.t+this.rest(A);D.next=Math.max(D.next,this.t+.3);
   if(ok){A.s.td++;D.bal=60;this.cl=null;this.ex=null;this.emit('td',{a:A.i,tech:t});
    this.toGround(A.i,this.r()<clamp(.12+.03*(A.e.jt-D.e.jt),.03,.4)?'side':this.r()<.4?'half':'guard')}
   else{this.emit('stuff',{a:D.i,def});this.cl=null;
    if(def==='sprawl'&&D.hum){if(this.r()<.35){this.ex=null;this.toGround(D.i,'half')}else{this.push(D,A,.45);A.next=Math.max(A.next,this.t+.5)}}
    else if(def==='sprawl'){const q=this.r();
     if(q<.15&&!this.o.train&&D.can('guil')&&!A.nohead){this.ex=null;this.startSub(D,'guil',D.i,1)}
     else if(q<.32+(D.tac==='ground'?.4:.14)){this.ex=null;this.toGround(D.i,'half')}
     else if(D.can('knee')&&!this.isAuto(D)){D.force={t:'knee',b:.2};D.next=this.t+.05;this.cl={a:D.i,n:3,till:this.t+2,next:this.t+9}}
     else{D.force={t:'hook',b:.2};D.next=this.t+.05}
     if(this.cl){this.ex=null;if(!(this.gcT(D,'knee')>0))this.attack(D,'knee',{ctr:1,bonus:.2});this.cl=null}}
    else this.push(D,A,.3)}}};
  this.ex=e;this.emit('start',{ex:e})}
 /* --- 그라운드 --- */
 toGround(top,st){this.g={top,st,age:0,quiet:0,next:this.t+.95};this.cl=null;this.f.forEach(f=>{f.force=null;f.chase=null;f.esc=f.escH=0;f.shD=0});if(this.f[top].hum)this.f[top].gcd=0;
  const T=this.f[top],B=this.f[1-top];B.x=T.x+(B.x-T.x)*.5;B.z=T.z+(B.z-T.z)*.5;this.emit('pos',{top,st,first:1});this.stSeq(1-top,'Fall',[[.25,'Drop'],[.55,'Land']])}
 setPos(st,top){const g=this.g;if(!g)return;g.st=st;if(top!=null&&top!==g.top){g.top=top;if(this.f[top].hum)this.f[top].gcd=0}g.quiet=0;g.next=this.t+.75;this.emit('pos',{top:g.top,st})}
 toStand(who,why){this.g=null;const[a,b]=this.f;const d=this.dist();const dx=(b.x-a.x)/(d||1)||1,dz=(b.z-a.z)/(d||1),m=(1.25-d)/2;a.x-=dx*m;a.z-=dz*m;b.x+=dx*m;b.z+=dz*m;
  for(const f of this.f){f.next=this.t+this.R(1.15,1.45);f.bal=Math.max(f.bal,55)}this.emit('standup',{a:who,why});this.stSeq(who??0,'Stand Up',[[.28,'Knees'],[.56,'Rise'],[.8,'Stance']])}
 gAct(f,name,dur,fn,x={}){if(this.g&&f.i!==this.g.top){this.g.un=Math.max(0,(this.g.un||0)-3);this.g.ud=(this.g.ud||0)*.5}const e={type:'g',a:f.i,name,t0:this.t,ti:this.t+dur*.6,te:this.t+dur,fn,...x};this.ex=e;this.emit('start',{ex:e})}
 ground(){const g=this.g;if(this.t<g.next)return;
  const T=this.f[g.top],B=this.f[1-g.top],lv=STK.indexOf(g.st);
  
  g.next=this.t+this.R(.35,.8)*(this.stm?STC.gn:1);
  const adv=K.td*(T.e.jt*.4+T.e.tq*.4+T.e.ai*.2-B.e.jt*.5-B.e.sn*.3-B.e.lg*.2)+T.tune-B.tune+this.edge(T,B)*.6;
  const wantStand=['out','counter','rest','press'].includes(B.tac)?1.35:1;
  const hT=T.hum,hB=B.hum,au=this.isAuto(this.f[0]);let bt=this.r()<.40;
  if(hB){bt=au&&this.r()<.22;if(!bt)g.next+=.25}if(hT){bt=this.r()<(this.stm?.9:.55);g.next+=.3;if(!bt&&(!au||this.r()<.55))return}
  /* 아래 선수 차례 */
  if(bt&&!B.hot&&!(g.stun>this.t)){
   const w={};
   if(lv===0&&B.can('tri')&&!T.nohead)w.tri=.26*(B.tac==='ground'?2:1);if(lv===0&&B.can('armb'))w.armb=.18*(B.tac==='ground'?2:1);if(lv<=1&&B.can('heel'))w.heel=.15*(B.tac==='ground'?1.8:1);
   if(lv===4)w.bridge=1.2;else w.bridge=2*wantStand;
   if(hB)for(const k in w)if(k!=='bridge')delete w[k];if(this.t<(B.subN||0))for(const k in w)if(TECH[k]?.sub)delete w[k];
   let t=this.pick(w);const o=B.order;if(o&&this.t>=o.at&&w[o.t])t=o.t;
   if(TECH[t]?.sub){this.startSub(B,t,B.i,0);return}if(this.stm&&!hB&&(B.hp.al>0||B.hp.ar>0)&&this.r()<STC.up){this.pound(B,{...GPK.gjab,gt:'gjab',z:null,mul:.36});return}
   const ok=this.r()<sig(-.62-(g.hold>this.t?1.5:0)-lv*.16-adv+(B.bal-60)*.004-(B.low?.4:0));B.s.def.bridge=(B.s.def.bridge||0)+1;
   B.bat=Math.max(0,B.bat-1.6);
   this.gAct(B,'bridge',1,()=>{if(!ok){this.emit('gfail',{a:B.i});return}g.quiet=0;
    if(lv>=2){this.setPos(this.r()<.5?'half':'guard')}
    else if(this.r()<(B.tac==='ground'?.55:.22))this.setPos('guard',B.i);
    else{this.ex=null;this.toStand(B.i,'Technical stand-up')}},{ok,def:'bridge'});return}
  /* 위 선수 차례 */
  if(T.hot)return;
  const leave=T.tac==='out'||T.tac==='rest'?.22:.03;if(this.r()<leave&&lv<3){this.toStand(T.i,'Backed off');return}
  const w={pound:1.5+lv*.5,pass:lv<4?1.9:0};
  const sm=(T.sp.st==='subm'?1.7:1)*(T.tac==='ground'?1.25:.8);
  if(lv===4&&T.can('rnc')&&!B.nohead)w.rnc=2.6*sm;if((lv===3||lv===2)&&T.can('armb'))w.armb=.5*sm*(1+B.la*3)*(B.sp.weak?.armb?1.6:1);if(lv<=1&&T.can('heel'))w.heel=.16*sm;if(lv===4&&(B.nohead||!T.can('rnc')))w.armb=T.can('armb')?1.2*sm:0;
  if(T.hp.al<=0&&T.hp.ar<=0)delete w.pound;
  if(this.t<(T.subN||0))for(const k in w)if(TECH[k]?.sub)delete w[k];if(hT){for(const k in w)if(k!=='pound')delete w[k];if(!w.pound||this.gcT(T,'pound')>0)return}
  let t=this.pick(w);const o=T.order;if(o&&this.t>=o.at&&w[o.t])t=o.t;
  if(TECH[t]?.sub){this.startSub(T,t,T.i,0);return}
  if(t==='pass'){const ok=this.r()<sig(-.25+adv);T.bat=Math.max(0,T.bat-1.2);this.gAct(T,'pass',1.05,()=>{if(ok)this.setPos(STK[lv+1]);else this.emit('gfail',{a:T.i,pass:1})},{ok});return}
  this.pound(T)}
 /* 파운딩 (아래에서 치는 펀치 포함) */
 pound(T,o={}){if(!T.hum&&!o.gt&&this.gcT(T,'pound')>0)o={...GPK.gjab,...o,gt:'gjab'};const g=this.g,B=this.f[1-T.i],up=g.top!==T.i,lv=up?0:STK.indexOf(g.st);
  const P=TECH.pound;this.useCard(T,'pound');this.cost(T,P,o.mul>1.2?1.4:1);T.s.att++;T.s.use.pound=(T.s.use.pound||0)+1;
  const man=B.hum&&!this.isAuto(B);let df=null;if((lv===0||lv===1)&&!man&&!(g.stun>this.t)&&this.o.train?.mode!=='still')df=this.r()<sig(.1+TAC[B.tac].def+K.ai*(B.e.ai-T.e.ai)-lv*.5)?'cguard':null;
  if(B.fdef&&this.t<B.fdef.till&&['cguard','bridge'].includes(B.fdef.d)){df=B.fdef.d==='cguard'?'cguard':df;B.fdef=null}
  if(df)B.s.def.cguard=(B.s.def.cguard||0)+1;
  const hit=this.o.train?.mode==='still'&&T.hum||this.r()<sig(.65+lv*.12+K.acc*(T.e.ar-B.e.ar)*.7+K.acc*(T.e.sn-B.e.sn)*.7+this.edge(T,B)+(o.acc||0));
  let tp=T.hum&&T.aimP&&o.z!=='body'&&HITP.pound.includes(T.aimP)&&B.hp[T.aimP]>0&&!(T.aimP==='head'&&B.nohead)?T.aimP:null;let z=tp?zoneOf(tp):o.z||(T.aim==='body'?'body':T.aim==='head'?'head':this.r()<.68?'head':'body');if(z==='head'&&(B.headoff||B.nohead))z=B.nohead?'chest':'body';
  let side=this.r()<.5?'l':'r';if(o.side)side=o.side;if(T.hp['a'+side]<=0)side=side==='l'?'r':'l';
  let pw=P.dmg*(.78+lv*.13)*K.dmg*this.xm(T,B,'arm')*Math.exp(K.tq*T.e.tq-K.fr*B.e.fr+(K.fr-K.tq)*5)*T.mult()*this.R(.75,1.25)*(df?.4:1)*(o.mul||1)*Math.exp(H.gap*this.gapOf(T))*(T.hum?H.gd*1.5:this.hm?this.rk(T)*1.1:1)*(this.hm?this.pace():1);const bo=this.useBoost(T,7.5);if(bo)pw*=BST.mul;
  const sl=this.tempo(T)*(B.hum?H.tele*.9:1)*(T.hum?.52:1)*(o.slow||1)*(bo?1.5:1);
  const e={type:'gnp',boost:bo,a:T.i,tech:'pound',up,gt:o.gt,elbow:!!o.elbow,zone:z,tp,side,res:hit?(df?'cguard':'hit'):'miss',def:df,t0:this.t,ti:this.t+P.pre*sl,te:this.t+P.pre*sl+P.rec*this.tempo(T),fn:e=>{
   if(B.hum&&hit&&!df){const q=this.hblk(B,e);if(q||B.hug>this.t){df='cguard';e.res=e.def=df;pw*=q===2?.1:.4;B.s.def.cguard=(B.s.def.cguard||0)+1;if(q===2){B.ctrT=this.t+1.8;B.next=this.t;this.emit('perfect',{a:B.i})}}}
   if(!hit){this.emit('impact',{ex:e,dm:0});return}
   T.s.land++;g.quiet=0;if(!df&&(o.gt!=='gjab'||bo))g.dl=0;if(B.esc&&!df)B.esc=Math.max(0,B.esc-5);if(!up){if(df)g.un=Math.max(0,(g.un||0)-2);else{g.un=(g.un||0)+1;g.ud=(g.ud||0)+pw}}const k=this.hurt(B,T,z,pw,e);e.part=k;this.emit('impact',{ex:e,dm:pw,part:k});if(this.res)return;if(!up&&!df){if(o.gt!=='gjab'&&g.un>=STOP.n&&g.ud>STOP.d&&B.red)return this.finish(T.i,'TKO','Referee Stoppage');if(g.un===STOP.n-2)this.emit('refwarn',{a:B.i})}
   if(k==='body')B.bat=Math.max(0,B.bat-pw*(.25+(T.sp.drain?.25:0)));
   if(df&&!up&&!B.hum&&B.can('tri')&&!T.nohead&&this.r()<.14){this.ex=null;this.startSub(B,'tri',B.i,0)}
   else if(this.r()<.5&&!B.hum)g.next=e.te}};
  if(o.gt!=='gjab')this.gc(T,e.ti);this.ex=e;this.emit('start',{ex:e})}
 /* --- 서브미션 --- */
 startSub(A,t,ai,standing){const D=this.f[1-A.i],T=TECH[t];this.ex=null;if(this.stm&&D.hum){D.blk=D.crh=false;D.dg=null}const card=this.useCard(A,t);this.cost(A,T);A.s.suba++;A.s.use[t]=(A.s.use[t]||0)+1;
  if(standing&&!this.g){this.g={top:t==='guil'?D.i:A.i,st:'guard',age:0,quiet:0,next:0};D.x=A.x+(D.x-A.x)*.6;D.z=A.z+(D.z-A.z)*.6}
  if(this.g&&t==='guil'&&this.g.top===A.i){this.g.top=D.i;this.g.st='guard'}if(this.g)this.g.un=0;this.sub={a:A.i,t,p:card?16:8,t0:this.t,nd:this.t+this.R(.7,1.1),card};if(D.hum){D.blkAt=-9;Object.assign(this.sub,{e:0,wt:this.t+1,on:0,gd:0,pt:-9,pf:0})}this.emit('sub',{a:A.i,tech:t})}
 tickSub(dt){const s=this.sub,A=this.f[s.a],D=this.f[1-s.a],T=TECH[s.t];
  if(this.g)this.g.quiet=this.g.dl=0;
  const adv=K.sub*(A.e.jt*.6+A.e.tq*.4-D.e.jt*.65-D.e.tq*.15-D.e.sn*.2)+(A.tune-D.tune)*.6;
  let r=11.5*K.subRate*T.rate*Math.exp(adv*1.15)*(A.low?.6:1)*(D.low?1.25:1)*(D.sp.weak?.[s.t]||1)*(s.card?1.12:1);if(s.t==='armb')r*=1+D.la*2;
  if(D.hot)r*=1.4;if(A.hum)r*=.72;if(D.hum)r*=this.subDef(s,D,dt)*(this.stm?STC.sv:1);let gs=1;if(this.stm){const was=s.mv;if(A.hum){gs=s.go>0?STC.sb*(1-STC.ru*this.stRep(A)):0;s.go=Math.max(0,(s.go||0)-dt)}else{s.cy=((s.cy||0)+dt)%(.4+STC.P);gs=s.cy<.4?(.4+STC.P)/.4:0}s.mv=gs>0;if(s.mv!==was)this.emit(s.mv?'stg':'stp',{a:s.a,i:Math.min(2,Math.floor(s.p/34))});r*=gs}s.p+=r*dt;A.bat=Math.max(0,A.bat-dt*.9);D.bat=Math.max(0,D.bat-dt*.9);A.heat=Math.min(99,A.heat+dt*1.6);
  if(s.t==='armb'||s.t==='heel'){const k=s.t==='armb'?(D.hp.ar>0?'ar':'al'):(D.hp.lr>0?'lr':'ll');const dm=dt*3.4*gs;this.hurt(D,A,k[0]==='a'?'arm':'leg',0);D.hp[k]=Math.max(1,D.hp[k]-dm);A.s.zone[k[0]==='a'?'arm':'leg']+=dm;A.s.dmg+=dm;A.rs.dmg+=dm;D.s.taken+=dm}
  if(s.p>=100){if(s.t==='armb'&&!this.o.train){const k=D.hp.ar>0?'ar':'al';D.hp[k]=0;this.emit('broke',{a:D.i,part:k})}return this.finish(A.i,'Submission',T.n)}
  if(this.t>=s.nd&&!(this.o.train?.mode==='still'&&D.i)&&!(D.hum&&!this.isAuto(D)&&!D.fdef)){s.nd=this.t+this.R(.75,1.15);const d=DK.find(d=>DEF[d].vs.includes(s.t)&&d!=='bridge');
   let v=.3-adv*1.2+TAC[D.tac].def*.5;if(D.fdef&&this.t<D.fdef.till){if(D.fdef.d===d)v+=1.8;D.fdef=null}
   D.s.def[d]=(D.s.def[d]||0)+1;
   if(this.r()<sig(v)){const c=this.R(12,30);s.p-=c;this.emit('subdef',{a:D.i,def:d,ok:1});
    if(s.p<=0)this.subEsc(D,A)}
   else this.emit('subdef',{a:D.i,def:d,ok:0})}}
 /* 사람이 걸렸을 때. Defend 를 누르고 있으면 조임이 느려지고, 상대 손이 풀리는 틈(on)에 Escape 를 누르면 크게 빠져나옴 */
 subDef(s,D,dt){if(s.on&&this.t>s.we){s.on=0;s.wt=this.t+this.R(.8,1.3)}
  if(!s.on&&this.t>=s.wt){s.on=1;s.we=this.t+.65*(this.stm?STC.tw:1);this.emit('subgap',{a:D.i})}
  s.gd=D.blk&&this.t-s.pt>.3?1:0;if(this.t-s.pt>.9)s.e=Math.max(0,s.e-3*dt);if(!s.gd)return 1;
  D.bat=Math.max(0,D.bat-dt*1.1);return D.low?.6:D.hp.al<=0&&D.hp.ar<=0?.55:.33}
 subTap(f,o,s,adv,tw=1){const w=(f.low?.7:1)*(f.hot?.6:1)*Math.exp(adv);const wild=this.t-s.pt<.32;/* 마구 누르다 걸린 것은 작게 */if(s.on){s.on=0;s.wt=this.t+this.R(.8,1.3);if(!wild)s.pf++;s.e+=(wild?12:34)*w;s.p=Math.max(1,s.p-(wild?4:12));this.emit('subhit',{a:f.i,wild})}
  else{s.pt=this.t;s.e+=1.9*w*tw}
  if(s.e>=100)this.subEsc(f,o)}
 subEsc(D,A){const s=this.sub,d=DK.find(d=>DEF[d].vs.includes(s.t)&&d!=='bridge');this.sub=null;this.emit('subesc',{a:D.i,def:d,tech:s.t,pf:s.pf||0});D.next=A.next=this.t+.4;
  if(D.hum){A.subN=this.t+6;A.next=this.t+.9;if(s.pf>1){this.toStand(D.i,'Choke escape');return}if(s.t==='rnc'){this.toG2(A.i,'half');return}}
  if(d==='stack')this.toG2(D.i,'half');else if(d==='kneeout')this.toStand(D.i,'Leg freed');else if(s.t==='guil'){this.r()<.5?this.toStand(D.i,'Guillotine escape'):this.toG2(D.i,'guard')}else this.toG2(A.i,'side')}
 toG2(top,st){if(!this.g)this.g={top,st,age:0,quiet:0,next:0};this.setPos(st,top)}
 /* --- 라운드/판정 --- */
 endRound(){
  const[a,b]=this.f;const v=f=>f.rs.dmg*1+f.rs.kd*14+f.rs.ctrl*.42;const df=v(a)-v(b);
  const j=[0,1,2].map(()=>{const n=df+this.R(-4.5,4.5),l=Math.abs(n)>T8?8:9;return n>=0?[10,l]:[l,10]});this.cards.push(j);
  this.sub=null;this.ex=null;this.bg=null;this.cl=null;const last=this.round>=this.rounds;
  this.emit('bell',{round:this.round,last});
  if(last){const tot=[0,1,2].map(k=>this.cards.reduce((s,c)=>[s[0]+c[k][0],s[1]+c[k][1]],[0,0]));
   const w0=tot.filter(x=>x[0]>x[1]).length,w1=tot.filter(x=>x[1]>x[0]).length;const S=tot.reduce((s,x)=>s+x[0]-x[1],0)/3;
   let w=w0>w1?0:w1>w0?1:a.s.dmg>=b.s.dmg?0:1;this.tot=tot;return this.finish(w,'Decision',w0===3||w1===3?'Unanimous':w0&&w1?'Split':'Majority',Math.abs(S))}
  this.state='corner'}
 autoCorner(f){const wp=Object.keys(LIMBS).sort((a,b)=>f.hp[a]/f.max[a]-f.hp[b]/f.max[b])[0];
  const o={cool:f.heat/70,bat:1-f.bat/f.bmax,fix:(1-f.hp[wp]/f.max[wp])*.95};return Object.entries(o).sort((a,b)=>b[1]-a[1])[0][0]}
 nextRound(c0,c1){
  this.f.forEach((f,i)=>{const c=(i?c1:c0)||this.autoCorner(f);f.corner=c;
   f.heat*=.45;f.bat=Math.min(f.bmax,f.bat+f.bmax*clamp(.1+.009*f.e.bt,.075,.21));
   if(c==='cool')f.heat*=.2;if(c==='bat')f.bat=Math.min(f.bmax,f.bat+f.bmax*.15);
   if(c==='fix'){const k=Object.keys(LIMBS).filter(k=>f.hp[k]>0).sort((a,b)=>f.hp[a]/f.max[a]-f.hp[b]/f.max[b])[0];f.hp[k]=Math.min(f.max[k],f.hp[k]+f.max[k]*.15)}
   if(this.hm&&!this.o.train)for(const k in f.hp)if(f.hp[k]>0)f.hp[k]+=(f.max[k]-f.hp[k])*(k==='head'||k==='body'?H.fx:H.fxl);
   if(f.sp.shift){f.tac=['press','out','ground','counter','press'][this.round%5]}
   f.low=false;f.bal=100;f.downs=0;f.hot=0;f.rs={dmg:0,kd:0,ctrl:0};f.x=i?1.6:-1.6;f.z=0;f.next=this.t+.8+this.r()*.4;if(f.hum)this.clr(f,'mode');f.force=f.order=f.buf=f.dg=f.chase=null;f.cd={};if(this.stm&&f.hum)f.blk=f.crh=false;f.wv=f.gcd=f.fz=f.sgL=f.sgW=0;f.combo=f.ch=0;f.ctrT=-9;f.inp=this.t;f.q=[];f.stag=f.stI=f.whf=0;this.mkPlan(f)});
  this.g=null;this.bg=this.count=null;this.round++;this.rt=0;this.state='fight';this.rstart=this.t;this.emit('round',{n:this.round})}
 finish(w,how,why,gap){if(this.res)return;if(this.o.train){if(this.sub){const t=this.sub.t;this.sub=null;this.emit('trsub',{a:w,tech:t});this.toG2(w,'side')}return}this.res={w,how,why,gap:gap??9,round:this.round,time:this.rt,dom:0};
  const W=this.f[w],L=this.f[1-w];const fin=how!=='Decision';
  this.res.tier=fin?(this.round===1||W.s.taken<=.2*W.s.dmg?3:2):(gap<=1.34?0:1);this.count=null;this.emit('end',{...this.res})}
 run(){while(!this.res){if(this.state==='corner')this.nextRound();else this.step(.05)}return this.res}
 /* 전술 타임아웃: 상대가 노리는 다음 행동 */
 predict(i){const D=this.f[1-i];if(this.sub)return this.sub.t;if(this.ex&&this.ex.a===D.i&&TECH[this.ex.tech])return this.ex.tech;if(this.g)return this.g.top===D.i?'pound':'bridge';return D.force?.t||D.plan}
}
const c_d=e=>e.def&&e.res===e.def;
function techAvail(sp){const R=ROBOTS.find(r=>r.k===sp.r);const j=Math.max(1,sp.g.jt+(R.mod.jt||0));return TK.filter(t=>TECH[t].jt<=j||FREE.includes(t))}
function winProb(a,b,n=60,seed=7,o={}){let w=0;for(let i=0;i<n;i++)w+=new Match(a,b,{seed:seed+i*7919,...o}).run().w===0;return w/n}

/* ===== 커리어: 랭커 100명, 보상, 순위 이동 ===== */
const Career=(()=>{
const A=['강철','붉은','검은','푸른','은빛','벼락','서리','화염','폭주','침묵','유령','황금','톱니','자석','심해','모래','그림자','번개','철벽','회색','야간','태양','얼음','광속','무쇠','독침','쌍칼','진공','전기','용암'];
const B=['망치','늑대','독수리','황소','전갈','거미','코브라','상어','매','곰','호랑이','까마귀','사자','표범','장수','사냥꾼','파수꾼','칼날','송곳','방패','주먹','폭풍','기관차','고래','살쾡이','여우','두더지','멧돼지','악어','재규어'];
const N1=['카','제','도','라','베','모','시','타','오','누','키','바','렉','볼','아','트','하','미','쿠','펠'],N2=['론','칸','르크','빅스','덱','모스','타르','닉스','로스','벨','간','토르','쥬크','레온','만','스터','크론','다인','릭','제로스'];
const PAL=[['#c23b3b','#26282c'],['#2f62c9','#dfe4ea'],['#e0a526','#2a2620'],['#3f9b6b','#15211b'],['#8c93a0','#c23b3b'],['#e8e6e0','#39424d'],['#6a4fb3','#e2dcf0'],['#d8662a','#1d1f24'],['#1f2937','#d6b25e'],['#4aa5b5','#f1f1ec'],['#a8325e','#efe3e6'],['#7a8b3b','#24281a'],['#b9bec6','#1a4a8a'],['#59412f','#d9b48a']];
const GL=['#ff4d3a','#35e0ff','#ffd23f','#7dff8a','#ff8a2b','#c79bff','#ffffff','#ff5fa8'];
const gradeOf=r=>1+8*Math.pow((100-r)/99,2);
/* 약점: 낮은 부품이 실제 피해 배율로 이어짐 */
const WEAK={fr:{t:'thin armor, hurt by hooks',w:{hook:1.35,cross:1.15},tac:'press',aim:'head',card:'hook'},
 lg:{t:'weak legs: low kicks, takedowns',w:{calf:1.55},tac:'out',aim:'leg',card:'calf'},
 cl:{t:'overheats from mid kicks',w:{body:1.35,calf:1.15},tac:'press',aim:'body',card:'body'},
 bt:{t:'tires from body shots',w:{body:1.35,upper:1.25},tac:'press',aim:'body',card:'upper'},
 jt:{t:'poor ground defense',w:{pound:1.2,armb:1.35,heel:1.35,rnc:1.3,tri:1.3,guil:1.3},tac:'ground',aim:'any',card:'double'},
 sp:{t:'too slow for punch combos',w:{cross:1.25,jab:1.35},tac:'press',aim:'head',card:'cross'},
 sn:{t:'misses fast jabs, straights',w:{jab:1.45,cross:1.2},tac:'out',aim:'head',card:'jab'},
 ar:{t:'short arms: kick from range',w:{calf:1.3,body:1.25,high:1.2},tac:'out',aim:'leg',card:'calf'},
 tq:{t:'weak up close',w:{upper:1.3,knee:1.3,hook:1.2},tac:'press',aim:'any',card:'upper'},
 ai:{t:'slow reads: counter it',w:{cross:1.25,hook:1.15},tac:'counter',aim:'head',card:'cross'}};
const STRONG={tq:'hard hits, takedowns',sp:'fast combos',jt:'many submissions',bt:'lasts late rounds',cl:'never overheats',fr:'thick armor',ar:'long, accurate punches',lg:'long kicks, takedown defense',ai:'reads habits fast',sn:'evasive, balanced'};
let L=null;
const NEWR=["capt","gour","jack","scor","turb","glad","brui","rony","goal","totm","ampr","ranc","dive","kage","rhin","trop","ingo","crok","wing","stok"];
function rankers(){ if(L)return L;const r=RNG(20261222),pk=a=>a[Math.floor(r()*a.length)];L=[null];let nq=0;const nm=new Set(),nk=new Set(),SK=Object.keys(STYLES);
 for(let i=1;i<=100;i++){let n,k;do n=pk(N1)+pk(N2)+(r()<.35?pk(N2)[0]:'');while(nm.has(n)||n.length<2);nm.add(n);do k=pk(A)+' '+pk(B);while(nk.has(k));nk.add(k);
  const bs=BOSSES[i],st=bs?.st||SK[Math.floor(r()*6)],S=STYLES[st],av=gradeOf(i);
  let o={};for(const q of PK)o[q]=(r()-.5)*1.4;S.up.forEach(q=>o[q]+=1.3);S.dn.forEach(q=>o[q]-=1.3);
  const f=Math.min(1,(av-1)/1.8,(10-av)/1.2);let g={};for(const q of PK)g[q]=av+clamp(o[q],-2,2)*f;
  for(let z=0;z<12;z++){const e=av-avgG(g);for(const q of PK)g[q]=clamp(g[q]+e,1,10)}
  for(const q of PK)g[q]=Math.round(g[q]*100)/100;
  const c=pk(PAL),w=Math.floor(r()*30)+8;
  let R=ROBOTS[Math.floor(r()*8)];if(i%9===4)R=ROBOTS[8];if(i%9===7)R=ROBOTS[9];const nw=i<=20?NEWR[i-1]:R.nh?NEWR[nq++*7%20]:null;if(nw)R=ROBOTS.find(q=>q.k===nw);
  const x={id:i,n:bs?.n||roN(n),nick:bs?.nick||k.split(' ').map(w=>NICK[w]||w).join(' '),st,r:nw||bs?.r||R.k,g,col:(q=>i<=20?[...R.col]:q)(bs?.col||[...c,pk(GL)]),arm:bs?.arm??Math.round((r()-.5)*16),leg:Math.round((r()-.5)*16),rec:[w+Math.floor((100-i)/4),Math.floor(r()*(4+i/6))],deco:Math.floor(r()*6),boss:bs?i:0};
  x.lo=S.dn.concat(PK).reduce((a,b)=>g[b]+(ROBOTS.find(z=>z.k===x.r).mod[b]||0)<g[a]+(ROBOTS.find(z=>z.k===x.r).mod[a]||0)?b:a,S.dn[0]);
  x.weak=bs?.weak||WEAK[x.lo].w;if(bs)Object.assign(x,{bias:bs.bias,drain:bs.drain,spin:bs.spin,shift:bs.shift,mirror:bs.mirror});
  const e=q=>g[q]+(ROBOTS.find(z=>z.k===x.r).mod[q]||0);x.hi=PK.slice().sort((a,b)=>e(b)-e(a)).slice(0,2);
  L.push(x)}
 return L}
const spec=id=>{const x=rankers()[id];return{r:x.r,g:x.g,st:x.st,arm:x.arm,leg:x.leg,weak:x.weak,bias:x.bias,drain:x.drain,spin:x.spin,shift:x.shift,mirror:x.mirror,name:x.n,col:x.col,deco:x.deco,boss:x.boss,id}};
const isNew={v:1};
function fresh(){return{...isNew,me:null,order:Array.from({length:100},(_,i)=>i+1).concat(0),pts:0,bd:{},lastRange:1,lost:0,champ:0,defn:0,fights:[],w:0,l:0,tac:{},guide:0,seed:1}}
const rank=s=>s.order.indexOf(0)+1;/* 101=랭킹 없음 */
function range(s){const r=rank(s);if(r===101)return 1;let m=s.lost?3:[3,5,8,12][s.lastRange]||3;if(r<=3)m=1;else if(r<=10)m=Math.min(m,2);else if(r<=20)m=Math.min(m,5);
 let lo=Math.max(1,r-m);for(const b of[25,10])if(!s.bd[b]){const p=s.order.indexOf(b)+1;if(p&&p<r&&lo<p)lo=p}return r-lo}
function options(s){const r=rank(s);if(r===1){const p=[2,3,4,5].map(q=>q);const k=s.defn%2;return[[4+k,'Safe'],[3,'Best'],[2,'Risky']].map(([q,l])=>({pos:q,l,id:s.order[q-1]}))}
 const o=[1,2,3,4,5].filter(d=>r-d>=1),lb=o.length===1?['Risky']:o.length===2?['Safe','Risky']:['Safe','Best','Risky','Danger','Danger'];return o.map((d,i)=>({pos:r-d,l:lb[i],id:s.order[r-d-1]}))}
const base=p=>300+20*(100-p),MUL=[1,1.15,1.3,1.5],TN=['Close Win','Clear Win','Finish','Dominant'];
const RUSH=0,cost=(n,k,q=0)=>Math.round((XK.includes(k)?.6:1)*180*Math.pow(n,1.05)*(1+RUSH*q)/10)*10;/* q: 지난 경기 뒤 강화한 횟수 */
function pin(s){for(const b of[50,25,10,5,3,1])if(!s.bd[b]){const i=s.order.indexOf(b);if(i!==b-1){s.order.splice(i,1);s.order.splice(b-1,0,b)}}}
/* 결과 반영: win, tier, id, practice → 획득 포인트 등 */
function settle(s,id,win,tier,practice){
 if(!practice)s.rush=0;const pos=s.order.indexOf(id)+1,r0=rank(s),b=base(Math.min(pos,100));let p=0;
 if(practice){p=b*.2}
 else if(win){p=b*MUL[tier];const me=s.order.indexOf(0);if(id&&rankers()[id].boss)s.bd[id]=1;
  if(pos<r0){s.order.splice(me,1);s.order.splice(pos-1,0,0)}else if(r0===1)s.defn++;
  s.lastRange=tier;s.lost=0;s.w++;pin(s);if(rank(s)===1&&!s.champ){s.champ=1}}
 else{p=b*.4;s.l++;s.lost=1;if(r0<=100){const me=s.order.indexOf(0),to=Math.min(99,me+(r0===1?1:r0-pos>3?5:2));s.order.splice(me,1);s.order.splice(to,0,0);
   pin(s)}}
 p=Math.round(p/10)*10;s.pts+=p;return{p,r0,r1:rank(s),mul:win?MUL[tier]:.4,base:b}}
/* 이기거나 졌을 때의 순위를 미리 계산 */
const after=(s,id,win)=>{const c={...s,order:[...s.order],bd:{...s.bd}};settle(c,id,win,0,false);return rank(c)};
return{RUSH,after,rankers,spec,fresh,rank,range,options,base,cost,settle,WEAK,STRONG,TN,MUL,gradeOf}})();

const roN=t=>{const A={카:'Ka',제:'Je',도:'Do',라:'Ra',베:'Ve',모:'Mo',시:'Si',타:'Ta',오:'O',누:'Nu',키:'Ky',바:'Ba',렉:'Rex',볼:'Vol',아:'A',트:'Tro',하:'Ha',미:'Mi',쿠:'Ku',펠:'Fel',론:'Lon',칸:'Kan'},B={르크:'rok',빅스:'vix',덱:'dek',모스:'mos',타르:'tar',닉스:'nix',로스:'ros',벨:'bel',간:'gan',토르:'tor',쥬크:'juke',레온:'leon',만:'man',스터:'ster',크론:'kron',다인:'dyne',릭:'rik',제로스:'zero',론:'lon',칸:'kan'},C={르:'r',빅:'v',덱:'d',모:'mo',타:'ta',닉:'n',로:'ro',벨:'l',간:'n',토:'to',쥬:'ju',레:'le',만:'n',스:'s',크:'k',다:'da',릭:'k',제:'z',론:'n',칸:'kn'};
 let o=A[t[0]]||'',r=t.slice(1);if(!o)return t;const k=Object.keys(B).sort((a,b)=>b.length-a.length).find(q=>r.startsWith(q)&&r.length-q.length<2);if(!k)return t;o+=B[k];r=r.slice(k.length);return o+(r?'-'+(C[r]||'x').toUpperCase():'')};
const NICK={"강철": "Steel", "붉은": "Red", "검은": "Black", "푸른": "Blue", "은빛": "Silver", "벼락": "Thunder", "서리": "Frost", "화염": "Flame", "폭주": "Rampage", "침묵": "Silent", "유령": "Ghost", "황금": "Golden", "톱니": "Gear", "자석": "Magnet", "심해": "Abyss", "모래": "Sand", "그림자": "Shadow", "번개": "Lightning", "철벽": "Ironwall", "회색": "Gray", "야간": "Night", "태양": "Solar", "얼음": "Ice", "광속": "Lightspeed", "무쇠": "Iron", "독침": "Venom", "쌍칼": "Twinblade", "진공": "Vacuum", "전기": "Electric", "용암": "Lava", "망치": "Hammer", "늑대": "Wolf", "독수리": "Eagle", "황소": "Bull", "전갈": "Scorpion", "거미": "Spider", "코브라": "Cobra", "상어": "Shark", "매": "Hawk", "곰": "Bear", "호랑이": "Tiger", "까마귀": "Raven", "사자": "Lion", "표범": "Leopard", "장수": "General", "사냥꾼": "Hunter", "파수꾼": "Sentinel", "칼날": "Blade", "송곳": "Spike", "방패": "Shield", "주먹": "Fist", "폭풍": "Storm", "기관차": "Locomotive", "고래": "Whale", "살쾡이": "Lynx", "여우": "Fox", "두더지": "Mole", "멧돼지": "Boar", "악어": "Gator", "재규어": "Jaguar"};
export{PARTS,PK,XK,AK,ROBOTS,TECH,TK,CDT,HPRE,HREC,GPK,HITP,DEF,DK,TAC,TACK,BEATS,STAGE,STYLES,BOSSES,K,H,BST,HP,T8,KO_T,WEAKQ,STOP,CRIS,AIMB,AIMH,FREE,ZONES,LIMBS,RNG,clamp,sig,lerp,walkV,avgG,xl,Fighter,Match,Career,techAvail,winProb};
