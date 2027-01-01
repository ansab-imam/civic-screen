package civic.paneltest;

import android.Manifest;
import android.app.*;
import android.bluetooth.*;
import android.content.*;
import android.content.pm.*;
import android.database.Cursor;
import android.graphics.Color;
import android.graphics.Point;
import android.location.*;
import android.net.*;
import android.os.*;
import android.provider.ContactsContract;
import android.provider.Settings;
import android.util.DisplayMetrics;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import java.io.*;
import java.util.*;

/** Looks at what the panel allows. It reads only: no setting is changed, no call is placed, no fault code is cleared. */
public class Main extends Activity {
  private final LinkedHashMap<String, String> found = new LinkedHashMap<>();
  private TextView out;
  private FrameLayout root;
  private View page;
  private final Handler ui = new Handler(Looper.getMainLooper());

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    root = new FrameLayout(this);
    root.setBackgroundColor(0xff0e1118);
    setContentView(root);
    LinearLayout row = new LinearLayout(this);
    LinearLayout side = new LinearLayout(this);
    side.setOrientation(LinearLayout.VERTICAL);
    int p = dp(10);
    side.setPadding(p, p, p, p);
    button(side, "1. Check panel", v -> checkPanel());
    button(side, "2. Hide Android bar", v -> checkBar());
    button(side, "3. Screen off", v -> checkDark());
    button(side, "4. Drawing speed", v -> checkSpeed());
    button(side, "5. GPS", v -> checkGps());
    button(side, "6. Car scanner", v -> checkScanner());
    button(side, "Save report", v -> save());
    ScrollView ss = new ScrollView(this);
    ss.addView(side);
    row.addView(ss, new LinearLayout.LayoutParams(dp(230), -1));
    out = new TextView(this);
    out.setTextColor(Color.WHITE);
    out.setTextSize(15);
    out.setPadding(p, p, p, p);
    out.setText("Press the buttons from 1 to 6, then take a photo of the results.\n\nThis app only looks. It changes no settings.");
    ScrollView sc = new ScrollView(this);
    sc.addView(out);
    row.addView(sc, new LinearLayout.LayoutParams(0, -1, 1));
    page = row;
    root.addView(row);
  }

  private int dp(int n) { return Math.round(n * getResources().getDisplayMetrics().density); }

  private void button(LinearLayout to, String label, View.OnClickListener l) {
    Button b = new Button(this);
    b.setText(label);
    b.setAllCaps(false);
    b.setTextSize(16);
    b.setOnClickListener(l);
    to.addView(b, new LinearLayout.LayoutParams(-1, dp(58)));
  }

  private void put(String k, Object v) { ui.post(() -> { found.put(k, String.valueOf(v)); show(); }); }

  private void show() {
    StringBuilder s = new StringBuilder();
    for (Map.Entry<String, String> e : found.entrySet()) s.append(e.getKey()).append(": ").append(e.getValue()).append("\n");
    out.setText(s);
  }

  private interface Look { Object get() throws Exception; }
  private void look(String k, Look l) {
    try { put(k, l.get()); } catch (Throwable t) { put(k, "could not check (" + t.getClass().getSimpleName() + ")"); }
  }

  // ---- 1. everything that can be read at once
  private void checkPanel() {
    List<String> need = new ArrayList<>();
    for (String s : new String[]{Manifest.permission.READ_CONTACTS, Manifest.permission.ACCESS_FINE_LOCATION})
      if (Build.VERSION.SDK_INT >= 23 && checkSelfPermission(s) != PackageManager.PERMISSION_GRANTED) need.add(s);
    if (!need.isEmpty()) requestPermissions(need.toArray(new String[0]), 1); else readPanel();
  }

  @Override public void onRequestPermissionsResult(int code, String[] p, int[] r) {
    if (code == 1) readPanel(); else if (code == 2) readGps();
  }

  private void readPanel() {
    PackageManager pm = getPackageManager();
    look("Panel", () -> Build.MANUFACTURER + " " + Build.MODEL + ", board " + Build.BOARD + ", chip " + Build.HARDWARE);
    look("Android", () -> Build.VERSION.RELEASE + " (API " + Build.VERSION.SDK_INT + "), " + Build.DISPLAY);
    look("Chip type", () -> Arrays.toString(Build.SUPPORTED_ABIS) + ", " + Runtime.getRuntime().availableProcessors() + " cores");
    look("Memory", () -> {
      ActivityManager.MemoryInfo m = new ActivityManager.MemoryInfo();
      ((ActivityManager) getSystemService(ACTIVITY_SERVICE)).getMemoryInfo(m);
      StatFs f = new StatFs(Environment.getDataDirectory().getPath());
      return m.totalMem / 1048576 + " MB, free " + m.availMem / 1048576 + " MB; storage free " + f.getAvailableBytes() / 1048576 + " MB";
    });
    look("Screen", () -> {
      Point a = new Point();
      DisplayMetrics d = new DisplayMetrics();
      getWindowManager().getDefaultDisplay().getRealSize(a);
      getWindowManager().getDefaultDisplay().getMetrics(d);
      return a.x + "x" + a.y + ", for apps " + d.widthPixels + "x" + d.heightPixels + ", density " + d.densityDpi;
    });
    look("Web engine", () -> {
      if (Build.VERSION.SDK_INT < 26) return WebSettings.getDefaultUserAgent(this).replaceAll(".*Chrome/", "Chrome ");
      PackageInfo w = WebView.getCurrentWebViewPackage();
      return w == null ? "none" : w.packageName + " " + w.versionName;
    });
    look("Home screen now", () -> {
      ResolveInfo r = pm.resolveActivity(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME), PackageManager.MATCH_DEFAULT_ONLY);
      return r == null ? "unknown" : r.activityInfo.packageName;
    });
    look("Home screen can be chosen", () -> yes(pm.resolveActivity(new Intent(Settings.ACTION_HOME_SETTINGS), 0) != null));
    look("Show over other apps", () -> Build.VERSION.SDK_INT < 23 ? "allowed" :
      "permission page " + yes(pm.resolveActivity(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION), 0) != null));
    look("Contacts readable", () -> {
      try (Cursor c = getContentResolver().query(ContactsContract.Contacts.CONTENT_URI, new String[]{ContactsContract.Contacts._ID}, null, null, null)) {
        return c == null ? "no" : c.getCount() + " contacts";
      }
    });
    look("Apps that can dial", () -> names(pm.queryIntentActivities(new Intent(Intent.ACTION_DIAL, Uri.parse("tel:")), 0)));
    look("Music apps we could control", () -> {
      StringBuilder s = new StringBuilder();
      for (ResolveInfo r : pm.queryIntentServices(new Intent("android.media.browse.MediaBrowserService"), 0)) s.append(r.serviceInfo.packageName).append("  ");
      return s.length() == 0 ? "none" : s;
    });
    look("Music access page", () -> yes(pm.resolveActivity(new Intent("android.settings.ACTION_NOTIFICATION_LISTENER_SETTINGS"), 0) != null));
    bluetooth();
    look("Internet", () -> {
      NetworkInfo n = ((ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE)).getActiveNetworkInfo();
      return n == null ? "not connected" : n.getTypeName();
    });
    look("Apps", () -> {
      TreeSet<String> s = new TreeSet<>();
      for (ResolveInfo r : pm.queryIntentActivities(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER), 0))
        s.add(r.loadLabel(pm) + " = " + r.activityInfo.packageName);
      return "\n  " + android.text.TextUtils.join("\n  ", s);
    });
    look("Hidden car and phone parts", () -> {
      TreeSet<String> s = new TreeSet<>();
      for (ApplicationInfo a : pm.getInstalledApplications(0))
        if (a.packageName.matches("(?i).*(canbus|\\.can\\b|carlink|zlink|tlink|diplay|carplay|bluetooth|btphone|\\.bt\\b|mcu|syu|fyt|ts\\.).*")) s.add(a.packageName);
      return "\n  " + android.text.TextUtils.join("\n  ", s);
    });
  }

  private static String yes(boolean b) { return b ? "yes" : "no"; }

  private static String names(List<ResolveInfo> l) {
    StringBuilder s = new StringBuilder();
    for (ResolveInfo r : l) s.append(r.activityInfo.packageName).append("  ");
    return s.length() == 0 ? "none" : s.toString();
  }

  // Android's own car-side Bluetooth roles. If they are missing, the panel maker uses a private system instead
  private void bluetooth() {
    BluetoothAdapter a = BluetoothAdapter.getDefaultAdapter();
    if (a == null) { put("Bluetooth", "not visible to apps"); return; }
    look("Bluetooth", () -> (a.isEnabled() ? "on, " : "off, ") + a.getBondedDevices().size() + " paired devices visible");
    int[] id = {16, 11, 12, 17};
    String[] n = {"Calls role", "Music role", "Song control role", "Contacts role"};
    for (int i = 0; i < id.length; i++) {
      final String k = n[i];
      look(k, () -> {
        boolean asked = a.getProfileProxy(this, new BluetoothProfile.ServiceListener() {
          public void onServiceConnected(int p, BluetoothProfile x) {
            look(k, () -> "available, " + x.getConnectedDevices().size() + " connected");
            a.closeProfileProxy(p, x);
          }
          public void onServiceDisconnected(int p) {}
        }, id[i(k, n)]);
        return asked ? "asked, no answer" : "not offered";
      });
    }
  }
  private static int i(String k, String[] n) { return Arrays.asList(n).indexOf(k); }

  // ---- full-screen tests, answered by eye
  private void full(View v) { root.removeAllViews(); root.addView(v, new FrameLayout.LayoutParams(-1, -1)); }

  private void back() {
    getWindow().getDecorView().setSystemUiVisibility(0);
    root.removeAllViews();
    root.addView(page);
  }

  private void hideBars() {
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN);
    getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
      | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
  }

  private void ask(String question, String key, String yes, String no) {
    new AlertDialog.Builder(this).setMessage(question).setCancelable(false)
      .setPositiveButton("Yes", (d, w) -> { put(key, yes); back(); })
      .setNegativeButton("No", (d, w) -> { put(key, no); back(); }).show();
  }

  private void checkBar() {
    TextView t = new TextView(this);
    t.setBackgroundColor(0xff0a7a3c);
    t.setTextColor(Color.WHITE);
    t.setTextSize(26);
    t.setGravity(Gravity.CENTER);
    t.setText("The whole screen should be green.\nLook at the top and bottom for 6 seconds.");
    full(t);
    hideBars();
    ui.postDelayed(() -> {
      put("Green area", t.getWidth() + "x" + t.getHeight());
      getWindow().clearFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN);
      ask("Was the whole screen green, with no Android bar?", "Android bar hides", "yes", "no, a bar stayed");
    }, 6000);
  }

  // dims only this window; Android puts the brightness back when it closes
  private void checkDark() {
    View v = new View(this);
    v.setBackgroundColor(Color.BLACK);
    full(v);
    hideBars();
    light(0f);
    ui.postDelayed(() -> {
      light(-1f);
      getWindow().clearFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN);
      ask("Was the screen completely dark, with no glow?", "Screen goes dark", "fully dark", "black, but still glowing");
    }, 6000);
  }
  private void light(float f) {
    WindowManager.LayoutParams p = getWindow().getAttributes();
    p.screenBrightness = f;
    getWindow().setAttributes(p);
  }

  // ---- 4. how smoothly the panel draws: plain movement, then the glass effect
  private void checkSpeed() {
    WebView w = new WebView(this);
    w.getSettings().setJavaScriptEnabled(true);
    w.setWebChromeClient(new WebChromeClient() {
      @Override public boolean onJsAlert(WebView v, String u, String m, JsResult r) {
        r.confirm();
        put("Drawing speed", m);
        ui.post(() -> { back(); w.destroy(); });
        return true;
      }
    });
    full(w);
    w.loadDataWithBaseURL(null, "<body style='margin:0;overflow:hidden;background:linear-gradient(45deg,#135,#e96,#264)'>"
      + "<div id=c style='position:absolute;width:600px;height:300px;top:120px;background:linear-gradient(#fff,#678);border-radius:80px;will-change:transform'></div>"
      + "<div id=g style='display:none;position:absolute;left:16px;right:16px;bottom:16px;height:112px;border-radius:14px;background:rgba(255,255,255,.3);-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px)'></div>"
      + "<script>var c=document.getElementById('c'),g=document.getElementById('g');function run(s,f){var n=0,t0=0;requestAnimationFrame(function k(t){t0=t0||t;n++;c.style.transform='translateX('+(200+200*Math.sin(t/400))+'px)';"
      + "if(t-t0<s)requestAnimationFrame(k);else f(Math.round((n-1)*1000/(t-t0)))})}"
      + "run(3000,function(a){g.style.display='block';var ok=window.CSS&&CSS.supports&&(CSS.supports('backdrop-filter','blur(2px)')||CSS.supports('-webkit-backdrop-filter','blur(2px)'));"
      + "run(3000,function(b){alert(a+' per second, with glass '+(ok?b+' per second':'not supported'))})})</script>", "text/html", "utf-8", null);
  }

  // ---- 5. GPS
  private void checkGps() {
    if (Build.VERSION.SDK_INT >= 23 && checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED)
      requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION}, 2);
    else readGps();
  }

  private void readGps() {
    LocationManager m = (LocationManager) getSystemService(LOCATION_SERVICE);
    try {
      if (!m.getAllProviders().contains(LocationManager.GPS_PROVIDER)) { put("GPS", "none"); return; }
      if (!m.isProviderEnabled(LocationManager.GPS_PROVIDER)) { put("GPS", "there, but turned off in Settings"); return; }
      long t0 = SystemClock.elapsedRealtime();
      put("GPS", "searching, up to 90 seconds. Works best outside");
      boolean[] done = {false};
      LocationListener l = new LocationListener() {
        public void onLocationChanged(Location x) {
          if (done[0]) return;
          done[0] = true;
          m.removeUpdates(this);
          // the place itself is left out of the report on purpose
          put("GPS", "works, " + (SystemClock.elapsedRealtime() - t0) / 1000 + " s, within " + Math.round(x.getAccuracy()) + " m, gives speed " + yes(x.hasSpeed()));
        }
        public void onStatusChanged(String p, int s, Bundle b) {}
        public void onProviderEnabled(String p) {}
        public void onProviderDisabled(String p) {}
      };
      m.requestLocationUpdates(LocationManager.GPS_PROVIDER, 0, 0, l, Looper.getMainLooper());
      ui.postDelayed(() -> { if (!done[0]) { done[0] = true; m.removeUpdates(l); put("GPS", "no position after 90 s"); } }, 90000);
    } catch (SecurityException e) { put("GPS", "not allowed"); }
  }

  // ---- 6. a paired ELM327 scanner. Only asks for live values, never clears anything
  private void checkScanner() {
    BluetoothAdapter a = BluetoothAdapter.getDefaultAdapter();
    if (a == null || !a.isEnabled()) { put("Scanner", "Bluetooth is off or hidden from apps"); return; }
    BluetoothDevice dev = null;
    for (BluetoothDevice d : a.getBondedDevices()) if (d.getName() != null && d.getName().matches("(?i).*(obd|elm|vlink|v-link|vgate|icar|konnwei|scan).*")) dev = d;
    if (dev == null) { put("Scanner", "none paired with this panel"); return; }
    final BluetoothDevice d = dev;
    put("Scanner", "connecting to " + d.getName());
    new Thread(() -> {
      BluetoothSocket s = null;
      try {
        s = d.createRfcommSocketToServiceRecord(UUID.fromString("00001101-0000-1000-8000-00805F9B34FB"));
        s.connect();
        StringBuilder r = new StringBuilder(d.getName());
        for (String c : new String[]{"ATZ", "ATE0", "ATSP0", "0100", "0120", "0140", "010C", "010D", "0105", "0142", "ATDP"})
          r.append("\n  ").append(c).append(" > ").append(talk(s, c));
        put("Scanner", r);
      } catch (Exception e) {
        put("Scanner", "found " + d.getName() + ", but could not connect");
      } finally {
        if (s != null) try { s.close(); } catch (IOException ignored) {}
      }
    }).start();
  }

  private static String talk(BluetoothSocket s, String c) throws Exception {
    s.getOutputStream().write((c + "\r").getBytes("US-ASCII"));
    InputStream in = s.getInputStream();
    StringBuilder r = new StringBuilder();
    long end = SystemClock.elapsedRealtime() + 10000;
    while (SystemClock.elapsedRealtime() < end) {
      if (in.available() == 0) { Thread.sleep(20); continue; }
      int ch = in.read();
      if (ch == '>') break;
      r.append(ch < 32 ? ' ' : (char) ch);
    }
    return r.toString().trim();
  }

  private void save() {
    try {
      File f = new File(getExternalFilesDir(null), "panel-report.txt");
      try (Writer w = new OutputStreamWriter(new FileOutputStream(f), "UTF-8")) { w.write(out.getText().toString()); }
      Toast.makeText(this, "Saved: " + f, Toast.LENGTH_LONG).show();
    } catch (Exception e) { Toast.makeText(this, "Could not save. Take photos instead.", Toast.LENGTH_LONG).show(); }
  }
}
