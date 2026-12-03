package expo.modules.liquidglass

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Canvas
import android.graphics.Path
import android.graphics.RenderEffect
import android.graphics.RenderNode
import android.graphics.RectF
import android.graphics.Shader
import android.os.Build
import android.view.MotionEvent
import expo.modules.kotlin.AppContext
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt

/**
 * One liquid-glass surface. Draws the blurred / refracted background behind
 * itself, then its own React Native children sharp on top.
 *
 * Three quality tiers, chosen at runtime, all with the same layout:
 *  1. API 33+  : full AGSL shader (refraction, dispersion, rim light, tilt highlight)
 *  2. API 31-32: real GPU blur clipped to the shape, tinted, lit border
 *  3. API < 31 : translucent tinted surface, soft shadow, lit border
 */
public class GlassSurfaceView(context: Context, appContext: AppContext) : GlassView(context, appContext) {

    internal val style = GlassStyle()
    private var cornerRadiusDp = -1f      // < 0 = pill
    private var shadow = true
    private var touchFeedback = false
    private var pressScale = false

    private val fallback = FallbackPainter()
    private var shaderRenderer: Any? = null
    private var effectNode: Any? = null
    private val originTmp = FloatArray(2)
    private val path = Path()
    private val rect = RectF()

    // Touch-local bulge
    private var touchX = 0f
    private var touchY = 0f
    private var hasTouch = false
    private val press = Spring(stiffness = 350f, dampingRatio = 0.8f) {
        if (pressScale) {
            val s = 1f + 0.06f * pressAmount()
            scaleX = s
            scaleY = s
        }
        invalidate()
    }

    private fun pressAmount(): Float = press.value.coerceIn(0f, 1.5f)

    // --- props ---------------------------------------------------------------

    fun setCornerRadiusDp(v: Float) { cornerRadiusDp = v; invalidate() }
    fun setShadow(v: Boolean) { shadow = v; invalidate() }
    fun setTouchFeedback(v: Boolean) { touchFeedback = v }
    fun setPressScale(v: Boolean) {
        pressScale = v
        if (!v) { scaleX = 1f; scaleY = 1f }
    }
    fun styleChanged() = invalidate()

    // --- touch (observe only; never steals touches from React Native) ----------

    override fun dispatchTouchEvent(ev: MotionEvent): Boolean {
        if (touchFeedback) {
            when (ev.actionMasked) {
                MotionEvent.ACTION_DOWN -> {
                    touchX = ev.x; touchY = ev.y; hasTouch = true
                    press.target = 1f
                }
                MotionEvent.ACTION_MOVE -> {
                    touchX = ev.x; touchY = ev.y
                    if (press.value > 0.01f) invalidate()
                }
                MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> press.target = 0f
            }
        }
        return super.dispatchTouchEvent(ev)
    }

    // Claim the touch (like a button) so we keep receiving MOVE / UP when no child does.
    @SuppressLint("ClickableViewAccessibility")
    override fun onTouchEvent(event: MotionEvent): Boolean {
        if (touchFeedback && event.actionMasked == MotionEvent.ACTION_DOWN) return true
        return super.onTouchEvent(event)
    }

    // --- drawing ---------------------------------------------------------------

    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)
        val w = width.toFloat()
        val h = height.toFloat()
        if (w <= 0f || h <= 0f) return
        val d = dp
        val radius = if (cornerRadiusDp < 0f) min(w, h) / 2f
        else min(cornerRadiusDp * d, min(w, h) / 2f)

        val host = host
        val sdk = Build.VERSION.SDK_INT
        val canShade = style.enableShader && host != null && canvas.isHardwareAccelerated &&
            sdk >= Build.VERSION_CODES.S && originInSource(originTmp)

        if (canShade) {
            val src = host!!.recordSource()
            if (src != null) {
                if (sdk >= Build.VERSION_CODES.TIRAMISU) {
                    drawShaderGlass(canvas, host, src, w, h, radius, d)
                } else {
                    drawBlurGlass(canvas, src, w, h, radius, d)
                }
                return
            }
        }
        fallback.drawSurface(canvas, w, h, radius, d, style, shadow)
    }

    /** Tier 1: full AGSL shader. */
    @SuppressLint("NewApi")
    private fun drawShaderGlass(
        canvas: Canvas, host: LiquidGlassHostView, src: RenderNode,
        w: Float, h: Float, radius: Float, d: Float,
    ) {
        val renderer = (shaderRenderer as? SurfaceShaderRenderer)
            ?: SurfaceShaderRenderer().also { shaderRenderer = it }
        val node = (effectNode as? RenderNode) ?: RenderNode("liquidglass-surface").also { effectNode = it }

        // Dynamic margin: shadow-on surfaces need the full reach, shadow-off
        // surfaces only need the blur radius, so the layer stays small.
        val blurMargin = style.resolvedBlurDp * d
        val shadowMargin = if (shadow) SHADOW_MARGIN_DP * d else 0f
        val m = (max(blurMargin, shadowMargin) + SAFETY_DP * d).roundToInt().coerceAtLeast(4)
        val lw = w.roundToInt() + 2 * m
        val lh = h.roundToInt() + 2 * m

        // Replay the source into our own layer, shifted so we sit at (m, m)...
        node.setPosition(0, 0, lw, lh)
        val rc = node.beginRecording(lw, lh)
        try {
            rc.translate(m - originTmp[0], m - originTmp[1])
            rc.drawRenderNode(src)
        } finally {
            node.endRecording()
        }

        // ...then let the shader blur / bend it and carve out our shape.
        val press = pressAmount()
        val to = if (hasTouch) touchX to touchY else (w / 2f to h / 2f)
        node.setRenderEffect(
            renderer.effect(
                layerW = lw.toFloat(), layerH = lh.toFloat(),
                w = w, h = h, margin = m.toFloat(), radius = radius, dp = d,
                style = style, shadow = shadow,
                lightX = host.lightX, lightY = host.lightY,
                touchPress = press, touchX = to.first, touchY = to.second,
            )
        )
        canvas.save()
        canvas.translate(-m.toFloat(), -m.toFloat())
        canvas.drawRenderNode(node)
        canvas.restore()
    }

    /** Tier 2 (API 31-32): real GPU blur clipped to the glass shape. No refraction. */
    @SuppressLint("NewApi")
    private fun drawBlurGlass(canvas: Canvas, src: RenderNode, w: Float, h: Float, radius: Float, d: Float) {
        val tint = style.tint
        val fill = (if (style.type == TYPE_FROSTED) 0.20f else 0.10f) * style.tintAlpha

        if (shadow) fallback.softShadow(canvas, 0f, 0f, w, h, radius, d)

        val node = (effectNode as? RenderNode) ?: RenderNode("liquidglass-surface").also { effectNode = it }
        val lw = w.roundToInt().coerceAtLeast(1)
        val lh = h.roundToInt().coerceAtLeast(1)
        node.setPosition(0, 0, lw, lh)
        val rc = node.beginRecording(lw, lh)
        try {
            rc.translate(-originTmp[0], -originTmp[1])
            rc.drawRenderNode(src)
        } finally {
            node.endRecording()
        }
        val blurPx = (style.resolvedBlurDp * d).coerceAtLeast(1f)
        node.setRenderEffect(RenderEffect.createBlurEffect(blurPx, blurPx, Shader.TileMode.CLAMP))

        path.reset()
        rect.set(0f, 0f, w, h)
        path.addRoundRect(rect, radius, radius, Path.Direction.CW)
        canvas.save()
        canvas.clipPath(path)
        canvas.drawRenderNode(node)
        canvas.restore()

        fallback.fillSolid(canvas, 0f, 0f, w, h, radius, withAlpha(tint, fill))
        fallback.rim(canvas, 0f, 0f, w, h, radius, tint, 0.45f, d)
    }

    private companion object {
        /** Shadow offset (8 dp) + shadow reach (20 dp) = maximum shadow extent. */
        const val SHADOW_MARGIN_DP = 28f
        const val SAFETY_DP = 4f
    }
}
