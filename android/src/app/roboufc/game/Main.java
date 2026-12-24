package app.roboufc.game;
import android.app.Activity;
import android.graphics.Color;
import android.os.*;
import android.view.*;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
/** 앱 안에 든 게임 파일 하나를 전체 화면 웹뷰로 띄움. 인터넷은 깃허브에서 새 버전을 받을 때만 씀. 마이크 소리는 폰 안에서만 쓰고 보내지 않음. */
public class Main extends Activity {
  static final String HOST = "appassets.androidplatform.net", URL = "https://" + HOST + "/index.html";
  static final String MIC = "android.permission.RECORD_AUDIO";
  PermissionRequest ask; WebView web; long lastBack, lastCheck = -1; boolean fell, busy; Updater up;
  InputStream game() throws IOException { InputStream i = up.open(); return i != null ? i : getAssets().open("index.html"); }
  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    Window w = getWindow();
    w.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    if (Build.VERSION.SDK_INT >= 28) try { /* 카메라 구멍 옆까지 화면 사용 */
      WindowManager.LayoutParams p = w.getAttributes();
      p.getClass().getField("layoutInDisplayCutoutMode").setInt(p, 1);
      w.setAttributes(p);
    } catch (Exception e) { }
    setVolumeControlStream(android.media.AudioManager.STREAM_MUSIC);
    File d = new File(getFilesDir(), "game"); d.mkdirs();
    up = new Updater(d, Config.BASE, Config.GAME, Config.APP);
    make();
  }
  /* 켤 때와 30분 넘게 지나 돌아왔을 때 새 버전 확인 */
  void check() {
    long t = SystemClock.elapsedRealtime();
    if (busy || Config.BASE.isEmpty() || lastCheck >= 0 && t - lastCheck < 1800000) return;
    lastCheck = t; busy = true;
    new Thread() { @Override public void run() {
      final int v = up.check();
      runOnUiThread(new Runnable() { @Override public void run() { busy = false; if (v > 0 && !isFinishing()) ready(v); } });
    } }.start();
  }
  /* 첫 화면이면 바로 바꾸고, 하는 중이면 다음에 켤 때 */
  void ready(final int v) {
    web.evaluateJavascript("window.__idle?__idle():0", new ValueCallback<String>() {
      @Override public void onReceiveValue(String r) {
        boolean now = "1".equals(r);
        Toast.makeText(Main.this, now ? "새 버전 " + v + "(으)로 업데이트했어요" : "새 버전 " + v + "을(를) 받았어요. 다음에 켤 때 바뀌어요", Toast.LENGTH_LONG).show();
        if (now) web.loadUrl(URL);
      }
    });
  }
  void make() {
    web = new WebView(this);
    web.setBackgroundColor(Color.rgb(15, 31, 34));
    web.setOverScrollMode(View.OVER_SCROLL_NEVER);
    web.setVerticalScrollBarEnabled(false); web.setHorizontalScrollBarEnabled(false);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setMediaPlaybackRequiresUserGesture(false);
    s.setTextZoom(100); s.setUseWideViewPort(true); s.setSupportZoom(false);
    s.setAllowFileAccess(false); s.setAllowContentAccess(false);
    web.setWebChromeClient(new WebChromeClient() {
      /* 말로 조종하기: 앱 안의 게임이 마이크를 달라고 할 때만, 사용자에게 한 번 물어봄 */
      @Override public void onPermissionRequest(final PermissionRequest q) {
        runOnUiThread(new Runnable() { @Override public void run() {
          boolean mic = false; for (String s : q.getResources()) if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(s)) mic = true;
          if (!mic || !HOST.equals(q.getOrigin().getHost())) { q.deny(); return; }
          if (checkSelfPermission(MIC) == android.content.pm.PackageManager.PERMISSION_GRANTED) { q.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE}); return; }
          if (ask != null) ask.deny();
          ask = q; requestPermissions(new String[]{MIC}, 7);
        } });
      }
      @Override public void onPermissionRequestCanceled(PermissionRequest q) { if (ask == q) ask = null; }
    });
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        if (HOST.equals(r.getUrl().getHost()) && "/index.html".equals(r.getUrl().getPath())) try {
          return new WebResourceResponse("text/html", "utf-8", 200, "OK", java.util.Collections.singletonMap("Cache-Control", "no-store"), game());
        } catch (IOException e) { }
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null, new ByteArrayInputStream(new byte[0]));
      }
      public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !URL.equals(r.getUrl().toString()); }
      @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
        if (!r.isForMainFrame() || fell) return;
        fell = true; /* 같은 주소로 직접 넣기: 저장 자리는 그대로 */
        try {
          ByteArrayOutputStream o = new ByteArrayOutputStream(); InputStream i = game(); byte[] q = new byte[65536]; int n;
          while ((n = i.read(q)) > 0) o.write(q, 0, n);
          i.close(); v.loadDataWithBaseURL(URL, o.toString("UTF-8"), "text/html", "utf-8", URL);
        } catch (IOException x) { }
      }
      /* 받은 버전이 끝까지 켜지지 않으면 버리고 앱에 든 버전으로 */
      @Override public void onPageFinished(final WebView v, String u) {
        if (up.current() == Config.GAME) return;
        v.evaluateJavascript("window.__back?1:0", new ValueCallback<String>() {
          @Override public void onReceiveValue(String r) { if ("0".equals(r)) { up.reject(); v.loadUrl(URL); } }
        });
      }
      /* 메모리가 부족해 화면이 꺼지면 앱이 죽지 않고 다시 띄움 (안드로이드 8 이상) */
      public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { if (v == web) { v.destroy(); make(); } return true; }
    });
    setContentView(web); full(); web.loadUrl(URL);
  }
  @Override public void onRequestPermissionsResult(int c, String[] p, int[] g) {
    PermissionRequest q = ask; ask = null; if (c != 7 || q == null) return;
    if (g.length > 0 && g[0] == android.content.pm.PackageManager.PERMISSION_GRANTED) q.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE}); else q.deny();
  }
  void full() {
    getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
      | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
  }
  @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) full(); }
  @Override protected void onPause() { web.onPause(); super.onPause(); }
  @Override protected void onResume() { super.onResume(); web.onResume(); full(); check(); }
  @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
  /* 뒤로 가기: 게임이 처리하면 1, 첫 화면이면 두 번 눌러 종료 */
  @Override public void onBackPressed() {
    web.evaluateJavascript("window.__back?__back():0", new ValueCallback<String>() {
      @Override public void onReceiveValue(String r) {
        if ("1".equals(r)) return;
        long t = SystemClock.uptimeMillis();
        if (t - lastBack < 2200) finish();
        else { lastBack = t; Toast.makeText(Main.this, "한 번 더 누르면 종료돼요", Toast.LENGTH_SHORT).show(); }
      }
    });
  }
}
