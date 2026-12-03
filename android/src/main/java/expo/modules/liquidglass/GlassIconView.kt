package expo.modules.liquidglass

import android.content.Context
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.Path
import androidx.core.graphics.PathParser
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.views.ExpoView

/**
 * A crisp vector icon drawn from SVG path data, no extra libraries needed.
 * Matches the native library's icons: a 24 x 24 grid, round caps and joins,
 * stroke-only unless `filled` is set. Everything scales with the view's size.
 */
public class GlassIconView(context: Context, appContext: AppContext) : ExpoView(context, appContext) {

    private val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.STROKE
        strokeCap = Paint.Cap.ROUND
        strokeJoin = Paint.Join.ROUND
    }
    private var paths: List<Path> = emptyList()
    private var viewBox = 24f
    private var strokeUnits = 1.9f
    private var filled = false

    init {
        setWillNotDraw(false)
    }

    // No children; React Native sizes this view.
    override fun onLayout(changed: Boolean, l: Int, t: Int, r: Int, b: Int) = Unit

    /** One or more SVG path strings (the `d` attribute). */
    fun setPaths(data: List<String>) {
        paths = data.mapNotNull { runCatching { PathParser.createPathFromPathData(it) }.getOrNull() }
        invalidate()
    }

    fun setColorInt(v: Int) { paint.color = v; invalidate() }
    fun setViewBox(v: Float) { viewBox = if (v > 0f) v else 24f; invalidate() }
    fun setStrokeUnits(v: Float) { strokeUnits = v; invalidate() }
    fun setFilled(v: Boolean) { filled = v; invalidate() }

    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)
        val s = minOf(width, height) / viewBox
        if (s <= 0f || paths.isEmpty()) return
        paint.style = if (filled) Paint.Style.FILL else Paint.Style.STROKE
        canvas.save()
        // centre the square viewBox inside a non-square view
        canvas.translate((width - viewBox * s) / 2f, (height - viewBox * s) / 2f)
        canvas.scale(s, s)
        // strokeWidth is in canvas units after scale, so give it in viewBox units
        paint.strokeWidth = strokeUnits
        for (p in paths) canvas.drawPath(p, paint)
        canvas.restore()
    }
}
