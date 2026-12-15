package com.discursos

import android.net.Uri
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import java.io.ByteArrayOutputStream
import java.io.IOException

/**
 * Lee como texto un archivo de respaldo (rutas content:// o file://).
 *
 * En React Native 0.82, fetch() falla con archivos locales en Android ("Network request
 * failed"), por eso la lectura se hace aquí.
 */
class BackupFileModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

  override fun getName(): String = NAME

  @ReactMethod
  fun readText(uri: String, promise: Promise) {
    Thread {
          try {
            val input =
                reactApplicationContext.contentResolver.openInputStream(Uri.parse(uri))
                    ?: throw IOException("No se pudo abrir el archivo")

            val bytes =
                input.use { stream ->
                  val output = ByteArrayOutputStream()
                  val buffer = ByteArray(8 * 1024)
                  while (true) {
                    val read = stream.read(buffer)
                    if (read < 0) break
                    if (output.size() + read > MAX_BYTES) {
                      throw IOException("El archivo es demasiado grande")
                    }
                    output.write(buffer, 0, read)
                  }
                  output.toByteArray()
                }

            promise.resolve(String(bytes, Charsets.UTF_8))
          } catch (error: Exception) {
            promise.reject("E_READ_FILE", error.message, error)
          }
        }
        .start()
  }

  companion object {
    const val NAME = "BackupFile"
    // Un respaldo real pesa unos KB.
    private const val MAX_BYTES = 10 * 1024 * 1024
  }
}
