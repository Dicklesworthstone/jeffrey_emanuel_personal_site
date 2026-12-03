"use client";

import { useEffect, useRef } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

/** Longest a scene waits for its shaders before it renders anyway. */
const WARMUP_TIMEOUT_MS = 4000;

/**
 * Which program variants to compile. three.js builds a different program for
 * the same material when it renders into a render target (no tone mapping,
 * linear output) instead of the screen, so scenes drawn through an
 * EffectComposer need "offscreen", and scenes that also render into their own
 * buffers (MeshTransmissionMaterial, ContactShadows) need "both".
 */
export type ShaderWarmupVariants = "screen" | "offscreen" | "both";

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
 */
export default function ShaderWarmup({
  onReady,
  variants = "screen",
}: {
  onReady: () => void;
  variants?: ShaderWarmupVariants;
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
    const offscreenTarget = variants === "screen" ? null : new THREE.WebGLRenderTarget(1, 1);
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      offscreenTarget?.dispose();
      onReadyRef.current();
    };
    // A lost context can leave a program's completion status unanswered, so
    // never let the scene wait on compileAsync forever.
    const timer = window.setTimeout(finish, WARMUP_TIMEOUT_MS);

    // compileAsync reads the bound render target synchronously, then only polls.
    const compileFor = (target: THREE.WebGLRenderTarget | null) => {
      const previous = gl.getRenderTarget();
      gl.setRenderTarget(target);
      try {
        return gl.compileAsync(scene, camera);
      } finally {
        gl.setRenderTarget(previous);
      }
    };

    try {
      const pending: Promise<unknown>[] = [];
      if (variants !== "offscreen") pending.push(compileFor(null));
      if (offscreenTarget) pending.push(compileFor(offscreenTarget));
      Promise.all(pending).then(finish, finish);
    } catch {
      finish();
    }
    return () => {
      settled = true;
      window.clearTimeout(timer);
      offscreenTarget?.dispose();
    };
  }, [gl, scene, camera, variants]);

  return null;
}
