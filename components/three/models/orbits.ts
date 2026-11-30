import * as THREE from "three";
import { makeGradientMaterial, makeParticleField } from "../shared";
import { disposeSubtree, type SceneBuilder } from "./shared-types";

/**
 * ORBITS — concentric rings tilted on different axes orbiting a
 * faceted icosahedron core, with small satellites riding the rings.
 * Reads like infrastructure: surfaces orbiting a central service.
 */
export const buildOrbits: SceneBuilder = ({ isSmall, palette, intensity }) => {
  const root = new THREE.Group();
  const ringGroup = new THREE.Group();
  root.add(ringGroup);

  /* ---------- core ---------- */
  const coreMat = makeGradientMaterial(palette, 1);
  const coreGeo = new THREE.IcosahedronGeometry(1.05, isSmall ? 2 : 3);
  const core = new THREE.Mesh(coreGeo, coreMat);
  root.add(core);

  /* ---------- wireframe halo ---------- */
  const haloGeo = new THREE.IcosahedronGeometry(1.75, 1);
  const haloMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(palette.b),
    wireframe: true,
    transparent: true,
    opacity: 0.08,
  });
  const halo = new THREE.Mesh(haloGeo, haloMat);
  root.add(halo);

  /* ---------- rings ---------- */
  const ringDefs = [
    { radius: 2.35, tube: 0.012, tilt: [0.9, 0.2, 0.15], speed: 0.22, color: palette.a },
    { radius: 3.0, tube: 0.01, tilt: [-0.7, 0.5, 0.4], speed: -0.16, color: palette.b },
    { radius: 3.6, tube: 0.008, tilt: [0.35, 1.1, -0.25], speed: 0.1, color: palette.c },
  ];

  const satellites: {
    mesh: THREE.Mesh;
    radius: number;
    speed: number;
    phase: number;
    tilt: THREE.Euler;
  }[] = [];

  const ringObjs: THREE.Mesh[] = [];
  const satGeo = new THREE.SphereGeometry(0.075, 16, 16);

  ringDefs.forEach((def, i) => {
    const geo = new THREE.TorusGeometry(def.radius, def.tube, 8, isSmall ? 90 : 160);
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(def.color),
      transparent: true,
      opacity: 0.5,
    });
    const ring = new THREE.Mesh(geo, mat);
    ring.rotation.set(def.tilt[0], def.tilt[1], def.tilt[2]);
    ring.userData.speed = def.speed;
    ringGroup.add(ring);
    ringObjs.push(ring);

    // two satellites per ring
    for (let s = 0; s < 2; s++) {
      const satMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(s === 0 ? def.color : palette.c),
      });
      const sat = new THREE.Mesh(satGeo, satMat);
      const mount = new THREE.Object3D();
      mount.rotation.copy(ring.rotation);
      mount.add(sat);
      sat.position.x = def.radius;
      root.add(mount);
      satellites.push({
        mesh: mount as unknown as THREE.Mesh,
        radius: def.radius,
        speed: def.speed * 2.4,
        phase: Math.PI * (s + i * 0.35),
        tilt: new THREE.Euler().copy(ring.rotation),
      });
    }
  });

  /* ---------- dust ---------- */
  const dust = makeParticleField(palette, isSmall ? 220 : 500, [4.2, 9]);
  root.add(dust.points);

  const update = (
    t: number,
    mouse: THREE.Vector2,
    speed: number
  ) => {
    const spin = speed * intensity;
    coreMat.uniforms.uTime.value = t;
    dust.mat.uniforms.uTime.value = t;

    core.rotation.y = t * 0.18 * spin;
    core.rotation.x = 0.25 + Math.sin(t * 0.4) * 0.12;
    core.position.x = mouse.x * 0.25;
    core.position.y = -mouse.y * 0.18;

    halo.rotation.y = -t * 0.05 * spin;
    halo.rotation.x = t * 0.03 * spin;
    halo.scale.setScalar(1 + Math.sin(t * 0.6) * 0.02);

    ringObjs.forEach((ring, i) => {
      ring.rotation.z += 0.0022 * (i % 2 === 0 ? 1 : -1) * spin;
    });

    satellites.forEach((s) => {
      const a = t * s.speed * spin + s.phase;
      s.mesh.rotation.y = a % (Math.PI * 2);
    });

    dust.points.rotation.y = t * 0.016 * spin + mouse.x * 0.06;
    root.rotation.x = mouse.y * 0.08;
    root.rotation.y = mouse.x * 0.1;
  };

  const dispose = () => {
    disposeSubtree(root);
    dust.geo.dispose();
    dust.mat.dispose();
  };

  return { root, update, dispose };
};
