import * as THREE from "three";
import { makeParticleField } from "../shared";
import { disposeSubtree, type SceneBuilder } from "./shared-types";

/**
 * NETWORK — a node-link graph: glowing hubs joined by faint lines,
 * with a few nodes pulsing. Reads like APIs, services and pipelines.
 */
export const buildNetwork: SceneBuilder = ({ isSmall, palette, intensity }) => {
  const root = new THREE.Group();

  const nodeCount = isSmall ? 34 : 58;
  const colorA = new THREE.Color(palette.a);
  const colorB = new THREE.Color(palette.b);
  const colorC = new THREE.Color(palette.c);

  /* ---------- nodes ---------- */
  const positions: THREE.Vector3[] = [];
  const geo = new THREE.SphereGeometry(1, 12, 12);
  const meshes: THREE.Mesh[] = [];
  const baseSizes: number[] = [];

  for (let i = 0; i < nodeCount; i++) {
    const r = 1.4 + Math.random() * 2.4;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const pos = new THREE.Vector3(
      r * Math.sin(phi) * Math.cos(theta),
      r * Math.sin(phi) * Math.sin(theta) * 0.85,
      r * Math.cos(phi)
    );
    positions.push(pos);

    const isHub = i % 7 === 0;
    const size = (isHub ? 0.16 : 0.06) + Math.random() * 0.03;
    baseSizes.push(size);

    const mat = new THREE.MeshBasicMaterial({
      color: isHub ? colorB : i % 3 === 0 ? colorC : colorA,
      transparent: true,
      opacity: isHub ? 1 : 0.85,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(pos);
    mesh.scale.setScalar(size);
    mesh.userData.phase = Math.random() * Math.PI * 2;
    mesh.userData.isHub = isHub;
    root.add(mesh);
    meshes.push(mesh);
  }

  /* ---------- connections ---------- */
  const linePositions: number[] = [];
  const lineColors: number[] = [];
  const MAX_DIST = 2.15;

  for (let i = 0; i < positions.length; i++) {
    for (let j = i + 1; j < positions.length; j++) {
      const d = positions[i].distanceTo(positions[j]);
      if (d < MAX_DIST) {
        linePositions.push(
          positions[i].x, positions[i].y, positions[i].z,
          positions[j].x, positions[j].y, positions[j].z
        );
        const c = colorA.clone().lerp(colorB, 1 - d / MAX_DIST);
        lineColors.push(c.r, c.g, c.b, c.r, c.g, c.b);
      }
    }
  }

  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(linePositions, 3));
  lineGeo.setAttribute("color", new THREE.Float32BufferAttribute(lineColors, 3));
  const lineMat = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.22,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const lines = new THREE.LineSegments(lineGeo, lineMat);
  root.add(lines);

  /* ---------- dust ---------- */
  const dust = makeParticleField(palette, isSmall ? 160 : 380, [5, 10]);
  root.add(dust.points);

  const update = (t: number, mouse: THREE.Vector2, speed: number) => {
    const spin = speed * intensity;
    dust.mat.uniforms.uTime.value = t;

    meshes.forEach((m) => {
      const phase = m.userData.phase as number;
      const base = baseSizes[meshes.indexOf(m)];
      const pulse = 1 + Math.sin(t * 1.4 + phase) * 0.28;
      m.scale.setScalar(base * pulse);
      if (m.userData.isHub) {
        (m.material as THREE.MeshBasicMaterial).opacity =
          0.65 + 0.35 * Math.sin(t * 1.2 + phase);
      }
    });

    root.rotation.y = t * 0.11 * spin + mouse.x * 0.25;
    root.rotation.x = mouse.y * 0.16;
    dust.points.rotation.y = -t * 0.012 * spin;
  };

  const dispose = () => {
    geo.dispose();
    meshes.forEach((m) => (m.material as THREE.Material).dispose());
    lineGeo.dispose();
    lineMat.dispose();
    disposeSubtree(dust.points);
    dust.geo.dispose();
    dust.mat.dispose();
  };

  return { root, update, dispose };
};
