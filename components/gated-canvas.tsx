"use client";

import { useCallback, useRef, useState, useSyncExternalStore } from "react";
import { Canvas, type CanvasProps } from "@react-three/fiber";
import { useInView, useReducedMotion } from "framer-motion";
import ShaderWarmup, { type ComposerRef, type ShaderWarmupVariants } from "@/components/shader-warmup";
import { cn, supportsWebGL } from "@/lib/utils";

const emptySubscribe = () => () => {};
const getWebGLClientSnapshot = () => supportsWebGL();
const getWebGLServerSnapshot = () => true;

type GatedCanvasProps = CanvasProps & {
  /** Class for the wrapper div that carries the visibility sentinel */
  wrapperClassName?: string;
  /** Program variants to precompile; see ShaderWarmupVariants. */
  shaderWarmup?: ShaderWarmupVariants;
  /** Ref of the scene's <EffectComposer>, to precompile its passes as well. */
  composer?: ComposerRef;
};

/**
 * R3F <Canvas> whose render loop only runs while it is near the viewport.
 * Article pages mount several WebGL canvases at once; without this gate each
 * one runs its useFrame work at 60fps for the whole page lifetime, including
 * while scrolled far offscreen. The loop also waits for ShaderWarmup, so the
 * first frame does not stall the page compiling shaders.
 */
export default function GatedCanvas({
  children,
  wrapperClassName,
  frameloop,
  shaderWarmup,
  composer,
  shadows,
  ...props
}: GatedCanvasProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(wrapperRef, { margin: "200px" });
  // Under prefers-reduced-motion the scene still renders (so user-driven state
  // changes show), but only on demand — no continuous time-based motion.
  const prefersReducedMotion = useReducedMotion();
  const hasWebGL = useSyncExternalStore(emptySubscribe, getWebGLClientSnapshot, getWebGLServerSnapshot);
  const [shadersReady, setShadersReady] = useState(false);
  const markShadersReady = useCallback(() => setShadersReady(true), []);

  // Without WebGL, mounting a Canvas throws an uncatchable async
  // context-creation error — render an empty placeholder instead.
  if (!hasWebGL) {
    return <div className={cn("h-full w-full", wrapperClassName)} aria-hidden="true" />;
  }

  const activeLoop = prefersReducedMotion ? "demand" : (frameloop ?? "always");
  // R3F turns `shadows` into PCFSoftShadowMap, which three.js has removed: its
  // first frame switches to PCFShadowMap, and as the shadow type is part of
  // every program's cache key, all the warmed-up shaders compile again. Ask
  // for the type it ends up with.
  const shadowType = shadows === true ? "percentage" : shadows;

  return (
    <div ref={wrapperRef} className={cn("h-full w-full", wrapperClassName)}>
      <Canvas {...props} shadows={shadowType} frameloop={isInView && shadersReady ? activeLoop : "never"}>
        {children}
        <ShaderWarmup onReady={markShadersReady} variants={shaderWarmup} composer={composer} />
      </Canvas>
    </div>
  );
}
