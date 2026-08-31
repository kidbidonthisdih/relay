import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, MeshTransmissionMaterial, Sphere } from '@react-three/drei';
import type { Mesh } from 'three';
import { useReducedMotion } from 'framer-motion';

function GlassSpheres({ shouldAnimate }: { shouldAnimate: boolean }) {
  const group = useRef<Mesh>(null);
  
  useFrame((state) => {
    if (group.current && shouldAnimate) {
      group.current.rotation.y = state.clock.elapsedTime * 0.1;
      group.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.1) * 0.1;
    }
  });

  return (
    <group ref={group}>
      <Float speed={shouldAnimate ? 1.5 : 0} rotationIntensity={shouldAnimate ? 1 : 0} floatIntensity={shouldAnimate ? 2 : 0}>
        <Sphere args={[1, 64, 64]} position={[-1.2, 0.2, 0]}>
          <MeshTransmissionMaterial
            backside
            samples={4}
            thickness={2}
            chromaticAberration={0.06}
            anisotropy={0.1}
            distortion={0.1}
            distortionScale={0.5}
            temporalDistortion={shouldAnimate ? 0.1 : 0}
            color="#e3f2fd"
            clearcoat={1}
            clearcoatRoughness={0.1}
          />
        </Sphere>
      </Float>
      <Float speed={shouldAnimate ? 2 : 0} rotationIntensity={shouldAnimate ? 1.5 : 0} floatIntensity={shouldAnimate ? 1.5 : 0}>
        <Sphere args={[0.6, 32, 32]} position={[1.4, 0.8, -1]}>
          <MeshTransmissionMaterial
            backside
            samples={2}
            thickness={1.5}
            chromaticAberration={0.03}
            color="#bbdefb"
            clearcoat={1}
          />
        </Sphere>
      </Float>
      <Float speed={shouldAnimate ? 1.2 : 0} rotationIntensity={shouldAnimate ? 0.5 : 0} floatIntensity={shouldAnimate ? 1 : 0}>
        <Sphere args={[0.3, 32, 32]} position={[1, -1.2, 1]}>
          <MeshTransmissionMaterial
            backside
            samples={2}
            thickness={0.5}
            chromaticAberration={0.02}
            color="#ffffff"
            clearcoat={1}
          />
        </Sphere>
      </Float>
    </group>
  );
}

export function HeroScene() {
  const prefersReducedMotion = useReducedMotion();
  
  return (
    <div className="w-full h-full absolute inset-0 z-0 pointer-events-none" aria-hidden="true" data-testid="hero-scene">
      <Canvas
        camera={{ position: [0, 0, 5], fov: 45 }}
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: true }}
      >
        <ambientLight intensity={1.5} />
        <directionalLight position={[10, 10, 5]} intensity={2} color="#ffffff" />
        <directionalLight position={[-10, -10, -5]} intensity={1.5} color="#60a5fa" />
        <GlassSpheres shouldAnimate={!prefersReducedMotion} />
        <Environment preset="city" />
      </Canvas>
    </div>
  );
}
