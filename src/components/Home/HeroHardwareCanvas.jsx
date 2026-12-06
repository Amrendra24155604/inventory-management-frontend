import { Component, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useInView, useReducedMotion } from "motion/react";
import * as THREE from "three";

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uHover;
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;

  void main() {
    vLocalPos = position;
    float pulse = sin(uTime * 1.6 + position.y * 3.0) * (0.018 + uHover * 0.015);
    vec3 displaced = position + normal * pulse;

    vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uHover;
  uniform vec3 uBaseColor;
  uniform vec3 uAccentColor;
  uniform vec3 uRimColor;
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(vViewDir);
    vec3 L = normalize(vec3(0.6, 0.8, 0.5));

    // Half-Lambert diffuse + Fresnel-Schlick rim
    float NdotL = max(0.0, dot(N, L)) * 0.5 + 0.5;
    float fresnel = pow(1.0 - max(0.0, dot(N, V)), 2.6);

    // Subtle sweeping energy scan band
    float scan = smoothstep(0.35, 0.95, sin(vLocalPos.y * 5.0 - uTime * 2.2) * 0.5 + 0.5);

    vec3 col = mix(uBaseColor, uAccentColor, NdotL * 0.55 + scan * 0.25);
    col += uRimColor * fresnel * (0.75 + uHover * 0.45);

    float alpha = clamp(0.18 + fresnel * 0.48 + scan * 0.1, 0.0, 0.72);
    gl_FragColor = vec4(col, alpha);
  }
`;

function HardwareCoreScene({ hovered, reducedMotion, isMobile }) {
  const groupRef = useRef(null);
  const scaleFactorRef = useRef(reducedMotion ? 1 : 0.84);
  const ringARef = useRef(null);
  const ringBRef = useRef(null);
  const sensorGroupARef = useRef(null);
  const sensorGroupBRef = useRef(null);
  const sensorGroupCRef = useRef(null);
  const packetARef = useRef(null);
  const packetBRef = useRef(null);
  const packetCRef = useRef(null);
  const pointsRef = useRef(null);

  const shaderUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uHover: { value: 0 },
      uBaseColor: { value: new THREE.Color("#312e81") },
      uAccentColor: { value: new THREE.Color("#4f46e5") },
      uRimColor: { value: new THREE.Color("#a3e635") },
    }),
    []
  );

  // Curved 3D jumper wires connecting the central telemetry core to 3 IoT sensor modules
  const wireHarness = useMemo(() => {
    const specs = [
      {
        id: "ultrasonic-vcc",
        color: "#a3e635",
        points: [
          [0.72, 0.22, 0.28],
          [1.18, 0.72, 0.56],
          [1.56, 0.62, 0.52],
          [1.82, 0.48, 0.42],
        ],
        hasPacket: true,
      },
      {
        id: "ultrasonic-sig",
        color: "#6366f1",
        points: [
          [0.74, 0.08, 0.34],
          [1.22, -0.14, 0.62],
          [1.6, 0.22, 0.52],
          [1.82, 0.42, 0.46],
        ],
      },
      {
        id: "mcu-spi",
        color: "#a3e635",
        points: [
          [-0.72, 0.24, -0.16],
          [-1.16, 0.82, -0.42],
          [-1.52, 0.76, -0.38],
          [-1.76, 0.58, -0.34],
        ],
        hasPacket: true,
      },
      {
        id: "mcu-gnd",
        color: "#cbd5e1",
        points: [
          [-0.74, 0.1, -0.22],
          [-1.18, 0.05, -0.52],
          [-1.56, 0.34, -0.44],
          [-1.76, 0.52, -0.38],
        ],
      },
      {
        id: "env-i2c",
        color: "#6366f1",
        points: [
          [0.14, -0.74, 0.32],
          [0.52, -1.16, 0.78],
          [0.36, -1.48, 0.94],
          [0.2, -1.58, 0.92],
        ],
        hasPacket: true,
      },
      {
        id: "env-pwr",
        color: "#a3e635",
        points: [
          [0.02, -0.76, 0.26],
          [-0.24, -1.18, 0.68],
          [-0.02, -1.48, 0.88],
          [0.16, -1.58, 0.92],
        ],
      },
    ];

    return specs.map((spec) => {
      const curve = new THREE.CatmullRomCurve3(
        spec.points.map(([x, y, z]) => new THREE.Vector3(x, y, z))
      );
      return {
        ...spec,
        curve,
        geometry: new THREE.TubeGeometry(curve, isMobile ? 12 : 24, 0.02, 6, false),
      };
    });
  }, [isMobile]);

  useEffect(() => {
    return () => {
      wireHarness.forEach((wire) => wire.geometry.dispose());
    };
  }, [wireHarness]);

  const particlePositions = useMemo(() => {
    const count = isMobile ? 24 : 88;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 1.9 + ((i * 37) % 100) * 0.015;
      const theta = (i * 2.39996) % (Math.PI * 2);
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
    }
    return positions;
  }, [isMobile]);

  useFrame((state, delta) => {
    if (reducedMotion) return;

    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    shaderUniforms.uTime.value += dt;
    shaderUniforms.uHover.value = THREE.MathUtils.lerp(
      shaderUniforms.uHover.value,
      hovered ? 1 : 0,
      dt * 4
    );

    if (groupRef.current) {
      const baseScale = isMobile ? 0.88 : 1.02;
      scaleFactorRef.current = THREE.MathUtils.damp(
        scaleFactorRef.current,
        1,
        4.5,
        dt
      );
      groupRef.current.scale.setScalar(baseScale * scaleFactorRef.current);

      const targetX = state.pointer.y * 0.28;
      const targetY = state.pointer.x * 0.36;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetX,
        dt * 3.5
      );
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetY + t * 0.22,
        dt * 3.5
      );
    }

    if (ringARef.current) {
      ringARef.current.rotation.z += dt * (hovered ? 0.65 : 0.32);
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.z -= dt * (hovered ? 0.5 : 0.25);
    }
    if (sensorGroupARef.current) {
      sensorGroupARef.current.rotation.z = Math.sin(t * 1.1) * 0.08;
    }
    if (sensorGroupBRef.current) {
      sensorGroupBRef.current.rotation.x = Math.cos(t * 0.95) * 0.08;
    }
    if (sensorGroupCRef.current) {
      sensorGroupCRef.current.rotation.y += dt * 0.5;
    }

    // Animate telemetry packets flowing along the 3 primary sensor wires
    const speed = hovered ? 0.65 : 0.38;
    if (packetARef.current && wireHarness[0]) {
      wireHarness[0].curve.getPointAt((t * speed) % 1, packetARef.current.position);
    }
    if (packetBRef.current && wireHarness[2]) {
      wireHarness[2].curve.getPointAt(
        (t * speed + 0.33) % 1,
        packetBRef.current.position
      );
    }
    if (packetCRef.current && wireHarness[4]) {
      wireHarness[4].curve.getPointAt(
        (t * speed + 0.66) % 1,
        packetCRef.current.position
      );
    }

    if (pointsRef.current) {
      pointsRef.current.rotation.y += dt * 0.08;
    }
  });

  return (
    <>
      <ambientLight intensity={0.65} />
      <pointLight position={[3, 3, 4]} intensity={1.4} color="#a3e635" />
      <pointLight position={[-3, -2, -2]} intensity={1.1} color="#4f46e5" />

      <group ref={groupRef} scale={isMobile ? 0.88 : 1.02}>
        {/* Custom GLSL Shader Core */}
        <mesh>
          <icosahedronGeometry args={[0.96, isMobile ? 1 : 2]} />
          <shaderMaterial
            vertexShader={VERTEX_SHADER}
            fragmentShader={FRAGMENT_SHADER}
            uniforms={shaderUniforms}
            transparent
            depthWrite={false}
          />
        </mesh>

        {/* Relatable Central IoT Lab Hub / Motherboard Core */}
        <group rotation={[0.18, 0.25, 0]}>
          {/* Main Indigo Controller PCB */}
          <mesh>
            <boxGeometry args={[1.18, 0.1, 0.92]} />
            <meshStandardMaterial
              color="#1e1b4b"
              metalness={0.5}
              roughness={0.32}
            />
          </mesh>
          {/* PCB Trace Silkscreen Border */}
          <mesh position={[0, 0.055, 0]}>
            <boxGeometry args={[1.12, 0.01, 0.86]} />
            <meshBasicMaterial
              color="#a3e635"
              wireframe
              transparent
              opacity={0.4}
            />
          </mesh>
          {/* Central Raised SoC / Microcontroller Die */}
          <mesh position={[0, 0.09, 0]}>
            <boxGeometry args={[0.42, 0.08, 0.42]} />
            <meshStandardMaterial
              color="#312e81"
              emissive="#4f46e5"
              emissiveIntensity={0.65}
              metalness={0.75}
              roughness={0.2}
            />
          </mesh>
          {/* Metallic Heat-Spreader Cap */}
          <mesh position={[0, 0.135, 0]}>
            <boxGeometry args={[0.26, 0.02, 0.26]} />
            <meshStandardMaterial
              color="#cbd5e1"
              metalness={0.9}
              roughness={0.18}
            />
          </mesh>
          {/* Female Pin Header Strips (where jumper wires plug in) */}
          {[-0.38, 0.38].map((z) => (
            <mesh key={z} position={[0, 0.085, z]}>
              <boxGeometry args={[0.92, 0.07, 0.1]} />
              <meshStandardMaterial
                color="#0b101b"
                metalness={0.3}
                roughness={0.6}
              />
            </mesh>
          ))}
          {/* Gold/Lime Pin Contacts along Header */}
          {[-0.36, -0.18, 0, 0.18, 0.36].map((x) => (
            <group key={x}>
              <mesh position={[x, 0.13, 0.38]}>
                <cylinderGeometry args={[0.014, 0.014, 0.04, 8]} />
                <meshStandardMaterial color="#a3e635" metalness={0.8} roughness={0.2} />
              </mesh>
              <mesh position={[x, 0.13, -0.38]}>
                <cylinderGeometry args={[0.014, 0.014, 0.04, 8]} />
                <meshStandardMaterial color="#a3e635" metalness={0.8} roughness={0.2} />
              </mesh>
            </group>
          ))}
          {/* 2.4GHz Wi-Fi / Telemetry Antenna */}
          <group position={[-0.46, 0.26, -0.32]}>
            <mesh>
              <cylinderGeometry args={[0.024, 0.032, 0.42, 12]} />
              <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.22, 0]}>
              <sphereGeometry args={[0.032, 10, 10]} />
              <meshBasicMaterial color="#a3e635" />
            </mesh>
          </group>
          {/* USB-C Power Connector */}
          <mesh position={[0.56, 0.07, 0]}>
            <boxGeometry args={[0.14, 0.08, 0.24]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.18} />
          </mesh>
        </group>

        {/* Precision Wireframe Cage */}
        <mesh>
          <icosahedronGeometry args={[1.05, 1]} />
          <meshBasicMaterial
            color="#a3e635"
            wireframe
            transparent
            opacity={0.42}
          />
        </mesh>

        {/* Orbital Telemetry Ring A */}
        <mesh ref={ringARef} rotation={[Math.PI / 3, 0.35, 0]}>
          <torusGeometry args={[1.52, 0.018, 10, isMobile ? 36 : 72]} />
          <meshBasicMaterial color="#6366f1" transparent opacity={0.68} />
        </mesh>

        {/* Orbital Telemetry Ring B */}
        <mesh ref={ringBRef} rotation={[-Math.PI / 3.4, -0.4, 0]}>
          <torusGeometry args={[1.8, 0.014, 10, isMobile ? 36 : 72]} />
          <meshBasicMaterial color="#a3e635" transparent opacity={0.55} />
        </mesh>

        {/* 3D Curved Jumper Wires */}
        {wireHarness.map((wire) => (
          <mesh key={wire.id} geometry={wire.geometry}>
            <meshStandardMaterial
              color={wire.color}
              emissive={wire.color}
              emissiveIntensity={0.25}
              metalness={0.35}
              roughness={0.35}
            />
          </mesh>
        ))}

        {/* Live Data-Packet Pulses Traveling Along Wires */}
        <mesh ref={packetARef}>
          <sphereGeometry args={[0.048, 10, 10]} />
          <meshBasicMaterial color="#bef264" />
        </mesh>
        <mesh ref={packetBRef}>
          <sphereGeometry args={[0.048, 10, 10]} />
          <meshBasicMaterial color="#bef264" />
        </mesh>
        <mesh ref={packetCRef}>
          <sphereGeometry args={[0.048, 10, 10]} />
          <meshBasicMaterial color="#a3e635" />
        </mesh>

        {/* Sensor 1: Ultrasonic / LiDAR Rangefinder Module */}
        <group
          ref={sensorGroupARef}
          position={[1.86, 0.45, 0.44]}
          rotation={[0.2, -0.55, 0.12]}
        >
          <mesh>
            <boxGeometry args={[0.52, 0.28, 0.05]} />
            <meshStandardMaterial color="#1e1b4b" metalness={0.5} roughness={0.3} />
          </mesh>
          {[-0.14, 0.14].map((x) => (
            <group key={x} position={[x, 0, 0.08]} rotation={[Math.PI / 2, 0, 0]}>
              <mesh>
                <cylinderGeometry args={[0.095, 0.095, 0.12, 16]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
              </mesh>
              <mesh position={[0, 0.055, 0]}>
                <cylinderGeometry args={[0.068, 0.068, 0.02, 16]} />
                <meshStandardMaterial
                  color="#0b101b"
                  emissive="#a3e635"
                  emissiveIntensity={0.85}
                />
              </mesh>
            </group>
          ))}
        </group>

        {/* Sensor 2: ESP32 / MCU Compute Node */}
        <group
          ref={sensorGroupBRef}
          position={[-1.82, 0.55, -0.36]}
          rotation={[0.35, 0.5, -0.15]}
        >
          <mesh>
            <boxGeometry args={[0.54, 0.05, 0.34]} />
            <meshStandardMaterial color="#1e1b4b" metalness={0.45} roughness={0.35} />
          </mesh>
          <mesh position={[-0.1, 0.055, 0]}>
            <boxGeometry args={[0.2, 0.06, 0.2]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.88} roughness={0.2} />
          </mesh>
          <mesh position={[0.14, 0.045, 0]}>
            <boxGeometry args={[0.12, 0.04, 0.12]} />
            <meshStandardMaterial
              color="#4f46e5"
              emissive="#a3e635"
              emissiveIntensity={0.75}
            />
          </mesh>
          {[-0.18, -0.06, 0.06, 0.18].map((x) => (
            <mesh key={x} position={[x, -0.05, 0.13]}>
              <cylinderGeometry args={[0.012, 0.012, 0.09, 6]} />
              <meshStandardMaterial color="#a3e635" metalness={0.7} roughness={0.25} />
            </mesh>
          ))}
        </group>

        {/* Sensor 3: Environmental / Optical Telemetry Pod */}
        <group ref={sensorGroupCRef} position={[0.18, -1.62, 0.92]}>
          <mesh>
            <cylinderGeometry args={[0.2, 0.22, 0.1, 6]} />
            <meshStandardMaterial color="#312e81" metalness={0.65} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.08, 0]}>
            <sphereGeometry args={[0.12, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial
              color="#4f46e5"
              emissive="#6366f1"
              emissiveIntensity={0.65}
              metalness={0.4}
              roughness={0.2}
            />
          </mesh>
          <mesh position={[0.13, 0.07, 0]}>
            <sphereGeometry args={[0.032, 8, 8]} />
            <meshBasicMaterial color="#a3e635" />
          </mesh>
        </group>

        {/* Subtle Orbital Node Particles */}
        <points ref={pointsRef}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[particlePositions, 3]}
            />
          </bufferGeometry>
          <pointsMaterial
            color="#a3e635"
            size={0.044}
            transparent
            opacity={0.75}
            sizeAttenuation
          />
        </points>
      </group>
    </>
  );
}

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

export default function HeroHardwareCanvas({ hovered = false, className = "" }) {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef(null);
  const inView = useInView(containerRef, { margin: "120px" });
  const [glReady, setGlReady] = useState(false);
  const [isMobile] = useState(
    () => typeof window !== "undefined" && window.innerWidth < 768
  );

  if (prefersReducedMotion) {
    return null;
  }

  return (
    <WebGLErrorBoundary>
      <div
        ref={containerRef}
        aria-hidden="true"
        className={`pointer-events-none select-none transition-opacity duration-700 ease-out ${
          glReady ? "opacity-100" : "opacity-0"
        } ${className}`}
      >
        <Canvas
          frameloop={inView ? "always" : "never"}
          dpr={isMobile ? 1 : [1, 1.5]}
          camera={{ position: [0, 0, 5.75], fov: 42 }}
          gl={{
            alpha: true,
            antialias: !isMobile,
            powerPreference: "high-performance",
          }}
          onCreated={() => requestAnimationFrame(() => setGlReady(true))}
          style={{ background: "transparent" }}
        >
          <HardwareCoreScene
            hovered={hovered}
            reducedMotion={!!prefersReducedMotion}
            isMobile={isMobile}
          />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
