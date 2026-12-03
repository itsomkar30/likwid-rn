package expo.modules.liquidglass

import android.view.Choreographer
import kotlin.math.abs
import kotlin.math.min
import kotlin.math.sqrt

/**
 * A tiny frame-driven spring (mass 1), same model as Compose's `spring(dampingRatio, stiffness)`.
 * It only ticks while it is moving, so a resting widget costs nothing.
 *
 * [onUpdate] is called every frame the value changes.
 */
internal class Spring(
    private val stiffness: Float,
    private val dampingRatio: Float,
    initial: Float = 0f,
    private val onUpdate: () -> Unit,
) : Choreographer.FrameCallback {

    var value: Float = initial
        private set
    var target: Float = initial
        set(v) {
            if (field == v) return
            field = v
            start()
        }

    private var velocity = 0f
    private var lastNanos = 0L
    private var running = false
    private val damping = 2f * dampingRatio * sqrt(stiffness)

    /** Jump to [v] immediately with no animation. */
    fun snapTo(v: Float) {
        value = v
        target = v
        velocity = 0f
        stop()
        onUpdate()
    }

    fun stop() {
        if (running) {
            Choreographer.getInstance().removeFrameCallback(this)
            running = false
        }
        lastNanos = 0L
    }

    private fun start() {
        if (running) return
        running = true
        lastNanos = 0L
        Choreographer.getInstance().postFrameCallback(this)
    }

    override fun doFrame(frameTimeNanos: Long) {
        if (!running) return
        val dt = if (lastNanos == 0L) 1f / 60f else min((frameTimeNanos - lastNanos) / 1e9f, 0.05f)
        lastNanos = frameTimeNanos

        // semi-implicit Euler, sub-stepped for stability on slow frames
        val steps = (dt / (1f / 240f)).toInt().coerceAtLeast(1)
        val h = dt / steps
        repeat(steps) {
            val accel = -stiffness * (value - target) - damping * velocity
            velocity += accel * h
            value += velocity * h
        }

        if (abs(value - target) < 0.0005f && abs(velocity) < 0.0005f) {
            value = target
            velocity = 0f
            running = false
            lastNanos = 0L
            onUpdate()
            return
        }
        onUpdate()
        Choreographer.getInstance().postFrameCallback(this)
    }
}
