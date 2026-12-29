package com.cinider.app;

import android.app.AlertDialog;
import android.app.Dialog;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.NetworkRequest;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.util.Log;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowManager;
import android.view.ViewParent;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebSettings;
import android.widget.Button;
import android.widget.CheckBox;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.Bridge;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebChromeClient;
import com.getcapacitor.BridgeWebViewClient;
import java.util.ArrayDeque;
import java.util.Locale;
import java.util.Queue;

public class MainActivity extends BridgeActivity {
    private static final String TAG = "CiniderWebView";
    private static final String NAVIGATION_PREFS = "navigation_permissions";
    private final Queue<PendingPermission> pendingPermissions = new ArrayDeque<>();
    private final ArrayDeque<WebView> popupWindows = new ArrayDeque<>();
    private String appHost;
    private String appScheme;
    private volatile String lastAppUrl;
    private volatile boolean appLoadFailed;
    private ConnectivityManager connectivityManager;
    private ConnectivityManager.NetworkCallback networkCallback;
    private AlertDialog networkErrorDialog;
    private Dialog activePermissionDialog;
    private SharedPreferences navigationPreferences;
    private PermissionWebChromeClient permissionWebChromeClient;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);

        Bridge bridge = getBridge();
        appHost = bridge.getHost().toLowerCase(Locale.ROOT);
        appScheme = bridge.getScheme().toLowerCase(Locale.ROOT);
        navigationPreferences = getSharedPreferences(NAVIGATION_PREFS, MODE_PRIVATE);

        WebView webView = bridge.getWebView();
        configureWebView(webView);
        webView.addJavascriptInterface(new AndroidBridge(), "Android");

        BridgeWebViewClient bridgeClient = bridge.getWebViewClient();
        bridge.setWebViewClient(new PermissionWebViewClient(bridge, bridgeClient));
        permissionWebChromeClient = new PermissionWebChromeClient(bridge);
        webView.setWebChromeClient(permissionWebChromeClient);

        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                if (activePermissionDialog != null) {
                    activePermissionDialog.cancel();
                    return;
                }
                if (!popupWindows.isEmpty()) {
                    WebView popup = popupWindows.peekLast();
                    if (popup.canGoBack()) popup.goBack();
                    else closePopupWindow(popup);
                    return;
                }
                if (webView.canGoBack() && !isAppUrl(Uri.parse(webView.getUrl()))) {
                    webView.goBack();
                    return;
                }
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
        if (activePermissionDialog != null) activePermissionDialog.dismiss();
        while (!popupWindows.isEmpty()) closePopupWindow(popupWindows.peekLast());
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
            && uri.getHost() != null
            && appHost.equalsIgnoreCase(uri.getHost());
    }

    private boolean isHttpUrl(Uri uri) {
        return uri != null && ("http".equalsIgnoreCase(uri.getScheme()) || "https".equalsIgnoreCase(uri.getScheme()));
    }

    private boolean isSameOrigin(Uri current, Uri target) {
        if (current == null || target == null || current.getScheme() == null || target.getScheme() == null) return false;
        if (current.getHost() == null || target.getHost() == null) return false;
        if (!current.getScheme().equalsIgnoreCase(target.getScheme())) return false;
        if (!current.getHost().equalsIgnoreCase(target.getHost())) return false;
        int currentPort = current.getPort() == -1 ? ("https".equalsIgnoreCase(current.getScheme()) ? 443 : 80) : current.getPort();
        int targetPort = target.getPort() == -1 ? ("https".equalsIgnoreCase(target.getScheme()) ? 443 : 80) : target.getPort();
        return currentPort == targetPort;
    }

    private void configureWebView(WebView webView) {
        WebSettings settings = webView.getSettings();
        settings.setSupportMultipleWindows(true);
        settings.setJavaScriptCanOpenWindowsAutomatically(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(webView, true);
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

    private int dp(float value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }

    private void askNavigationPermission(String host, String message, Runnable allow) {
        if (activePermissionDialog == null && pendingPermissions.isEmpty()
            && host != null && navigationPreferences.contains(host)) {
            if (navigationPreferences.getBoolean(host, false)) allow.run();
            return;
        }
        pendingPermissions.add(new PendingPermission(host, message, allow));
        showNextPermission();
    }

    private void showNextPermission() {
        if (activePermissionDialog != null || pendingPermissions.isEmpty() || isFinishing()) return;

        PendingPermission permission;
        do {
            permission = pendingPermissions.poll();
            if (permission == null) return;
            if (permission.host != null && navigationPreferences.contains(permission.host)) {
                if (navigationPreferences.getBoolean(permission.host, false)) permission.allow.run();
                permission = null;
            }
        } while (permission == null);

        PendingPermission activePermission = permission;
        Dialog dialog = new Dialog(this);
        LinearLayout card = new LinearLayout(this);
        card.setOrientation(LinearLayout.VERTICAL);
        card.setPadding(dp(24), dp(22), dp(24), dp(20));
        GradientDrawable cardBackground = new GradientDrawable();
        cardBackground.setColor(0xF2181217);
        cardBackground.setCornerRadius(dp(20));
        cardBackground.setStroke(dp(1), 0x66FFFFFF);
        card.setBackground(cardBackground);

        TextView title = new TextView(this);
        title.setText("Allow navigation?");
        title.setTextColor(Color.WHITE);
        title.setTextSize(22);
        title.setTypeface(null, android.graphics.Typeface.BOLD);
        card.addView(title);

        TextView body = new TextView(this);
        body.setText(activePermission.message);
        body.setTextColor(0xFFD8D0D8);
        body.setTextSize(17);
        LinearLayout.LayoutParams bodyParams = new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.WRAP_CONTENT
        );
        bodyParams.topMargin = dp(12);
        card.addView(body, bodyParams);

        CheckBox remember = null;
        if (activePermission.host != null) {
            remember = new CheckBox(this);
            remember.setText("Remember for " + activePermission.host);
            remember.setTextColor(Color.WHITE);
            remember.setTextSize(15);
            LinearLayout.LayoutParams rememberParams = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.WRAP_CONTENT
            );
            rememberParams.topMargin = dp(8);
            card.addView(remember, rememberParams);
        }

        LinearLayout buttons = new LinearLayout(this);
        buttons.setOrientation(LinearLayout.HORIZONTAL);
        buttons.setGravity(Gravity.END);
        LinearLayout.LayoutParams buttonsParams = new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.WRAP_CONTENT
        );
        buttonsParams.topMargin = dp(18);

        Button allowButton = new Button(this);
        allowButton.setText("Allow");
        stylePermissionButton(allowButton, 0xFFE4484F);
        Button denyButton = new Button(this);
        denyButton.setText("Deny");
        stylePermissionButton(denyButton, 0xFF393139);
        LinearLayout.LayoutParams buttonParams = new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.WRAP_CONTENT,
            dp(50)
        );
        buttons.addView(allowButton, buttonParams);
        LinearLayout.LayoutParams denyParams = new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.WRAP_CONTENT,
            dp(50)
        );
        denyParams.leftMargin = dp(10);
        buttons.addView(denyButton, denyParams);
        card.addView(buttons, buttonsParams);
        dialog.setContentView(card);
        dialog.setCancelable(true);
        dialog.setCanceledOnTouchOutside(false);

        CheckBox rememberChoice = remember;
        allowButton.setOnClickListener(view -> resolvePermission(dialog, activePermission, rememberChoice, true));
        denyButton.setOnClickListener(view -> resolvePermission(dialog, activePermission, rememberChoice, false));
        dialog.setOnCancelListener(ignored -> resolvePermission(dialog, activePermission, rememberChoice, false));
        dialog.setOnKeyListener((ignored, keyCode, event) -> {
            if (keyCode == KeyEvent.KEYCODE_BACK && event.getAction() == KeyEvent.ACTION_UP) {
                dialog.cancel();
                return true;
            }
            return false;
        });

        activePermissionDialog = dialog;
        dialog.show();
        Window window = dialog.getWindow();
        if (window != null) {
            window.setBackgroundDrawableResource(android.R.color.transparent);
            window.addFlags(WindowManager.LayoutParams.FLAG_DIM_BEHIND);
            WindowManager.LayoutParams attributes = window.getAttributes();
            attributes.dimAmount = 0.72f;
            window.setAttributes(attributes);
            window.setLayout(Math.min(dp(540), getResources().getDisplayMetrics().widthPixels - dp(40)), WindowManager.LayoutParams.WRAP_CONTENT);
        }
        allowButton.requestFocus();
    }

    private void stylePermissionButton(Button button, int color) {
        button.setAllCaps(false);
        button.setTextColor(Color.WHITE);
        button.setTextSize(16);
        button.setFocusable(true);
        button.setFocusableInTouchMode(true);
        GradientDrawable background = new GradientDrawable();
        background.setColor(color);
        background.setCornerRadius(dp(14));
        button.setBackground(background);
        button.setOnFocusChangeListener((view, focused) -> {
            view.setScaleX(focused ? 1.04f : 1f);
            view.setScaleY(focused ? 1.04f : 1f);
            view.setElevation(focused ? dp(6) : 0);
        });
    }

    private void resolvePermission(Dialog dialog, PendingPermission permission, CheckBox remember, boolean allowed) {
        if (activePermissionDialog != dialog) return;
        if (remember != null && remember.isChecked() && permission.host != null) {
            navigationPreferences.edit().putBoolean(permission.host, allowed).apply();
        }
        activePermissionDialog = null;
        dialog.setOnCancelListener(null);
        dialog.dismiss();
        try {
            if (allowed) permission.allow.run();
        } finally {
            showNextPermission();
        }
    }

    private void openPopup(WebView source, android.os.Message resultMessage) {
        if (resultMessage == null || !(resultMessage.obj instanceof WebView.WebViewTransport)) return;
        WebView popup = new WebView(this);
        configureWebView(popup);
        Bridge bridge = getBridge();
        popup.setWebViewClient(new PermissionWebViewClient(bridge, bridge.getWebViewClient(), false));
        popup.setWebChromeClient(permissionWebChromeClient);
        ViewParent parent = source.getParent();
        if (!(parent instanceof ViewGroup)) {
            popup.destroy();
            return;
        }
        ((ViewGroup) parent).addView(
            popup,
            new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT)
        );
        popupWindows.addLast(popup);
        WebView.WebViewTransport transport = (WebView.WebViewTransport) resultMessage.obj;
        transport.setWebView(popup);
        resultMessage.sendToTarget();
    }

    private void closePopupWindow(WebView popup) {
        if (popup == null) return;
        popupWindows.remove(popup);
        if (popup.getParent() instanceof ViewGroup) {
            ((ViewGroup) popup.getParent()).removeView(popup);
        }
        popup.stopLoading();
        popup.destroy();
    }

    private static final class PendingPermission {
        final String host;
        final String message;
        final Runnable allow;

        PendingPermission(String host, String message, Runnable allow) {
            this.host = host;
            this.message = message;
            this.allow = allow;
        }
    }

    private final class PermissionWebViewClient extends BridgeWebViewClient {
        private final BridgeWebViewClient bridgeClient;
        private final boolean notifyBridge;

        PermissionWebViewClient(Bridge bridge, BridgeWebViewClient bridgeClient) {
            this(bridge, bridgeClient, true);
        }

        PermissionWebViewClient(Bridge bridge, BridgeWebViewClient bridgeClient, boolean notifyBridge) {
            super(bridge);
            this.bridgeClient = bridgeClient;
            this.notifyBridge = notifyBridge;
        }

        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            return bridgeClient.shouldInterceptRequest(view, request);
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            return requestNavigation(view, request.getUrl(), request.isForMainFrame(), request.hasGesture());
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, String url) {
            return requestNavigation(view, Uri.parse(url), true, false);
        }

        private boolean requestNavigation(WebView view, Uri uri, boolean mainFrame, boolean hasGesture) {
            if (!mainFrame && isHttpUrl(uri)) return false;
            Uri current = Uri.parse(view.getUrl() == null ? "" : view.getUrl());
            if (mainFrame && isHttpUrl(uri) && isSameOrigin(current, uri)) {
                return bridgeClient.shouldOverrideUrlLoading(view, uri.toString());
            }

            String host = uri.getHost() == null ? null : uri.getHost().toLowerCase(Locale.ROOT);
            String displayHost = host == null ? String.valueOf(uri.getScheme()) : host;
            String message = isHttpUrl(uri)
                ? (hasGesture ? "Cinider wants to open: " : "This page is redirecting to: ") + displayHost
                : "This page wants to open: " + displayHost;
            askNavigationPermission(host, message, () -> {
                if (isHttpUrl(uri)) view.loadUrl(uri.toString());
                else openExternal(uri);
            });
            return true;
        }

        @Override
        public void onPageStarted(WebView view, String url, android.graphics.Bitmap favicon) {
            Uri uri = Uri.parse(url);
            if (isAppUrl(uri)) {
                lastAppUrl = url;
                appLoadFailed = false;
            }
            if (notifyBridge) bridgeClient.onPageStarted(view, url, favicon);
        }

        @Override
        public void onPageFinished(WebView view, String url) {
            if (notifyBridge) bridgeClient.onPageFinished(view, url);
            Uri uri = Uri.parse(url);
            if (isAppUrl(uri)) {
                appLoadFailed = false;
                dismissNativeNetworkError();
            }
        }

        @Override
        public void onReceivedError(WebView view, WebResourceRequest request, android.webkit.WebResourceError error) {
            Uri uri = request.getUrl();
            if (request.isForMainFrame() && isAppUrl(uri)) {
                appLoadFailed = true;
                showNativeNetworkError();
            }
            if (notifyBridge) bridgeClient.onReceivedError(view, request, error);
        }

        @Override
        public void onReceivedHttpError(WebView view, WebResourceRequest request, WebResourceResponse errorResponse) {
            Uri uri = request.getUrl();
            if (request.isForMainFrame() && isAppUrl(uri)) {
                appLoadFailed = true;
                showNativeNetworkError();
            }
            if (notifyBridge) bridgeClient.onReceivedHttpError(view, request, errorResponse);
        }

        @Override
        public boolean onRenderProcessGone(WebView view, android.webkit.RenderProcessGoneDetail detail) {
            return notifyBridge && bridgeClient.onRenderProcessGone(view, detail);
        }

        @Override
        public void onPageCommitVisible(WebView view, String url) {
            if (notifyBridge) bridgeClient.onPageCommitVisible(view, url);
        }
    }

    private final class PermissionWebChromeClient extends BridgeWebChromeClient {
        PermissionWebChromeClient(Bridge bridge) {
            super(bridge);
        }

        @Override
        public boolean onCreateWindow(WebView view, boolean isDialog, boolean isUserGesture, android.os.Message resultMsg) {
            askNavigationPermission(null, "This page wants to open a popup.", () -> openPopup(view, resultMsg));
            return true;
        }

        @Override
        public void onCloseWindow(WebView window) {
            closePopupWindow(window);
            super.onCloseWindow(window);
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
        public void dispatchRemoteKey(String key) {
            dispatchPlayerKey(key);
        }
    }
}
