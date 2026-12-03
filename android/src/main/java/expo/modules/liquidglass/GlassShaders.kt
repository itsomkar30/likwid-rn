package expo.modules.liquidglass

// ============================================================================
// AGSL sources (API 33+). These are the SAME shaders as the native Compose
// library (liquidglass 1.0.0), copied verbatim so the React Native port has the
// identical lens model: bevel profile with gravity-lens falloff, inward
// refraction, per-channel dispersion, vibrancy, two-lobe rim light, moving
// specular highlight driven by the gravity sensor, and touch-local bulge.
// ============================================================================

/** One glass surface (GlassSurface). Output is premultiplied: glass + soft shadow. */
internal const val GLASS_SURFACE_SRC = """
    uniform shader content;

    uniform float2 resolution;   // layer size, px
    uniform float2 center;       // shape centre in the layer, px
    uniform float2 halfSize;
    uniform float  radius;
    uniform float  px;           // 1dp in px
    uniform float4 lens;         // bevel, refraction, dispersion, blur (px)
    uniform float3 mat;          // tint amount, saturation, specular
    uniform float3 tintColor;
    uniform float2 lightDir;
    uniform float3 shadowCfg;    // alpha, y offset px, reach px; alpha 0 = off
    uniform float  blurTaps;     // 4..20: fewer taps = faster, set by blur size
    uniform float2 touchPos;     // touch position relative to shape centre, px
    uniform float  touchPress;   // 0..1 animated press amount

    float sdRoundedBox(float2 p, float2 b, float r) {
        float2 q = abs(p) - (b - float2(r));
        return length(max(q, float2(0.0))) + min(max(q.x, q.y), 0.0) - r;
    }

    float2 sdfNormal(float2 p, float2 b, float r) {
        float e = 1.0;
        float dx = sdRoundedBox(p + float2(e, 0.0), b, r) - sdRoundedBox(p - float2(e, 0.0), b, r);
        float dy = sdRoundedBox(p + float2(0.0, e), b, r) - sdRoundedBox(p - float2(0.0, e), b, r);
        float2 g = float2(dx, dy);
        float l = length(g);
        return l > 1e-4 ? g / l : float2(0.0, -1.0);
    }

    float3 tap(float2 p) {
        float2 safeP = clamp(p, float2(0.5), resolution - float2(0.5));
        return float3(content.eval(safeP).rgb);
    }

    // Gaussian-weighted spiral disc blur; per-pixel rotation hides banding.
    // blurTaps controls how many samples to take (4-20); fewer = faster.
    float3 blurDisc(float2 p, float r) {
        if (r < 0.75) return tap(p);
        float rot = fract(52.9829189 * fract(dot(p, float2(0.06711056, 0.00583715)))) * 6.2831853;
        float3 acc = tap(p);
        float wsum = 1.0;
        for (int i = 0; i < 20; i++) {
            float fi = float(i) + 0.5;
            if (fi >= blurTaps) break;
            float t = fi / blurTaps;
            float rr = sqrt(t) * r;
            float a = fi * 2.39996323 + rot;
            float w = exp(-2.2 * t);
            acc += tap(p + float2(cos(a), sin(a)) * rr) * w;
            wsum += w;
        }
        return acc / wsum;
    }

    float3 vibrancy(float3 col, float satFactor) {
        float lum = dot(col, float3(0.2126, 0.7152, 0.0722));
        if (satFactor <= 1.0) return mix(float3(lum), col, satFactor);
        float satNow = max(col.r, max(col.g, col.b)) - min(col.r, min(col.g, col.b));
        float room = 1.0 - smoothstep(0.2, 0.85, satNow);
        float hl = 1.0 - smoothstep(0.75, 0.98, lum);
        float amount = 1.0 + (satFactor - 1.0) * mix(0.3, 1.0, room * hl);
        return clamp(mix(float3(lum), col, amount), float3(0.0), float3(1.0));
    }

    half4 main(float2 coord) {
        float2 p = coord - center;
        float d = sdRoundedBox(p, halfSize, radius);
        float cov = 1.0 - smoothstep(-0.65 * px, 0.65 * px, d);

        float shadow = 0.0;
        if (shadowCfg.x > 0.0) {
            shadow = (1.0 - smoothstep(-2.0 * px, shadowCfg.z,
                      sdRoundedBox(p - float2(0.0, shadowCfg.y), halfSize, radius))) * shadowCfg.x;
        }
        if (cov <= 0.001) {
            return half4(0.0, 0.0, 0.0, half(shadow));
        }

        float2 n = sdfNormal(p, halfSize, radius);

        float bevel = max(lens.x, 1.0);
        float t = clamp(-d / bevel, 0.0, 1.0);
        float u = 1.0 + 4.0 * t;
        float slope = (1.0 / (u * u) - 0.04) / 0.96;     // gravity-lens falloff, p = 2

        // inward refraction: the rim shows a compressed mirror of the interior
        float2 off = -n * (slope * lens.y);
        float disp = lens.z * slope;

        // Touch-local bulge: Gaussian bump at the press point creates local
        // magnification, pulling pixels toward the touch.
        float2 delta = p - touchPos;
        float touchDist2 = dot(delta, delta);
        float bulgeR = max(halfSize.x, halfSize.y) * 0.7;
        float bulge = touchPress * exp(-touchDist2 / max(bulgeR * bulgeR, 1.0));
        off += -delta * bulge * 0.5;
        // Also magnify toward centre (zoom effect)
        off += -p * bulge * 0.06;

        float2 c0 = coord + off;

        float3 col;
        if (disp > 0.003) {
            col = float3(blurDisc(coord + off * (1.0 - disp), lens.w).r,
                         blurDisc(c0, lens.w).g,
                         blurDisc(coord + off * (1.0 + disp), lens.w).b);
        } else {
            col = blurDisc(c0, lens.w);
        }

        col = vibrancy(col, mat.y);
        col = mix(col, tintColor, mat.x);

        // Per-pixel adaptive tinting: brighten glass over dark backgrounds,
        // dim over light. Smooth transition avoids harsh flipping.
        float bgLum = dot(col, float3(0.2126, 0.7152, 0.0722));
        float adaptMix = smoothstep(0.35, 0.75, bgLum);
        col = mix(col + float3(0.08), col * float3(0.92), adaptMix);

        // Bright glow at the touch point so the bulge is visually obvious
        col += float3(1.0, 0.97, 0.90) * bulge * 0.18;

        // Rim light: two symmetric lobes of dot(N, -L), hairline just inside
        // the edge, wider glow on the lit side so the sensor-driven light
        // direction change is clearly visible.
        float rp = max(px / 3.0, 1.0);
        float facing = dot(n, -lightDir);
        float lobeF = pow(max(facing, 0.0), 3.0);
        float lobeB = pow(max(-facing, 0.0), 3.0);
        float bandW = max(4.0 * rp, min(bevel * 0.45, 6.0 * px));
        float depth = max(-d, 0.0);
        float glowIn = clamp((depth - rp) / (2.0 * rp), 0.0, 1.0);
        float glow = glowIn * pow(clamp(1.0 - (depth - 3.0 * rp) / bandW, 0.0, 1.0), 1.2);
        float hair = clamp(1.0 - abs(d + rp) / (2.0 * rp), 0.0, 1.0);
        col += float3((hair * 0.85 * (lobeF + lobeB) + glow * 0.25 * lobeF) * mat.z);

        // Moving specular highlight: a bright patch that tracks device tilt
        // so the effect is unmistakable when rotating the phone.
        float2 specCenter = -lightDir * min(halfSize.x, halfSize.y) * 0.35;
        float specDist2 = dot(p - specCenter, p - specCenter);
        float specR = max(halfSize.x, halfSize.y) * 0.45;
        float specHighlight = exp(-specDist2 / (specR * specR)) * 0.18 * mat.z;
        col += float3(1.0, 0.98, 0.94) * specHighlight;

        // soft sheen near the top of the glass body
        float tw = max(halfSize.y * 0.18, px);
        float tp = (p.y + halfSize.y * 0.62) / tw;
        float topFade = 1.0 - smoothstep(halfSize.x * 0.55, halfSize.x, abs(p.x));
        col += float3(1.0, 0.99, 0.96) * exp(-tp * tp) * topFade * 0.05 * mat.z;

        col = clamp(col, float3(0.0), float3(1.0));
        return half4(half3(col * cov), half(cov + (1.0 - cov) * shadow));
    }
"""

/** Nav bar: the bar and the selection droplet shaded in one pass. */
internal const val NAV_SHADER_SRC = """
    uniform shader content;

    uniform float2 resolution;
    uniform float2 barCenter;
    uniform float2 barHalf;
    uniform float  barRadius;
    uniform float2 indCenter;
    uniform float2 indHalf;
    uniform float  px;           // 1dp in px
    uniform float  press;        // 0..1
    uniform float  indMagnify;   // centre magnification of the droplet
    uniform float3 tintColor;
    uniform float2 lightDir;     // direction the light travels

    // per surface:  lens = (bevel px, refraction px, dispersion, blur px)
    //               mat  = (tint amount, saturation, specular)
    uniform float4 barLens;
    uniform float3 barMat;
    uniform float4 indLens;
    uniform float3 indMat;
    uniform float3 barShadow;    // (alpha, y offset px, reach px); alpha 0 = off

    float sdRoundedBox(float2 p, float2 b, float r) {
        float2 q = abs(p) - (b - float2(r));
        return length(max(q, float2(0.0))) + min(max(q.x, q.y), 0.0) - r;
    }

    float2 sdfNormal(float2 p, float2 b, float r) {
        float e = 1.0;
        float dx = sdRoundedBox(p + float2(e, 0.0), b, r) - sdRoundedBox(p - float2(e, 0.0), b, r);
        float dy = sdRoundedBox(p + float2(0.0, e), b, r) - sdRoundedBox(p - float2(0.0, e), b, r);
        float2 g = float2(dx, dy);
        float l = length(g);
        return l > 1e-4 ? g / l : float2(0.0, -1.0);
    }

    float3 tap(float2 p) {
        float2 safeP = clamp(p, float2(0.5), resolution - float2(0.5));
        return float3(content.eval(safeP).rgb);
    }

    // Gaussian-weighted spiral disc blur; per-pixel rotation hides banding.
    float3 blurDisc(float2 p, float r) {
        if (r < 0.75) return tap(p);
        float rot = fract(52.9829189 * fract(dot(p, float2(0.06711056, 0.00583715)))) * 6.2831853;
        float3 acc = tap(p);
        float wsum = 1.0;
        for (int i = 0; i < 20; i++) {
            float fi = float(i) + 0.5;
            float t = fi / 20.0;
            float rr = sqrt(t) * r;
            float a = fi * 2.39996323 + rot;
            float w = exp(-2.2 * t);
            acc += tap(p + float2(cos(a), sin(a)) * rr) * w;
            wsum += w;
        }
        return acc / wsum;
    }

    // Low-saturation pixels gain more, saturated ones less, highlights protected.
    float3 vibrancy(float3 col, float satFactor) {
        float lum = dot(col, float3(0.2126, 0.7152, 0.0722));
        if (satFactor <= 1.0) return mix(float3(lum), col, satFactor);
        float satNow = max(col.r, max(col.g, col.b)) - min(col.r, min(col.g, col.b));
        float room = 1.0 - smoothstep(0.2, 0.85, satNow);
        float hl = 1.0 - smoothstep(0.75, 0.98, lum);
        float amount = 1.0 + (satFactor - 1.0) * mix(0.3, 1.0, room * hl);
        return clamp(mix(float3(lum), col, amount), float3(0.0), float3(1.0));
    }

    // Shades one glass surface. cov = antialiased coverage, uvOut = where the
    // backdrop was read from (so the droplet can look through the bar's lens).
    float3 glassSurface(float2 frag, float2 c, float2 hs, float r,
                        float4 lens, float3 mat, float pressV, float magnify,
                        float2 extraShift, out float cov, out float2 uvOut) {
        float2 p = frag - c;
        float d = sdRoundedBox(p, hs, r);
        cov = 1.0 - smoothstep(-0.65 * px, 0.65 * px, d);
        uvOut = frag;
        if (cov <= 0.001) return float3(0.0);

        float2 n = sdfNormal(p, hs, r);

        float bevel = max(lens.x, 1.0);
        float t = clamp(-d / bevel, 0.0, 1.0);
        float u = 1.0 + 4.0 * t;
        float slope = (1.0 / (u * u) - 0.04) / 0.96;     // gravity-lens falloff, p = 2

        float refr = lens.y * (1.0 + 0.6 * pressV);
        float2 off = -n * (slope * refr) - p * magnify;
        float disp = lens.z * slope;

        float2 c0 = frag + extraShift + off;
        uvOut = c0;

        float3 col;
        if (disp > 0.003) {
            float2 cR = frag + extraShift + off * (1.0 - disp);
            float2 cB = frag + extraShift + off * (1.0 + disp);
            col = float3(blurDisc(cR, lens.w).r, blurDisc(c0, lens.w).g, blurDisc(cB, lens.w).b);
        } else {
            col = blurDisc(c0, lens.w);
        }

        col = vibrancy(col, mat.y);
        col = mix(col, tintColor, mat.x);

        // Per-pixel adaptive tinting: brighten over dark, dim over light
        float bgLum = dot(col, float3(0.2126, 0.7152, 0.0722));
        float adaptMix = smoothstep(0.35, 0.75, bgLum);
        col = mix(col + float3(0.08), col * float3(0.92), adaptMix);

        // Rim light: two symmetric lobes of dot(N, -L) (facing side + inner-wall
        // reflection), a hairline just inside the edge, wider glow on the lit side.
        float rp = max(px / 3.0, 1.0);
        float facing = dot(n, -lightDir);
        float lobeF = pow(max(facing, 0.0), 3.0);
        float lobeB = pow(max(-facing, 0.0), 3.0);
        float bandW = max(4.0 * rp, min(bevel * 0.45, 6.0 * px));
        float depth = max(-d, 0.0);
        float glowIn = clamp((depth - rp) / (2.0 * rp), 0.0, 1.0);
        float glow = glowIn * pow(clamp(1.0 - (depth - 3.0 * rp) / bandW, 0.0, 1.0), 1.2);
        float hair = clamp(1.0 - abs(d + rp) / (2.0 * rp), 0.0, 1.0);
        float spec = (hair * 0.85 * (lobeF + lobeB) + glow * 0.25 * lobeF)
                     * mat.z * (1.0 - 0.35 * pressV);
        col += float3(spec);

        // Moving specular highlight: tracks device tilt
        float2 specCenter = -lightDir * min(hs.x, hs.y) * 0.35;
        float specDist2 = dot(p - specCenter, p - specCenter);
        float specR = max(hs.x, hs.y) * 0.45;
        float specHighlight = exp(-specDist2 / (specR * specR)) * 0.18 * mat.z;
        col += float3(1.0, 0.98, 0.94) * specHighlight;

        // soft sheen near the top of the glass body
        float tw = max(hs.y * 0.18, px);
        float tp = (p.y + hs.y * 0.62) / tw;
        float topFade = 1.0 - smoothstep(hs.x * 0.55, hs.x, abs(p.x));
        col += float3(1.0, 0.99, 0.96) * exp(-tp * tp) * topFade * 0.05 * mat.z;

        return clamp(col, float3(0.0), float3(1.0));
    }

    half4 main(float2 fragCoord) {
        float2 pb = fragCoord - barCenter;
        float2 pi = fragCoord - indCenter;
        float dBar = sdRoundedBox(pb, barHalf, barRadius);
        float dInd = sdRoundedBox(pi, indHalf, indHalf.y);

        // RN port: the strip is composited OVER the sharp source, so outside the
        // glass shapes we output transparent (premultiplied) instead of an opaque
        // copy of the source. Over an opaque background the result is identical to
        // the native library, but other UI below the bar is never covered.
        if (min(dBar, dInd) > max(barShadow.z, 12.0 * px) + abs(barShadow.y)) {
            return half4(0.0);
        }

        // Bar drop shadow, as black with alpha
        float shadowBar = 0.0;
        if (barShadow.x > 0.0) {
            shadowBar = 1.0 - smoothstep(
                -2.0 * px, barShadow.z,
                sdRoundedBox(pb - float2(0.0, barShadow.y), barHalf, barRadius));
        }
        float aShadow = barShadow.x * shadowBar;

        // ---------------- BAR ----------------
        float covB;
        float2 uvB;
        float3 barGlass = glassSurface(fragCoord, barCenter, barHalf, barRadius,
                                       barLens, barMat, 0.0, 0.0, float2(0.0), covB, uvB);
        float3 basePm = barGlass * covB;                  // premultiplied
        float baseA = covB + aShadow * (1.0 - covB);

        // Soft shadow the droplet casts on the bar (stronger while lifted)
        float shadowInd = 1.0 - smoothstep(
            -2.0 * px, 12.0 * px,
            sdRoundedBox(pi - float2(0.0, (3.0 + 4.0 * press) * px), indHalf, indHalf.y));
        float indShadow = (0.03 + 0.12 * press) * shadowInd * mix(press, 1.0, covB);
        basePm *= 1.0 - indShadow;
        baseA = baseA + (1.0 - baseA) * indShadow * (1.0 - covB);

        // ---------------- INDICATOR ----------------
        float covI;
        float2 uvI;
        float3 ind = glassSurface(fragCoord, indCenter, indHalf, indHalf.y,
                                  indLens, indMat, press, indMagnify,
                                  (uvB - fragCoord) * covB, covI, uvI);

        float3 pm = ind * covI + basePm * (1.0 - covI);
        float a = covI + baseA * (1.0 - covI);
        return half4(half3(clamp(pm, float3(0.0), float3(1.0))), half(clamp(a, 0.0, 1.0)));
    }
"""
