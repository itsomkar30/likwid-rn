package expo.modules.liquidglass

import android.graphics.Canvas
import android.graphics.Color
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.RectF
import android.graphics.Shader

// ============================================================================
// Fallback glass for devices below API 33 (no AGSL), or when the caller turns
// the shader off. Same geometry as the shader path, drawn with plain canvas
// calls: translucent tinted fill, soft shadow, light-catching hairline border.
// Every glass widget must work like this on old devices.
// ============================================================================

internal fun withAlpha(color: Int, alpha: Float): Int =
    (color and 0x00FFFFFF) or ((alpha.coerceIn(0f, 1f) * 255f + 0.5f).toInt() shl 24)

internal class FallbackPainter {

    private val paint = Paint(Paint.ANTI_ALIAS_FLAG)
    private val rect = RectF()

    /** Fallback for one glass surface (translucent fill, soft shadow, lit border). */
    fun drawSurface(c: Canvas, w: Float, h: Float, radius: Float, dp: Float, style: GlassStyle, shadow: Boolean) {
        val tint = style.tint
        val fill = when (style.type) {
            TYPE_FROSTED -> 0.34f
            TYPE_CLEAR -> 0.12f
            else -> 0.16f
        } * style.tintAlpha

        if (shadow) softShadow(c, 0f, 0f, w, h, radius, dp)

        fillGradient(c, 0f, 0f, w, h, radius, withAlpha(tint, fill * 1.35f), withAlpha(tint, fill * 0.75f))
        rim(c, 0f, 0f, w, h, radius, tint, 0.55f, dp)
    }

    /** Fallback for the nav bar: bar + droplet, same geometry as the shader path. */
    fun drawNavBar(
        c: Canvas,
        geo: NavBarGeometry,
        l: NavBarLayout,
        dp: Float,
        frosted: Boolean,
        tint: Int,
        press: Float,
    ) {
        val tintA = Color.alpha(tint) / 255f
        val barFill = (if (frosted) 0.34f else 0.16f) * tintA
        val indFill = (if (frosted) 0.30f else 0.20f) * tintA + 0.08f * press

        // ---- bar ----
        val bl = geo.barCx - geo.barHalfW
        val bt = geo.barCy - geo.barHalfH
        val bw = geo.barHalfW * 2f
        val bh = geo.barHalfH * 2f
        if (!l.docked) softShadow(c, bl, bt, bw, bh, geo.barRadius, dp)
        fillGradient(c, bl, bt, bw, bh, geo.barRadius, withAlpha(tint, barFill * 1.35f), withAlpha(tint, barFill * 0.75f))
        rim(c, bl, bt, bw, bh, geo.barRadius, tint, 0.55f, dp)

        // ---- droplet ----
        val il = geo.indCx - geo.indHalfW
        val it = geo.indCy - geo.indHalfH
        val iw = geo.indHalfW * 2f
        val ih = geo.indHalfH * 2f
        val ir = geo.indHalfH
        paint.shader = null
        paint.style = Paint.Style.FILL
        paint.color = withAlpha(Color.BLACK, 0.05f + 0.07f * press)
        rect.set(il, it + (3f * dp + 3f * dp * press), il + iw, it + (3f * dp + 3f * dp * press) + ih)
        c.drawRoundRect(rect, ir, ir, paint)
        fillGradient(
            c, il, it, iw, ih, ir,
            withAlpha(tint, (indFill * 1.5f).coerceAtMost(1f)), withAlpha(tint, indFill * 0.6f),
        )
        rim(c, il, it, iw, ih, ir, tint, 0.8f, dp)
    }

    /** A few stacked, growing, faint rounded rects: a cheap soft shadow. */
    fun softShadow(c: Canvas, l: Float, t: Float, w: Float, h: Float, radius: Float, dp: Float) {
        paint.shader = null
        paint.style = Paint.Style.FILL
        paint.color = withAlpha(Color.BLACK, 0.045f)
        val offsetY = 8f * dp
        for (i in 0 until 5) {
            val grow = i * 3f * dp
            rect.set(l - grow, t - grow + offsetY, l + w + grow, t + h + grow + offsetY)
            c.drawRoundRect(rect, radius + grow, radius + grow, paint)
        }
    }

    fun fillSolid(c: Canvas, l: Float, t: Float, w: Float, h: Float, radius: Float, color: Int) {
        paint.shader = null
        paint.style = Paint.Style.FILL
        paint.color = color
        rect.set(l, t, l + w, t + h)
        c.drawRoundRect(rect, radius, radius, paint)
    }

    private fun fillGradient(
        c: Canvas, l: Float, t: Float, w: Float, h: Float, radius: Float, top: Int, bottom: Int,
    ) {
        paint.style = Paint.Style.FILL
        paint.shader = LinearGradient(0f, t, 0f, t + h, top, bottom, Shader.TileMode.CLAMP)
        rect.set(l, t, l + w, t + h)
        c.drawRoundRect(rect, radius, radius, paint)
        paint.shader = null
    }

    /** Bright on the lit (top-left) and opposite (bottom-right) edges, faint on the sides. */
    fun rim(
        c: Canvas, l: Float, t: Float, w: Float, h: Float, radius: Float, tint: Int, peak: Float, dp: Float,
    ) {
        paint.style = Paint.Style.STROKE
        paint.strokeWidth = dp
        paint.shader = LinearGradient(
            l, t, l + w, t + h,
            intArrayOf(
                withAlpha(Color.WHITE, peak),
                withAlpha(tint, 0.10f),
                withAlpha(tint, 0.10f),
                withAlpha(Color.WHITE, peak * 0.55f),
            ),
            floatArrayOf(0f, 0.35f, 0.65f, 1f),
            Shader.TileMode.CLAMP,
        )
        rect.set(l, t, l + w, t + h)
        c.drawRoundRect(rect, radius, radius, paint)
        paint.shader = null
        paint.style = Paint.Style.FILL
    }
}
