import React, { useRef, useEffect, Suspense, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  useGLTF,
  Environment,
  ContactShadows,
  Float,
  Center
} from '@react-three/drei';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// ─────────────────────────────────────────────────────────────
// Camera Controller with subtle lerped mouse parallax
// ─────────────────────────────────────────────────────────────
function CameraRig() {
  const { camera } = useThree();
  const mouse = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  useFrame(() => {
    const targetX = mouse.current.x * 0.35;
    const targetY = mouse.current.y * 0.2;
    camera.position.x += (targetX - camera.position.x) * 0.04;
    camera.position.y += (targetY - camera.position.y) * 0.04;
    camera.lookAt(0, 0, 0);
  });

  return null;
}

// ─────────────────────────────────────────────────────────────
// Procedural High-Detail F1 Vehicle Fallback
// ─────────────────────────────────────────────────────────────
function ProceduralF1Car() {
  const carGroup = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (carGroup.current) {
      carGroup.current.position.y = Math.sin(clock.getElapsedTime() * 1.5) * 0.04;
    }
  });

  const carbonMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#111827',
        metalness: 0.9,
        roughness: 0.2,
      }),
    []
  );

  const neonLimeMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#84cc16',
        emissive: '#4d7c0f',
        emissiveIntensity: 0.6,
        metalness: 0.8,
        roughness: 0.2,
      }),
    []
  );

  const tireMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#0f172a',
        roughness: 0.8,
        metalness: 0.1,
      }),
    []
  );

  return (
    <group ref={carGroup} scale={1.4}>
      {/* Main Aero Monocoque Body */}
      <mesh material={carbonMat} position={[0, 0.2, 0]}>
        <boxGeometry args={[1.1, 0.22, 3.8]} />
      </mesh>
      {/* Cockpit & Nosecone */}
      <mesh material={neonLimeMat} position={[0, 0.32, 0.4]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.42, 2.2, 8]} />
      </mesh>
      {/* Front Wing */}
      <mesh material={neonLimeMat} position={[0, 0.08, 1.8]}>
        <boxGeometry args={[2.4, 0.04, 0.6]} />
      </mesh>
      {/* Rear Wing */}
      <mesh material={carbonMat} position={[0, 0.7, -1.7]}>
        <boxGeometry args={[1.9, 0.3, 0.4]} />
      </mesh>
      <mesh material={neonLimeMat} position={[0, 0.86, -1.7]}>
        <boxGeometry args={[1.9, 0.04, 0.3]} />
      </mesh>
      {/* Sidepods */}
      <mesh material={carbonMat} position={[0.7, 0.22, -0.2]}>
        <boxGeometry args={[0.5, 0.28, 1.8]} />
      </mesh>
      <mesh material={carbonMat} position={[-0.7, 0.22, -0.2]}>
        <boxGeometry args={[0.5, 0.28, 1.8]} />
      </mesh>
      {/* 4 Wheels */}
      {[
        [-1.05, 0.28, 1.3],
        [1.05, 0.28, 1.3],
        [-1.15, 0.35, -1.3],
        [1.15, 0.35, -1.3],
      ].map(([x, y, z], idx) => (
        <mesh
          key={idx}
          material={tireMat}
          position={[x, y, z]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <cylinderGeometry args={[idx >= 2 ? 0.42 : 0.36, idx >= 2 ? 0.42 : 0.36, 0.35, 24]} />
        </mesh>
      ))}
      {/* Halo Safety Ring */}
      <mesh material={neonLimeMat} position={[0, 0.55, 0.1]} rotation={[Math.PI / 6, 0, 0]}>
        <torusGeometry args={[0.3, 0.03, 16, 32]} />
      </mesh>
    </group>
  );
}

// ─────────────────────────────────────────────────────────────
// GLTF Model Component with Smart Material Enhancement & Centering
// ─────────────────────────────────────────────────────────────
function F1Model({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  const modelRef = useRef<THREE.Group>(null);

  // Clone scene to avoid shared mutation bugs across mounts
  const clonedScene = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((child: any) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (child.material) {
          child.material.envMapIntensity = 1.6;
          child.material.needsUpdate = true;
        }
      }
    });
    return clone;
  }, [scene]);

  return (
    <group ref={modelRef}>
      <Center>
        <primitive object={clonedScene} scale={1.8} />
      </Center>
    </group>
  );
}

// ─────────────────────────────────────────────────────────────
// Interactive 3D Stage Root with Meadlight ScrollTrigger Sync
// ─────────────────────────────────────────────────────────────
interface InteractiveCanvasProps {
  modelPath?: string;
}

export const InteractiveCanvas: React.FC<InteractiveCanvasProps> = ({
  modelPath = '/f1car.glb',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const f1StageRef = useRef<THREE.Group>(null);

  // Synchronize 3D model rotation and position with page scroll
  useGSAP(
    () => {
      if (!f1StageRef.current) return;

      // Master Scroll-Driven 3D Rotation Timeline (Meadlight style)
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: '.scroll-content-root',
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1.2,
        },
      });

      // Stage 1 (Hero to Acoustic Stage): Front 3/4 -> Right Profile
      tl.to(
        f1StageRef.current.rotation,
        {
          x: 0.1,
          y: Math.PI * 0.55,
          z: -0.05,
          ease: 'power1.inOut',
        },
        0
      );
      tl.to(
        f1StageRef.current.position,
        {
          x: 1.5,
          y: -0.2,
          z: 0,
          ease: 'power1.inOut',
        },
        0
      );

      // Stage 2 (Acoustic to Pit-Wall Telemetry Stage): Right Profile -> Dynamic Top-Down
      tl.to(
        f1StageRef.current.rotation,
        {
          x: 0.45,
          y: Math.PI * 1.15,
          z: 0.1,
          ease: 'power1.inOut',
        },
        0.35
      );
      tl.to(
        f1StageRef.current.position,
        {
          x: -1.4,
          y: 0.1,
          z: 0.2,
          ease: 'power1.inOut',
        },
        0.35
      );

      // Stage 3 (Telemetry to Terminal Access): Glide back center with launch pose
      tl.to(
        f1StageRef.current.rotation,
        {
          x: 0.05,
          y: Math.PI * 2.0,
          z: 0,
          ease: 'power1.inOut',
        },
        0.7
      );
      tl.to(
        f1StageRef.current.position,
        {
          x: 0,
          y: -0.35,
          z: 0.4,
          ease: 'power1.inOut',
        },
        0.7
      );
    },
    { scope: containerRef }
  );

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 w-full h-full pointer-events-none z-10 overflow-hidden"
    >
      <Canvas
        camera={{ position: [0, 1.2, 5.2], fov: 42, near: 0.1, far: 100 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        dpr={[1, 2]}
        shadows
      >
        {/* Studio Lighting */}
        <ambientLight intensity={0.6} />
        <directionalLight
          position={[6, 10, 6]}
          intensity={2.2}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-bias={-0.0001}
        />
        <directionalLight position={[-6, 5, -4]} intensity={1.2} color="#38bdf8" />
        <pointLight position={[0, -2, 2]} intensity={2.5} color="#84cc16" />
        <pointLight position={[4, 2, -3]} intensity={1.8} color="#06b6d4" />

        {/* Dynamic Camera Parallax */}
        <CameraRig />

        {/* 3D Model Stage with Float Breathing */}
        <group ref={f1StageRef} position={[0, -0.2, 0]} rotation={[0.08, -0.45, 0]}>
          <Float speed={1.8} rotationIntensity={0.12} floatIntensity={0.25}>
            <Suspense fallback={<ProceduralF1Car />}>
              <F1Model url={modelPath} />
            </Suspense>
          </Float>

          {/* Realistic Floor Shadows */}
          <ContactShadows
            position={[0, -0.65, 0]}
            opacity={0.7}
            scale={12}
            blur={2.2}
            far={4.5}
            color="#000000"
          />
        </group>

        {/* Realistic Night HDR Environment */}
        <Environment preset="night" />
      </Canvas>
    </div>
  );
};

export default InteractiveCanvas;
