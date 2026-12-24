package com.wahjstudio.wahj;

import android.app.Activity;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.webkit.*;
import java.io.*;
import java.util.Collections;

public final class Duel extends Activity {
    private static final String SITE="https://appassets.androidplatform.net/";
    private WebView game;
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
                return !request.getUrl().toString().startsWith(SITE);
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
        });
        setContentView(game);
        fullscreen();
        if (android.os.Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::handleBack);
        }
        game.loadUrl(SITE+"index.html?lightapp=1");
    }
    @Override public boolean onKeyUp(int keyCode, android.view.KeyEvent event) {
        if (android.os.Build.VERSION.SDK_INT < 33 && keyCode == android.view.KeyEvent.KEYCODE_BACK
                && event.isTracking() && !event.isCanceled()) {
            handleBack();
            return true;
        }
        return super.onKeyUp(keyCode, event);
    }
    private void handleBack() {
        game.evaluateJavascript("""
                (() => {
                  const dialogs = document.querySelectorAll('dialog[open]');
                  const e = document.activeElement?.closest('dialog[open]') || dialogs[dialogs.length-1];
                  if (e) {
                    if (e.dispatchEvent(new Event('cancel', {cancelable:true}))) e.close();
                    return true;
                  }
                  const p = document.querySelector('#btn-pause');
                  if (p && p.offsetWidth) { p.click(); return true; }
                  return false;
                })()
                """, result -> { if (!"true".equals(result)) finish(); });
    }
    @Override protected void onPause(){game.onPause();super.onPause();}
    @Override protected void onResume(){super.onResume();game.onResume();}
    @Override protected void onDestroy(){game.destroy();super.onDestroy();}
}
