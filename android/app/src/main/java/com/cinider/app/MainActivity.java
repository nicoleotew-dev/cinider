package com.cinider.app;

import android.os.Bundle;
import android.webkit.JavascriptInterface;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        getBridge().getWebView().addJavascriptInterface(new AndroidExitBridge(), "Android");
    }

    @Override
    public void onBackPressed() {
        getBridge().getWebView().evaluateJavascript(
            "window.dispatchEvent(new KeyboardEvent('keydown',{key:'Backspace',keyCode:4,bubbles:true}))",
            null
        );
    }

    final class AndroidExitBridge {
        @JavascriptInterface
        public void exitApp() {
            runOnUiThread(() -> {
                finishAffinity();
                System.exit(0);
            });
        }
    }
}
