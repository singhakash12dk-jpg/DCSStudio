export const caseStageVertexShader = `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const caseStageFragmentShader = `
  precision highp float;

  uniform sampler2D uFrom;
  uniform sampler2D uTo;
  uniform float uProgress;
  uniform float uAspect;
  uniform float uFromAspect;
  uniform float uToAspect;
  uniform float uFromContain;
  uniform float uToContain;
  uniform float uTime;
  uniform float uRipple;
  uniform float uReducedMotion;
  uniform vec2 uPointer;
  varying vec2 vUv;

  vec2 fitUv(vec2 uv, float imageAspect, float containImage, out float inside) {
    vec2 sampleUv = uv;
    inside = 1.0;

    if (containImage > 0.5) {
      if (uAspect > imageAspect) {
        sampleUv.x = (uv.x - 0.5) * (uAspect / imageAspect) + 0.5;
      } else {
        sampleUv.y = (uv.y - 0.5) * (imageAspect / uAspect) + 0.5;
      }
      inside = step(0.0, sampleUv.x) * step(sampleUv.x, 1.0) *
        step(0.0, sampleUv.y) * step(sampleUv.y, 1.0);
    } else if (uAspect > imageAspect) {
      sampleUv.y = (uv.y - 0.5) * (imageAspect / uAspect) + 0.5;
    } else {
      sampleUv.x = (uv.x - 0.5) * (uAspect / imageAspect) + 0.5;
    }

    return clamp(sampleUv, vec2(0.001), vec2(0.999));
  }

  void main() {
    float idleZoom = 1.0 + (1.0 - uReducedMotion) * (0.015 + 0.015 * sin(uTime * 0.38));
    vec2 uv = (vUv - 0.5) / idleZoom + 0.5;
    vec2 radial = (uv - uPointer) * vec2(uAspect, 1.0);
    float distanceToPointer = length(radial);
    float falloff = exp(-distanceToPointer * 5.0) * uRipple;
    vec2 direction = distanceToPointer > 0.0001 ? normalize(radial) : vec2(0.0);
    float rings = sin(distanceToPointer * 38.0 - uTime * 4.0) * falloff;
    vec2 displacedUv = uv + direction * rings * 0.004;
    vec2 chromaticOffset = direction * falloff * 0.0035;

    float fromGreenInside;
    float fromRedInside;
    float fromBlueInside;
    float toGreenInside;
    float toRedInside;
    float toBlueInside;
    vec2 fromUv = fitUv(displacedUv, uFromAspect, uFromContain, fromGreenInside);
    vec2 toUv = fitUv(displacedUv, uToAspect, uToContain, toGreenInside);
    vec2 fromOffsetUv = fitUv(displacedUv + chromaticOffset, uFromAspect, uFromContain, fromRedInside);
    vec2 toOffsetUv = fitUv(displacedUv + chromaticOffset, uToAspect, uToContain, toRedInside);
    vec2 fromNegativeUv = fitUv(displacedUv - chromaticOffset, uFromAspect, uFromContain, fromBlueInside);
    vec2 toNegativeUv = fitUv(displacedUv - chromaticOffset, uToAspect, uToContain, toBlueInside);

    vec3 fromRgb = vec3(
      texture2D(uFrom, fromOffsetUv).r,
      texture2D(uFrom, fromUv).g,
      texture2D(uFrom, fromNegativeUv).b
    );
    vec3 toRgb = vec3(
      texture2D(uTo, toOffsetUv).r,
      texture2D(uTo, toUv).g,
      texture2D(uTo, toNegativeUv).b
    );
    fromRgb = mix(vec3(0.0021), fromRgb, vec3(fromRedInside, fromGreenInside, fromBlueInside));
    toRgb = mix(vec3(0.0021), toRgb, vec3(toRedInside, toGreenInside, toBlueInside));

    float diagonal = uv.x + (uv.y - 0.5) * 0.14;
    float sweep = uProgress * 1.24 - 0.12;
    float transition = smoothstep(diagonal - 0.008, diagonal + 0.008, sweep);
    vec3 color = mix(fromRgb, toRgb, transition);
    float sweepEdge = exp(-abs(diagonal - sweep) * 210.0) * sin(uProgress * 3.14159265);
    color += vec3(1.0, 0.1946, 0.0) * sweepEdge * 0.42;
    color += vec3(0.12, 0.02, 0.0) * falloff * (1.0 - uReducedMotion);

    vec2 vignetteUv = vUv * (1.0 - vUv.yx);
    float vignette = pow(max(vignetteUv.x * vignetteUv.y * 16.0, 0.0), 0.18);
    color *= mix(0.56, 1.0, vignette);

    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;
