import { useEffect, useRef, useState } from 'react';

const VERTEX_SHADER_SOURCE = `
  attribute vec2 a_position;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const SHARED_GLSL_PREAMBLE = `
  precision highp float;

  uniform vec2 u_resolution;
  uniform float u_time;
  uniform vec2 u_pointer;
  uniform float u_pointerIntensity;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float valueNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);

    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));

    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);

    for (int i = 0; i < 6; i++) {
      value += amplitude * valueNoise(p);
      p = rot * p * 2.03 + vec2(17.1, 31.7);
      amplitude *= 0.5;
    }

    return value;
  }

  float domainWarp(vec2 p, float t) {
    vec2 q = vec2(
      fbm(p + vec2(0.0, 0.0) + t * 0.14),
      fbm(p + vec2(5.2, 1.3) - t * 0.11)
    );

    vec2 r = vec2(
      fbm(p + 2.2 * q + vec2(1.7, 9.2) + t * 0.18),
      fbm(p + 2.2 * q + vec2(8.3, 2.8) - t * 0.15)
    );

    return fbm(p + 2.0 * r);
  }
`;

const HALFTONE_FRAGMENT_SHADER = `
  ${SHARED_GLSL_PREAMBLE}

  void main() {
    vec2 fragCoord = gl_FragCoord.xy;
    float latticeScale = 34.0;
    float cellPixels = u_resolution.y / latticeScale;

    // Floor to a 34-cell vertical lattice with square cells
    vec2 gridCoord = fragCoord / cellPixels;
    vec2 cellIndex = floor(gridCoord);
    vec2 cellLocal = fract(gridCoord) - 0.5;

    // Sample once at each CELL CENTRE
    vec2 cellCenter = (cellIndex + 0.5) / latticeScale;

    float warped = domainWarp(cellCenter * 1.55 + vec2(0.8, 0.4), u_time);
    float baseField = fbm(cellCenter * 2.1 + vec2(warped * 1.35, -warped * 1.1) + u_time * 0.04);
    float field = mix(baseField, warped, 0.62);

    // Pointer influence evaluated at the cell centre
    vec2 pointerGrid = (u_pointer * u_resolution) / cellPixels;
    vec2 pointerCenter = (floor(pointerGrid) + 0.5) / latticeScale;
    float distToPointer = length(cellCenter - pointerCenter);

    float cursorLift = u_pointerIntensity * exp(-distToPointer * distToPointer * 12.0) * 0.34;
    float modulated = clamp(field + cursorLift + u_pointerIntensity * 0.05 * field, 0.0, 1.0);

    // Map cell field to dot radius for the whole cell
    float radius = smoothstep(0.26, 0.80, modulated) * 0.52;
    float aa = max(1.25 / cellPixels, 0.02);
    float dotMask = 1.0 - smoothstep(radius - aa, radius + aa, length(cellLocal));

    vec3 ground = vec3(0.03137, 0.03529, 0.05098);     // #08090D
    vec3 deepShadow = vec3(0.03137, 0.03922, 0.05098); // #080A0D
    vec3 dotLight = vec3(0.85882, 0.87843, 0.92157);   // #DBE0EB

    // Balanced dot brightness: visible halftone texture without overpowering cards
    float idleOpacity = 0.34;
    float hoverBoost = u_pointerIntensity * exp(-distToPointer * distToPointer * 10.0) * 0.30;
    float dotAlpha = dotMask * clamp(idleOpacity + hoverBoost, 0.0, 0.66);

    vec3 bg = mix(ground, deepShadow, smoothstep(0.0, 1.0, cellCenter.y));
    vec3 color = mix(bg, dotLight, dotAlpha);

    gl_FragColor = vec4(color, 1.0);
  }
`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl, vertexSource, fragmentSource) {
  const vertexShader = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
  const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  if (!vertexShader || !fragmentShader) return null;

  const program = gl.createProgram();
  if (!program) return null;

  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);

  gl.deleteShader(vertexShader);
  gl.deleteShader(fragmentShader);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  return program;
}

export const HalftoneBackground = () => {
  const canvasRef = useRef(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const gl =
      canvas.getContext('webgl', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'high-performance',
      }) ||
      canvas.getContext('experimental-webgl', {
        alpha: false,
        antialias: false,
      });

    if (!gl) {
      setWebglFailed(true);
      return undefined;
    }

    const program = createProgram(
      gl,
      VERTEX_SHADER_SOURCE,
      HALFTONE_FRAGMENT_SHADER
    );
    if (!program) {
      setWebglFailed(true);
      return undefined;
    }

    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const positionLoc = gl.getAttribLocation(program, 'a_position');
    const resolutionLoc = gl.getUniformLocation(program, 'u_resolution');
    const timeLoc = gl.getUniformLocation(program, 'u_time');
    const pointerLoc = gl.getUniformLocation(program, 'u_pointer');
    const pointerIntensityLoc = gl.getUniformLocation(
      program,
      'u_pointerIntensity'
    );

    const pointer = {
      x: 0.5,
      y: 0.5,
      targetIntensity: 0,
      intensity: 0,
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.floor(window.innerWidth * dpr);
      const height = Math.floor(window.innerHeight * dpr);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
    };

    const drawFrame = (elapsedSeconds) => {
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
      gl.enableVertexAttribArray(positionLoc);
      gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0);

      gl.uniform2f(resolutionLoc, canvas.width, canvas.height);
      gl.uniform1f(timeLoc, elapsedSeconds);
      gl.uniform2f(pointerLoc, pointer.x, pointer.y);
      gl.uniform1f(pointerIntensityLoc, pointer.intensity);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafId = null;
    const startTime = performance.now();
    let lastFrameTime = startTime;

    const renderLoop = (now) => {
      const dt = Math.min((now - lastFrameTime) / 1000, 0.1);
      lastFrameTime = now;

      // Smoothly approach target pointer intensity and slowly relax when idle
      pointer.intensity += (pointer.targetIntensity - pointer.intensity) * Math.min(dt * 5.0, 1.0);
      pointer.targetIntensity = Math.max(0, pointer.targetIntensity - dt * 0.45);

      resize();
      drawFrame((now - startTime) / 1000);
      rafId = window.requestAnimationFrame(renderLoop);
    };

    const handlePointerMove = (e) => {
      pointer.x = e.clientX / Math.max(window.innerWidth, 1);
      pointer.y = 1.0 - e.clientY / Math.max(window.innerHeight, 1);
      pointer.targetIntensity = 1.0;
    };

    const handlePointerLeave = () => {
      pointer.targetIntensity = 0.0;
    };

    const handleResize = () => {
      resize();
      if (motionQuery.matches) {
        drawFrame(2.5);
      }
    };

    const handleMotionChange = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (motionQuery.matches) {
        pointer.intensity = 0;
        resize();
        drawFrame(2.5);
      } else {
        lastFrameTime = performance.now();
        rafId = window.requestAnimationFrame(renderLoop);
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);
    window.addEventListener('blur', handlePointerLeave);
    window.addEventListener('resize', handleResize);
    motionQuery.addEventListener('change', handleMotionChange);

    resize();
    if (motionQuery.matches) {
      drawFrame(2.5);
    } else {
      rafId = window.requestAnimationFrame(renderLoop);
    }

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('blur', handlePointerLeave);
      window.removeEventListener('resize', handleResize);
      motionQuery.removeEventListener('change', handleMotionChange);
      gl.deleteBuffer(positionBuffer);
      gl.deleteProgram(program);
    };
  }, []);

  return (
    <>
      <div
        aria-hidden="true"
        className={`fixed inset-0 z-0 bg-[#08090D] nothing-dot-grid transition-opacity ${
          webglFailed ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      />
      {!webglFailed && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="fixed inset-0 z-0 w-full h-full pointer-events-none"
        />
      )}
    </>
  );
};
