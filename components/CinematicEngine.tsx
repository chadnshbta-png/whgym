"use client";

import { useEffect } from "react";

/**
 * Boots the vanilla cinematic engine (Lenis smooth scroll, the frame-sequence
 * hero, scroll-linked sections, magnetic cursor, interactive locations) and the
 * Three.js "forge" interlude.
 *
 * Both engine modules self-initialise on import and query the DOM at module
 * scope, so they are imported *dynamically inside an effect* — this guarantees
 * they only run in the browser after the section markup is mounted, and keeps
 * the heavy Three.js chunk out of the initial/server bundle. ES modules are
 * evaluated once, so React StrictMode's double-effect in dev is a no-op here.
 */
export default function CinematicEngine() {
  useEffect(() => {
    import("@/lib/engine/experience");
    import("@/lib/engine/forge");
  }, []);

  return null;
}
