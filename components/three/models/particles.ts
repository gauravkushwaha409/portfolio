import * as THREE from "three";
import { makeParticleField } from "../shared";
import { disposeSubtree, type SceneBuilder } from "./shared-types";

/**
 * PARTICLES — a dense spiral galaxy of points with a bright core
 * and slow orbital rotation. Reads like scale + data in motion.
 */
export const buildParticles: SceneBuilder = ({ isSmall, palette, intensity }) => {
  const root = new THREE.Group();

  const count = isSmall ? 1400 : 3200;
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);
  const radiuses = new Float32Array(count);

  const ARMS = 3;
  const SPREAD = 0.42;

  for (let i = 0; i < count; i++) {
    const branch = (i % ARMS) / ARMS;
    const radius = Math.pow(Math.random(), 0.65) * 4.6 + 0.4;
    const spinAngle = radius * 1.15 + branch * Math.PI * 2;

    const jitterX = (Math.random() - 0.5) * SPREAD * (radius * 0.5 + 0.4);
    const jitterY = (Math.random() - 0.5) * SPREAD * 0.9;
    const jitterZ = (Math.random() - 0.5) * SPREAD * (radius * 0.5 + 0.4);

    positions[i * 3] = Math.cos(spinAngle) * radius + jitterX;
    positions[i * 3 + 1] = jitterY * 0.9;
    positions[i * 3 + 2] = Math.sin(spinAngle) * radius + jitterZ;

    sizes[i] = Math.random() * 2.4 + 0.4;
    phases[i] = Math.random() * Math.PI * 2;
    radiuses[i] = radius;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
  geo.setAttribute("aRadius", new THREE.BufferAttribute(radiuses, 1));

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color(palette.a) },
      uColorB: { value: new THREE.Color(palette.b) },
      uColorC: { value: new THREE.Color(palette.c) },
    },
    vertexShader: /* glsl */ `
      attribute float aSize;
      attribute float aPhase;
      attribute float aRadius;
      uniform float uTime;
      varying float vAlpha;
      varying float vMix;
      varying float vRadius;

      void main() {
        vec3 pos = position;

        // slow differential rotation (inner orbits faster)
        float angle = uTime * (0.35 / (aRadius + 0.9));
        float c = cos(angle);
        float s = sin(angle);
        pos.xz = mat2(c, -s, s, c) * pos.xz;

        // gentle vertical breathing
        pos.y += sin(uTime * 0.5 + aPhase) * 0.12;

        vec4 mv = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = aSize * (95.0 / -mv.z);

        vAlpha = 0.16 + 0.5 * (0.5 + 0.5 * sin(uTime * 0.9 + aPhase));
        vMix = smoothstep(0.0, 5.0, aRadius);
        vRadius = aRadius;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform vec3 uColorC;
      varying float vAlpha;
      varying float vMix;
      varying float vRadius;

      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float d = length(c);
        if (d > 0.5) discard;
        float a = smoothstep(0.5, 0.04, d) * vAlpha;

        vec3 col = mix(uColorA, uColorB, vMix);
        col = mix(col, uColorC, smoothstep(3.2, 4.8, vRadius) * 0.6);

        // subtle core warmth — was blowing out additively
        col += vec3(0.18) * (1.0 - smoothstep(0.0, 1.1, vRadius));

        gl_FragColor = vec4(col * 0.85, a * 0.85);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const galaxy = new THREE.Points(geo, mat);
  galaxy.rotation.x = -0.42;
  root.add(galaxy);

  /* bright nucleus */
  const coreGeo = new THREE.SphereGeometry(0.1, 20, 20);
  const coreMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(palette.b),
    transparent: true,
    opacity: 0.55,
  });
  const core = new THREE.Mesh(coreGeo, coreMat);
  galaxy.add(core);

  const dust = makeParticleField(palette, isSmall ? 180 : 420, [5.5, 10]);
  root.add(dust.points);

  const update = (t: number, mouse: THREE.Vector2, speed: number) => {
    const spin = speed * intensity;
    mat.uniforms.uTime.value = t;
    dust.mat.uniforms.uTime.value = t;

    // tilt reacts to the pointer
    galaxy.rotation.x = -0.42 + mouse.y * 0.22;
    root.rotation.y = mouse.x * 0.18;
    root.rotation.z = t * 0.02 * spin;

    const pulse = 1 + Math.sin(t * 1.6) * 0.12;
    core.scale.setScalar(pulse);
    coreMat.opacity = 0.4 + 0.15 * Math.sin(t * 1.6);

    dust.points.rotation.y = -t * 0.01 * spin;
  };

  const dispose = () => {
    geo.dispose();
    mat.dispose();
    coreGeo.dispose();
    coreMat.dispose();
    disposeSubtree(dust.points);
    dust.geo.dispose();
    dust.mat.dispose();
  };

  return { root, update, dispose };
};
