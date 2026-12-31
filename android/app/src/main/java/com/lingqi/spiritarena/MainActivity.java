package com.lingqi.spiritarena;

import android.app.Activity;
import android.content.Context;
import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.MimeTypeMap;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

/**
 * 离线单机版：WebView 加载虚拟域名 https://app.local/，
 * 所有资源通过 shouldInterceptRequest 从 apk 内 assets/www 读取，
 * 无需服务器、无需联网，localStorage 存档持久保存。
 */
public class MainActivity extends Activity {
    private static final String HOST = "app.local";
    private static final String BASE_URL = "https://" + HOST + "/index.html";

    private WebView web;
    private long lastBack = 0;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().setStatusBarColor(Color.parseColor("#0C0A1A"));
        getWindow().setNavigationBarColor(Color.parseColor("#0A0917"));
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_HARDWARE_ACCELERATED);

        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#0A0917"));
        setContentView(web);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);          // localStorage 存档
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setCacheMode(WebSettings.LOAD_NO_CACHE);
        s.setMediaPlaybackRequiresUserGesture(false); // BGM / 音效自动播放
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setTextZoom(100);
        s.setUserAgentString(s.getUserAgentString() + " SpiritArena/0.2.2 (Offline)");

        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                String host = req.getUrl().getHost();
                return host == null || !HOST.equals(host);
            }

            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
                android.net.Uri uri = req.getUrl();
                if (HOST.equals(uri.getHost())) {
                    return loadAsset(uri.getPath());
                }
                return super.shouldInterceptRequest(view, req);
            }
        });

        web.loadUrl(BASE_URL);
    }

    private WebResourceResponse loadAsset(String path) {
        if (path == null || path.isEmpty() || "/".equals(path)) path = "/index.html";
        // 防止路径穿越
        if (path.contains("..")) return notFound();
        String assetPath = "www" + path;
        try {
            // 注意：InputStream 交给 WebView 读取后再由它关闭，此处不可提前关闭
            InputStream is = getAssets().open(assetPath);
            String mime = mimeOf(path);
            String encoding = isText(mime) ? "utf-8" : null;
            Map<String, String> headers = new HashMap<>();
            headers.put("Cache-Control", "no-store");
            WebResourceResponse r = new WebResourceResponse(mime, encoding, is);
            r.setResponseHeaders(headers);
            return r;
        } catch (IOException e) {
            return notFound();
        }
    }

    private WebResourceResponse notFound() {
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found",
                new HashMap<>(), new java.io.ByteArrayInputStream(new byte[0]));
    }

    private static boolean isText(String mime) {
        return mime.startsWith("text/") || mime.contains("javascript") || mime.contains("json")
                || mime.contains("xml") || mime.contains("webmanifest");
    }

    private static String mimeOf(String path) {
        String ext = "";
        int dot = path.lastIndexOf('.');
        if (dot > 0) ext = path.substring(dot + 1).toLowerCase();
        switch (ext) {
            case "html": case "htm": return "text/html";
            case "js": case "mjs": return "application/javascript";
            case "css": return "text/css";
            case "json": return "application/json";
            case "webmanifest": return "application/manifest+json";
            case "png": return "image/png";
            case "jpg": case "jpeg": return "image/jpeg";
            case "webp": return "image/webp";
            case "svg": return "image/svg+xml";
            case "gif": return "image/gif";
            case "ogg": return "audio/ogg";
            case "mp3": return "audio/mpeg";
            case "wav": return "audio/wav";
            case "ttf": return "font/ttf";
            case "otf": return "font/otf";
            case "woff": return "font/woff";
            case "woff2": return "font/woff2";
            default:
                String fromMap = MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
                return fromMap != null ? fromMap : "application/octet-stream";
        }
    }

    @Override
    public void onBackPressed() {
        long now = System.currentTimeMillis();
        if (now - lastBack < 2000) {
            super.onBackPressed();
            finish();
            return;
        }
        lastBack = now;
        Toast.makeText(this, "再按一次返回键退出游戏", Toast.LENGTH_SHORT).show();
    }

    @Override
    protected void onDestroy() {
        if (web != null) web.destroy();
        super.onDestroy();
    }
}
