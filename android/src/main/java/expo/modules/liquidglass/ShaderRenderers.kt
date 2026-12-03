package expo.modules.liquidglass

import android.graphics.RenderEffect
import android.graphics.RuntimeShader
import androidx.annotation.RequiresApi
import kotlin.math.min

// Shader renderers (API 33+). Never touch these classes below API 33; the views
// check Build.VERSION first and use the fallbacks instead.

/** Uniform writer for the single-surface shader. Port of GlassSurfaceRenderer.kt. */
@RequiresApi(33)
internal class SurfaceShaderRenderer {

    private val shader = RuntimeShader(GLASS_SURFACE_SRC)

    /**
     * @param layerW/layerH size of the layer the effect is applied to (surface + margin), px
     * @param w/h size of the glass surface itself, px
     * @param margin px between the layer edge and the surface edge
     * @param touchX/touchY touch position relative to the surface top-left, px
     */
    fun effect(
        layerW: Float,
        layerH: Float,
        w: Float,
        h: Float,
        margin: Float,
        radius: Float,
        dp: Float,
        style: GlassStyle,
        shadow: Boolean,
        lightX: Float,
        lightY: Float,
        touchPress: Float,
        touchX: Float,
        touchY: Float,
    ): RenderEffect {
        val isClear = style.type == TYPE_CLEAR
        val frosted = style.type == TYPE_FROSTED
        val k = if (frosted) 0f else style.refraction.coerceIn(0f, 2f)
        val short = min(w, h)

        // Bevel/refraction are capped by the short side so small shapes aren't all rim.
        val bevelBase = if (style.bevelDp >= 0f) style.bevelDp * dp else (if (frosted) 10f else 16f) * dp
        val bevel = min(bevelBase, short * 0.3f).coerceAtLeast(2f)
        val refPx = 110f * dp
        val refract = min(22f * dp * k, 0.7f * short * min(1f, short / refPx))
        val disp = if (style.dispersion >= 0f) {
            style.dispersion
        } else {
            if (frosted) 0f else 0.10f * k.coerceAtMost(1f)
        }
        val blurPx = style.resolvedBlurDp * dp
        val tintAlpha = style.tintAlpha
        val tintAmount = when {
            frosted -> 0.20f * tintAlpha
            isClear -> 0.05f * tintAlpha + 0.08f // fixed dim layer
            else -> 0.10f * tintAlpha
        }
        val sat = when { frosted -> 1.5f; isClear -> 1.6f; else -> 1.4f }
        val spec = when { frosted -> 0.55f; isClear -> 1.2f; else -> 1f }

        // Adaptive tap count: small blur needs fewer texture lookups.
        val taps = when {
            blurPx < 1f -> 4f
            blurPx < 10f -> 8f
            blurPx < 25f -> 14f
            else -> 20f
        }

        shader.setFloatUniform("blurTaps", taps)
        shader.setFloatUniform("resolution", layerW, layerH)
        shader.setFloatUniform("center", margin + w / 2f, margin + h / 2f)
        shader.setFloatUniform("halfSize", w / 2f, h / 2f)
        shader.setFloatUniform("radius", radius)
        shader.setFloatUniform("px", dp)
        shader.setFloatUniform("lens", bevel, refract, disp, blurPx)
        shader.setFloatUniform("mat", tintAmount, sat, spec)
        shader.setFloatUniform("tintColor", style.tintR, style.tintG, style.tintB)
        shader.setFloatUniform("lightDir", lightX, lightY)
        shader.setFloatUniform("shadowCfg", if (shadow) 0.22f else 0f, 8f * dp, 20f * dp)
        // Touch position is relative to shape centre in the shader
        shader.setFloatUniform("touchPos", touchX - w / 2f, touchY - h / 2f)
        shader.setFloatUniform("touchPress", touchPress)

        return RenderEffect.createRuntimeShaderEffect(shader, "content")
    }
}

/** Where the bar and the selection droplet are, in layer px. */
internal class NavBarGeometry(
    val barCx: Float,
    val barCy: Float,
    val barHalfW: Float,
    val barHalfH: Float,
    val barRadius: Float,
    val indCx: Float,
    val indCy: Float,
    val indHalfW: Float,
    val indHalfH: Float,
)

/** Sizes resolved once per frame (px). */
internal class NavBarLayout(
    val docked: Boolean,
    val barWpx: Float,
    val barHpx: Float,
    val bottomMarginPx: Float,
    val bottomInsetPx: Float,
    val itemWpx: Float,
)

internal fun navBarGeometry(
    dp: Float,
    w: Float,
    h: Float,
    l: NavBarLayout,
    animX: Float,
    targetX: Float,
    press: Float,
): NavBarGeometry {
    val rowCy = h - l.bottomInsetPx - l.bottomMarginPx - l.barHpx / 2f

    val barCy: Float
    val barHalfW: Float
    val barHalfH: Float
    val barRadius: Float
    if (l.docked) {
        // extends past the sides and bottom so only the top edge is visible
        val ext = 48f * dp
        val top = h - l.bottomInsetPx - l.barHpx
        val bottom = h + ext
        barCy = (top + bottom) / 2f
        barHalfW = w / 2f + ext
        barHalfH = (bottom - top) / 2f
        barRadius = 0f
    } else {
        barCy = rowCy
        barHalfW = l.barWpx / 2f
        barHalfH = l.barHpx / 2f
        barRadius = barHalfH
    }
    val barLeft = w / 2f - l.barWpx / 2f

    // Spring lag behind the target stretches the droplet.
    val remaining = targetX - animX
    val maxStretch = 16f * dp
    val stretch = min(kotlin.math.abs(remaining) * 0.30f, maxStretch)
    val dir = Math.signum(remaining)

    val baseHalfW = (l.itemWpx - 8f * dp) / 2f
    val baseHalfH = (l.barHpx - 10f * dp) / 2f
    val indHalfW = baseHalfW * (1f + 0.08f * press) + stretch * 0.5f
    val indHalfH = baseHalfH * (1f + 0.20f * press) * (1f - 0.06f * stretch / maxStretch)

    return NavBarGeometry(
        barCx = w / 2f,
        barCy = barCy,
        barHalfW = barHalfW,
        barHalfH = barHalfH,
        barRadius = barRadius,
        indCx = barLeft + animX + dir * stretch * 0.25f,
        indCy = rowCy,
        indHalfW = indHalfW,
        indHalfH = indHalfH,
    )
}

/** Uniform writer for the nav bar shader. Port of NavBarShaderRenderer.kt. */
@RequiresApi(33)
internal class NavBarShaderRenderer {

    private val shader = RuntimeShader(NAV_SHADER_SRC)

    fun effect(
        w: Float,
        h: Float,
        dp: Float,
        geo: NavBarGeometry,
        l: NavBarLayout,
        press: Float,
        frosted: Boolean,
        blurDp: Float,
        refraction: Float,
        tint: Int,
        lightX: Float,
        lightY: Float,
    ): RenderEffect {
        val refractK = if (frosted) 0f else refraction.coerceIn(0f, 2f)
        val tintAlpha = android.graphics.Color.alpha(tint) / 255f

        val refPx = 110f * dp
        fun capBevel(px: Float, short: Float) = min(px, short * 0.3f).coerceAtLeast(2f)
        fun capRefract(px: Float, short: Float) = min(px, 0.7f * short * min(1f, short / refPx))

        val barBevel = capBevel((if (frosted) 10f else 16f) * dp, l.barHpx)
        val barRefract = capRefract(22f * dp * refractK, l.barHpx)
        val barDisp = if (frosted) 0f else 0.10f * refractK.coerceAtMost(1f)
        val barBlur = blurDp * dp
        val barTint = (if (frosted) 0.20f else 0.10f) * tintAlpha
        val barSat = if (frosted) 1.5f else 1.4f
        val barSpec = if (frosted) 0.55f else 1f

        val indShort = geo.indHalfH * 2f
        val indBevel = capBevel((12f + 4f * press) * dp, indShort)
        val indRefract = capRefract((8f + 6f * press) * dp * refractK, indShort)
        val indDisp = if (frosted) 0f else (0.07f + 0.04f * press) * refractK.coerceAtMost(1f)
        // Liquid droplet stays sharp (clear glass); frosted gets a lighter blur
        val indBlur = if (frosted) barBlur * 0.5f else 0f
        val indTint = if (frosted) 0.22f * (1f - 0.35f * press) * tintAlpha
        else 0.05f * (1f - 0.5f * press) * tintAlpha
        val indSat = if (frosted) 1.3f else 1.15f
        val indSpec = if (frosted) 0.6f else 1f

        shader.setFloatUniform("resolution", w, h)
        shader.setFloatUniform("barCenter", geo.barCx, geo.barCy)
        shader.setFloatUniform("barHalf", geo.barHalfW, geo.barHalfH)
        shader.setFloatUniform("barRadius", geo.barRadius)
        shader.setFloatUniform("indCenter", geo.indCx, geo.indCy)
        shader.setFloatUniform("indHalf", geo.indHalfW, geo.indHalfH)
        shader.setFloatUniform("px", dp)
        shader.setFloatUniform("press", press)
        shader.setFloatUniform("indMagnify", 0.01f + 0.085f * press)
        shader.setFloatUniform(
            "tintColor",
            android.graphics.Color.red(tint) / 255f,
            android.graphics.Color.green(tint) / 255f,
            android.graphics.Color.blue(tint) / 255f,
        )
        shader.setFloatUniform("lightDir", lightX, lightY)
        shader.setFloatUniform("barLens", barBevel, barRefract, barDisp, barBlur)
        shader.setFloatUniform("barMat", barTint, barSat, barSpec)
        shader.setFloatUniform("indLens", indBevel, indRefract, indDisp, indBlur)
        shader.setFloatUniform("indMat", indTint, indSat, indSpec)
        if (l.docked) {
            shader.setFloatUniform("barShadow", 0.14f, -3f * dp, 14f * dp)
        } else {
            shader.setFloatUniform("barShadow", 0.22f, 8f * dp, 20f * dp)
        }

        return RenderEffect.createRuntimeShaderEffect(shader, "content")
    }
}
