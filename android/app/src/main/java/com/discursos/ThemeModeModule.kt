package com.discursos

import android.app.UiModeManager
import android.content.Context
import android.os.Build
import androidx.appcompat.app.AppCompatDelegate
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

/**
 * Guarda el modo claro u oscuro elegido en Ajustes para que Android lo use
 * desde que se abre la app (pantalla de inicio y fondo), antes de cargar
 * JavaScript.
 */
class ThemeModeModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

  override fun getName(): String = NAME

  @ReactMethod
  fun setDarkMode(darkMode: Boolean) {
    saveDarkMode(reactApplicationContext, darkMode)
  }

  companion object {
    const val NAME = "ThemeMode"

    private const val PREFS = "discursos_theme"
    private const val KEY_DARK_MODE = "dark_mode"

    fun saveDarkMode(context: Context, darkMode: Boolean) {
      context
          .getSharedPreferences(PREFS, Context.MODE_PRIVATE)
          .edit()
          .putBoolean(KEY_DARK_MODE, darkMode)
          .apply()

      // Android 12+ recuerda el modo de la app y lo usa en su pantalla de inicio.
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
        val uiModeManager = context.getSystemService(UiModeManager::class.java)
        uiModeManager?.setApplicationNightMode(
            if (darkMode) UiModeManager.MODE_NIGHT_YES else UiModeManager.MODE_NIGHT_NO)
      }
    }

    /** Aplica el modo guardado al iniciar la app (por defecto, claro). */
    fun applySavedMode(context: Context) {
      val darkMode =
          context
              .getSharedPreferences(PREFS, Context.MODE_PRIVATE)
              .getBoolean(KEY_DARK_MODE, false)

      AppCompatDelegate.setDefaultNightMode(
          if (darkMode) AppCompatDelegate.MODE_NIGHT_YES else AppCompatDelegate.MODE_NIGHT_NO)
    }
  }
}
