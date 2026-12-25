/* 게임 창. 인터넷을 쓰지 않고, 저장은 이 PC의 사용자 폴더에 남음 */
const{app,BrowserWindow,protocol,session,powerSaveBlocker}=require('electron'),fs=require('node:fs'),path=require('node:path');
const ORIGIN='robo://game',PAGE=path.join(__dirname,'../app/index.html');
const SHOT=process.argv.find(a=>a.startsWith('--shot='))?.slice(7);/* 검사용: 화면을 찍고 끝냄 */
/* 주소가 늘 같아야 저장이 유지되고, secure 여야 마이크를 쓸 수 있음 */
protocol.registerSchemesAsPrivileged([{scheme:'robo',privileges:{standard:true,secure:true}}]);
app.commandLine.appendSwitch('force_high_performance_gpu');
app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');
if(!app.requestSingleInstanceLock())app.quit();
else app.whenReady().then(()=>{
 const ses=session.defaultSession;
 protocol.handle('robo',q=>new URL(q.url).pathname==='/index.html'?new Response(fs.readFileSync(PAGE),{headers:{'content-type':'text/html; charset=utf-8'}}):new Response('',{status:404}));
 /* 허락하는 것: 우리 화면의 마이크(음성 조종)와 전체 화면뿐 */
 const ok=(url,p,d)=>String(url).startsWith(ORIGIN)&&(p==='fullscreen'||p==='media'&&!(d?.mediaTypes||[d?.mediaType]).includes('video'));
 ses.setPermissionRequestHandler((w,p,cb,d)=>cb(ok(d.requestingUrl,p,d)));
 ses.setPermissionCheckHandler((w,p,o,d)=>ok(o,p,d));
 ses.webRequest.onBeforeRequest((d,cb)=>cb({cancel:/^(https?|wss?|ftp):/.test(d.url)}));
 const w=new BrowserWindow({width:1280,height:720,minWidth:960,minHeight:540,useContentSize:true,fullscreen:!SHOT&&!process.argv.includes('--window'),autoHideMenuBar:true,backgroundColor:'#0b1214',icon:path.join(__dirname,'../src/icon.png'),webPreferences:{contextIsolation:true,sandbox:true,nodeIntegration:false,spellcheck:false}});
 w.removeMenu();
 /* 어떤 모니터에서도 1280x720 기준의 크기로 보이게 키움 */
 const zoom=()=>{const[x,y]=w.getContentSize();w.webContents.setZoomFactor(Math.min(4,Math.max(.75,Math.min(x/1100,y/720))))};
 w.on('resize',zoom);w.webContents.on('did-finish-load',zoom);
 w.webContents.on('will-navigate',(e,u)=>{if(!u.startsWith(ORIGIN))e.preventDefault()});w.webContents.setWindowOpenHandler(()=>({action:'deny'}));
 /* F11, Alt+Enter 전체 화면 / Alt+F4 는 윈도우가 처리 */
 w.webContents.on('before-input-event',(e,i)=>{if(i.type==='keyDown'&&!i.isAutoRepeat&&(i.key==='F11'||i.alt&&i.key==='Enter')){e.preventDefault();w.setFullScreen(!w.isFullScreen())}});
 powerSaveBlocker.start('prevent-display-sleep');
 app.on('second-instance',()=>{if(w.isMinimized())w.restore();w.focus()});
 w.loadURL(ORIGIN+'/index.html');
 if(SHOT){w.webContents.on('console-message',e=>{if(e.level==='error')console.log('화면 오류',e.message)});setTimeout(async()=>{const r=await w.webContents.executeJavaScript("localStorage.pcRuns=+(localStorage.pcRuns||0)+1;JSON.stringify({runs:+localStorage.pcRuns,three:!!window.THREE,pc:!!window.RoboPC,buttons:document.querySelectorAll('button').length,save:location.origin,mic:!!navigator.mediaDevices,size:[innerWidth,innerHeight]})");fs.writeFileSync(SHOT,(await w.webContents.capturePage()).toPNG());console.log('검사',r);app.quit()},12000)}
});
app.on('window-all-closed',()=>app.quit());
