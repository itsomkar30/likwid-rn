package expo.modules.liquidglass

import android.content.Context
import android.os.Build
import android.os.PowerManager
import android.provider.Settings
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/** Registers the native views and helpers with Expo / React Native. */
class LiquidGlassModule : Module() {
    override fun definition() = ModuleDefinition {
        Name("LiquidGlass")

        Constant("apiLevel") { Build.VERSION.SDK_INT }

        /** Mirrors GlassAccessibilityState from the native library. */
        Function("getAccessibilityState") {
            val ctx = appContext.reactContext
            val highContrast = try {
                ctx != null && Settings.Secure.getInt(ctx.contentResolver, "high_text_contrast_enabled", 0) == 1
            } catch (_: Exception) { false }
            val reduceMotion = !android.animation.ValueAnimator.areAnimatorsEnabled()
            val powerSave = try {
                (ctx?.getSystemService(Context.POWER_SERVICE) as? PowerManager)?.isPowerSaveMode == true
            } catch (_: Exception) { false }
            mapOf(
                "highContrast" to highContrast,
                "reduceMotion" to reduceMotion,
                "powerSave" to powerSave,
            )
        }

        View(LiquidGlassHostView::class) {
            Name("LiquidGlassHost")
            Prop("enableSensor") { view: LiquidGlassHostView, v: Boolean -> view.setEnableSensor(v) }
            Prop("continuous") { view: LiquidGlassHostView, v: Boolean -> view.setContinuous(v) }
        }

        View(GlassSourceView::class) {
            Name("GlassSource")
        }

        View(GlassSurfaceView::class) {
            Name("GlassSurface")
            Prop("glassType") { view: GlassSurfaceView, v: Int -> view.style.type = v; view.styleChanged() }
            Prop("blur") { view: GlassSurfaceView, v: Float -> view.style.blurDp = v; view.styleChanged() }
            Prop("refraction") { view: GlassSurfaceView, v: Float -> view.style.refraction = v; view.styleChanged() }
            Prop("tint") { view: GlassSurfaceView, v: Int -> view.style.tint = v; view.styleChanged() }
            Prop("enableShader") { view: GlassSurfaceView, v: Boolean -> view.style.enableShader = v; view.styleChanged() }
            Prop("bevelWidth") { view: GlassSurfaceView, v: Float -> view.style.bevelDp = v; view.styleChanged() }
            Prop("dispersion") { view: GlassSurfaceView, v: Float -> view.style.dispersion = v; view.styleChanged() }
            Prop("cornerRadius") { view: GlassSurfaceView, v: Float -> view.setCornerRadiusDp(v) }
            Prop("shadow") { view: GlassSurfaceView, v: Boolean -> view.setShadow(v) }
            Prop("touchFeedback") { view: GlassSurfaceView, v: Boolean -> view.setTouchFeedback(v) }
            Prop("pressScale") { view: GlassSurfaceView, v: Boolean -> view.setPressScale(v) }
        }

        View(GlassIconView::class) {
            Name("GlassIcon")
            Prop("paths") { view: GlassIconView, v: List<String> -> view.setPaths(v) }
            Prop("color") { view: GlassIconView, v: Int -> view.setColorInt(v) }
            Prop("viewBox") { view: GlassIconView, v: Float -> view.setViewBox(v) }
            Prop("strokeWidth") { view: GlassIconView, v: Float -> view.setStrokeUnits(v) }
            Prop("filled") { view: GlassIconView, v: Boolean -> view.setFilled(v) }
        }

        View(GlassNavBarView::class) {
            Name("GlassNavBar")
            Events("onTabSelect", "onActiveChange", "onBarLayout")
            Prop("itemCount") { view: GlassNavBarView, v: Int -> view.setItemCount(v) }
            Prop("selectedIndex") { view: GlassNavBarView, v: Int -> view.setSelectedIndex(v) }
            Prop("frosted") { view: GlassNavBarView, v: Boolean -> view.setFrosted(v) }
            Prop("docked") { view: GlassNavBarView, v: Boolean -> view.setDocked(v) }
            Prop("blur") { view: GlassNavBarView, v: Float -> view.setBlurDp(v) }
            Prop("refraction") { view: GlassNavBarView, v: Float -> view.setRefraction(v) }
            Prop("tint") { view: GlassNavBarView, v: Int -> view.setTint(v) }
            Prop("barHeight") { view: GlassNavBarView, v: Float -> view.setBarHeightDp(v) }
            Prop("maxBarWidth") { view: GlassNavBarView, v: Float -> view.setMaxBarWidthDp(v) }
            Prop("enableShader") { view: GlassNavBarView, v: Boolean -> view.setEnableShader(v) }
            Prop("bottomInset") { view: GlassNavBarView, v: Float -> view.setBottomInsetDp(v) }
        }
    }
}
