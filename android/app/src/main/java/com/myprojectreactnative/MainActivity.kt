package com.myprojectreactnative

import android.content.Intent
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate

// 👉 Import Branch SDK
import io.branch.rnbranch.RNBranchModule

class MainActivity : ReactActivity() {

  override fun getMainComponentName(): String = "MyProjectreactnative"

  override fun createReactActivityDelegate(): ReactActivityDelegate =
      DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)

  override fun onStart() {
    super.onStart()
    RNBranchModule.enableLogging();
    RNBranchModule.initSession(intent?.data, this)
  }

  // ✅ CORRECTED VERSION WITH NULL CHECK
  override fun onNewIntent(intent: Intent?) {
    super.onNewIntent(intent)
    // Add a null check before passing the intent to the Branch module
    if (intent != null) {
        RNBranchModule.onNewIntent(intent)
    }
  }
}