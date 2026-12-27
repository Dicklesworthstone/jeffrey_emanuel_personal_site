"use client";

import { useEffect, useRef, type RefObject } from "react";
import { useThree } from "@react-three/fiber";
import type { EffectComposer } from "postprocessing";
import * as THREE from "three";
import { passMaterials } from "@/lib/pass-materials";

/** Longest a scene waits for its shaders before it renders anyway. */
const WARMUP_TIMEOUT_MS = 4000;

/** How often to look for a composer that is still mounting. */
const COMPOSER_POLL_MS = 16;

/**
 * Which program variants to compile. three.js builds a different program for
 * the same material when it renders into a render target (no tone mapping,
 * linear output) instead of the screen, so scenes drawn through an
 * EffectComposer need "offscreen", and scenes that also render into their own
 * buffers (MeshTransmissionMaterial, ContactShadows) need "both".
 */
export type ShaderWarmupVariants = "screen" | "offscreen" | "both";

/** The ref given to the scene's <EffectComposer>. */
export type ComposerRef = RefObject<EffectComposer | null>;

/**
 * Compiles a scene's shader programs before its first frame, without blocking
 * the main thread where the browser supports KHR_parallel_shader_compile.
 *
 * Left alone, three.js compiles and links every program inside the first
 * render and then queries the link result, which makes the main thread wait
 * for the GPU process. On a cold shader cache that wait measured 0.6–0.7s per
 * program on the CMA-ES article. renderer.compileAsync issues the compiles,
 * polls their completion status, and resolves once rendering will not stall.
 *
 * Mount as the last child of a <Canvas> whose frameloop stays "never" until
 * onReady fires (once). Without the extension, compileAsync compiles
 * synchronously, which costs what the first render would have.
 *
 * A composer's passes are not in the scene, so pass its ref as `composer` to
 * have them compiled too.
 */
export default function ShaderWarmup({
  onReady,
  variants = "screen",
  composer,
}: {
  onReady: () => void;
  variants?: ShaderWarmupVariants;
  composer?: ComposerRef;
}) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);
  const onReadyRef = useRef(onReady);
  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);

  useEffect(() => {
    let settled = false;
    let poll = 0;
    const offscreenTarget =
      variants === "screen" && !composer ? null : new THREE.WebGLRenderTarget(1, 1);
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      window.clearTimeout(poll);
      offscreenTarget?.dispose();
      onReadyRef.current();
    };
    // A lost context can leave a program's completion status unanswered, so
    // never let the scene wait on compileAsync forever.
    const timer = window.setTimeout(finish, WARMUP_TIMEOUT_MS);

    // compileAsync reads the bound render target synchronously, then only polls.
    const compileFor = (target: THREE.WebGLRenderTarget | null, root: THREE.Scene = scene) => {
      const previous = gl.getRenderTarget();
      gl.setRenderTarget(target);
      try {
        return gl.compileAsync(root, camera);
      } finally {
        gl.setRenderTarget(previous);
      }
    };

    // three.js reuses a program only when its cache key matches, and the key
    // covers more than the material. Passes draw a triangle that has positions
    // but no normals, in a scene of their own without lights, so compile them
    // the same way. A mismatch raises no error; every program just compiles
    // twice, and the second time still stalls (tests/e2e/shader-warmup.spec.ts).
    const compilePasses = ({ passes }: EffectComposer) => {
      const onScreen = new THREE.Scene();
      const offScreen = new THREE.Scene();
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(9), 3));
      for (const pass of passMaterials(passes)) {
        (pass.onScreen ? onScreen : offScreen).add(new THREE.Mesh(geometry, pass.material));
      }
      return Promise.all([compileFor(null, onScreen), compileFor(offscreenTarget, offScreen)]);
    };

    // EffectComposer creates its composer in an effect and adds the passes in
    // the render after that, so they appear shortly after this mounts.
    const composerPasses = (ref: ComposerRef) =>
      new Promise<unknown>((resolve, reject) => {
        const look = () => {
          const current = ref.current;
          // The first pass only draws the scene, which is compiled already.
          if (!current || current.passes.length < 2) {
            poll = window.setTimeout(look, COMPOSER_POLL_MS);
            return;
          }
          try {
            resolve(compilePasses(current));
          } catch (error) {
            reject(error);
          }
        };
        look();
      });

    try {
      const pending: Promise<unknown>[] = [];
      if (variants !== "offscreen") pending.push(compileFor(null));
      if (variants !== "screen") pending.push(compileFor(offscreenTarget));
      if (composer) pending.push(composerPasses(composer));
      Promise.all(pending).then(finish, finish);
    } catch {
      finish();
    }
    return () => {
      settled = true;
      window.clearTimeout(timer);
      window.clearTimeout(poll);
      offscreenTarget?.dispose();
    };
  }, [gl, scene, camera, variants, composer]);

  return null;
}
