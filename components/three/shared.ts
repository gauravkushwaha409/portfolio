import * as THREE from "three";

export type Palette = { a: string; b: string; c: string };

export const DEFAULT_PALETTE: Palette = {
  a: "#4f46e5",
  b: "#22d3ee",
  c: "#f472b6",
};

export function paletteOf(p?: Partial<Palette>): Palette {
  return { ...DEFAULT_PALETTE, ...(p || {}) };
}

/* ------------------------------------------------------------------ */
/*  Fresnel + flowing-gradient shader used by several models          */
/* ------------------------------------------------------------------ */
export const gradientShader = {
  vertex: /* glsl */ `
    uniform float uTime;

    varying vec3 vNormal;
    varying vec3 vViewPosition;
    varying vec3 vWorldPos;

    void main() {
      vec3 pos = position;
      float wobble = sin(pos.x * 2.2 + uTime * 0.9) * cos(pos.y * 1.7 + uTime * 0.7);
      pos += normal * wobble * 0.06;

      vec4 worldPos = modelMatrix * vec4(pos, 1.0);
      vWorldPos = worldPos.xyz;
      vNormal = normalize(normalMatrix * normal);

      vec4 mv = viewMatrix * worldPos;
      vViewPosition = -mv.xyz;

      gl_Position = projectionMatrix * mv;
    }
  `,
  fragment: /* glsl */ `
    uniform float uTime;
    uniform vec3 uColorA;
    uniform vec3 uColorB;
    uniform vec3 uColorC;
    uniform float uAlpha;

    varying vec3 vNormal;
    varying vec3 vViewPosition;
    varying vec3 vWorldPos;

    void main() {
      vec3 normal = normalize(vNormal);
      vec3 viewDir = normalize(vViewPosition);

      float fresnel = pow(1.0 - clamp(dot(normal, viewDir), 0.0, 1.0), 2.2);

      float flow = vWorldPos.y * 0.32 + vWorldPos.x * 0.12 + uTime * 0.22;
      vec3 grad = mix(uColorA, uColorB, smoothstep(-1.2, 1.2, sin(flow)));
      grad = mix(grad, uColorC, 0.32 + 0.32 * sin(flow * 1.6 + uTime * 0.35));

      vec3 lightDir = normalize(vec3(1.2, 1.6, 1.4));
      float diffuse = clamp(dot(normal, lightDir), 0.0, 1.0);

      vec3 base = vec3(0.02, 0.025, 0.05);
      vec3 color = base + grad * diffuse * 0.7 + grad * fresnel * 1.4;

      float alpha = clamp((0.35 + fresnel * 0.9 + diffuse * 0.3) * uAlpha, 0.0, 1.0);
      gl_FragColor = vec4(color, alpha);
    }
  `,
};

export function makeGradientMaterial(p: Palette, alpha = 1) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color(p.a) },
      uColorB: { value: new THREE.Color(p.b) },
      uColorC: { value: new THREE.Color(p.c) },
      uAlpha: { value: alpha },
    },
    vertexShader: gradientShader.vertex,
    fragmentShader: gradientShader.fragment,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

/* ------------------------------------------------------------------ */
/*  Shared particle field (positions on a sphere shell)               */
/* ------------------------------------------------------------------ */
export function makeParticleField(p: Palette, count: number, radius: [number, number]) {
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const r = radius[0] + Math.random() * (radius[1] - radius[0]);
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.75;
    positions[i * 3 + 2] = r * Math.cos(phi);
    sizes[i] = Math.random() * 2.1 + 0.35;
    phases[i] = Math.random() * Math.PI * 2;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));

  const colorB = new THREE.Color(p.b);
  const colorA = new THREE.Color(p.a);

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColorA: { value: colorA },
      uColorB: { value: colorB },
    },
    vertexShader: /* glsl */ `
      attribute float aSize;
      attribute float aPhase;
      uniform float uTime;
      varying float vAlpha;
      varying float vMix;

      void main() {
        vec3 pos = position;
        pos.y += sin(uTime * 0.35 + aPhase) * 0.22;
        pos.x += cos(uTime * 0.22 + aPhase * 1.7) * 0.16;

        vec4 mv = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = aSize * (140.0 / -mv.z);
        vAlpha = 0.22 + 0.55 * (0.5 + 0.5 * sin(uTime * 0.8 + aPhase));
        vMix = 0.5 + 0.5 * sin(uTime * 0.3 + aPhase * 0.7);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      varying float vAlpha;
      varying float vMix;

      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float d = length(c);
        if (d > 0.5) discard;
        float a = smoothstep(0.5, 0.05, d) * vAlpha;
        gl_FragColor = vec4(mix(uColorA, uColorB, vMix) * 1.5, a);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(geo, mat);
  return { points, geo, mat };
}
