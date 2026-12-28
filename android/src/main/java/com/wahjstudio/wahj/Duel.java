package com.wahjstudio.wahj;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.*;
import android.widget.Button;
import java.io.*;
import java.util.Collections;

public final class Duel extends Activity {
    private static final String SITE="https://appassets.androidplatform.net/";
    private static final long CRASH_WINDOW=60_000;
    // Null while there is no living page: after a crash in the background, or on the restart screen.
    private WebView game;
    private boolean visible,restarted;
    private int crashes;
    private long lastCrash;
    private void fullscreen(){
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
            |View.SYSTEM_UI_FLAG_FULLSCREEN|View.SYSTEM_UI_FLAG_HIDE_NAVIGATION);
    }
    @Override public void onWindowFocusChanged(boolean focus){
        super.onWindowFocusChanged(focus);
        if(focus) fullscreen();
    }
    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        if (android.os.Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::handleBack);
        }
        startGame();
    }
    // Builds a complete page view. Used at launch and again after the page process has died.
    private void startGame(){
        game=new WebView(this);
        // Prevent idle dimming while this Activity is visible. System brightness stays user controlled.
        game.setKeepScreenOn(true);
        if (android.os.Build.VERSION.SDK_INT >= 29) game.setForceDarkAllowed(false);
        game.setBackgroundColor(0xff101829);
        WebSettings settings=game.getSettings();
        if (android.os.Build.VERSION.SDK_INT >= 33) settings.setAlgorithmicDarkeningAllowed(false);
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setSupportZoom(false);
        settings.setUseWideViewPort(true);
        game.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest request){
                Uri uri=request.getUrl();
                // A letter opens in the player's own mail app. Every other outside address stays blocked.
                if("mailto".equals(uri.getScheme())){
                    try{ startActivity(new Intent(Intent.ACTION_SENDTO,uri)); }catch(Exception ignored){}
                    return true;
                }
                return !uri.toString().startsWith(SITE);
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view,WebResourceRequest req){
                Uri uri=req.getUrl();
                String path=uri.getPath();
                if(uri.toString().startsWith(SITE)&&path!=null&&path.matches("/(index[.]html|manifest[.]webmanifest|(assets|models|icons)/[a-zA-Z0-9_.-]+[.][a-zA-Z0-9]+)")){
                    String type=switch(path.substring(path.lastIndexOf('.')+1)){
                        case "html" -> "text/html";
                        case "js" -> "text/javascript";
                        case "css" -> "text/css";
                        case "webp" -> "image/webp";
                        case "png" -> "image/png";
                        case "svg" -> "image/svg+xml";
                        case "woff2" -> "font/woff2";
                        case "woff" -> "font/woff";
                        case "glb" -> "model/gltf-binary";
                        case "mp3" -> "audio/mpeg";
                        case "webmanifest" -> "application/manifest+json";
                        default -> "application/octet-stream";
                    };
                    try {
                        return new WebResourceResponse(type,type.startsWith("text/")?"UTF-8":null,
                            200,"OK",Collections.singletonMap("Cache-Control","no-store"),getAssets().open(path.substring(1)));
                    }catch(IOException missing){}
                }
                return new WebResourceResponse("text/plain","UTF-8",404,"Not found",null,new ByteArrayInputStream(new byte[0]));
            }
            // Returning true keeps the app alive. The dead view cannot be used again, only replaced.
            @Override public boolean onRenderProcessGone(WebView view,RenderProcessGoneDetail detail){
                if(view==game){
                    game=null;
                    recover(detail.didCrash());
                }
                if(view.getParent() instanceof ViewGroup parent) parent.removeView(view);
                view.destroy();
                return true;
            }
        });
        setContentView(game);
        fullscreen();
        // A second loss within a minute comes back with the light graphics mode.
        game.loadUrl(SITE+"index.html?lightapp=1"+(restarted?"&restarted=1":"")+(crashes>1?"&safe=1":""));
    }
    private void recover(boolean crashed){
        restarted=true;
        long now=SystemClock.elapsedRealtime();
        // A page killed in front of the player counts too, whatever the cause: low memory repeats.
        if(crashed||visible){
            crashes=now-lastCrash<CRASH_WINDOW?crashes+1:1;
            lastCrash=now;
        }
        // The system often reclaims a hidden page. Build the new one when the player is back.
        if(!visible) return;
        if(crashes<4) startGame();
        else offerRestart();
    }
    // Repeated losses stop the automatic reload, so the phone never spins in a loop.
    private void offerRestart(){
        Button again=new Button(this);
        again.setAllCaps(false);
        again.setTextSize(24);
        again.setTextColor(0xffffe0a3);
        again.setBackgroundColor(0xff101829);
        again.setText("توقفت اللعبة. اضغط لتشغيلها من جديد\nThe game stopped. Tap to start it again");
        again.setOnClickListener(tapped -> {crashes=2;startGame();});
        setContentView(again);
        fullscreen();
    }
    @Override public boolean onKeyUp(int keyCode, android.view.KeyEvent event) {
        if (android.os.Build.VERSION.SDK_INT < 33 && keyCode == android.view.KeyEvent.KEYCODE_BACK
                && event.isTracking() && !event.isCanceled()) {
            handleBack();
            return true;
        }
        return super.onKeyUp(keyCode, event);
    }
    // assets/back.js knows every screen. It answers true while there was something to close.
    private void handleBack() {
        if (game == null) { finish(); return; }
        game.evaluateJavascript("window.wahjBack ? window.wahjBack() : false",
            result -> { if (!"true".equals(result)) finish(); });
    }
    @Override protected void onPause(){
        visible=false;
        if(game!=null) game.onPause();
        super.onPause();
    }
    @Override protected void onResume(){
        super.onResume();
        visible=true;
        if(game!=null) game.onResume();
        else if(crashes<4) startGame();
        else offerRestart();
    }
    @Override protected void onDestroy(){
        if(game!=null) game.destroy();
        game=null;
        super.onDestroy();
    }
}
