package expo.modules.liquidglass

import android.content.Context
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import android.view.Surface
import kotlin.math.abs
import kotlin.math.sqrt

/** Default light direction: 30 degrees from top-left, matching the iOS reference look. */
internal const val DEFAULT_LIGHT_X = 0.866f
internal const val DEFAULT_LIGHT_Y = 0.5f

/**
 * Drives the specular highlight from the gravity sensor (accelerometer if the
 * device has no gravity sensor). Same maths as the native library: screen
 * rotation compensation, a low-pass filter, and "the light opposes the tilt".
 *
 * Only changes bigger than a small threshold are reported, so a phone lying
 * still on a table never triggers redraws.
 */
internal class TiltLightSource(
    context: Context,
    private val rotation: () -> Int,
    private val onChange: (x: Float, y: Float) -> Unit,
) : SensorEventListener {

    private val sm = context.getSystemService(Context.SENSOR_SERVICE) as? SensorManager
    private val sensor = sm?.getDefaultSensor(Sensor.TYPE_GRAVITY)
        ?: sm?.getDefaultSensor(Sensor.TYPE_ACCELEROMETER)

    private var fx = 0f
    private var fy = 0f
    private var lx = DEFAULT_LIGHT_X
    private var ly = DEFAULT_LIGHT_Y
    private var started = false

    val x: Float get() = lx
    val y: Float get() = ly

    fun start() {
        if (started || sm == null || sensor == null) return
        started = true
        sm.registerListener(this, sensor, SensorManager.SENSOR_DELAY_GAME)
    }

    fun stop() {
        if (!started) return
        started = false
        sm?.unregisterListener(this)
    }

    override fun onSensorChanged(event: SensorEvent) {
        val gx = event.values[0]
        val gy = event.values[1]

        // Compensate for screen rotation
        val (rx, ry) = when (rotation()) {
            Surface.ROTATION_90 -> gy to -gx
            Surface.ROTATION_180 -> -gx to -gy
            Surface.ROTATION_270 -> -gy to gx
            else -> gx to gy
        }

        // Low-pass filter, fast enough to feel live
        fx += ALPHA * (rx - fx)
        fy += ALPHA * (ry - fy)

        val len = sqrt(fx * fx + fy * fy)
        if (len > 0.3f) {
            // Map gravity to light direction (light opposes tilt)
            val nx = -fx / len
            val ny = fy / len
            val nl = sqrt(nx * nx + ny * ny)
            if (nl > 0f) {
                val ox = nx / nl
                val oy = ny / nl
                if (abs(ox - lx) > MIN_DELTA || abs(oy - ly) > MIN_DELTA) {
                    lx = ox
                    ly = oy
                    onChange(lx, ly)
                }
            }
        }
    }

    override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) { /* unused */ }

    private companion object {
        const val ALPHA = 0.35f
        const val MIN_DELTA = 0.003f
    }
}
