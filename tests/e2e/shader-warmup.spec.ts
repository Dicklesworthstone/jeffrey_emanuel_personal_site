import { expect, test } from "@playwright/test";

interface LinkedProgram {
  name: string;
  context: number;
  /** Used in the task that linked it, so the page waited for the compile. */
  stalled: boolean | null;
}

declare global {
  interface Window {
    __linkedPrograms: LinkedProgram[];
  }
}

/** Records every WebGL program the page links, and when it is first used. */
function recordPrograms() {
  const proto = WebGL2RenderingContext.prototype;
  const { shaderSource, attachShader, linkProgram, useProgram } = proto;
  const names = new WeakMap<WebGLShader, string>();
  const programNames = new WeakMap<WebGLProgram, string>();
  const records = new WeakMap<WebGLProgram, LinkedProgram & { settled: boolean }>();
  const contexts: WebGL2RenderingContext[] = [];
  window.__linkedPrograms = [];

  proto.shaderSource = function (shader, source) {
    names.set(shader, /#define SHADER_NAME (\S+)/.exec(source)?.[1] ?? "");
    shaderSource.call(this, shader, source);
  };
  proto.attachShader = function (program, shader) {
    programNames.set(program, names.get(shader) || programNames.get(program) || "");
    attachShader.call(this, program, shader);
  };
  proto.linkProgram = function (program) {
    if (!contexts.includes(this)) contexts.push(this);
    const record = {
      name: programNames.get(program) ?? "",
      context: contexts.indexOf(this),
      stalled: null,
      settled: false,
    };
    records.set(program, record);
    window.__linkedPrograms.push(record);
    setTimeout(() => {
      record.settled = true;
    });
    linkProgram.call(this, program);
  };
  proto.useProgram = function (program) {
    const record = program && records.get(program);
    if (record && record.stalled === null) record.stalled = !record.settled;
    useProgram.call(this, program);
  };
}

test.describe("Shader warm-up", () => {
  test("the bloom passes compile once, before the frame that needs them", async ({ page }) => {
    const passes = ["DownsamplingMaterial", "EffectMaterial", "LuminanceMaterial", "UpsamplingMaterial"];
    await page.addInitScript(recordPrograms);
    await page.goto("/writing/overprompting");

    const canvases = page.locator("canvas");
    await expect(canvases).toHaveCount(3);
    for (const canvas of await canvases.all()) await canvas.scrollIntoViewIfNeeded();

    const drawn = () =>
      page.evaluate(
        (wanted) => window.__linkedPrograms.filter((p) => wanted.includes(p.name) && p.stalled !== null),
        passes,
      );
    await expect.poll(async () => (await drawn()).length, { timeout: 20_000 }).toBeGreaterThanOrEqual(12);

    expect((await drawn()).filter((program) => program.stalled)).toEqual([]);
    const linked = await page.evaluate(
      (wanted) =>
        window.__linkedPrograms
          .filter((p) => wanted.includes(p.name))
          .map((p) => `${p.context} ${p.name}`)
          .sort(),
      passes,
    );
    expect(linked, "a program linked twice missed three.js's cache").toEqual([...new Set(linked)]);
  });
});
