"use client";

import React, { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Line, Sphere } from "@react-three/drei";
import * as THREE from "three";

const DOMAIN_NODES: Array<{
  pos: [number, number, number];
  color: string;
}> = [
  { pos: [0, 0, 0], color: "#ffffff" }, // Central Monochrome Hub
  { pos: [1.85, 0.95, 0.3], color: "#e4e4e7" },
  { pos: [-1.75, 1.05, -0.2], color: "#a1a1aa" },
  { pos: [1.55, -1.15, -0.35], color: "#d4d4d8" },
  { pos: [-1.6, -1.0, 0.45], color: "#f4f4f5" },
  { pos: [0.25, 1.75, -0.4], color: "#a1a1aa" },
  { pos: [-0.35, -1.7, -0.25], color: "#e4e4e7" },
  { pos: [2.1, -0.1, 0.55], color: "#d4d4d8" },
];

function NetworkGraph() {
  const groupRef = useRef<THREE.Group>(null);

  const edges = useMemo(() => {
    const pairs: Array<[[number, number, number], [number, number, number]]> = [];
    for (let i = 1; i < DOMAIN_NODES.length; i++) {
      pairs.push([DOMAIN_NODES[0].pos, DOMAIN_NODES[i].pos]);
      const next = i === DOMAIN_NODES.length - 1 ? 1 : i + 1;
      pairs.push([DOMAIN_NODES[i].pos, DOMAIN_NODES[next].pos]);
    }
    return pairs;
  }, []);

  useFrame((_state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.16;
      groupRef.current.rotation.x = Math.sin(_state.clock.elapsedTime * 0.35) * 0.08;
    }
  });

  return (
    <group ref={groupRef}>
      {edges.map(([start, end], idx) => (
        <Line
          key={idx}
          points={[start, end]}
          color="#a1a1aa"
          lineWidth={1.0}
          transparent
          opacity={0.35}
        />
      ))}

      {DOMAIN_NODES.map((node, idx) => (
        <Float
          key={idx}
          speed={1.4}
          rotationIntensity={0.2}
          floatIntensity={0.35}
        >
          <Sphere args={[idx === 0 ? 0.28 : 0.16, 28, 28]} position={node.pos}>
            <meshStandardMaterial
              color={node.color}
              roughness={0.2}
              metalness={0.7}
              emissive={node.color}
              emissiveIntensity={idx === 0 ? 0.4 : 0.15}
            />
          </Sphere>
        </Float>
      ))}
    </group>
  );
}

export default function AcademicIndustryNetwork3D() {
  return (
    <div
      className="h-[250px] sm:h-[290px] w-full rounded-[14px] overflow-hidden"
      aria-hidden="true"
    >
      <Canvas
        camera={{ position: [0, 0, 5.2], fov: 45 }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.9} />
        <directionalLight position={[4, 5, 4]} intensity={1.3} />
        <pointLight position={[-4, -3, 3]} intensity={0.6} color="#e4e4e7" />
        <NetworkGraph />
      </Canvas>
    </div>
  );
}
