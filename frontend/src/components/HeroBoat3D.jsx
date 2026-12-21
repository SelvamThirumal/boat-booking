import { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, useGLTF } from '@react-three/drei';

/**
 * Easily swappable local path (or CORS-enabled URL) for the Hero 3D boat model.
 * Drop any high-detail `.glb` speed boat / motor yacht into `public/models/boat.glb`.
 */
export const BOAT_MODEL_URL = '/models/boat.glb';

class RenderBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback ?? null;
    return this.props.children;
  }
}

function createWakeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const grad = ctx.createLinearGradient(0, 64, 256, 64);
  grad.addColorStop(0, 'rgba(240, 253, 255, 0)');
  grad.addColorStop(0.35, 'rgba(224, 248, 255, 0.35)');
  grad.addColorStop(0.85, 'rgba(255, 255, 255, 0.72)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0.9)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 128);

  // Soft vertical alpha falloff toward foam ribbon edges
  const vMask = ctx.createLinearGradient(0, 0, 0, 128);
  vMask.addColorStop(0, 'rgba(0, 0, 0, 1)');
  vMask.addColorStop(0.28, 'rgba(0, 0, 0, 0)');
  vMask.addColorStop(0.72, 'rgba(0, 0, 0, 0)');
  vMask.addColorStop(1, 'rgba(0, 0, 0, 1)');
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = vMask;
  ctx.fillRect(0, 0, 256, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function WaterWakeTrail({ reducedMotion = false }) {
  const outerLeftRef = useRef(null);
  const outerRightRef = useRef(null);
  const sternFoamRef = useRef(null);

  const wakeTexture = useMemo(() => createWakeTexture(), []);

  useEffect(() => {
    return () => {
      wakeTexture?.dispose();
    };
  }, [wakeTexture]);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    const wavePulse = 0.28 + (Math.sin(t * 2.8) + 1) * 0.06;

    if (outerLeftRef.current) outerLeftRef.current.material.opacity = wavePulse;
    if (outerRightRef.current) outerRightRef.current.material.opacity = wavePulse;
    if (sternFoamRef.current) {
      sternFoamRef.current.material.opacity = 0.36 + (Math.cos(t * 3.4) + 1) * 0.07;
      sternFoamRef.current.scale.x = 1 + Math.sin(t * 2.5) * 0.06;
    }
  });

  return (
    <group position={[-1.45, -0.22, 0]}>
      {/* Left translucent Kelvin V-wake arm */}
      <mesh
        ref={outerLeftRef}
        position={[-1.15, 0, -0.52]}
        rotation={[-Math.PI / 2, 0, 0.24]}
      >
        <planeGeometry args={[2.5, 0.42]} />
        <meshBasicMaterial
          map={wakeTexture}
          color="#ECFEFF"
          transparent
          opacity={0.34}
          depthWrite={false}
        />
      </mesh>

      {/* Right translucent Kelvin V-wake arm */}
      <mesh
        ref={outerRightRef}
        position={[-1.15, 0, 0.52]}
        rotation={[-Math.PI / 2, 0, -0.24]}
      >
        <planeGeometry args={[2.5, 0.42]} />
        <meshBasicMaterial
          map={wakeTexture}
          color="#ECFEFF"
          transparent
          opacity={0.34}
          depthWrite={false}
        />
      </mesh>

      {/* Inner churned prop-wash foam plume */}
      <mesh
        ref={sternFoamRef}
        position={[-0.75, 0.01, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[1.4, 0.34]} />
        <meshBasicMaterial
          map={wakeTexture}
          color="#FFFFFF"
          transparent
          opacity={0.42}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

function ProceduralSpeedBoatFallback() {
  const hullGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-1.45, -0.48);
    shape.lineTo(0.28, -0.56);
    shape.quadraticCurveTo(1.25, -0.46, 1.78, 0);
    shape.quadraticCurveTo(1.25, 0.46, 0.28, 0.56);
    shape.lineTo(-1.45, 0.48);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.36,
      bevelEnabled: true,
      bevelThickness: 0.12,
      bevelSize: 0.08,
      bevelSegments: 4,
    });
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, -0.18, 0);
    return geo;
  }, []);

  useEffect(() => {
    return () => hullGeometry.dispose();
  }, [hullGeometry]);

  return (
    <group>
      <mesh geometry={hullGeometry} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#F8FAFC"
          roughness={0.18}
          metalness={0.08}
          clearcoat={1}
          clearcoatRoughness={0.1}
        />
      </mesh>
      <mesh position={[0.14, 0.28, 0]} castShadow>
        <boxGeometry args={[0.5, 0.28, 0.52]} />
        <meshPhysicalMaterial color="#0D9488" roughness={0.22} clearcoat={1} clearcoatRoughness={0.1} />
      </mesh>
      <mesh position={[-1.58, 0.28, 0]} castShadow>
        <boxGeometry args={[0.38, 0.32, 0.24]} />
        <meshPhysicalMaterial color="#145285" roughness={0.2} metalness={0.4} clearcoat={1} clearcoatRoughness={0.1} />
      </mesh>
    </group>
  );
}

function GLTFSpeedBoat({ modelUrl }) {
  const { scene } = useGLTF(modelUrl);

  const { normalizedScene, propellerNode } = useMemo(() => {
    const clone = scene.clone(true);
    let prop = null;

    clone.traverse((child) => {
      if (/propeller|prop/i.test(child.name)) {
        prop = child;
      }
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;

        const mat = child.material;
        if (mat && mat.isMeshStandardMaterial) {
          // Ensure glossy gelcoat fiberglass & clearcoat reflections without altering chrome/glass
          const nameHint = `${child.name} ${mat.name}`.toLowerCase();
          if (nameHint.includes('hull') || nameHint.includes('cowling') || nameHint.includes('stripe')) {
            const upgraded = new THREE.MeshPhysicalMaterial({
              color: mat.color,
              map: mat.map,
              roughness: Math.min(mat.roughness ?? 0.2, 0.22),
              metalness: mat.metalness ?? 0.1,
              clearcoat: 1,
              clearcoatRoughness: 0.1,
              envMapIntensity: 1.35,
            });
            child.material = upgraded;
          } else {
            mat.envMapIntensity = 1.25;
            mat.needsUpdate = true;
          }
        }
      }
    });

    // Normalize arbitrary custom .glb scale cleanly to ~3.4 units total length
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxAxis = Math.max(size.x, size.y, size.z, 0.001);
    const targetLength = 3.4;
    const normScale = targetLength / maxAxis;

    clone.scale.setScalar(normScale);
    clone.position.set(
      -center.x * normScale,
      -center.y * normScale,
      -center.z * normScale
    );

    return { normalizedScene: clone, propellerNode: prop };
  }, [scene]);

  useFrame((_, delta) => {
    if (propellerNode) {
      const dt = Math.min(delta, 0.05);
      propellerNode.rotation.x += dt * 26;
    }
  });

  return <primitive object={normalizedScene} />;
}

function VoyageRouteTrack({ cruiseCurve, reducedMotion = false }) {
  const pulseRingsRef = useRef([]);

  const { haloGeometry, coreGeometry, dashes, waypoints } = useMemo(() => {
    const halo = new THREE.TubeGeometry(cruiseCurve, 180, 0.032, 8, false);
    const core = new THREE.TubeGeometry(cruiseCurve, 180, 0.011, 6, false);

    const dashCount = 60;
    const dashItems = [];
    for (let i = 0; i < dashCount; i += 1) {
      const u = i / dashCount;
      const pt = cruiseCurve.getPointAt(u);
      const tan = cruiseCurve.getTangentAt(u);
      const yaw = Math.atan2(-tan.z, tan.x);
      dashItems.push({ x: pt.x, z: pt.z, yaw });
    }

    const waypointStops = [0.08, 0.33, 0.58, 0.83].map((u) => {
      const pt = cruiseCurve.getPointAt(u);
      return { x: pt.x, z: pt.z };
    });

    return { haloGeometry: halo, coreGeometry: core, dashes: dashItems, waypoints: waypointStops };
  }, [cruiseCurve]);

  useEffect(() => {
    return () => {
      haloGeometry.dispose();
      coreGeometry.dispose();
    };
  }, [haloGeometry, coreGeometry]);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    pulseRingsRef.current.forEach((ring, idx) => {
      if (!ring) return;
      const phase = (t * 0.55 + idx * 0.25) % 1;
      const s = 0.85 + phase * 0.9;
      ring.scale.set(s, s, 1);
      ring.material.opacity = (1 - phase) * 0.65;
    });
  });

  return (
    <group position={[0, -0.22, 0]}>
      {/* Soft turquoise route corridor halo */}
      <mesh geometry={haloGeometry}>
        <meshBasicMaterial color="#2080C0" transparent opacity={0.36} depthWrite={false} />
      </mesh>

      {/* Crisp continuous inner cyan route trace */}
      <mesh geometry={coreGeometry} position={[0, 0.003, 0]}>
        <meshBasicMaterial color="#7CC8F0" transparent opacity={0.62} depthWrite={false} />
      </mesh>

      {/* High-contrast white dashed map track markers */}
      {dashes.map((d, idx) => (
        <mesh
          key={idx}
          position={[d.x, 0.006, d.z]}
          rotation={[-Math.PI / 2, 0, d.yaw]}
        >
          <planeGeometry args={[0.085, 0.02]} />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={0.95} depthWrite={false} />
        </mesh>
      ))}

      {/* Subtle coastal map waypoint nodes */}
      {waypoints.map((wp, idx) => (
        <group key={idx} position={[wp.x, 0.009, wp.z]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.045, 0.065, 24]} />
            <meshBasicMaterial color="#FFFFFF" transparent opacity={0.94} depthWrite={false} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
            <circleGeometry args={[0.028, 20]} />
            <meshBasicMaterial color="#50B0E0" transparent opacity={0.96} depthWrite={false} />
          </mesh>
          <mesh
            ref={(el) => {
              pulseRingsRef.current[idx] = el;
            }}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, -0.002, 0]}
          >
            <ringGeometry args={[0.062, 0.08, 24]} />
            <meshBasicMaterial color="#7CC8F0" transparent opacity={0.6} depthWrite={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function CoastalBoatRig({ modelUrl, reducedMotion = false, showTrack = false }) {
  const rigRef = useRef(null);
  const progressRef = useRef(0);
  const elapsedRef = useRef(0);
  const smoothBankRef = useRef(0);

  // Horizontal path confined strictly inside pure open sea water (x: 82%..97%, y: 23%..50%)
  const cruiseCurve = useMemo(() => {
    const minX = -1.05;
    const maxX = 1.15;
    const minZ = -0.62;
    const maxZ = 0.56;
    const r = 0.24;

    const path = new THREE.CurvePath();
    // Top edge -> top-right corner
    path.add(new THREE.LineCurve3(new THREE.Vector3(minX + r, 0, minZ), new THREE.Vector3(maxX - r, 0, minZ)));
    path.add(
      new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(maxX - r, 0, minZ),
        new THREE.Vector3(maxX, 0, minZ),
        new THREE.Vector3(maxX, 0, minZ + r)
      )
    );
    // Right edge -> bottom-right corner
    path.add(new THREE.LineCurve3(new THREE.Vector3(maxX, 0, minZ + r), new THREE.Vector3(maxX, 0, maxZ - r)));
    path.add(
      new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(maxX, 0, maxZ - r),
        new THREE.Vector3(maxX, 0, maxZ),
        new THREE.Vector3(maxX - r, 0, maxZ)
      )
    );
    // Bottom edge -> bottom-left corner
    path.add(new THREE.LineCurve3(new THREE.Vector3(maxX - r, 0, maxZ), new THREE.Vector3(minX + r, 0, maxZ)));
    path.add(
      new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(minX + r, 0, maxZ),
        new THREE.Vector3(minX, 0, maxZ),
        new THREE.Vector3(minX, 0, maxZ - r)
      )
    );
    // Left edge -> top-left corner
    path.add(new THREE.LineCurve3(new THREE.Vector3(minX, 0, maxZ - r), new THREE.Vector3(minX, 0, minZ + r)));
    path.add(
      new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(minX, 0, minZ + r),
        new THREE.Vector3(minX, 0, minZ),
        new THREE.Vector3(minX + r, 0, minZ)
      )
    );
    return path;
  }, []);

  const initialTransform = useMemo(() => {
    const pt = cruiseCurve.getPointAt(0);
    const tan = cruiseCurve.getTangentAt(0);
    const yaw = Math.atan2(-tan.z, tan.x);
    return { x: pt.x, z: pt.z, yaw };
  }, [cruiseCurve]);

  useFrame((_, delta) => {
    if (!rigRef.current || reducedMotion) return;

    // Frame-rate-independent delta timing clamped to avoid jumps after tab switches
    const dt = Math.min(delta, 0.05);
    elapsedRef.current += dt;
    progressRef.current = (progressRef.current + dt * 0.078) % 1;

    const t = elapsedRef.current;
    const u = progressRef.current;
    const nextU = (u + 0.012) % 1;

    const point = cruiseCurve.getPointAt(u);
    const tangent = cruiseCurve.getTangentAt(u);
    const nextTangent = cruiseCurve.getTangentAt(nextU);

    // Align boat bow (+X) smoothly along track tangent & bank naturally into turns
    const yaw = Math.atan2(-tangent.z, tangent.x);
    const nextYaw = Math.atan2(-nextTangent.z, nextTangent.x);
    const turnDelta = Math.atan2(Math.sin(nextYaw - yaw), Math.cos(nextYaw - yaw));
    const targetBank = THREE.MathUtils.clamp(turnDelta * 2.6, -0.18, 0.18);
    smoothBankRef.current = THREE.MathUtils.lerp(
      smoothBankRef.current,
      targetBank,
      1 - Math.exp(-6 * dt)
    );

    // Gentle ocean wave buoyancy & slight bow-up planing trim
    const bobY = Math.sin(t * 2.4) * 0.025 + Math.cos(t * 1.55) * 0.012;
    const waveRoll = Math.sin(t * 1.9) * 0.032;
    const wavePitch = 0.025 + Math.cos(t * 2.2) * 0.032;

    rigRef.current.rotation.order = 'YXZ';
    rigRef.current.position.set(point.x, -0.15 + bobY, point.z);
    rigRef.current.rotation.y = yaw;
    rigRef.current.rotation.x = smoothBankRef.current + waveRoll;
    rigRef.current.rotation.z = wavePitch;
  });

  return (
    <>
      {showTrack && <VoyageRouteTrack cruiseCurve={cruiseCurve} reducedMotion={reducedMotion} />}

      <group
        ref={rigRef}
        position={[initialTransform.x, -0.15, initialTransform.z]}
        rotation={[0, initialTransform.yaw, 0]}
        scale={0.34}
      >
        <RenderBoundary fallback={<ProceduralSpeedBoatFallback />}>
          <Suspense fallback={<ProceduralSpeedBoatFallback />}>
            <GLTFSpeedBoat modelUrl={modelUrl} />
          </Suspense>
        </RenderBoundary>

        <WaterWakeTrail reducedMotion={reducedMotion} />

        {/* Transparent water surface shadow catcher directly beneath boat */}
        <mesh position={[0, -0.24, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[7, 5]} />
          <shadowMaterial transparent opacity={0.18} />
        </mesh>
      </group>
    </>
  );
}

function FallbackStudioEnvironment() {
  return (
    <Environment resolution={256} frames={1}>
      <Lightformer
        form="rect"
        intensity={2.2}
        color="#FDE68A"
        position={[6, 5, 4]}
        scale={[10, 4, 1]}
        target={[0, 0, 0]}
      />
      <Lightformer
        form="rect"
        intensity={1.4}
        color="#E0F2FE"
        position={[0, 8, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[12, 12, 1]}
      />
      <Lightformer
        form="rect"
        intensity={1.1}
        color="#2DD4BF"
        position={[-5, -2, -4]}
        scale={[10, 4, 1]}
        target={[0, 0, 0]}
      />
    </Environment>
  );
}

export default function HeroBoat3D({ modelUrl = BOAT_MODEL_URL, reducedMotion = false }) {
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 768px)').matches : true
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  if (!isDesktop) return null;

  return (
    <div
      aria-hidden="true"
      className="hidden md:block pointer-events-none absolute right-0 top-[20%] bottom-[46%] z-[5] md:w-[22%] lg:w-[20%]"
    >
      <RenderBoundary>
        <Canvas
          shadows
          dpr={[1, 1.5]}
          camera={{ position: [0, 4.5, 1.85], fov: 40 }}
          gl={{
            alpha: true,
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
          style={{ background: 'transparent' }}
        >
          {/* PBR Sky & Sunset Ocean Environment Reflections */}
          <RenderBoundary fallback={<FallbackStudioEnvironment />}>
            <Suspense fallback={<FallbackStudioEnvironment />}>
              <Environment preset="sunset" />
            </Suspense>
          </RenderBoundary>

          <ambientLight intensity={0.45} color="#E0F2FE" />
          <directionalLight
            castShadow
            position={[6, 9, 5]}
            intensity={2.1}
            color="#FFF7ED"
            shadow-mapSize={[1024, 1024]}
            shadow-camera-near={1}
            shadow-camera-far={25}
            shadow-camera-left={-4}
            shadow-camera-right={4}
            shadow-camera-top={4}
            shadow-camera-bottom={-4}
            shadow-bias={-0.0005}
          />
          <directionalLight position={[-5, 3, -4]} intensity={0.65} color="#2DD4BF" />

          <CoastalBoatRig modelUrl={modelUrl} reducedMotion={reducedMotion} />
        </Canvas>
      </RenderBoundary>
    </div>
  );
}

useGLTF.preload(BOAT_MODEL_URL);
