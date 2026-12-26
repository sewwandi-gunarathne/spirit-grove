"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { TimeOfDay, Weather } from "@/types";
import { Spirit } from "@/types/spirit";
import { createGroveWorld } from "@/components/grove/GroveWorld3D";

interface GroveCanvasProps {
  children: ReactNode;
  timeOfDay: TimeOfDay;
  weather: Weather;
  spirits: Spirit[];
}

export default function GroveCanvas({
  children,
  timeOfDay,
  weather,
  spirits,
}: GroveCanvasProps) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    const container = sceneRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch (error) {
      console.error(
        "The 3D grove could not start. Showing the illustrated grove instead.",
        error,
      );
      setWebglUnavailable(true);
      return;
    }

    setWebglUnavailable(false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.domElement.setAttribute(
      "aria-label",
      "A three-dimensional forest grove with glowing spirit lights",
    );
    container.appendChild(renderer.domElement);

    const world = createGroveWorld({ timeOfDay, weather, spirits });
    const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 90);
    camera.position.set(0, 8.5, 18);
    camera.lookAt(0, 1.5, -2);

    const resize = () => {
      const { width, height } = container.getBoundingClientRect();
      if (width <= 0 || height <= 0) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };

    const observer = new ResizeObserver(resize);
    observer.observe(container);
    window.addEventListener("resize", resize);
    resize();

    renderer.setAnimationLoop((time) => {
      world.update(time * 0.001);
      renderer.render(world.scene, camera);
    });

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", resize);
      renderer.setAnimationLoop(null);
      world.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [timeOfDay, weather, spirits]);

  return (
    <div className="sg-game-scene sg-grove-scene relative overflow-hidden">
      <div
        ref={sceneRef}
        className="sg-grove-webgl"
        aria-hidden={webglUnavailable ? true : undefined}
      />
      {webglUnavailable && (
        <div className="sg-grove-3d-fallback" role="status">
          3D isn&apos;t available on this device right now. Showing the
          illustrated grove instead.
        </div>
      )}

      <div className="absolute inset-0 z-10 pointer-events-none">
        <div className="relative h-full w-full pointer-events-auto">
          {children}
        </div>
      </div>
    </div>
  );
}
