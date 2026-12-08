package ru.fazy.cyclejournal;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.print.PrintManager;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.HashMap;
import java.util.Map;

public final class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String HOME = "https://" + HOST + "/assets/index.html";
    private static final int PICK_FILE = 1001, SAVE_FILE = 1002;
    private WebView web;
    private ValueCallback<Uri[]> fileCallback;
    private String pendingContents;

    @Override public void onCreate(Bundle savedState) {
        super.onCreate(savedState);
        int flags = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
        if (Build.VERSION.SDK_INT >= 26) flags |= View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
        getWindow().getDecorView().setSystemUiVisibility(flags);
        web = new WebView(this);
        web.setBackgroundColor(0xFFF5F6F9);
        setContentView(web);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(true); // file input receives explicit document-picker URIs
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setSupportMultipleWindows(false);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setMediaPlaybackRequiresUserGesture(true);
        web.addJavascriptInterface(new Bridge(), "FazyAndroid");
        web.setWebViewClient(new LocalClient());
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType("*/*");
                intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                try { startActivityForResult(intent, PICK_FILE); }
                catch (Exception e) {
                    fileCallback.onReceiveValue(null); fileCallback = null; toast("Не удалось открыть выбор файла");
                }
                return true;
            }
        });
        if (savedState == null || web.restoreState(savedState) == null) web.loadUrl(HOME);
    }

    private static boolean local(Uri u) {
        return "https".equals(u.getScheme()) && HOST.equals(u.getHost()) &&
            (u.getPort() == -1 || u.getPort() == 443) &&
            u.getPath() != null && u.getPath().startsWith("/assets/");
    }

    private final class LocalClient extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri u = request.getUrl();
            if (!local(u)) return denied();
            String name = u.getPath().substring("/assets/".length());
            // Only a single packaged file name is permitted, never filesystem traversal.
            if (!name.matches("[a-zA-Z0-9_.-]+") || name.contains("..")) return denied();
            try {
                InputStream stream = getAssets().open(name);
                String type = mime(name);
                Map<String,String> headers = new HashMap<>();
                headers.put("Cache-Control", "no-cache");
                headers.put("X-Content-Type-Options", "nosniff");
                return new WebResourceResponse(type, type.startsWith("text/") || type.equals("application/javascript") ? "UTF-8" : null, 200, "OK", headers, stream);
            } catch (Exception e) { return denied(); }
        }
        @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            return navigate(request.getUrl());
        }
        @Override public boolean shouldOverrideUrlLoading(WebView view, String url) {
            return navigate(Uri.parse(url));
        }
        private boolean navigate(Uri uri) {
            if (local(uri)) return false;
            if ("https".equals(uri.getScheme()) || "http".equals(uri.getScheme())) {
                try { startActivity(new Intent(Intent.ACTION_VIEW, uri)); }
                catch (Exception e) { toast("Не удалось открыть ссылку"); }
            }
            return true;
        }
    }
    private static WebResourceResponse denied() {
        return new WebResourceResponse("text/plain","UTF-8",403,"Forbidden",Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));
    }
    private static String mime(String name) {
        if (name.endsWith(".html")) return "text/html";
        if (name.endsWith(".css")) return "text/css";
        if (name.endsWith(".js")) return "application/javascript";
        if (name.endsWith(".svg")) return "image/svg+xml";
        if (name.endsWith(".png")) return "image/png";
        if (name.endsWith(".jpg")) return "image/jpeg";
        if (name.endsWith(".webmanifest")) return "application/manifest+json";
        return "application/octet-stream";
    }
    private void toast(String text) { Toast.makeText(this, text, Toast.LENGTH_SHORT).show(); }

    private final class Bridge {
        @JavascriptInterface public void save(final String name, final String contents, final String type) {
            runOnUiThread(new Runnable() { @Override public void run() {
                if (pendingContents != null) { toast("Сначала завершите сохранение файла"); return; }
                pendingContents = contents;
                Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                String mime = type.split(";")[0];
                intent.setType(mime);
                intent.putExtra(Intent.EXTRA_TITLE, name.replaceAll("[/\\\\]", "_"));
                try { startActivityForResult(intent, SAVE_FILE); }
                catch (Exception e) { pendingContents = null; toast("Не удалось открыть сохранение файла"); }
            }});
        }
        @JavascriptInterface public void print() {
            runOnUiThread(new Runnable() { @Override public void run() {
                PrintManager manager = (PrintManager)getSystemService(PRINT_SERVICE);
                if (manager != null) manager.print("Фазы — отчёт", web.createPrintDocumentAdapter("Фазы — отчёт"), null);
            }});
        }
    }
    @Override protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == PICK_FILE && fileCallback != null) {
            Uri[] result = resultCode == RESULT_OK && data != null && data.getData() != null ? new Uri[]{data.getData()} : null;
            fileCallback.onReceiveValue(result); fileCallback = null;
        } else if (requestCode == SAVE_FILE) {
            String contents = pendingContents; pendingContents = null;
            if (resultCode == RESULT_OK && data != null && data.getData() != null && contents != null) {
                try (OutputStream out = getContentResolver().openOutputStream(data.getData())) {
                    if (out == null) throw new IllegalStateException();
                    out.write(contents.getBytes(StandardCharsets.UTF_8)); toast("Файл сохранён");
                } catch (Exception e) { toast("Не удалось сохранить файл"); }
            }
        }
    }
    @Override protected void onSaveInstanceState(Bundle state) {
        super.onSaveInstanceState(state); if (web != null) web.saveState(state);
    }
    @Override public void onBackPressed() {
        if (web == null) { super.onBackPressed(); return; }
        web.evaluateJavascript("(function(){var d=document.querySelector('dialog[open]');if(d){d.close();return true}return false})()", new ValueCallback<String>() { @Override public void onReceiveValue(String result) {
            if ("true".equals(result)) return;
            if (web.canGoBack()) web.goBack();
            else if (web.getUrl() != null && !web.getUrl().endsWith("#today") && web.getUrl().contains("#")) web.loadUrl(HOME + "#today");
            else finish();
        }});
    }
    @Override protected void onDestroy() {
        if (fileCallback != null) { fileCallback.onReceiveValue(null); fileCallback = null; }
        if (web != null) { web.removeJavascriptInterface("FazyAndroid"); web.destroy(); web = null; }
        super.onDestroy();
    }
}
