import * as THREE from "three";
import type { Palette } from "../shared";

export type BuildContext = {
  isSmall: boolean;
  palette: Palette;
  intensity: number;
};

export type BuiltScene = {
  root: THREE.Object3D;
  update: (time: number, mouse: THREE.Vector2, speed: number) => void;
  dispose: () => void;
};

export type SceneBuilder = (ctx: BuildContext) => BuiltScene;

/** helper: dispose a subtree's geometries + materials */
export function disposeSubtree(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    const mat = (mesh as THREE.Mesh).material as
      | THREE.Material
      | THREE.Material[]
      | undefined;
    if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
    else if (mat) mat.dispose();
  });
}
