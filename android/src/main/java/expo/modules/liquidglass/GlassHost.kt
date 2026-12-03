package expo.modules.liquidglass

import android.content.Context
import android.graphics.RenderNode
import android.os.Build
import android.view.Choreographer
import android.view.Surface
import android.view.View
import android.view.ViewGroup
import android.view.ViewTreeObserver
import androidx.annotation.RequiresApi
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.views.ExpoView

// ============================================================================
// The glass "scene":
//
//   LiquidGlassHost            (this file)  owns the sensor + source recording
//     ├─ GlassSource            (this file)  the background the glass refracts
//     └─ ...your UI...  GlassSurface / GlassNavBar (GlassSurfaceView.kt, GlassNavBarView.kt)
//
// How it works (same idea as the Compose library):
//  1. the host records the GlassSource view into a RenderNode once per frame,
//  2. every glass view replays that recording into its own layer, shifted so
//     it sits exactly over its own spot in the background,
//  3. an AGSL RenderEffect blurs / bends it and carves out the glass shape.
// ============================================================================

/** Records the source view into a RenderNode (API 31+, where RenderEffect exists). */
@RequiresApi(Build.VERSION_CODES.S)
internal class SourceRecorder {
    val node = RenderNode("liquidglass-source")
    private var recordedPass = -1
    var valid = false
        private set

    fun record(src: View, pass: Int) {
        if (pass == recordedPass && valid) return
        val w = src.width
        val h = src.height
        if (w <= 0 || h <= 0) {
            valid = false
            return
        }
        node.setPosition(0, 0, w, h)
        val c = node.beginRecording(w, h)
        try {
            src.draw(c)
        } finally {
            node.endRecording()
        }
        recordedPass = pass
        valid = true
    }
}

/** Marks the content glass refracts and blurs. Must be an earlier sibling than the glass views. */
public class GlassSourceView(context: Context, appContext: AppContext) : ExpoView(context, appContext) {

    internal var host: LiquidGlassHostView? = null

    init {
        clipChildren = false
        clipToPadding = false
    }

    // React Native lays out the children, not Android's LinearLayout.
    override fun onLayout(changed: Boolean, l: Int, t: Int, r: Int, b: Int) = Unit

    override fun onAttachedToWindow() {
        super.onAttachedToWindow()
        host = findHost()?.also { it.source = this }
    }

    override fun onDetachedFromWindow() {
        host?.let { if (it.source === this) it.source = null }
        host = null
        super.onDetachedFromWindow()
    }

    override fun onSizeChanged(w: Int, h: Int, oldw: Int, oldh: Int) {
        super.onSizeChanged(w, h, oldw, oldh)
        host?.onSourceChanged()
    }

    // The source changed (a child redrew, scrolled, animated...): glass on top must redraw.
    override fun invalidate() {
        super.invalidate()
        host?.onSourceChanged()
    }

    override fun onDescendantInvalidated(child: View, target: View) {
        super.onDescendantInvalidated(child, target)
        host?.onSourceChanged()
    }
}

/** Anything that draws glass over the host's source (GlassSurface, GlassNavBar). */
public abstract class GlassView(context: Context, appContext: AppContext) : ExpoView(context, appContext) {

    internal var host: LiquidGlassHostView? = null
    internal val dp: Float get() = resources.displayMetrics.density

    private var lastOriginX = Float.NaN
    private var lastOriginY = Float.NaN
    private val tmp = FloatArray(2)
    private val tmp2 = FloatArray(2)

    init {
        clipChildren = false
        clipToPadding = false
        setWillNotDraw(false)
    }

    // React Native lays out the children, not Android's LinearLayout.
    override fun onLayout(changed: Boolean, l: Int, t: Int, r: Int, b: Int) = Unit

    override fun onAttachedToWindow() {
        super.onAttachedToWindow()
        host = findHost()?.also { it.register(this) }
        invalidate()
    }

    override fun onDetachedFromWindow() {
        host?.unregister(this)
        host = null
        super.onDetachedFromWindow()
    }

    /** Called once per frame (pre-draw) while attached; redraw here if something moved. */
    internal open fun onGlassTick() {
        if (originInSource(tmp2)) {
            if (tmp2[0] != lastOriginX || tmp2[1] != lastOriginY) {
                lastOriginX = tmp2[0]
                lastOriginY = tmp2[1]
                invalidate()
            }
        }
    }

    /**
     * Where this view's top-left corner sits inside the source view, px.
     * Walks up to the host summing position + translation + scroll, which
     * follows scrolling and native-driven translate animations.
     */
    internal fun originInSource(out: FloatArray): Boolean {
        val h = host ?: return false
        val src = h.source ?: return false
        if (!offsetIn(h, this, tmp) || !offsetIn(h, src, out)) return false
        out[0] = tmp[0] - out[0]
        out[1] = tmp[1] - out[1]
        return true
    }

    private fun offsetIn(host: View, v: View, out: FloatArray): Boolean {
        var x = 0f
        var y = 0f
        var cur: View = v
        var guard = 0
        while (cur !== host) {
            x += cur.left + cur.translationX
            y += cur.top + cur.translationY
            val p = cur.parent as? View ?: return false
            x -= p.scrollX
            y -= p.scrollY
            cur = p
            if (++guard > 64) return false
        }
        out[0] = x
        out[1] = y
        return true
    }
}

internal fun View.findHost(): LiquidGlassHostView? {
    var p = parent
    while (p != null) {
        if (p is LiquidGlassHostView) return p
        p = (p as? ViewGroup)?.parent
    }
    return null
}

/**
 * The root of a glass scene. Put one GlassSource (the background) and your glass
 * widgets inside it. Also drives the tilt-reactive specular highlight.
 */
public class LiquidGlassHostView(context: Context, appContext: AppContext) : ExpoView(context, appContext) {

    internal var source: GlassSourceView? = null
    private var consumers: Array<GlassView> = emptyArray()

    /** Light direction for specular highlights; driven by the gravity sensor. */
    internal var lightX = DEFAULT_LIGHT_X
        private set
    internal var lightY = DEFAULT_LIGHT_Y
        private set

    internal var recorder: Any? = null
    internal var pass = 0
        private set

    private var sensorEnabled = true
    private var tilt: TiltLightSource? = null
    private var continuous = false
    private var continuousRunning = false
    private var invalidatePending = false

    init {
        clipChildren = false
        clipToPadding = false
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) recorder = SourceRecorder()
    }

    // React Native lays out the children, not Android's LinearLayout.
    override fun onLayout(changed: Boolean, l: Int, t: Int, r: Int, b: Int) = Unit

    @RequiresApi(Build.VERSION_CODES.S)
    internal fun recordSource(): RenderNode? {
        val src = source ?: return null
        val rec = recorder as? SourceRecorder ?: return null
        rec.record(src, pass)
        return if (rec.valid) rec.node else null
    }

    // --- props ---------------------------------------------------------------

    fun setEnableSensor(enabled: Boolean) {
        sensorEnabled = enabled
        updateSensor()
    }

    /** true = redraw the glass every frame (use when the background animates without view invalidations). */
    fun setContinuous(value: Boolean) {
        continuous = value
        updateContinuous()
    }

    // --- registration ---------------------------------------------------------

    internal fun register(v: GlassView) {
        if (consumers.any { it === v }) return
        consumers = consumers + v
    }

    internal fun unregister(v: GlassView) {
        consumers = consumers.filter { it !== v }.toTypedArray()
    }

    // --- invalidation ---------------------------------------------------------

    internal fun invalidateConsumers() {
        for (c in consumers) c.invalidate()
    }

    /** Coalesced: many invalidations within one frame cost one redraw. */
    internal fun onSourceChanged() {
        if (consumers.isEmpty() || invalidatePending) return
        invalidatePending = true
        postOnAnimation {
            invalidatePending = false
            invalidateConsumers()
        }
    }

    override fun dispatchDraw(canvas: android.graphics.Canvas) {
        pass++
        super.dispatchDraw(canvas)
    }

    private val preDraw = ViewTreeObserver.OnPreDrawListener {
        for (c in consumers) c.onGlassTick()
        true
    }

    private val frameCallback = object : Choreographer.FrameCallback {
        override fun doFrame(frameTimeNanos: Long) {
            if (!continuousRunning) return
            invalidateConsumers()
            Choreographer.getInstance().postFrameCallback(this)
        }
    }

    private fun updateContinuous(attached: Boolean = isAttachedToWindow) {
        val want = continuous && attached
        if (want && !continuousRunning) {
            continuousRunning = true
            Choreographer.getInstance().postFrameCallback(frameCallback)
        } else if (!want && continuousRunning) {
            continuousRunning = false
            Choreographer.getInstance().removeFrameCallback(frameCallback)
        }
    }

    // --- sensor ---------------------------------------------------------------

    @Suppress("DEPRECATION")
    private fun displayRotation(): Int = display?.rotation ?: Surface.ROTATION_0

    private fun updateSensor() {
        val want = sensorEnabled && isAttachedToWindow && windowVisibility == VISIBLE
        if (want) {
            val t = tilt ?: TiltLightSource(context, ::displayRotation) { x, y ->
                lightX = x
                lightY = y
                invalidateConsumers()
            }.also { tilt = it }
            t.start()
        } else {
            tilt?.stop()
            if (!sensorEnabled) {
                lightX = DEFAULT_LIGHT_X
                lightY = DEFAULT_LIGHT_Y
                invalidateConsumers()
            }
        }
    }

    override fun onAttachedToWindow() {
        super.onAttachedToWindow()
        viewTreeObserver.addOnPreDrawListener(preDraw)
        updateSensor()
        updateContinuous()
    }

    override fun onDetachedFromWindow() {
        viewTreeObserver.removeOnPreDrawListener(preDraw)
        tilt?.stop()
        updateContinuous(attached = false)
        super.onDetachedFromWindow()
    }

    override fun onWindowVisibilityChanged(visibility: Int) {
        super.onWindowVisibilityChanged(visibility)
        updateSensor()
    }
}
