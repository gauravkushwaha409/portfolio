"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * HeroScene — a full-bleed WebGL scene:
 *  • a "living" torus knot rendered with a custom fresnel + iridescent gradient shader
 *  • a soft particle field for depth
 *  • mouse parallax (damped) and scroll-driven fade
 *  • pauses rendering when offscreen, disposes everything on unmount
 */
export default function HeroScene() {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = mount.clientWidth || window.innerWidth;
    let height = mount.clientHeight || window.innerHeight;

    // ---------- renderer ----------
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    const isSmall = window.matchMedia("(max-width: 768px)").matches;
    const dpr = () => Math.min(window.devicePixelRatio, isSmall ? 1.5 : 2);

    renderer.setPixelRatio(dpr());
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.display = "block";

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x05060a, 0.05);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.15, 8.6);

    const group = new THREE.Group();
    scene.add(group);

    // ---------- torus knot with custom shader ----------
    const knotGeometry = new THREE.TorusKnotGeometry(
      1.55,
      0.46,
      isSmall ? 200 : 320,
      isSmall ? 28 : 44,
      2,
      3
    );

    const knotMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uColorA: { value: new THREE.Color("#4f46e5") },
        uColorB: { value: new THREE.Color("#22d3ee") },
        uColorC: { value: new THREE.Color("#f472b6") },
      },
      vertexShader: /* glsl */ `
        uniform float uTime;
        uniform vec2 uMouse;
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        varying vec3 vWorldPos;

        void main() {
          // organic wobble so the knot feels alive
          vec3 pos = position;
          float wobble = sin(pos.x * 2.2 + uTime * 0.9) * cos(pos.y * 1.7 + uTime * 0.7);
          pos += normal * wobble * 0.07;

          vec4 worldPos = modelMatrix * vec4(pos, 1.0);
          vWorldPos = worldPos.xyz;
          vNormal = normalize(normalMatrix * normal);

          vec4 mv = viewMatrix * worldPos;
          vViewPosition = -mv.xyz;

          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform vec2 uMouse;
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        uniform vec3 uColorC;

        varying vec3 vNormal;
        varying vec3 vViewPosition;
        varying vec3 vWorldPos;

        void main() {
          vec3 normal = normalize(vNormal);
          vec3 viewDir = normalize(vViewPosition);

          // fresnel rim glow
          float fresnel = pow(1.0 - clamp(dot(normal, viewDir), 0.0, 1.0), 2.4);

          // flowing gradient along the knot
          float flow = vWorldPos.y * 0.32 + vWorldPos.x * 0.12 + uTime * 0.22;
          vec3 grad = mix(uColorA, uColorB, smoothstep(-1.2, 1.2, sin(flow) ));
          grad = mix(grad, uColorC, 0.32 + 0.32 * sin(flow * 1.6 + uTime * 0.35));

          // fake studio light
          vec3 lightDir = normalize(vec3(1.2, 1.6, 1.4));
          float diffuse = clamp(dot(normal, lightDir), 0.0, 1.0);
          float spec = pow(clamp(dot(reflect(-lightDir, normal), viewDir), 0.0, 1.0), 40.0);

          vec3 base = vec3(0.025, 0.03, 0.06);
          vec3 color = base + grad * diffuse * 0.85 + grad * fresnel * 1.35 + vec3(1.0) * spec * 0.55;

          // depth fade for a dreamy far side
          color *= 0.55 + 0.45 * smoothstep(-6.0, 2.0, vWorldPos.z);

          float alpha = clamp(0.42 + fresnel * 0.85 + diffuse * 0.35, 0.0, 1.0);
          gl_FragColor = vec4(color, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const knot = new THREE.Mesh(knotGeometry, knotMaterial);
    knot.rotation.set(0.4, 0.2, 0);
    group.add(knot);

    // wireframe echo shell around the knot
    const shellGeometry = new THREE.IcosahedronGeometry(2.9, 1);
    const shellMaterial = new THREE.MeshBasicMaterial({
      color: 0x6366f1,
      wireframe: true,
      transparent: true,
      opacity: 0.07,
    });
    const shell = new THREE.Mesh(shellGeometry, shellMaterial);
    group.add(shell);

    // ---------- particle field ----------
    const particleCount = isSmall ? 650 : 1400;
    const positions = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);
    const phases = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      const r = 4.5 + Math.random() * 9;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.72;
      positions[i * 3 + 2] = r * Math.cos(phi);
      sizes[i] = Math.random() * 2.2 + 0.4;
      phases[i] = Math.random() * Math.PI * 2;
    }

    const pointGeometry = new THREE.BufferGeometry();
    pointGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );
    pointGeometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    pointGeometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));

    const pointMaterial = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: /* glsl */ `
        attribute float aSize;
        attribute float aPhase;
        uniform float uTime;
        varying float vAlpha;

        void main() {
          vec3 pos = position;
          pos.y += sin(uTime * 0.35 + aPhase) * 0.24;
          pos.x += cos(uTime * 0.22 + aPhase * 1.7) * 0.18;

          vec4 mv = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = aSize * (140.0 / -mv.z);
          vAlpha = 0.25 + 0.55 * (0.5 + 0.5 * sin(uTime * 0.8 + aPhase));
        }
      `,
      fragmentShader: /* glsl */ `
        varying float vAlpha;
        void main() {
          vec2 c = gl_PointCoord - 0.5;
          float d = length(c);
          if (d > 0.5) discard;
          float a = smoothstep(0.5, 0.05, d) * vAlpha;
          gl_FragColor = vec4(vec3(0.72, 0.76, 1.0), a);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(pointGeometry, pointMaterial);
    group.add(points);

    // ---------- interaction ----------
    const targetMouse = new THREE.Vector2(0, 0);
    const currentMouse = new THREE.Vector2(0, 0);
    let targetScroll = 0;
    let currentScroll = 0;

    const onMouseMove = (e: PointerEvent) => {
      targetMouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      targetMouse.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const onScroll = () => {
      targetScroll = Math.min(
        window.scrollY / Math.max(window.innerHeight, 1),
        1
      );
    };
    window.addEventListener("pointermove", onMouseMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });

    // ---------- resize ----------
    const onResize = () => {
      width = mount.clientWidth || window.innerWidth;
      height = mount.clientHeight || window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      renderer.setPixelRatio(dpr());
    };
    window.addEventListener("resize", onResize);

    // ---------- visibility ----------
    let isVisible = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.02 }
    );
    io.observe(mount);

    // ---------- animation loop ----------
    const clock = new THREE.Clock();
    let raf = 0;
    let disposed = false;

    const tick = () => {
      if (disposed) return;
      raf = requestAnimationFrame(tick);
      if (!isVisible) return;

      const t = clock.getElapsedTime();

      currentMouse.lerp(targetMouse, 0.045);
      currentScroll += (targetScroll - currentScroll) * 0.06;

      knotMaterial.uniforms.uTime.value = t;
      knotMaterial.uniforms.uMouse.value.copy(currentMouse);
      pointMaterial.uniforms.uTime.value = t;

      const speed = prefersReduced ? 0.05 : 1;
      knot.rotation.y += 0.0032 * speed;
      knot.rotation.x = 0.38 + Math.sin(t * 0.32) * 0.16 + currentMouse.y * 0.22;
      knot.position.x = currentMouse.x * 0.35;
      knot.position.y = -currentMouse.y * 0.22 - currentScroll * 1.2;

      shell.rotation.y -= 0.0016 * speed;
      shell.rotation.x += 0.0009 * speed;
      shell.scale.setScalar(1 + Math.sin(t * 0.6) * 0.02);

      points.rotation.y = t * 0.018 * speed + currentMouse.x * 0.08;
      points.rotation.x = -currentMouse.y * 0.05;

      group.rotation.z = currentMouse.x * 0.06;
      camera.position.z = 8.6 + currentScroll * 1.6;

      renderer.render(scene, camera);
    };
    tick();

    // ---------- cleanup ----------
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("pointermove", onMouseMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      knotGeometry.dispose();
      knotMaterial.dispose();
      shellGeometry.dispose();
      shellMaterial.dispose();
      pointGeometry.dispose();
      pointMaterial.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0"
    />
  );
}
