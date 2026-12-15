package com.discursos

import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.util.Log
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate
import java.io.File
import java.io.IOException

class MainActivity : ReactActivity() {

  /**
   * Returns the name of the main component registered from JavaScript. This is used to schedule
   * rendering of the component.
   */
  override fun getMainComponentName(): String = "discursos"

  /**
   * Returns the instance of the [ReactActivityDelegate]. We use [DefaultReactActivityDelegate]
   * which allows you to enable New Architecture with a single boolean flags [fabricEnabled]
   */
  override fun createReactActivityDelegate(): ReactActivityDelegate =
      DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)

  override fun onCreate(savedInstanceState: Bundle?) {
    // Solo la primera vez: al recrear la Activity el archivo ya se procesó.
    if (savedInstanceState == null) {
      prepareIncomingFile(intent)
    }
    super.onCreate(savedInstanceState)
  }

  override fun onNewIntent(intent: Intent) {
    prepareIncomingFile(intent)
    super.onNewIntent(intent)
  }

  /**
   * Recibe un respaldo abierto desde otra app ("Abrir con…" o "Compartir").
   *
   * El permiso para leer el archivo de WhatsApp, Drive, etc. se le da a esta Activity, y no
   * siempre se puede leer desde JavaScript. Por eso aquí se copia a la caché de la app y se
   * entrega a JavaScript (Linking) como ACTION_VIEW con la ruta de la copia.
   */
  private fun prepareIncomingFile(intent: Intent?) {
    val source = incomingUri(intent) ?: return

    val copy =
        try {
          copyToCache(source)
        } catch (error: Exception) {
          Log.e(TAG, "No se pudo copiar el archivo recibido", error)
          null
        }

    intent!!.action = Intent.ACTION_VIEW
    intent.setDataAndType(copy?.let { Uri.fromFile(it) } ?: source, intent.type)
  }

  private fun incomingUri(intent: Intent?): Uri? =
      when (intent?.action) {
        Intent.ACTION_VIEW -> intent.data
        Intent.ACTION_SEND ->
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
              intent.getParcelableExtra(Intent.EXTRA_STREAM, Uri::class.java)
            } else {
              @Suppress("DEPRECATION") intent.getParcelableExtra(Intent.EXTRA_STREAM)
            }
        else -> null
      }?.takeIf { it.scheme == "content" || it.scheme == "file" }

  private fun copyToCache(source: Uri): File {
    val folder = File(cacheDir, "incoming-backups")
    folder.mkdirs()
    // Solo se guarda el último archivo recibido.
    folder.listFiles()?.forEach { it.delete() }

    val target = File(folder, "respaldo-${System.currentTimeMillis()}.json")

    val input =
        contentResolver.openInputStream(source)
            ?: throw IOException("No se pudo abrir $source")

    input.use { stream ->
      target.outputStream().use { output ->
        val buffer = ByteArray(8 * 1024)
        var total = 0L
        while (true) {
          val read = stream.read(buffer)
          if (read < 0) break
          total += read
          if (total > MAX_BACKUP_BYTES) {
            throw IOException("El archivo es demasiado grande")
          }
          output.write(buffer, 0, read)
        }
      }
    }

    return target
  }

  private companion object {
    const val TAG = "Discursos"
    // Un respaldo real pesa unos KB; esto evita copiar archivos que no lo son.
    const val MAX_BACKUP_BYTES = 10L * 1024 * 1024
  }
}
