import { Material } from "three";
import type { Effect, Pass } from "postprocessing";

export interface PassMaterial {
  material: Material;
  /** Drawn straight to the canvas, not into one of the composer's buffers. */
  onScreen: boolean;
}

const isPass = (value: unknown): value is Pass =>
  typeof value === "object" && value !== null && "fullscreenMaterial" in value;

/**
 * Every material an EffectComposer's passes will draw with.
 *
 * Passes render private one-mesh scenes, so nothing that walks the main scene
 * finds these: not only each pass's own material, but those of the passes an
 * effect runs internally (Bloom's luminance, downsampling and upsampling).
 */
export function passMaterials(passes: readonly Pass[]): PassMaterial[] {
  const found = new Map<Material, boolean>();

  const visit = (pass: Pass, onScreen: boolean) => {
    if (!pass.enabled) return;
    // MipmapBlurPass swaps two materials in and out while it renders.
    for (const value of Object.values(pass)) {
      if (value instanceof Material) found.set(value, false);
    }
    if (pass.fullscreenMaterial) found.set(pass.fullscreenMaterial, onScreen);

    const { effects = [] } = pass as unknown as { effects?: Effect[] };
    for (const effect of effects) {
      // Bloom keeps its older blur pass around, unused, when mipmapBlur is on.
      const { mipmapBlurPass, blurPass } = effect as unknown as Record<string, unknown>;
      const unused = isPass(mipmapBlurPass) && mipmapBlurPass.enabled ? blurPass : null;
      for (const value of Object.values(effect)) {
        if (isPass(value) && value !== unused) visit(value, false);
      }
    }
  };

  passes.forEach((pass) => visit(pass, pass.renderToScreen));
  return [...found].map(([material, onScreen]) => ({ material, onScreen }));
}
