import type { ModelKey } from "../registry";
import type { SceneBuilder } from "./shared-types";

import { buildOrbits } from "./orbits";
import { buildNetwork } from "./network";
import { buildCubes } from "./cubes";
import { buildKnot } from "./knot";
import { buildParticles } from "./particles";

export type { SceneBuilder, BuiltScene, BuildContext } from "./shared-types";

/**
 * Register a model here to make it selectable from the registry.
 * To add your own: create `models/my-model.ts` exporting a SceneBuilder,
 * then add the key to `MODEL_KEYS` in `registry.ts` and map it below.
 */
export const modelBuilders: Record<ModelKey, SceneBuilder> = {
  orbits: buildOrbits,
  network: buildNetwork,
  cubes: buildCubes,
  knot: buildKnot,
  particles: buildParticles,
};
