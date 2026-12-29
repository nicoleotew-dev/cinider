package com.cinider.app;

import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.NetworkRequest;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.util.Log;
import android.view.KeyEvent;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebSettings;
import android.widget.Toast;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;
import com.getcapacitor.Bridge;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebViewClient;
import java.io.ByteArrayInputStream;
import java.net.IDN;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

public class MainActivity extends BridgeActivity {
    private static final String TAG = "CiniderWebView";
    private static final String POPUP_GUARD =
        "(function(){window.open=function(){return null;};window.close=function(){};" +
        "document.addEventListener('click',function(e){" +
        "var el=e.target instanceof Element?e.target:null;" +
        "var a=el&&el.closest('a');" +
        "if(a&&(a.target==='_blank'||a.rel.toLowerCase().split(' ').indexOf('noopener')>=0))a.target='_self';" +
        "},true);})();";

    private static final Set<String> APP_RESOURCE_HOSTS = Collections.unmodifiableSet(new HashSet<>(Arrays.asList(
        "api.themoviedb.org",
        "image.tmdb.org",
        "fonts.googleapis.com",
        "fonts.gstatic.com",
        "ntfy.sh",
        "iptv-org.github.io",
        "pipedapi.kavin.rocks",
        "pipedapi.adminforge.de",
        "api.piped.private.coffee",
        "pipedapi.reallyaweso.me",
        "www.youtube-nocookie.com",
        "img.youtube.com",
        "api.qrserver.com",
        "static.wixstatic.com",
        "vidzen.fun",
        "cinesrc.st",
        "vidy.st",
        "vidlink.pro",
        "embedmaster.link",
        "anigato.lol"
    )));

    private static final Set<String> PLAYER_HOSTS = Collections.unmodifiableSet(new HashSet<>(Arrays.asList(
        "vidzen.fun",
        "cinesrc.st",
        "vidy.st",
        "vidlink.pro",
        "embedmaster.link",
        "anigato.lol"
    )));

    private static final Set<String> AD_RESOURCE_HOSTS = Collections.singleton("bancadeltempoidea.org");

    private static final Set<String> BLOCKED_AD_HOSTS = Collections.unmodifiableSet(new HashSet<>(Arrays.asList(
        "directyp.org"
    )));

    private final String nativeToken = UUID.randomUUID().toString();
    private String appHost;
    private String appScheme;
    private volatile String lastAppUrl;
    private volatile String currentPlayerHost;
    private volatile boolean appLoadFailed;
    private ConnectivityManager connectivityManager;
    private ConnectivityManager.NetworkCallback networkCallback;
    private AlertDialog networkErrorDialog;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);

        Bridge bridge = getBridge();
        appHost = bridge.getHost().toLowerCase(Locale.ROOT);
        appScheme = bridge.getScheme().toLowerCase(Locale.ROOT);

        WebView webView = bridge.getWebView();
        WebSettings settings = webView.getSettings();
        settings.setSupportMultipleWindows(false);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        CookieManager.getInstance().setAcceptThirdPartyCookies(webView, true);
        if (WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)) {
            Set<String> originRules = new HashSet<>();
            originRules.add(appScheme + "://" + appHost);
            for (String host : APP_RESOURCE_HOSTS) originRules.add("https://" + host);
            for (String host : AD_RESOURCE_HOSTS) originRules.add("https://" + host);
            try {
                WebViewCompat.addDocumentStartJavaScript(webView, POPUP_GUARD, originRules);
            } catch (IllegalArgumentException | IllegalStateException | UnsupportedOperationException exception) {
                Log.e(TAG, "Document-start popup guard is unavailable; native navigation guard remains active", exception);
            }
        }
        webView.addJavascriptInterface(new AndroidBridge(), "Android");

        BridgeWebViewClient bridgeClient = bridge.getWebViewClient();
        bridge.setWebViewClient(new RestrictedWebViewClient(bridge, bridgeClient));

        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                webView.evaluateJavascript(
                    "window.dispatchEvent(new CustomEvent('cinider:native-back'))",
                    null
                );
            }
        });
        registerConnectivityCallback();
    }

    @Override
    public void onDestroy() {
        dismissNativeNetworkError();
        if (connectivityManager != null && networkCallback != null) {
            try {
                connectivityManager.unregisterNetworkCallback(networkCallback);
            } catch (IllegalArgumentException exception) {
                Log.w(TAG, "Connectivity callback was already unregistered", exception);
            }
        }
        super.onDestroy();
    }

    private boolean isAppUrl(Uri uri) {
        return uri != null
            && appScheme.equalsIgnoreCase(uri.getScheme())
            && appHost.equalsIgnoreCase(uri.getHost());
    }

    private boolean isHttpUrl(Uri uri) {
        return uri != null && ("http".equalsIgnoreCase(uri.getScheme()) || "https".equalsIgnoreCase(uri.getScheme()));
    }

    private boolean isBlockedAdHost(String host) {
        if (host == null) return false;
        String normalized = host.toLowerCase(Locale.ROOT);
        for (String blocked : BLOCKED_AD_HOSTS) {
            if (normalized.equals(blocked) || normalized.endsWith("." + blocked)) return true;
        }
        return false;
    }

    private boolean isAdResourceHost(String host) {
        if (host == null) return false;
        String normalized = host.toLowerCase(Locale.ROOT);
        for (String adHost : AD_RESOURCE_HOSTS) {
            if (normalized.equals(adHost) || normalized.endsWith("." + adHost)) return true;
        }
        return false;
    }

    private boolean isAdNavigationHost(String host) {
        return isBlockedAdHost(host) || isAdResourceHost(host);
    }

    private boolean isAllowedResourceHost(String host) {
        if (host == null || isBlockedAdHost(host)) return false;
        String normalized = host.toLowerCase(Locale.ROOT);
        return appHost.equals(normalized)
            || APP_RESOURCE_HOSTS.contains(normalized)
            || isAdResourceHost(normalized)
            || normalized.equals(currentPlayerHost)
            || (currentPlayerHost != null && normalized.endsWith("." + currentPlayerHost));
    }

    private void dispatchPlayerKey(String key) {
        int keyCode;
        switch (key) {
            case "up":
                keyCode = KeyEvent.KEYCODE_DPAD_UP;
                break;
            case "down":
                keyCode = KeyEvent.KEYCODE_DPAD_DOWN;
                break;
            case "left":
                keyCode = KeyEvent.KEYCODE_DPAD_LEFT;
                break;
            case "right":
                keyCode = KeyEvent.KEYCODE_DPAD_RIGHT;
                break;
            case "ok":
                keyCode = KeyEvent.KEYCODE_DPAD_CENTER;
                break;
            default:
                return;
        }

        WebView webView = getBridge().getWebView();
        webView.post(() -> {
            webView.dispatchKeyEvent(new KeyEvent(KeyEvent.ACTION_DOWN, keyCode));
            webView.dispatchKeyEvent(new KeyEvent(KeyEvent.ACTION_UP, keyCode));
        });
    }

    private WebResourceResponse blockedResponse() {
        return new WebResourceResponse(
            "text/plain",
            "UTF-8",
            new ByteArrayInputStream(new byte[0])
        );
    }

    private void logBlocked(Uri uri, String reason) {
        String host = uri == null ? "(missing)" : String.valueOf(uri.getHost());
        Log.w(TAG, "Blocked WebView request (" + reason + "), host=" + host);
    }

    private void openExternal(Uri uri) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, uri));
        } catch (ActivityNotFoundException exception) {
            Log.w(TAG, "No system handler for external link", exception);
            Toast.makeText(this, "No app is available to open this link", Toast.LENGTH_SHORT).show();
        }
    }

    private void showNativeNetworkError() {
        runOnUiThread(() -> {
            if (isFinishing() || (networkErrorDialog != null && networkErrorDialog.isShowing())) return;
            networkErrorDialog = new AlertDialog.Builder(this)
                .setTitle("Cinider is offline")
                .setMessage("Cinider could not load. Check your connection, then try again.")
                .setPositiveButton("Retry", (dialog, which) -> retryLastAppPage())
                .setNegativeButton("Dismiss", (dialog, which) -> dialog.dismiss())
                .create();
            networkErrorDialog.show();
        });
    }

    private void dismissNativeNetworkError() {
        runOnUiThread(() -> {
            if (networkErrorDialog != null && networkErrorDialog.isShowing()) {
                networkErrorDialog.dismiss();
            }
            networkErrorDialog = null;
        });
    }

    private void retryLastAppPage() {
        if (lastAppUrl == null || !isAppUrl(Uri.parse(lastAppUrl))) return;
        appLoadFailed = false;
        getBridge().getWebView().loadUrl(lastAppUrl);
    }

    private void registerConnectivityCallback() {
        connectivityManager = (ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE);
        if (connectivityManager == null) return;

        networkCallback = new ConnectivityManager.NetworkCallback() {
            @Override
            public void onAvailable(Network network) {
                if (!appLoadFailed || lastAppUrl == null) return;
                appLoadFailed = false;
                WebView webView = getBridge().getWebView();
                webView.post(() -> {
                    if (isAppUrl(Uri.parse(lastAppUrl))) {
                        webView.loadUrl(lastAppUrl);
                    }
                });
            }
        };

        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
                connectivityManager.registerDefaultNetworkCallback(networkCallback);
            } else {
                connectivityManager.registerNetworkCallback(
                    new NetworkRequest.Builder()
                        .addCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
                        .build(),
                    networkCallback
                );
            }
        } catch (RuntimeException exception) {
            Log.w(TAG, "Unable to monitor network connectivity", exception);
            networkCallback = null;
        }
    }

    private final class RestrictedWebViewClient extends BridgeWebViewClient {
        private final BridgeWebViewClient bridgeClient;

        RestrictedWebViewClient(Bridge bridge, BridgeWebViewClient bridgeClient) {
            super(bridge);
            this.bridgeClient = bridgeClient;
        }

        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            if (!isHttpUrl(uri) || !isAllowedResourceHost(uri.getHost())) {
                logBlocked(uri, isBlockedAdHost(uri.getHost()) ? "advertising host" : "host not allowlisted");
                return blockedResponse();
            }
            return bridgeClient.shouldInterceptRequest(view, request);
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            if (!isHttpUrl(uri)) {
                logBlocked(uri, "unsupported scheme");
                return true;
            }
            if (isAdNavigationHost(uri.getHost())) {
                logBlocked(uri, "advertising navigation");
                if (request.hasGesture()) openExternal(uri);
                return true;
            }
            String host = uri.getHost() == null ? "" : uri.getHost().toLowerCase(Locale.ROOT);
            if (PLAYER_HOSTS.contains(host) && !host.equals(currentPlayerHost)) {
                logBlocked(uri, "navigation left the selected player host");
                return true;
            }
            if (isAppUrl(uri)) {
                return bridgeClient.shouldOverrideUrlLoading(view, request);
            }
            if (isAllowedResourceHost(uri.getHost()) && !request.isForMainFrame()) {
                return false;
            }

            logBlocked(uri, "navigation host not allowlisted");
            if (request.hasGesture() && isHttpUrl(uri)) {
                openExternal(uri);
            }
            return true;
        }

        @Override
        public void onPageStarted(WebView view, String url, android.graphics.Bitmap favicon) {
            Uri uri = Uri.parse(url);
            if (!isAppUrl(uri)) {
                logBlocked(uri, "top-level page start");
                view.stopLoading();
                return;
            }
            if (isAppUrl(uri)) {
                lastAppUrl = url;
                appLoadFailed = false;
            }
            bridgeClient.onPageStarted(view, url, favicon);
            view.evaluateJavascript(POPUP_GUARD, null);
        }

        @Override
        public void onPageFinished(WebView view, String url) {
            bridgeClient.onPageFinished(view, url);
            Uri uri = Uri.parse(url);
            if (isAppUrl(uri)) {
                appLoadFailed = false;
                view.evaluateJavascript("window.__ciniderNativeToken='" + nativeToken + "';", null);
                dismissNativeNetworkError();
            }
            view.evaluateJavascript(POPUP_GUARD, null);
        }

        @Override
        public void onReceivedError(WebView view, WebResourceRequest request, android.webkit.WebResourceError error) {
            Uri uri = request.getUrl();
            if (request.isForMainFrame() && isAppUrl(uri)) {
                appLoadFailed = true;
                showNativeNetworkError();
            }
            if (isAppUrl(uri) || isAllowedResourceHost(uri.getHost())) {
                bridgeClient.onReceivedError(view, request, error);
            }
        }

        @Override
        public void onReceivedHttpError(WebView view, WebResourceRequest request, WebResourceResponse errorResponse) {
            Uri uri = request.getUrl();
            if (request.isForMainFrame() && isAppUrl(uri)) {
                appLoadFailed = true;
                showNativeNetworkError();
            }
            if (isAppUrl(uri) || isAllowedResourceHost(uri.getHost())) {
                bridgeClient.onReceivedHttpError(view, request, errorResponse);
            }
        }

        @Override
        public boolean onRenderProcessGone(WebView view, android.webkit.RenderProcessGoneDetail detail) {
            return bridgeClient.onRenderProcessGone(view, detail);
        }

        @Override
        public void onPageCommitVisible(WebView view, String url) {
            bridgeClient.onPageCommitVisible(view, url);
        }
    }

    private final class AndroidBridge {
        @JavascriptInterface
        public void exitApp() {
            runOnUiThread(() -> {
                finishAffinity();
                System.exit(0);
            });
        }

        @JavascriptInterface
        public void setPlayerHost(String requestedHost, String token) {
            if (!nativeToken.equals(token) || requestedHost == null || requestedHost.length() > 253) return;
            try {
                String normalized = IDN.toASCII(requestedHost.trim()).toLowerCase(Locale.ROOT);
                if (normalized.isEmpty()
                    || normalized.contains(":")
                    || normalized.contains("/")
                    || normalized.equals(appHost)
                    || isBlockedAdHost(normalized)) return;
                currentPlayerHost = normalized;
            } catch (IllegalArgumentException exception) {
                Log.w(TAG, "Rejected invalid player host");
            }
        }

        @JavascriptInterface
        public void clearPlayerHost(String token) {
            if (nativeToken.equals(token)) currentPlayerHost = null;
        }

        @JavascriptInterface
        public void dispatchRemoteKey(String key) {
            dispatchPlayerKey(key);
        }
    }
}
