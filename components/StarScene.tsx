import React, { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Stars, Text, Html, Billboard } from '@react-three/drei';
import * as THREE from 'three';
import { StarData } from '../types';

// Fix for React Three Fiber JSX elements not being recognized in strict TypeScript environments
declare global {
  namespace JSX {
    interface IntrinsicElements {
      group: any;
      mesh: any;
      sphereGeometry: any;
      meshStandardMaterial: any;
      meshBasicMaterial: any;
      line: any;
      bufferGeometry: any;
      bufferAttribute: any;
      lineBasicMaterial: any;
      ringGeometry: any;
      planeGeometry: any;
      gridHelper: any;
      ambientLight: any;
      color: any;
    }
  }
}

interface StarNodeProps {
  star: StarData;
  isSelected: boolean;
  onSelect: (star: StarData) => void;
}

const StarNode: React.FC<StarNodeProps> = ({ star, isSelected, onSelect }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.005;
    }
  });

  // DRASTICALLY Reduced size calculation
  // Base size 0.05 instead of 0.5.
  const size = useMemo(() => {
    const baseSize = 0.05; 
    // Log scale for radius, but keep it small
    return Math.max(baseSize, Math.log10(star.radius + 1) * 0.1) * (isSelected ? 1.5 : 1);
  }, [star.radius, isSelected]);

  const glowColor = useMemo(() => new THREE.Color(star.color).multiplyScalar(1.5), [star.color]);

  return (
    <group position={star.position ? new THREE.Vector3(...star.position) : new THREE.Vector3(0,0,0)}>
      {/* clickable interaction sphere - invisible larger hit area */}
      <mesh
        onClick={(e) => {
          e.stopPropagation();
          onSelect(star);
        }}
        onPointerOver={() => { document.body.style.cursor = 'pointer'; setHovered(true); }}
        onPointerOut={() => { document.body.style.cursor = 'auto'; setHovered(false); }}
        visible={false}
      >
        <sphereGeometry args={[0.3, 16, 16]} />
      </mesh>

      {/* Visual Star Sphere */}
      <mesh ref={meshRef}>
        <sphereGeometry args={[size, 32, 32]} />
        <meshStandardMaterial 
          color={star.color} 
          emissive={star.color}
          emissiveIntensity={isSelected || hovered ? 2 : 1}
        />
      </mesh>

      {/* Glow Halo */}
      {(isSelected || hovered) && (
        <mesh>
          <sphereGeometry args={[size * 4, 32, 32]} />
          <meshBasicMaterial color={glowColor} transparent opacity={0.3} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
      )}

      {/* Label - fade out when far away? For now keep visible but small */}
      <Billboard
        follow={true}
        lockX={false}
        lockY={false}
        lockZ={false}
      >
        <Text
          position={[0, size + 0.2, 0]}
          fontSize={0.2}
          color={isSelected ? "#fbbf24" : "#ffffff"}
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.02}
          outlineColor="#000000"
          fillOpacity={isSelected || hovered ? 1 : 0.7}
        >
          {star.name}
        </Text>
      </Billboard>

      {/* Reference Line to Plane */}
      {isSelected && (
         <line>
           <bufferGeometry>
             <bufferAttribute
               attach="attributes-position"
               count={2}
               array={new Float32Array([0, 0, 0, 0, -star.position![1], 0])} 
               itemSize={3}
             />
           </bufferGeometry>
           <lineBasicMaterial color="#3b82f6" opacity={0.3} transparent dashSize={0.5} gapSize={0.5} />
         </line>
      )}
    </group>
  );
};

// Schematic Solar System shown when zoomed in
const SolarSystem = ({ opacity }: { opacity: number }) => {
  // Exaggerated scales for visibility at < 1LY zoom
  // 1 LY = 1.0 unit. 
  // Real scale: Neptune is ~0.0004 LY. That's invisible.
  // We use Schematic Scale: Inner planets ~0.05, Outer ~0.15
  
  const planets = [
    { name: "Mercury", dist: 0.02, color: "#a1a1a1", size: 0.002 },
    { name: "Venus", dist: 0.03, color: "#fbbf24", size: 0.003 },
    { name: "Earth", dist: 0.04, color: "#3b82f6", size: 0.003 },
    { name: "Mars", dist: 0.05, color: "#ef4444", size: 0.0025 },
    { name: "Jupiter", dist: 0.08, color: "#d97706", size: 0.008 },
    { name: "Saturn", dist: 0.11, color: "#fcd34d", size: 0.007 },
    { name: "Uranus", dist: 0.14, color: "#22d3ee", size: 0.005 },
    { name: "Neptune", dist: 0.17, color: "#3b82f6", size: 0.005 },
  ];

  return (
    <group>
      {/* The Sun */}
      <mesh>
        <sphereGeometry args={[0.01, 32, 32]} />
        <meshBasicMaterial color="#fbbf24" transparent opacity={opacity} />
      </mesh>
      
      {planets.map((planet, idx) => (
        <group key={idx} rotation={[Math.PI / 2, 0, Math.random() * Math.PI * 2]}> 
          {/* Orbit Line */}
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[planet.dist, planet.dist + 0.001, 64]} />
            <meshBasicMaterial color="#ffffff" opacity={opacity * 0.15} transparent side={THREE.DoubleSide} />
          </mesh>
          {/* Planet */}
          <mesh position={[planet.dist, 0, 0]}>
            <sphereGeometry args={[planet.size, 16, 16]} />
            <meshBasicMaterial color={planet.color} opacity={opacity} transparent />
          </mesh>
        </group>
      ))}
    </group>
  );
};

// The Ecliptic Plane (Yellowish disk, tilted 23.4 degrees)
const EclipticPlane = () => {
  return (
    <group rotation={[23.4 * Math.PI / 180, 0, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[100, 100]} />
        <meshBasicMaterial color="#fbbf24" opacity={0.03} transparent side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <gridHelper args={[100, 20, 0xfbbf24, 0x451a03]} rotation={[0, 0, 0]} />
      <Billboard position={[45, 2, 0]}>
         <Text fontSize={2} color="#fbbf24" fillOpacity={0.3}>黄道面 (Ecliptic Plane)</Text>
      </Billboard>
    </group>
  );
};

const ScaleIndicator = () => {
  const { camera, controls } = useThree();
  const [distance, setDistance] = useState(20);
  
  useFrame(() => {
    // Determine distance from camera to center (0,0,0)
    // Assuming controls.target is 0,0,0 usually, but checking simple distance to origin is safer for "zoom level"
    const d = camera.position.distanceTo(new THREE.Vector3(0,0,0));
    setDistance(d);
  });

  // Calculate dynamic scale bar length
  // We want a bar that represents a nice round number in world units
  // If distance is 50, bar might represent 10 LY.
  // If distance is 0.5, bar might represent 0.1 LY.
  
  let scaleUnitValue = 10;
  let scaleUnitLabel = "10 LY";
  let barWidthPixels = 100; // rough guess

  if (distance > 50) {
    scaleUnitValue = 20;
    scaleUnitLabel = "20 LY";
  } else if (distance > 20) {
    scaleUnitValue = 10;
    scaleUnitLabel = "10 LY";
  } else if (distance > 5) {
    scaleUnitValue = 1;
    scaleUnitLabel = "1 LY";
  } else if (distance > 1) {
    scaleUnitValue = 0.5;
    scaleUnitLabel = "0.5 LY";
  } else {
    // Inside 1 LY
    // 1 LY = 63241 AU
    // distance 0.1 = 6324 AU
    scaleUnitValue = 0.1;
    scaleUnitLabel = "~6300 AU (0.1 LY)";
  }

  // To draw this visually correct, we need to know how many pixels 'scaleUnitValue' takes up on screen.
  // Projection logic:
  // vFOV is camera.fov. Height of view at distance D is 2 * D * tan(fov/2).
  // This is approximation for perspective camera.
  
  const vFOV = (camera as THREE.PerspectiveCamera).fov * Math.PI / 180;
  const visibleHeight = 2 * distance * Math.tan(vFOV / 2);
  // Assume generic screen height (window.innerHeight) to map world units to pixels
  // But inside R3F we don't always have easy pixel access in render loop without useThree size.
  const { size } = useThree();
  const pixelsPerUnit = size.height / visibleHeight;
  const barPixelWidth = scaleUnitValue * pixelsPerUnit;

  return (
    <Html position={[-size.width / 2000, -size.height / 2000, 0]} fullscreen style={{ pointerEvents: 'none' }}>
      <div className="absolute bottom-8 right-8 flex flex-col items-end">
        <div className="flex flex-col items-end gap-1">
          <div className="text-xs text-blue-300 font-mono mb-1">{scaleUnitLabel}</div>
          <div className="h-2 border-x border-b border-blue-500/50 bg-blue-500/10" style={{ width: Math.max(20, barPixelWidth) }}></div>
        </div>
        <div className="text-[10px] text-gray-500 font-mono mt-2">
           Camera Dist: {distance.toFixed(2)} LY
        </div>
      </div>
    </Html>
  );
};

const SceneContent: React.FC<StarSceneProps> = ({ stars, selectedStarId, onSelectStar }) => {
  const { camera } = useThree();
  const [zoomLevel, setZoomLevel] = useState(0); // 0 = far, 1 = close

  useFrame(() => {
    const dist = camera.position.distanceTo(new THREE.Vector3(0,0,0));
    // Transition threshold 1.5 LY
    if (dist < 1.5) {
      setZoomLevel(1 - Math.max(0, dist - 0.5)); // ramp up opacity as we get closer than 1.5
    } else {
      setZoomLevel(0);
    }
  });

  return (
    <>
      <ambientLight intensity={0.5} />
      <OrbitControls 
        enablePan={true} 
        enableZoom={true} 
        enableRotate={true} 
        minDistance={0.1} 
        maxDistance={200}
        autoRotate={!selectedStarId}
        autoRotateSpeed={0.5}
      />

      <Stars radius={300} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

      {/* Main Celestial Grid (Equatorial) */}
      <gridHelper args={[200, 20, 0x1e293b, 0x0f172a]} position={[0, -20, 0]} />
      
      {/* Ecliptic Plane Visual */}
      <EclipticPlane />

      {/* Earth / Solar System Switcher */}
      {zoomLevel < 0.8 && (
        <group>
          {/* Simple Earth Dot for long distance */}
          <mesh visible={zoomLevel < 0.8}>
            <sphereGeometry args={[0.05, 32, 32]} />
            <meshStandardMaterial 
              color="#3b82f6" 
              emissive="#1d4ed8" 
              emissiveIntensity={0.5} 
              opacity={1 - zoomLevel} 
              transparent 
            />
          </mesh>
          <Billboard visible={zoomLevel < 0.8}>
            <Text 
              position={[0, 0.2, 0]} 
              fontSize={0.2} 
              color="#60a5fa" 
              fillOpacity={1 - zoomLevel}
            >
              地球 (Earth)
            </Text>
          </Billboard>
        </group>
      )}
      
      {zoomLevel > 0.1 && (
        <SolarSystem opacity={zoomLevel} />
      )}

      {/* Stars */}
      {stars.map((star) => (
        <StarNode 
          key={star.id} 
          star={star} 
          isSelected={selectedStarId === star.id}
          onSelect={onSelectStar}
        />
      ))}

      <ScaleIndicator />
    </>
  );
}

interface StarSceneProps {
  stars: StarData[];
  selectedStarId: string | null;
  onSelectStar: (star: StarData | null) => void;
}

const StarScene: React.FC<StarSceneProps> = (props) => {
  return (
    <Canvas camera={{ position: [10, 10, 20], fov: 50 }}>
      <color attach="background" args={['#020617']} />
      <SceneContent {...props} />
    </Canvas>
  );
};

export default StarScene;