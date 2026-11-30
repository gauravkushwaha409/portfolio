import * as THREE from "three";
import { makeGradientMaterial, makeParticleField } from "../shared";
import { disposeSubtree, type SceneBuilder } from "./shared-types";

/**
 * CUBES — a floating stack of project tiles with beveled
 * wireframe edges, slowly drifting apart and back together.
 * Reads like a portfolio of products.
 */
export const buildCubes: SceneBuilder = ({ isSmall, palette, intensity }) => {
  const root = new THREE.Group();
  const stack = new THREE.Group();
  root.add(stack);

  const count = isSmall ? 4 : 6;
  const tiles: {
    group: THREE.Group;
    mat: THREE.ShaderMaterial;
    base: THREE.Vector3;
    phase: number;
  }[] = [];

  const boxSize = 1.5;

  for (let i = 0; i < count; i++) {
    const g = new THREE.Group();
    const size = boxSize * (1 - i * 0.06);

    const geo = new THREE.BoxGeometry(size, size, size, 1, 1, 1);
    const mat = makeGradientMaterial(palette, 0.85);
    const mesh = new THREE.Mesh(geo, mat);

    const edgeGeo = new THREE.EdgesGeometry(geo);
    const edgeMat = new THREE.LineBasicMaterial({
      color: new THREE.Color(i % 2 === 0 ? palette.b : palette.c),
      transparent: true,
      opacity: 0.55,
    });
    const edges = new THREE.LineSegments(edgeGeo, edgeMat);

    g.add(mesh, edges);
    const base = new THREE.Vector3(
      (i - (count - 1) / 2) * 0.14,
      (i - (count - 1) / 2) * 0.62,
      (i - (count - 1) / 2) * -0.5
    );
    g.position.copy(base);
    g.rotation.set(i * 0.08, i * 0.22, i * 0.05);
    stack.add(g);

    tiles.push({ group: g, mat, base, phase: i * 0.55 });
  }

  const dust = makeParticleField(palette, isSmall ? 200 : 460, [4.5, 9.5]);
  root.add(dust.points);

  const update = (t: number, mouse: THREE.Vector2, speed: number) => {
    const spin = speed * intensity;
    dust.mat.uniforms.uTime.value = t;

    tiles.forEach((tile, i) => {
      tile.mat.uniforms.uTime.value = t + i * 0.6;
      const drift = Math.sin(t * 0.55 + tile.phase) * 0.16;
      tile.group.position.y = tile.base.y + drift;
      tile.group.position.x = tile.base.x + Math.sin(t * 0.32 + tile.phase) * 0.1;
      tile.group.rotation.y += 0.0035 * spin * (i % 2 === 0 ? 1 : -1);
      tile.group.rotation.x += 0.0012 * spin;
    });

    stack.rotation.y = t * 0.1 * spin + mouse.x * 0.3;
    stack.rotation.x = mouse.y * 0.18 - 0.15;
    dust.points.rotation.y = t * 0.014 * spin;
  };

  const dispose = () => {
    tiles.forEach((tile) => disposeSubtree(tile.group));
    dust.geo.dispose();
    dust.mat.dispose();
  };

  return { root, update, dispose };
};
