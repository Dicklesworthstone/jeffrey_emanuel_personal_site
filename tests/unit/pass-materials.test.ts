import {
  BloomEffect,
  EffectPass,
  NoiseEffect,
  RenderPass,
  VignetteEffect,
} from "postprocessing";
import { PerspectiveCamera, Scene } from "three";
import { describe, expect, test } from "vitest";
import { passMaterials } from "@/lib/pass-materials";

/**
 * Runs on the real postprocessing classes: the function reads fields that
 * library does not document, so an upgrade that renames one must fail here
 * instead of quietly bringing back the stall on the first frame.
 */
const camera = new PerspectiveCamera();

function composerPasses(mipmapBlur: boolean) {
  const effects = new EffectPass(
    camera,
    new BloomEffect({ mipmapBlur }),
    new NoiseEffect(),
    new VignetteEffect(),
  );
  effects.renderToScreen = true;
  return [new RenderPass(new Scene(), camera), effects];
}

const names = (mipmapBlur: boolean, onScreen: boolean) =>
  passMaterials(composerPasses(mipmapBlur))
    .filter((pass) => pass.onScreen === onScreen)
    .map((pass) => pass.material.name)
    .sort();

describe("passMaterials", () => {
  test("finds the merged effect and the three materials bloom draws with", () => {
    expect(names(true, true)).toEqual(["EffectMaterial"]);
    expect(names(true, false)).toEqual([
      "DownsamplingMaterial",
      "LuminanceMaterial",
      "UpsamplingMaterial",
    ]);
  });

  test("takes bloom's older blur when mipmapBlur is off", () => {
    const offScreen = names(false, false);
    expect(offScreen).toContain("KawaseBlurMaterial");
    expect(offScreen).not.toContain("DownsamplingMaterial");
  });

  test("skips passes that are switched off", () => {
    const passes = composerPasses(true);
    passes[1].enabled = false;
    expect(passMaterials(passes)).toEqual([]);
  });
});
