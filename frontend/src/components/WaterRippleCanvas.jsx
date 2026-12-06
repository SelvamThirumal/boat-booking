import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';

const MAX_RIPPLES = 8;

const VERTEX_SHADER_SOURCE = `
  attribute vec2 a_position;
  varying vec2 v_texCoord;

  void main() {
    v_texCoord = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER_SOURCE = `
  precision highp float;

  varying vec2 v_texCoord;

  uniform sampler2D u_image;
  uniform vec2 u_resolution;
  uniform vec2 u_imageSize;
  uniform float u_time;
  uniform vec3 u_ripples[${MAX_RIPPLES}];

  // Cover-fit UV calculation so image never stretches at any viewport aspect ratio
  vec2 getCoverUv(vec2 uv, vec2 res, vec2 imgSize) {
    float resAspect = res.x / max(res.y, 1.0);
    float imgAspect = imgSize.x / max(imgSize.y, 1.0);
    vec2 scale = vec2(1.0);

    if (resAspect > imgAspect) {
      scale.y = imgAspect / resAspect;
    } else {
      scale.x = resAspect / imgAspect;
    }
    return (uv - 0.5) * scale + 0.5;
  }

  // Smooth organic multi-directional water wave height field
  float waterWaveHeight(vec2 p, float t) {
    float w1 = sin(p.x * 22.0 + p.y * 9.0 + t * 1.15);
    float w2 = cos(p.x * 14.0 - p.y * 26.0 + t * 0.92);
    float w3 = sin(p.x * 38.0 + p.y * 31.0 - t * 1.45);
    float w4 = cos((p.x + p.y) * 52.0 + t * 1.85);
    return (w1 * 0.36 + w2 * 0.30 + w3 * 0.22 + w4 * 0.12);
  }

  void main() {
    // Flip Y for HTML image texture coordinates
    vec2 screenUv = vec2(v_texCoord.x, 1.0 - v_texCoord.y);

    // Subtle 30s Ken Burns zoom (scale 1.0 -> 1.06 -> 1.0)
    float kenBurnsPhase = 0.5 - 0.5 * cos(u_time * 0.2094395); // 2*PI / 30s
    float zoom = mix(1.0, 1.06, kenBurnsPhase);
    vec2 panOffset = vec2(sin(u_time * 0.14) * 0.006, cos(u_time * 0.11) * 0.004);
    vec2 zoomedUv = (screenUv - 0.5) / zoom + 0.5 + panOffset;

    vec2 baseUv = getCoverUv(zoomedUv, u_resolution, u_imageSize);
    vec4 baseSample = texture2D(u_image, clamp(baseUv, 0.001, 0.999));

    // Detect turquoise/emerald water regions vs warm sand & green palm foliage
    float waterScore = smoothstep(-0.06, 0.20, (baseSample.b * 1.15 + baseSample.g * 0.22) - baseSample.r * 1.05);
    // Keep gentle coastal breeze sway on land (0.14) and rich rippling on water (1.0)
    float regionStrength = mix(0.14, 1.0, waterScore);

    float aspect = u_resolution.x / max(u_resolution.y, 1.0);
    vec2 waveCoord = vec2(screenUv.x * aspect, screenUv.y);

    // Compute wave slopes via finite differences for realistic refraction & shimmer
    float eps = 0.003;
    float h0 = waterWaveHeight(waveCoord, u_time);
    float hx = waterWaveHeight(waveCoord + vec2(eps, 0.0), u_time);
    float hy = waterWaveHeight(waveCoord + vec2(0.0, eps), u_time);
    vec2 waveGrad = vec2(hx - h0, hy - h0) / eps;

    // Subtle natural wave displacement (~9-12px equivalent at 1440p)
    vec2 flowOffset = waveGrad * 0.00028 * regionStrength;

    // Interactive expanding cursor ripples
    vec2 rippleOffset = vec2(0.0);
    float rippleHighlight = 0.0;

    for (int i = 0; i < ${MAX_RIPPLES}; i++) {
      vec3 rp = u_ripples[i];
      if (rp.z >= 0.0 && rp.z < 2.2) {
        vec2 delta = (screenUv - rp.xy) * vec2(aspect, 1.0);
        float dist = length(delta);
        float radius = rp.z * 0.34;
        float ringDist = dist - radius;
        float envelope = exp(-ringDist * ringDist * 420.0) * exp(-rp.z * 1.45);
        float ringWave = sin(ringDist * 85.0);
        vec2 dir = dist > 0.0001 ? delta / dist : vec2(0.0);

        float rippleWeight = mix(0.35, 1.0, waterScore);
        rippleOffset += dir * ringWave * envelope * 0.0065 * rippleWeight;
        rippleHighlight += max(0.0, ringWave) * envelope * 0.18 * rippleWeight;
      }
    }

    vec2 finalUv = clamp(baseUv + flowOffset + rippleOffset, 0.001, 0.999);
    vec4 color = texture2D(u_image, finalUv);

    // Soft animated sunlight shimmer over water surface
    vec3 normal = normalize(vec3(-waveGrad.x * 0.028 * waterScore, -waveGrad.y * 0.028 * waterScore, 1.0));
    vec3 sunDir = normalize(vec3(0.35 + 0.12 * sin(u_time * 0.35), -0.45 + 0.08 * cos(u_time * 0.25), 0.82));
    float spec = pow(max(0.0, dot(normal, sunDir)), 20.0);

    vec3 shimmerTint = vec3(0.85, 0.98, 0.95);
    color.rgb += shimmerTint * (spec * 0.16 * waterScore + rippleHighlight);

    gl_FragColor = vec4(color.rgb, 1.0);
  }
`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.warn('WebGL shader error:', gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

const WaterRippleCanvas = forwardRef(function WaterRippleCanvas(
  { src, alt, reducedMotion = false, maxDpr = 2, className = '' },
  ref
) {
  const canvasRef = useRef(null);
  const ripplesRef = useRef(
    Array.from({ length: MAX_RIPPLES }, () => ({ x: 0.5, y: 0.5, start: -10 }))
  );
  const rippleIndexRef = useRef(0);
  const lastSpawnRef = useRef({ time: 0, x: -1, y: -1 });
  const [useFallbackSvg, setUseFallbackSvg] = useState(false);
  const [textureReady, setTextureReady] = useState(false);

  useImperativeHandle(ref, () => ({
    spawnRipple(normX, normY) {
      const now = performance.now() / 1000;
      const last = lastSpawnRef.current;
      const moved = Math.hypot(normX - last.x, normY - last.y);
      if (now - last.time < 0.065 && moved < 0.02) return;

      const idx = rippleIndexRef.current % MAX_RIPPLES;
      ripplesRef.current[idx] = { x: normX, y: normY, start: now };
      rippleIndexRef.current += 1;
      lastSpawnRef.current = { time: now, x: normX, y: normY };
    },
  }));

  useEffect(() => {
    if (reducedMotion) return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const gl =
      canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' }) ||
      canvas.getContext('experimental-webgl');

    if (!gl) {
      setUseFallbackSvg(true);
      return undefined;
    }

    const vertShader = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SOURCE);
    const fragShader = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SOURCE);
    if (!vertShader || !fragShader) {
      setUseFallbackSvg(true);
      return undefined;
    }

    const program = gl.createProgram();
    gl.attachShader(program, vertShader);
    gl.attachShader(program, fragShader);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setUseFallbackSvg(true);
      return undefined;
    }

    gl.useProgram(program);

    // Full-screen quad
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uResolution = gl.getUniformLocation(program, 'u_resolution');
    const uImageSize = gl.getUniformLocation(program, 'u_imageSize');
    const uTime = gl.getUniformLocation(program, 'u_time');
    const uRipples = gl.getUniformLocation(program, 'u_ripples');

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    let disposed = false;
    let rafId = 0;
    let imgWidth = 1920;
    let imgHeight = 1080;
    let isLoaded = false;

    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      const w = Math.max(1, Math.floor(parent.clientWidth * dpr));
      const h = Math.max(1, Math.floor(parent.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    resizeCanvas();
    const ro = new ResizeObserver(resizeCanvas);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (disposed) return;
      imgWidth = img.naturalWidth || 1920;
      imgHeight = img.naturalHeight || 1080;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      isLoaded = true;
      setTextureReady(true);
    };
    img.onerror = () => {
      if (!disposed) setUseFallbackSvg(true);
    };
    img.src = src;

    const startMs = performance.now();
    const rippleUniformArray = new Float32Array(MAX_RIPPLES * 3);

    const renderFrame = (nowMs) => {
      if (disposed) return;
      if (isLoaded) {
        const elapsed = (nowMs - startMs) / 1000;
        const nowSec = nowMs / 1000;

        for (let i = 0; i < MAX_RIPPLES; i++) {
          const r = ripplesRef.current[i];
          const age = r.start > 0 ? nowSec - r.start : -1.0;
          rippleUniformArray[i * 3] = r.x;
          rippleUniformArray[i * 3 + 1] = r.y;
          rippleUniformArray[i * 3 + 2] = age >= 0 && age < 2.2 ? age : -1.0;
        }

        gl.uniform2f(uResolution, canvas.width, canvas.height);
        gl.uniform2f(uImageSize, imgWidth, imgHeight);
        gl.uniform1f(uTime, elapsed);
        gl.uniform3fv(uRipples, rippleUniformArray);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertShader);
      gl.deleteShader(fragShader);
    };
  }, [src, reducedMotion, maxDpr]);

  if (reducedMotion || useFallbackSvg) {
    return (
      <div className={`relative h-full w-full overflow-hidden ${className}`}>
        {!reducedMotion && (
          <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
            <defs>
              <filter id="hero-water-turbulence">
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.012 0.025"
                  numOctaves="2"
                  seed="3"
                >
                  <animate
                    attributeName="baseFrequency"
                    dur="16s"
                    values="0.012 0.025;0.018 0.032;0.012 0.025"
                    repeatCount="indefinite"
                  />
                </feTurbulence>
                <feDisplacementMap in="SourceGraphic" scale="10" />
              </filter>
            </defs>
          </svg>
        )}
        <img
          src={src}
          alt={alt}
          crossOrigin="anonymous"
          style={
            reducedMotion
              ? undefined
              : { filter: 'url(#hero-water-turbulence)' }
          }
          className="h-full w-full object-cover scale-105 select-none"
          draggable={false}
        />
      </div>
    );
  }

  return (
    <div className={`relative h-full w-full overflow-hidden ${className}`}>
      {/* Static image shown underneath until WebGL texture uploads */}
      {!textureReady && (
        <img
          src={src}
          alt={alt}
          crossOrigin="anonymous"
          className="absolute inset-0 h-full w-full scale-[1.01] object-cover select-none"
          draggable={false}
        />
      )}
      <canvas
        ref={canvasRef}
        aria-label={alt}
        className="block h-full w-full scale-[1.01] will-change-transform"
      />
    </div>
  );
});

export default WaterRippleCanvas;
