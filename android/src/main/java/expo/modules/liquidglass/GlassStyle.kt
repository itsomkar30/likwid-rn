package expo.modules.liquidglass

import android.graphics.Color

internal const val TYPE_LIQUID = 0
internal const val TYPE_FROSTED = 1
internal const val TYPE_CLEAR = 2

/** Look of one glass surface (px-free: sizes here are dp, converted at draw time). */
internal class GlassStyle {
    var type: Int = TYPE_LIQUID
    /** blur radius in dp; < 0 = the type's default. */
    var blurDp: Float = -1f
    var refraction: Float = 1f
    var tint: Int = Color.WHITE
    var enableShader: Boolean = true
    /** custom bevel width in dp; < 0 = computed from the glass type. */
    var bevelDp: Float = -1f
    /** custom dispersion; < 0 = computed from refraction. */
    var dispersion: Float = -1f

    val tintAlpha: Float get() = Color.alpha(tint) / 255f
    val tintR: Float get() = Color.red(tint) / 255f
    val tintG: Float get() = Color.green(tint) / 255f
    val tintB: Float get() = Color.blue(tint) / 255f

    /** Blur actually used (dp): the default for the type if unspecified, clamped to the max. */
    val resolvedBlurDp: Float
        get() {
            val b = if (blurDp < 0f) defaultBlurFor(type) else blurDp
            return b.coerceIn(0f, MAX_BLUR_DP)
        }

    companion object {
        const val MAX_BLUR_DP = 24f
        fun defaultBlurFor(type: Int): Float = when (type) {
            TYPE_FROSTED -> 14f
            TYPE_CLEAR -> 1f
            else -> 2f
        }
    }
}
