package app.roboufc.game;
import java.io.*;
import java.net.*;
import java.security.MessageDigest;
/** 깃허브에서 새 게임 파일을 받아 저장. 안드로이드 기능을 쓰지 않아 PC에서도 시험할 수 있음.
 *  latest.txt 세 줄: 게임 버전 / 필요한 앱 버전 / game.html의 SHA-256 */
public class Updater {
  final File dir; final String base; final int bundled, app;
  public Updater(File dir, String base, int bundled, int app) { this.dir = dir; this.base = base; this.bundled = bundled; this.app = app; }
  File file(int v) { return new File(dir, "game-" + v + ".html"); }
  /** 받아 둔 것 중 앱에 든 것보다 새 버전. 없으면 앱에 든 버전 */
  public synchronized int current() {
    int best = bundled; String[] l = dir.list();
    if (l != null) for (String n : l) if (n.matches("game-\\d{1,8}\\.html")) best = Math.max(best, Integer.parseInt(n.substring(5, n.length() - 5)));
    return best;
  }
  /** 받아 둔 새 게임. 앱에 든 것을 써야 하면 null */
  public InputStream open() throws IOException { int v = current(); return v > bundled ? new FileInputStream(file(v)) : null; }
  /** 켜지지 않는 버전은 지우고 다시 받지 않게 기억 */
  public synchronized void reject() {
    int v = current(); if (v <= bundled) return;
    file(v).delete();
    try { FileOutputStream o = new FileOutputStream(new File(dir, "bad.txt")); o.write(("" + v).getBytes("UTF-8")); o.close(); } catch (IOException e) { }
  }
  int bad() { try { return Integer.parseInt(new String(read(new FileInputStream(new File(dir, "bad.txt")), 20), "UTF-8").trim()); } catch (Exception e) { return -1; } }
  static byte[] read(InputStream i, int max) throws IOException {
    try { ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] q = new byte[65536]; int n;
      while ((n = i.read(q)) > 0) { o.write(q, 0, n); if (o.size() > max) throw new IOException("too big"); }
      return o.toByteArray(); } finally { i.close(); }
  }
  byte[] get(String name, int max) throws IOException {
    HttpURLConnection c = (HttpURLConnection) new URL(base + name).openConnection();
    c.setConnectTimeout(8000); c.setReadTimeout(20000); c.setUseCaches(false);
    try { if (c.getResponseCode() != 200) throw new IOException("HTTP " + c.getResponseCode()); return read(c.getInputStream(), max); } finally { c.disconnect(); }
  }
  /** 새 버전을 받았으면 그 번호, 아니면 0. 어떤 문제가 있어도 지금 게임은 그대로 */
  public int check() {
    File tmp = new File(dir, "download.tmp");
    try {
      String[] l = new String(get("latest.txt", 1000), "UTF-8").trim().split("\\s+");
      int v = Integer.parseInt(l[0]);
      if (v <= current() || v == bad() || Integer.parseInt(l[1]) > app) return 0;
      byte[] b = get("game.html?v=" + v, 40000000);
      StringBuilder h = new StringBuilder();
      for (byte x : MessageDigest.getInstance("SHA-256").digest(b)) h.append(String.format("%02x", x & 255));
      if (!h.toString().equals(l[2])) return 0;
      FileOutputStream o = new FileOutputStream(tmp); try { o.write(b); o.getFD().sync(); } finally { o.close(); }
      synchronized (this) {
        if (!tmp.renameTo(file(v))) return 0;
        String[] all = dir.list(); if (all != null) for (String n : all) if (n.startsWith("game-") && !n.equals(file(v).getName())) new File(dir, n).delete();
      }
      return v;
    } catch (Exception e) { tmp.delete(); return 0; }
  }
}
