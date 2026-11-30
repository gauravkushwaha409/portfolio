import * as THREE from "three";
import { makeGradientMaterial, makeParticleField } from "../shared";
import { disposeSubtree, type SceneBuilder } from "./shared-types";

/**
 * KNOT — the hero's iridescent torus knot, packaged for reuse.
 */
export const buildKnot: SceneBuilder = ({ isSmall, palette, intensity }) => {
  const root = new THREE.Group();

  const knotGeo = new THREE.TorusKnotGeometry(
    1.55,
    0.46,
    isSmall ? 200 : 300,
    isSmall ? 28 : 40,
    2,
    3
  );
  const knotMat = makeGradientMaterial(palette, 1);
  const knot = new THREE.Mesh(knotGeo, knotMat);
  knot.rotation.set(0.4, 0.2, 0);
  root.add(knot);

  const shellGeo = new THREE.IcosahedronGeometry(2.9, 1);
  const shellMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(palette.a),
    wireframe: true,
    transparent: true,
    opacity: 0.07,
  });
  const shell = new THREE.Mesh(shellGeo, shellMat);
  root.add(shell);

  const dust = makeParticleField(palette, isSmall ? 240 : 520, [4.2, 9]);
  root.add(dust.points);

  const update = (t: number, mouse: THREE.Vector2, speed: number) => {
    const spin = speed * intensity;
    knotMat.uniforms.uTime.value = t;
    dust.mat.uniforms.uTime.value = t;

    knot.rotation.y += 0.0032 * spin;
    knot.rotation.x = 0.38 + Math.sin(t * 0.32) * 0.16 + mouse.y * 0.22;
    knot.position.x = mouse.x * 0.3;

    shell.rotation.y -= 0.0016 * spin;
    shell.rotation.x += 0.0009 * spin;
    shell.scale.setScalar(1 + Math.sin(t * 0.6) * 0.02);

    dust.points.rotation.y = t * 0.018 * spin;
    root.rotation.z = mouse.x * 0.06;
  };

  const dispose = () => {
    disposeSubtree(root);
    dust.geo.dispose();
    dust.mat.dispose();
  };

  return { root, update, dispose };
};
