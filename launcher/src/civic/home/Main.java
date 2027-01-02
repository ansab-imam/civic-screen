package civic.home;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.ComponentName;
import android.media.MediaMetadata;
import android.media.session.MediaController;
import android.media.session.MediaSessionManager;
import android.media.session.PlaybackState;
import org.json.JSONObject;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.graphics.drawable.GradientDrawable;
import android.net.ConnectivityManager;
import android.net.NetworkInfo;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.ConsoleMessage;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.BaseAdapter;
import android.widget.FrameLayout;
import android.widget.GridView;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Locale;

/**
 * Civic home screen. It shows the live design from the web, so design changes need no reinstall.
 * Offline it uses the last copy it saved. Android's bars stay hidden. A small Home button floats
 * over other apps. If the page cannot load at all, a plain screen offers Retry, Settings and the
 * panel's original home screen, so there is always a way back.
 */
public class Main extends Activity {
  static final String SITE = "https://civic-screen.vercel.app/";
  static final String VERSION_URL = SITE + "app/version.json";

  WebView web;
  TextToSpeech tts;
  boolean ttsReady;
  View homeButton;
  final Handler ui = new Handler(Looper.getMainLooper());
  SharedPreferences prefs;
  boolean failedMain;
  final List<String> errors = new ArrayList<>();
  TextView diag;

  // ---------------------------------------------------------------- start
  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    prefs = getSharedPreferences("civic", MODE_PRIVATE);
    requestWindowFeature(Window.FEATURE_NO_TITLE);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN | WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    getWindow().setBackgroundDrawable(new android.graphics.drawable.ColorDrawable(Color.BLACK));

    web = new WebView(this);
    web.setBackgroundColor(Color.BLACK);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setDatabaseEnabled(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setLoadWithOverviewMode(true);
    s.setUseWideViewPort(true);
    s.setSupportZoom(false);
    s.setBuiltInZoomControls(false);
    s.setDisplayZoomControls(false);
    s.setCacheMode(online() ? WebSettings.LOAD_DEFAULT : WebSettings.LOAD_CACHE_ELSE_NETWORK);
    web.setVerticalScrollBarEnabled(false);
    web.setHorizontalScrollBarEnabled(false);
    web.setOverScrollMode(View.OVER_SCROLL_NEVER);
    web.addJavascriptInterface(new Bridge(), "Car");
    web.setWebChromeClient(new WebChromeClient() {
      @Override public boolean onConsoleMessage(ConsoleMessage m) {
        if (m.messageLevel() == ConsoleMessage.MessageLevel.ERROR && errors.size() < 8)
          errors.add(m.message() + " (" + tail(m.sourceId()) + ":" + m.lineNumber() + ")");
        return false;
      }
    });
    web.setWebViewClient(new WebViewClient() {
      @Override public void onPageStarted(WebView v, String url, android.graphics.Bitmap f) { failedMain = false; }
      @Override public void onPageFinished(WebView v, String url) {
        if (url != null && url.startsWith(SITE)) { v.evaluateJavascript(SPEECH_SHIM, null); autoStart(); }
      }
      @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
        if (Build.VERSION.SDK_INT >= 21 && r.isForMainFrame()) showOffline();
      }
      @SuppressWarnings("deprecation")
      @Override public void onReceivedError(WebView v, int code, String d, String url) {
        if (Build.VERSION.SDK_INT < 23) showOffline();
      }
      @Override public boolean shouldOverrideUrlLoading(WebView v, String url) {
        if (url.startsWith(SITE) || url.startsWith("https://sketchfab.com") || url.startsWith("data:")) return false;
        try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (Exception ignored) {}
        return true;
      }
    });
    FrameLayout root = new FrameLayout(this);
    root.addView(web, new FrameLayout.LayoutParams(-1, -1));
    diag = new TextView(this);
    diag.setTextColor(Color.WHITE);
    diag.setTextSize(15);
    diag.setPadding(dp(24), dp(20), dp(24), dp(20));
    diag.setBackgroundColor(Color.parseColor("#F20b0f17"));
    diag.setVisibility(View.GONE);
    diag.setOnClickListener(v -> { diag.setVisibility(View.GONE); retry(); });
    root.addView(diag, new FrameLayout.LayoutParams(-1, -1));
    setContentView(root, new ViewGroup.LayoutParams(-1, -1));
    hideBars();
    web.loadUrl(SITE);

    tts = new TextToSpeech(this, st -> {
      if (st == TextToSpeech.SUCCESS) {
        ttsReady = true;
        tts.setLanguage(Locale.US);
        tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
          @Override public void onStart(String id) {}
          @Override public void onDone(String id) { js("window.__ttsDone&&__ttsDone('" + id + "')"); }
          @Override public void onError(String id) { js("window.__ttsDone&&__ttsDone('" + id + "')"); }
        });
      }
    });

    checkForAppUpdate();
    startMedia();
    ui.postDelayed(this::healthCheck, 15000);
    ui.postDelayed(this::setupStep, 1500);
  }

  // Speech for the greeting: Android's web view has no voice of its own, so hand it to the panel's voice.
  static final String SPEECH_SHIM =
      "(function(){if(window.__civicShim)return;window.__civicShim=1;var n=0,w={};"
    + "window.SpeechSynthesisUtterance=function(t){this.text=t;this.rate=1;this.pitch=1;this.lang='en-US';this.voice=null;};"
    + "window.__ttsDone=function(id){var u=w[id];delete w[id];if(u&&u.onend)try{u.onend({})}catch(e){}};"
    + "var s={speaking:false,pending:false,paused:false,onvoiceschanged:null,getVoices:function(){return[]},"
    + "speak:function(u){var id='u'+(++n);w[id]=u;if(u.onstart)try{u.onstart({})}catch(e){}Car.speak(String(u.text||''),+u.rate||1,+u.pitch||1,id);},"
    + "cancel:function(){Car.stopSpeaking();},pause:function(){},resume:function(){}};"
    + "try{Object.defineProperty(window,'speechSynthesis',{value:s,configurable:true});}catch(e){window.speechSynthesis=s;}})();";

  // In the car nobody should need to tap "Start the car": press it once the page is ready.
  void autoStart() {
    js("(function(){if(window.__civicStart)return;window.__civicStart=1;var n=0;(function t(){var b=[].slice.call(document.querySelectorAll('button,div,span')).filter(function(e){return e.children.length===0&&/^\\s*Start the car\\s*$/.test(e.textContent)&&e.offsetParent!==null})[0];"
      + "if(b){var r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,o={bubbles:true,clientX:x,clientY:y};['pointerdown','mousedown','pointerup','mouseup','click'].forEach(function(k){try{b.dispatchEvent(new (k.indexOf('pointer')==0&&window.PointerEvent?PointerEvent:MouseEvent)(k,o))}catch(e){}});return}"
      + "if(++n<30)setTimeout(t,1000)})()})()");
  }

  static String tail(String u) { if (u == null) return "?"; int i = u.lastIndexOf('/'); return i >= 0 ? u.substring(i + 1) : u; }

  // If the screen is still empty after a while, say why on screen, so a photo is enough to fix it.
  void healthCheck() {
    if (web == null || failedMain) return;
    web.evaluateJavascript("(function(){var b=document.body;var t=b?b.innerText.trim().length:0;var ok=typeof app!=='undefined'&&!!document.getElementById('panel');"
      + "var bz=document.getElementById('bezel');return JSON.stringify({ok:ok,text:t,w:innerWidth,h:innerHeight,scale:bz?bz.style.transform:'',stage:(typeof app!=='undefined'&&app.state)?app.state.stage:''})})()", r -> {
      String res = r == null ? "" : r.replace("\\\"", "\"");
      boolean good = res.contains("\"ok\":true") && !res.contains("\"text\":0");
      if (good && errors.isEmpty()) return;
      if (good) return;
      StringBuilder sb = new StringBuilder("The screen did not start. Please take a photo of this and send it.\n\n");
      sb.append("Web engine: ").append(web.getSettings().getUserAgentString()).append("\n");
      sb.append("Android: ").append(Build.VERSION.RELEASE).append(" (SDK ").append(Build.VERSION.SDK_INT).append(")  App: 4\n");
      sb.append("Page: ").append(res).append("\n\n");
      if (errors.isEmpty()) sb.append("No error messages.\n");
      for (String e : errors) sb.append("- ").append(e).append("\n");
      sb.append("\nTap anywhere to try again.");
      diag.setText(sb.toString());
      diag.setVisibility(View.VISIBLE);
    });
  }

  void js(String code) { ui.post(() -> { if (web != null) web.evaluateJavascript(code, null); }); }

  boolean online() {
    try {
      NetworkInfo n = ((ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE)).getActiveNetworkInfo();
      return n != null && n.isConnected();
    } catch (Exception e) { return false; }
  }

  // Shown only if the page has never loaded and there is no internet: always a way forward or back.
  void showOffline() {
    if (failedMain) return;
    failedMain = true;
    String html = "<html><body style='margin:0;background:#0b0f17;color:#fff;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh'>"
      + "<div style='text-align:center'><div style='font-size:28px;font-weight:600'>Waiting for internet</div>"
      + "<div style='opacity:.7;margin:12px 0 28px;font-size:16px'>Connect to WiFi once. After that the screen also works offline.</div>"
      + b("Retry", "Car.retry()") + b("WiFi settings", "Car.openWifi()") + b("Original home screen", "Car.openHomeSettings()")
      + "</div></body></html>";
    web.loadDataWithBaseURL(null, html, "text/html", "utf-8", null);
    ui.postDelayed(() -> { if (failedMain && online()) retry(); }, 8000);
  }
  static String b(String t, String a) {
    return "<button onclick='" + a + "' style='margin:6px;padding:14px 22px;font-size:17px;border:0;border-radius:14px;background:#2f6fed;color:#fff'>" + t + "</button>";
  }
  void retry() {
    failedMain = false;
    web.getSettings().setCacheMode(online() ? WebSettings.LOAD_DEFAULT : WebSettings.LOAD_CACHE_ELSE_NETWORK);
    web.loadUrl(SITE);
  }

  // ---------------------------------------------------------------- first-run setup, one step at a time
  static final String[] PERMS = {
    Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION,
    Manifest.permission.READ_CONTACTS, Manifest.permission.READ_PHONE_STATE, Manifest.permission.CALL_PHONE };

  void setupStep() {
    if (isFinishing()) return;
    if (Build.VERSION.SDK_INT >= 23) {
      List<String> need = new ArrayList<>();
      for (String p : PERMS) if (checkSelfPermission(p) != PackageManager.PERMISSION_GRANTED) need.add(p);
      if (!need.isEmpty() && !prefs.getBoolean("askedPerms", false)) {
        prefs.edit().putBoolean("askedPerms", true).apply();
        requestPermissions(need.toArray(new String[0]), 1);
        return;
      }
      if (!Settings.canDrawOverlays(this) && !prefs.getBoolean("askedOverlay", false)) {
        prefs.edit().putBoolean("askedOverlay", true).apply();
        explain("Allow the floating Home button",
          "On the next screen, turn on \"Civic\". This lets a small Home button float over other apps, so you can always get back.",
          () -> open(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + getPackageName()))));
        return;
      }
    }
    if (!hasNotifAccess() && !prefs.getBoolean("askedNotif", false)) {
      prefs.edit().putBoolean("askedNotif", true).apply();
      explain("Show your phone's music",
        "On the next screen, turn on \"Civic now playing\". This lets the home screen show and control the song playing from your phone.",
        () -> open(new Intent("android.settings.ACTION_NOTIFICATION_LISTENER_SETTINGS")));
      return;
    }
    if (!isDefaultHome() && !prefs.getBoolean("askedHome", false)) {
      prefs.edit().putBoolean("askedHome", true).apply();
      explain("Make Civic your home screen",
        "On the next screen, choose \"Civic\" as the home app. You can switch back to the original any time from Settings.",
        this::openHomeSettings);
    }
  }
  @Override public void onRequestPermissionsResult(int c, String[] p, int[] r) { ui.postDelayed(this::setupStep, 500); }

  void explain(String title, String text, Runnable go) {
    new AlertDialog.Builder(this).setTitle(title).setMessage(text).setCancelable(false)
      .setPositiveButton("Continue", (d, w) -> go.run()).setNegativeButton("Later", null).show();
  }

  boolean isDefaultHome() {
    Intent i = new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME);
    ResolveInfo r = getPackageManager().resolveActivity(i, PackageManager.MATCH_DEFAULT_ONLY);
    return r != null && r.activityInfo != null && getPackageName().equals(r.activityInfo.packageName);
  }

  void openHomeSettings() {
    if (!open(new Intent(Settings.ACTION_HOME_SETTINGS)) && !open(new Intent("android.settings.MANAGE_DEFAULT_APPS_SETTINGS")))
      open(new Intent(Settings.ACTION_SETTINGS));
  }

  boolean open(Intent i) {
    try { i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); startActivity(i); return true; }
    catch (ActivityNotFoundException | SecurityException e) { return false; }
  }

  // ---------------------------------------------------------------- app updates (rare: only when the app itself changes)
  void checkForAppUpdate() {
    new Thread(() -> {
      try {
        HttpURLConnection c = (HttpURLConnection) new URL(VERSION_URL + "?t=" + System.currentTimeMillis()).openConnection();
        c.setConnectTimeout(6000); c.setReadTimeout(6000);
        if (c.getResponseCode() != 200) return;
        StringBuilder sb = new StringBuilder();
        BufferedReader r = new BufferedReader(new InputStreamReader(c.getInputStream(), "UTF-8"));
        for (String l; (l = r.readLine()) != null; ) sb.append(l);
        r.close();
        org.json.JSONObject j = new org.json.JSONObject(sb.toString());
        int latest = j.optInt("code", 0);
        final String apk = j.optString("apk", "");
        PackageInfo me = getPackageManager().getPackageInfo(getPackageName(), 0);
        if (latest > me.versionCode && apk.startsWith("https://")) ui.post(() -> {
          if (isFinishing()) return;
          new AlertDialog.Builder(this).setTitle("Update available")
            .setMessage("A new version of the Civic app is ready. It installs over this one; nothing is lost.")
            .setPositiveButton("Download", (d, w) -> open(new Intent(Intent.ACTION_VIEW, Uri.parse(apk))))
            .setNegativeButton("Later", null).show();
        });
      } catch (Exception ignored) {}
    }).start();
  }

  // ---------------------------------------------------------------- hooks the design calls
  class Bridge {
    @JavascriptInterface public void openSettings() { ui.post(() -> open(new Intent(Settings.ACTION_SETTINGS))); }
    @JavascriptInterface public void openWifi() { ui.post(() -> open(new Intent(Settings.ACTION_WIFI_SETTINGS))); }
    @JavascriptInterface public void openHomeSettings() { ui.post(Main.this::openHomeSettings); }
    @JavascriptInterface public void retry() { ui.post(Main.this::retry); }
    @JavascriptInterface public void openApps() { ui.post(Main.this::showApps); }
    @JavascriptInterface public void openCarPlay() { ui.post(() -> pick("mirror", "Pick your phone mirroring app", new String[]{"diplay", "carplay", "zlink", "autokit", "carlink", "easyconn", "mirror", "androidauto", "phonelink", "link"})); }
    @JavascriptInterface public void openPhone() { ui.post(() -> pick("phone", "Pick your Bluetooth phone app", new String[]{"btdialer", "bluetooth", "dialer", "btphone", "bt", "phone", "dial"})); }
    @JavascriptInterface public void media(String cmd) { ui.post(() -> mediaCmd(cmd)); }
    @JavascriptInterface public boolean hasMedia() { return true; }
    @JavascriptInterface public void resetPicks() { prefs.edit().remove("app_mirror").remove("app_phone").apply(); }
    @JavascriptInterface public void openApp(String pkg) { ui.post(() -> launch(pkg)); }
    @JavascriptInterface public boolean isApp() { return true; }
    @JavascriptInterface public void speak(String text, float rate, float pitch, String id) {
      if (!ttsReady) { js("window.__ttsDone&&__ttsDone('" + id + "')"); return; }
      tts.setSpeechRate(Math.max(.5f, Math.min(2f, rate)));
      tts.setPitch(Math.max(.5f, Math.min(2f, pitch)));
      Bundle p = new Bundle();
      tts.speak(text, TextToSpeech.QUEUE_FLUSH, p, id);
    }
    @JavascriptInterface public void stopSpeaking() { if (ttsReady) tts.stop(); }
  }

  // Open the panel's own app for a job. Remembers the choice; asks once if it can't tell which app it is.
  void pick(String kind, String title, String[] words) {
    String saved = prefs.getString("app_" + kind, null);
    if (saved != null && launch(saved)) return;
    PackageManager pm = getPackageManager();
    for (String w : words) {
      List<String> hit = new ArrayList<>();
      for (ResolveInfo r : launchable()) {
        String p = r.activityInfo.packageName.toLowerCase(Locale.US), l = r.loadLabel(pm).toString().toLowerCase(Locale.US).replace(" ", "");
        if (p.contains(w) || l.contains(w)) hit.add(r.activityInfo.packageName);
      }
      if (hit.size() == 1) { prefs.edit().putString("app_" + kind, hit.get(0)).apply(); launch(hit.get(0)); return; }
      if (hit.size() > 1) break;
    }
    showApps("app_" + kind, title);
  }

  // ---------------------------------------------------------------- now playing (the phone's music over Bluetooth, or any player on the panel)
  MediaController mc;
  MediaController.Callback mcb = new MediaController.Callback() {
    @Override public void onMetadataChanged(MediaMetadata m) { pushMedia(); }
    @Override public void onPlaybackStateChanged(PlaybackState st) { pushMedia(); }
    @Override public void onSessionDestroyed() { pickSession(); }
  };
  MediaSessionManager.OnActiveSessionsChangedListener msl = l -> ui.post(this::pickSession);
  boolean mediaOn;

  boolean hasNotifAccess() {
    String f = Settings.Secure.getString(getContentResolver(), "enabled_notification_listeners");
    return f != null && f.contains(getPackageName());
  }

  void startMedia() {
    if (mediaOn || !hasNotifAccess()) return;
    try {
      MediaSessionManager m = (MediaSessionManager) getSystemService(MEDIA_SESSION_SERVICE);
      m.addOnActiveSessionsChangedListener(msl, new ComponentName(this, MediaListener.class));
      mediaOn = true;
      pickSession();
      ui.postDelayed(new Runnable() { public void run() { if (mc != null && isPlaying()) pushMedia(); ui.postDelayed(this, 1000); } }, 1000);
    } catch (Exception e) { mediaOn = false; }
  }

  void pickSession() {
    try {
      MediaSessionManager m = (MediaSessionManager) getSystemService(MEDIA_SESSION_SERVICE);
      List<MediaController> l = m.getActiveSessions(new ComponentName(this, MediaListener.class));
      MediaController best = null;
      for (MediaController c : l) { PlaybackState st = c.getPlaybackState(); if (st != null && st.getState() == PlaybackState.STATE_PLAYING) { best = c; break; } }
      if (best == null && !l.isEmpty()) best = l.get(0);
      if (mc != null && (best == null || !mc.getSessionToken().equals(best.getSessionToken()))) mc.unregisterCallback(mcb);
      if (best != null && (mc == null || !mc.getSessionToken().equals(best.getSessionToken()))) best.registerCallback(mcb, ui);
      mc = best;
    } catch (Exception e) { mc = null; }
    pushMedia();
  }

  boolean isPlaying() { PlaybackState st = mc == null ? null : mc.getPlaybackState(); return st != null && st.getState() == PlaybackState.STATE_PLAYING; }

  void pushMedia() {
    try {
      JSONObject o = new JSONObject();
      if (mc != null && mc.getMetadata() != null) {
        MediaMetadata m = mc.getMetadata();
        String t = m.getString(MediaMetadata.METADATA_KEY_TITLE), a = m.getString(MediaMetadata.METADATA_KEY_ARTIST);
        if (a == null) a = m.getString(MediaMetadata.METADATA_KEY_ALBUM_ARTIST);
        o.put("title", t == null ? "" : t);
        o.put("artist", a == null ? "" : a);
        o.put("dur", m.getLong(MediaMetadata.METADATA_KEY_DURATION));
        PlaybackState st = mc.getPlaybackState();
        long pos = 0;
        if (st != null) { pos = st.getPosition(); if (st.getState() == PlaybackState.STATE_PLAYING && st.getLastPositionUpdateTime() > 0) pos += (long) ((android.os.SystemClock.elapsedRealtime() - st.getLastPositionUpdateTime()) * st.getPlaybackSpeed()); }
        o.put("pos", pos);
        o.put("playing", isPlaying());
      }
      o.put("access", hasNotifAccess());
      js("window.__mediaUpdate&&__mediaUpdate(" + o.toString() + ")");
    } catch (Exception e) {}
  }

  void mediaCmd(String cmd) {
    if (!hasNotifAccess()) { askNotif(true); return; }
    if (mc == null) { pickSession(); if (mc == null) return; }
    MediaController.TransportControls t = mc.getTransportControls();
    if ("next".equals(cmd)) t.skipToNext();
    else if ("prev".equals(cmd)) t.skipToPrevious();
    else if (isPlaying()) t.pause(); else t.play();
  }

  void askNotif(boolean force) {
    if (!force && prefs.getBoolean("askedNotif", false)) return;
    prefs.edit().putBoolean("askedNotif", true).apply();
    new AlertDialog.Builder(this)
      .setTitle("Show your phone's music")
      .setMessage("To show the song playing from your phone and control it, turn on \"Civic now playing\" on the next screen.")
      .setPositiveButton("Open", (d, w) -> open(new Intent("android.settings.ACTION_NOTIFICATION_LISTENER_SETTINGS")))
      .setNegativeButton("Later", null).show();
  }

  String findCarPlay() {
    PackageManager pm = getPackageManager();
    String[] known = {"com.shihab.diplay"};
    for (String k : known) if (pm.getLaunchIntentForPackage(k) != null) return k;
    for (ResolveInfo r : launchable()) {
      String p = r.activityInfo.packageName.toLowerCase(Locale.US);
      if (p.contains("diplay") || p.contains("carplay")) return r.activityInfo.packageName;
    }
    return null;
  }

  boolean launch(String pkg) {
    if (pkg == null) return false;
    Intent i = getPackageManager().getLaunchIntentForPackage(pkg);
    return i != null && open(i);
  }

  List<ResolveInfo> launchable() {
    PackageManager pm = getPackageManager();
    List<ResolveInfo> l = pm.queryIntentActivities(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER), 0);
    List<ResolveInfo> out = new ArrayList<>();
    for (ResolveInfo r : l) if (!getPackageName().equals(r.activityInfo.packageName)) out.add(r);
    Collections.sort(out, (a, b2) -> a.loadLabel(pm).toString().compareToIgnoreCase(b2.loadLabel(pm).toString()));
    return out;
  }

  // The panel's own apps, with their own icons. Tap to open.
  void showApps() { showApps(null, null); }

  void showApps(final String saveKey, String title) {
    final PackageManager pm = getPackageManager();
    final List<ResolveInfo> apps = launchable();
    GridView g = new GridView(this);
    g.setNumColumns(6);
    g.setVerticalSpacing(dp(14));
    g.setPadding(dp(12), dp(16), dp(12), dp(16));
    g.setBackgroundColor(Color.parseColor("#0b0f17"));
    final AlertDialog[] d = new AlertDialog[1];
    g.setAdapter(new BaseAdapter() {
      public int getCount() { return apps.size(); }
      public Object getItem(int i) { return apps.get(i); }
      public long getItemId(int i) { return i; }
      public View getView(int i, View v, ViewGroup p) {
        LinearLayout c = new LinearLayout(Main.this);
        c.setOrientation(LinearLayout.VERTICAL);
        c.setGravity(Gravity.CENTER_HORIZONTAL);
        ImageView im = new ImageView(Main.this);
        im.setImageDrawable(apps.get(i).loadIcon(pm));
        c.addView(im, new LinearLayout.LayoutParams(dp(56), dp(56)));
        TextView t = new TextView(Main.this);
        t.setText(apps.get(i).loadLabel(pm));
        t.setTextColor(Color.WHITE);
        t.setTextSize(13);
        t.setSingleLine(true);
        t.setGravity(Gravity.CENTER);
        c.addView(t, new LinearLayout.LayoutParams(-1, -2));
        return c;
      }
    });
    g.setOnItemClickListener((p, v, i, id) -> { if (d[0] != null) d[0].dismiss(); String pk = apps.get(i).activityInfo.packageName; if (saveKey != null) prefs.edit().putString(saveKey, pk).apply(); launch(pk); });
    AlertDialog.Builder bd = new AlertDialog.Builder(this, android.R.style.Theme_DeviceDefault_NoActionBar_Fullscreen).setView(g);
    if (title != null) bd.setTitle(title);
    d[0] = bd.create();
    d[0].setOnDismissListener(x -> hideBars());
    d[0].show();
  }

  int dp(int v) { return Math.round(v * getResources().getDisplayMetrics().density); }

  // ---------------------------------------------------------------- bars and the floating Home button
  @SuppressWarnings("deprecation")
  void hideBars() {
    getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
      | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
  }
  @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) hideBars(); }

  @Override protected void onResume() {
    super.onResume();
    removeHomeButton();
    hideBars();
    if (web != null) web.onResume();
    startMedia();
  }

  @Override protected void onPause() {
    super.onPause();
    if (web != null) js("window.speechSynthesis&&speechSynthesis.cancel()");
    showHomeButton();
  }

  @SuppressWarnings("deprecation")
  void showHomeButton() {
    if (homeButton != null) return;
    if (Build.VERSION.SDK_INT >= 23 && !Settings.canDrawOverlays(this)) return;
    try {
      TextView bt = new TextView(getApplicationContext());
      bt.setText("\u2302");
      bt.setTextColor(Color.WHITE);
      bt.setTextSize(26);
      bt.setGravity(Gravity.CENTER);
      GradientDrawable bg = new GradientDrawable();
      bg.setShape(GradientDrawable.OVAL);
      bg.setColor(Color.parseColor("#CC2a2f3a"));
      bg.setStroke(dp(1), Color.parseColor("#55ffffff"));
      bt.setBackground(bg);
      bt.setOnClickListener(v -> {
        Intent i = new Intent(getApplicationContext(), Main.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
        startActivity(i);
      });
      int type = Build.VERSION.SDK_INT >= 26 ? WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY : WindowManager.LayoutParams.TYPE_PHONE;
      WindowManager.LayoutParams lp = new WindowManager.LayoutParams(dp(56), dp(56), type,
        WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN, PixelFormat.TRANSLUCENT);
      lp.gravity = Gravity.BOTTOM | Gravity.RIGHT;
      lp.x = dp(16); lp.y = dp(16);
      ((WindowManager) getApplicationContext().getSystemService(Context.WINDOW_SERVICE)).addView(bt, lp);
      homeButton = bt;
    } catch (Exception ignored) { homeButton = null; }
  }

  void removeHomeButton() {
    if (homeButton == null) return;
    try { ((WindowManager) getApplicationContext().getSystemService(Context.WINDOW_SERVICE)).removeView(homeButton); } catch (Exception ignored) {}
    homeButton = null;
  }

  // Pressing Home while already home: go back to the design's home screen. Back does nothing here.
  @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); removeHomeButton(); hideBars(); }
  @Override public boolean onKeyDown(int k, KeyEvent e) { if (k == KeyEvent.KEYCODE_BACK) { onBackPressed(); return true; } return super.onKeyDown(k, e); }
  // Back button: close the open screen and return to the home screen.
  @Override public void onBackPressed() {
    js("(function(){var a=window.app;if(!a||!a.state)return;var s=a.state;if(s.kb){a.setState({kb:'',q:''});return}if(s.view&&s.view!=='home'){a.setState({view:'home'});return}if(['home','greet','sleep','start',''].indexOf(s.stage||'')<0)a.go('home')})()");
  }

  @Override protected void onDestroy() {
    removeHomeButton();
    if (tts != null) tts.shutdown();
    if (web != null) { web.destroy(); web = null; }
    super.onDestroy();
  }
}
