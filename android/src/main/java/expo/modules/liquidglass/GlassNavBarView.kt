package expo.modules.liquidglass

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Canvas
import android.graphics.RenderNode
import android.os.Build
import android.view.MotionEvent
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import com.facebook.react.uimanager.PointerEvents
import com.facebook.react.uimanager.ReactPointerEventsView
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.viewevent.EventDispatcher
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt

/**
 * The liquid-glass tab bar: a glass bar plus a refractive "droplet" that follows
 * your finger and springs to the selected tab. Port of LiquidGlassNavBarHost.
 *
 * The view fills its parent (React Native: absoluteFill). It only draws and
 * claims touches inside the bar, so everything above it stays interactive.
 * Icons and labels are React Native children, placed by JS into the rect this
 * view reports through `onBarLayout`.
 */
public class GlassNavBarView(context: Context, appContext: AppContext) :
    GlassView(context, appContext), ReactPointerEventsView {

    /**
     * This view fills the screen but only the bar is interactive (handled natively,
     * see [onInterceptTouchEvent]). BOX_NONE tells React Native's hit-testing to skip
     * the view itself, so taps outside the bar still reach the JS widgets underneath.
     */
    override val pointerEvents: PointerEvents get() = PointerEvents.BOX_NONE

    private val onTabSelect by EventDispatcher<Map<String, Any>>()
    private val onActiveChange by EventDispatcher<Map<String, Any>>()
    private val onBarLayout by EventDispatcher<Map<String, Any>>()

    // --- props ---
    private var itemCount = 1
    private var selectedIndex = 0
    private var frosted = false
    private var docked = false
    private var blurDp = -1f
    private var refraction = 1f
    private var tint = android.graphics.Color.WHITE
    private var barHeightDp = 64f
    private var maxBarWidthDp = 380f
    private var enableShader = true
    private var insetOverrideDp = -1f

    // --- interaction ---
    private var dragX: Float? = null
    private var pressed = false
    private var lastActive = -1
    private var snapped = false

    private val animX = Spring(stiffness = 420f, dampingRatio = 0.72f) { invalidate() }
    private val pressSpring = Spring(stiffness = 350f, dampingRatio = 0.8f) { invalidate() }

    private var bottomInsetPx = 0f
    private var lastRect = floatArrayOf(Float.NaN, Float.NaN, Float.NaN, Float.NaN)

    private val fallback = FallbackPainter()
    private var shaderRenderer: Any? = null
    private var effectNode: Any? = null
    private val originTmp = FloatArray(2)

    // --- prop setters ---------------------------------------------------------

    fun setItemCount(v: Int) { itemCount = max(v, 1); propsChanged() }
    fun setSelectedIndex(v: Int) { selectedIndex = v; propsChanged() }
    fun setFrosted(v: Boolean) { frosted = v; propsChanged() }
    fun setDocked(v: Boolean) { docked = v; propsChanged() }
    fun setBlurDp(v: Float) { blurDp = v; propsChanged() }
    fun setRefraction(v: Float) { refraction = v; propsChanged() }
    fun setTint(v: Int) { tint = v; propsChanged() }
    fun setBarHeightDp(v: Float) { barHeightDp = v; propsChanged() }
    fun setMaxBarWidthDp(v: Float) { maxBarWidthDp = v; propsChanged() }
    fun setEnableShader(v: Boolean) { enableShader = v; propsChanged() }
    fun setBottomInsetDp(v: Float) { insetOverrideDp = v; propsChanged() }

    private fun propsChanged() {
        updateTargets()
        reportBarRect()
        invalidate()
    }

    // --- layout maths -----------------------------------------------------------

    private fun layoutInfo(): NavBarLayout {
        val d = dp
        val w = width.toFloat()
        val barH = barHeightDp * d
        val margin = if (docked) 0f else 18f * d
        val barW = if (docked) w else min(w - 32f * d, maxBarWidthDp * d)
        return NavBarLayout(docked, barW, barH, margin, bottomInsetPx, barW / itemCount)
    }

    private fun restX(l: NavBarLayout) = l.itemWpx * (selectedIndex.coerceIn(0, itemCount - 1) + 0.5f)

    private fun updateTargets() {
        if (width <= 0) return
        val l = layoutInfo()
        val target = dragX ?: restX(l)
        if (!snapped) {
            animX.snapTo(target)
            snapped = true
        } else {
            animX.target = target
        }
        pressSpring.target = if (pressed) 1f else 0f
        val active = ((dragX ?: restX(l)) / l.itemWpx).toInt().coerceIn(0, itemCount - 1)
        if (active != lastActive) {
            lastActive = active
            onActiveChange(mapOf("index" to active))
        }
    }

    /** Tells JS where the bar is (dp, view coordinates) so it can place icons and labels. */
    private fun reportBarRect() {
        if (width <= 0 || height <= 0) return
        val d = dp
        val l = layoutInfo()
        val x = (width - l.barWpx) / 2f / d
        val y = (height - l.bottomInsetPx - l.bottomMarginPx - l.barHpx) / d
        val r = floatArrayOf(x, y, l.barWpx / d, l.barHpx / d)
        if (r.indices.all { abs(r[it] - lastRect[it]) < 0.25f }) return
        lastRect = r
        onBarLayout(mapOf("x" to r[0], "y" to r[1], "width" to r[2], "height" to r[3]))
    }

    override fun onSizeChanged(w: Int, h: Int, oldw: Int, oldh: Int) {
        super.onSizeChanged(w, h, oldw, oldh)
        measureInset()
        updateTargets()
        reportBarRect()
    }

    /** How far the bottom of this view overlaps the system navigation bar (edge-to-edge aware). */
    private fun measureInset(): Boolean {
        val old = bottomInsetPx
        bottomInsetPx = if (insetOverrideDp >= 0f) {
            insetOverrideDp * dp
        } else {
            val navBottom = ViewCompat.getRootWindowInsets(this)
                ?.getInsets(WindowInsetsCompat.Type.navigationBars())?.bottom ?: 0
            val loc = IntArray(2)
            getLocationInWindow(loc)
            val rootH = rootView.height
            max(0, min(navBottom, loc[1] + height - (rootH - navBottom))).toFloat()
        }
        return old != bottomInsetPx
    }

    override fun onGlassTick() {
        super.onGlassTick()
        if (measureInset()) {
            updateTargets()
            reportBarRect()
            invalidate()
        }
    }

    // --- touch ---------------------------------------------------------------------

    private fun inBar(x: Float, y: Float): Boolean {
        val d = dp
        val l = layoutInfo()
        val left = (width - l.barWpx) / 2f
        val top = height - l.bottomInsetPx - l.bottomMarginPx - l.barHpx - 6f * d
        return x >= left && x <= left + l.barWpx && y >= top
    }

    override fun onInterceptTouchEvent(ev: MotionEvent): Boolean =
        ev.actionMasked == MotionEvent.ACTION_DOWN && inBar(ev.x, ev.y)

    @SuppressLint("ClickableViewAccessibility")
    override fun onTouchEvent(ev: MotionEvent): Boolean {
        val l = layoutInfo()
        val left = (width - l.barWpx) / 2f
        val minX = l.itemWpx / 2f
        val maxX = l.barWpx - l.itemWpx / 2f
        fun localX() = (ev.x - left).coerceIn(minX, maxX)

        when (ev.actionMasked) {
            MotionEvent.ACTION_DOWN -> {
                if (!inBar(ev.x, ev.y)) return false
                parent?.requestDisallowInterceptTouchEvent(true)
                pressed = true
                dragX = localX()
                updateTargets()
                return true
            }
            MotionEvent.ACTION_MOVE -> {
                if (dragX == null) return false
                dragX = localX()
                updateTargets()
                return true
            }
            MotionEvent.ACTION_UP -> {
                val fx = dragX ?: return false
                val index = (fx / l.itemWpx).toInt().coerceIn(0, itemCount - 1)
                pressed = false
                dragX = null
                updateTargets()
                onTabSelect(mapOf("index" to index))
                return true
            }
            MotionEvent.ACTION_CANCEL -> {
                if (dragX == null) return false
                pressed = false
                dragX = null
                updateTargets()
                return true
            }
        }
        return false
    }

    // --- drawing ----------------------------------------------------------------------

    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)
        val w = width
        val hh = height
        if (w <= 0 || hh <= 0) return
        val d = dp
        val l = layoutInfo()

        // Only the strip around the bar is shaded, not the whole screen.
        val stripH = min(hh, (l.barHpx + l.bottomMarginPx + l.bottomInsetPx + TOP_PAD_DP * d).roundToInt())
        val stripTop = hh - stripH
        val geo = navBarGeometry(d, w.toFloat(), stripH.toFloat(), l, animX.value, dragX ?: restX(l), pressSpring.value.coerceIn(0f, 1.5f))
        val press = pressSpring.value.coerceIn(0f, 1.5f)

        val host = host
        val sdk = Build.VERSION.SDK_INT
        if (enableShader && host != null && sdk >= Build.VERSION_CODES.TIRAMISU &&
            canvas.isHardwareAccelerated && originInSource(originTmp)
        ) {
            val src = host.recordSource()
            if (src != null) {
                drawShader(canvas, host, src, w, stripH, stripTop, geo, l, press, d)
                return
            }
        }

        canvas.save()
        canvas.translate(0f, stripTop.toFloat())
        fallback.drawNavBar(canvas, geo, l, d, frosted, tint, press)
        canvas.restore()
    }

    @SuppressLint("NewApi")
    private fun drawShader(
        canvas: Canvas, host: LiquidGlassHostView, src: RenderNode,
        w: Int, stripH: Int, stripTop: Int,
        geo: NavBarGeometry, l: NavBarLayout, press: Float, d: Float,
    ) {
        val renderer = (shaderRenderer as? NavBarShaderRenderer)
            ?: NavBarShaderRenderer().also { shaderRenderer = it }
        val node = (effectNode as? RenderNode) ?: RenderNode("liquidglass-navbar").also { effectNode = it }

        node.setPosition(0, 0, w, stripH)
        val rc = node.beginRecording(w, stripH)
        try {
            rc.translate(-originTmp[0], -(originTmp[1] + stripTop))
            rc.drawRenderNode(src)
        } finally {
            node.endRecording()
        }

        val blur = (if (blurDp < 0f) GlassStyle.defaultBlurFor(if (frosted) TYPE_FROSTED else TYPE_LIQUID) else blurDp)
            .coerceIn(0f, GlassStyle.MAX_BLUR_DP)
        node.setRenderEffect(
            renderer.effect(
                w = w.toFloat(), h = stripH.toFloat(), dp = d, geo = geo, l = l, press = press,
                frosted = frosted, blurDp = blur, refraction = refraction, tint = tint,
                lightX = host.lightX, lightY = host.lightY,
            )
        )
        canvas.save()
        canvas.translate(0f, stripTop.toFloat())
        canvas.drawRenderNode(node)
        canvas.restore()
    }

    private companion object {
        /** Room above the bar for the shadow and the lifted droplet. */
        const val TOP_PAD_DP = 36f
    }
}
