import { Component, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { AnimatePresence, motion as Motion, useInView, useReducedMotion } from "motion/react";
import { Cpu, Radio, Zap, ArrowRight, Rotate3d } from "lucide-react";
import * as THREE from "three";
import { SplitHeading } from "@/components/ui/split-heading";
import { ShimmerButton } from "@/components/ui/shimmer-button";
import { TiltCard } from "@/components/ui/tilt-card";
import { cn } from "@/lib/utils";

const HARDWARE_MODULES = [
  {
    id: "soc",
    name: "ESP32 Compute Node",
    tag: "MCU · Wi-Fi / BLE",
    icon: Cpu,
    summary:
      "Dual-core microcontroller module with GPIO headers, RF shielding, and live telemetry firmware.",
    specs: [
      { label: "Clock", value: "240 MHz Dual-Core" },
      { label: "Bus", value: "SPI / I2C / UART" },
      { label: "Checkout", value: "Roll-number linked" },
    ],
  },
  {
    id: "sensor",
    name: "Ultrasonic & LiDAR Array",
    tag: "Range · Autonomous",
    icon: Radio,
    summary:
      "Dual-transducer acoustic and optical ranging module for robotics, rovers, and obstacle avoidance.",
    specs: [
      { label: "Range", value: "2 cm – 400 cm" },
      { label: "Beam", value: "15° Precision Cone" },
      { label: "Status", value: "Calibrated in Lab" },
    ],
  },
  {
    id: "relay",
    name: "Smart Power & Relay Hub",
    tag: "Power · 5V / 12V",
    icon: Zap,
    summary:
      "Isolated multi-channel relay and voltage regulation stage for actuators, motors, and fest rigs.",
    specs: [
      { label: "Channels", value: "4x Opto-Isolated" },
      { label: "Load", value: "10A @ 250VAC" },
      { label: "Protection", value: "Surge & Flyback" },
    ],
  },
];

const PULSE_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const PULSE_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform vec3 uPrimary;
  uniform vec3 uAccent;
  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(vViewDir);
    float fresnel = pow(1.0 - max(0.0, dot(N, V)), 2.2);
    float grid = step(0.86, fract(vUv.x * 8.0)) + step(0.86, fract(vUv.y * 8.0));
    float wave = 0.5 + 0.5 * sin(uTime * 2.6 + (vUv.x + vUv.y) * 10.0);

    vec3 col = mix(uPrimary, uAccent, clamp(wave * 0.55 + fresnel * 0.65 + grid * 0.35, 0.0, 1.0));
    gl_FragColor = vec4(col, 0.92);
  }
`;

function SocModel({ reducedMotion }) {
  const groupRef = useRef(null);
  const ringRef = useRef(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPrimary: { value: new THREE.Color("#312e81") },
      uAccent: { value: new THREE.Color("#a3e635") },
    }),
    []
  );

  const pinOffsets = useMemo(() => [-1.05, -0.75, -0.45, -0.15, 0.15, 0.45, 0.75, 1.05], []);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    uniforms.uTime.value += dt;
    if (groupRef.current) {
      groupRef.current.rotation.y += dt * 0.25;
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.4) * 0.06;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z -= dt * 0.45;
    }
  });

  return (
    <group ref={groupRef} rotation={[0.35, -0.4, 0.08]}>
      {/* Main PCB */}
      <mesh>
        <boxGeometry args={[2.6, 0.14, 1.45]} />
        <meshStandardMaterial color="#1e1b4b" metalness={0.45} roughness={0.35} />
      </mesh>
      {/* Lime PCB Edge Trim */}
      <mesh position={[0, 0.08, 0]}>
        <boxGeometry args={[2.54, 0.02, 1.38]} />
        <meshBasicMaterial color="#a3e635" wireframe transparent opacity={0.35} />
      </mesh>
      {/* RF Shield */}
      <mesh position={[-0.55, 0.18, 0]}>
        <boxGeometry args={[0.92, 0.2, 0.92]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
      </mesh>
      {/* GLSL Silicon Die */}
      <mesh position={[0.45, 0.16, 0]}>
        <boxGeometry args={[0.62, 0.14, 0.62]} />
        <shaderMaterial
          vertexShader={PULSE_VERTEX}
          fragmentShader={PULSE_FRAGMENT}
          uniforms={uniforms}
          transparent
        />
      </mesh>
      {/* USB-C Port */}
      <mesh position={[1.28, 0.14, 0]}>
        <boxGeometry args={[0.24, 0.14, 0.44]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.18} />
      </mesh>
      {/* GPIO Pin Headers */}
      {pinOffsets.map((x) => (
        <group key={x}>
          <mesh position={[x, -0.16, 0.58]}>
            <cylinderGeometry args={[0.032, 0.032, 0.34, 8]} />
            <meshStandardMaterial color="#a3e635" metalness={0.7} roughness={0.25} />
          </mesh>
          <mesh position={[x, -0.16, -0.58]}>
            <cylinderGeometry args={[0.032, 0.032, 0.34, 8]} />
            <meshStandardMaterial color="#a3e635" metalness={0.7} roughness={0.25} />
          </mesh>
        </group>
      ))}
      {/* Telemetry Ring */}
      <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.45, 0]}>
        <torusGeometry args={[1.55, 0.018, 12, 64]} />
        <meshBasicMaterial color="#6366f1" transparent opacity={0.65} />
      </mesh>
    </group>
  );
}

function SensorModel({ reducedMotion }) {
  const groupRef = useRef(null);
  const waveARef = useRef(null);
  const waveBRef = useRef(null);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.rotation.y += dt * 0.25;
      groupRef.current.position.y = Math.sin(t * 1.4) * 0.06;
    }
    if (waveARef.current) {
      const s = 0.8 + ((t * 0.7) % 1) * 0.9;
      waveARef.current.scale.setScalar(s);
      waveARef.current.material.opacity = Math.max(0, 1 - ((t * 0.7) % 1)) * 0.75;
    }
    if (waveBRef.current) {
      const s = 0.8 + (((t * 0.7 + 0.5) % 1)) * 0.9;
      waveBRef.current.scale.setScalar(s);
      waveBRef.current.material.opacity = Math.max(0, 1 - (((t * 0.7 + 0.5) % 1))) * 0.65;
    }
  });

  return (
    <group ref={groupRef} rotation={[0.25, -0.35, 0]}>
      {/* Sensor Carrier Board */}
      <mesh>
        <boxGeometry args={[2.5, 1.15, 0.16]} />
        <meshStandardMaterial color="#312e81" metalness={0.5} roughness={0.3} />
      </mesh>
      {/* Dual Transducer Barrels */}
      {[-0.64, 0.64].map((x) => (
        <group key={x} position={[x, 0, 0.32]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh>
            <cylinderGeometry args={[0.42, 0.42, 0.52, 24]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.24, 0]}>
            <cylinderGeometry args={[0.32, 0.32, 0.08, 24]} />
            <meshStandardMaterial
              color="#0b101b"
              emissive="#a3e635"
              emissiveIntensity={0.65}
              metalness={0.4}
              roughness={0.3}
            />
          </mesh>
        </group>
      ))}
      {/* Center Crystal Oscillator */}
      <mesh position={[0, 0.32, 0.14]}>
        <boxGeometry args={[0.38, 0.18, 0.16]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
      </mesh>
      {/* Expanding Acoustic / LiDAR Waves */}
      <mesh ref={waveARef} position={[0, 0, 1.05]}>
        <torusGeometry args={[0.85, 0.022, 12, 48]} />
        <meshBasicMaterial color="#a3e635" transparent opacity={0.7} />
      </mesh>
      <mesh ref={waveBRef} position={[0, 0, 1.35]}>
        <torusGeometry args={[0.85, 0.018, 12, 48]} />
        <meshBasicMaterial color="#6366f1" transparent opacity={0.6} />
      </mesh>
    </group>
  );
}

function RelayModel({ reducedMotion }) {
  const groupRef = useRef(null);
  const coilRef = useRef(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPrimary: { value: new THREE.Color("#4f46e5") },
      uAccent: { value: new THREE.Color("#a3e635") },
    }),
    []
  );

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    uniforms.uTime.value += dt;
    if (groupRef.current) {
      groupRef.current.rotation.y += dt * 0.28;
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.4) * 0.06;
    }
    if (coilRef.current) {
      coilRef.current.rotation.z += dt * 0.5;
    }
  });

  const corners = [
    [-0.75, 0.25, -0.75],
    [0.75, 0.25, -0.75],
    [-0.75, 0.25, 0.75],
    [0.75, 0.25, 0.75],
  ];

  return (
    <group ref={groupRef} rotation={[0.35, 0.3, 0]}>
      {/* Hexagonal Base */}
      <mesh>
        <cylinderGeometry args={[1.35, 1.45, 0.24, 6]} />
        <meshStandardMaterial color="#1e1b4b" metalness={0.65} roughness={0.28} />
      </mesh>
      {/* GLSL Energy Core */}
      <mesh position={[0, 0.52, 0]}>
        <cylinderGeometry args={[0.56, 0.56, 0.85, 24]} />
        <shaderMaterial
          vertexShader={PULSE_VERTEX}
          fragmentShader={PULSE_FRAGMENT}
          uniforms={uniforms}
          transparent
        />
      </mesh>
      {/* Stator Inductor Rings */}
      <mesh ref={coilRef} position={[0, 0.52, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.96, 0.055, 14, 48]} />
        <meshStandardMaterial color="#6366f1" metalness={0.75} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0.52, 0]} rotation={[0.6, 0.4, 0]}>
        <torusGeometry args={[1.18, 0.025, 12, 56]} />
        <meshBasicMaterial color="#a3e635" transparent opacity={0.68} />
      </mesh>
      {/* 4 Channel Status Pillars */}
      {corners.map(([x, y, z], idx) => (
        <group key={idx} position={[x, y, z]}>
          <mesh>
            <cylinderGeometry args={[0.12, 0.14, 0.42, 12]} />
            <meshStandardMaterial color="#312e81" metalness={0.7} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.25, 0]}>
            <sphereGeometry args={[0.09, 12, 12]} />
            <meshStandardMaterial
              color="#a3e635"
              emissive="#a3e635"
              emissiveIntensity={0.85}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function SmoothModelStage({ reducedMotion, children }) {
  const stageGroupRef = useRef(null);
  const scaleRef = useRef(reducedMotion ? 1 : 0.84);
  const rotRef = useRef(reducedMotion ? 0 : -0.35);

  useFrame((_, delta) => {
    if (reducedMotion || !stageGroupRef.current) return;
    const dt = Math.min(delta, 0.05);
    scaleRef.current = THREE.MathUtils.damp(scaleRef.current, 1, 5.5, dt);
    rotRef.current = THREE.MathUtils.damp(rotRef.current, 0, 5.0, dt);
    stageGroupRef.current.scale.setScalar(scaleRef.current);
    stageGroupRef.current.rotation.y = rotRef.current;
  });

  return <group ref={stageGroupRef}>{children}</group>;
}

class LabWebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="h-full w-full flex items-center justify-center text-xs font-mono text-slate-500 dark:text-slate-400">
          3D preview unavailable on this device
        </div>
      );
    }
    return this.props.children;
  }
}

export default function HardwareLab3D() {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const stageRef = useRef(null);
  const shouldMountCanvas = useInView(stageRef, { once: true, margin: "240px" });
  const isStageVisible = useInView(stageRef, { margin: "120px" });
  const [canvasReady, setCanvasReady] = useState(false);
  const [glReady, setGlReady] = useState(false);
  const [isMobile] = useState(
    () => typeof window !== "undefined" && window.innerWidth < 768
  );
  const [selectedId, setSelectedId] = useState("soc");

  useEffect(() => {
    if (!shouldMountCanvas) return;
    let cancelled = false;
    const activate = () => {
      if (!cancelled) setCanvasReady(true);
    };
    if (typeof window !== "undefined" && "requestIdleCallback" in window) {
      const id = window.requestIdleCallback(activate, { timeout: 220 });
      return () => {
        cancelled = true;
        window.cancelIdleCallback(id);
      };
    }
    const timer = setTimeout(activate, 120);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [shouldMountCanvas]);
  const activeModule =
    HARDWARE_MODULES.find((m) => m.id === selectedId) || HARDWARE_MODULES[0];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl space-y-2.5">
          <p className="text-xs font-mono uppercase tracking-[0.18em] text-indigo-900 dark:text-[#a3e635]">
            Interactive 3D Lab Bench
          </p>
          <SplitHeading
            as="h2"
            variant="decode"
            highlightWord="3D."
            className="type-section font-bold text-slate-900 dark:text-white font-display"
          >
            Inspect lab hardware in 3D.
          </SplitHeading>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Drag to orbit any assembly 360° and preview the core hardware classes
            tracked across IoT Labs before requesting them in Inventory.
          </p>
        </div>

        {/* Sliding Module Selector Pills (matching Teams.jsx) */}
        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label="Select 3D hardware assembly"
        >
          {HARDWARE_MODULES.map((mod) => {
            const ModIcon = mod.icon;
            const active = mod.id === selectedId;
            return (
              <button
                key={mod.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedId(mod.id)}
                className={cn(
                  "relative inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:focus-visible:ring-[#a3e635]",
                  active
                    ? "text-white border-transparent"
                    : "border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                )}
              >
                {active && (
                  <Motion.span
                    layoutId="hardware-3d-module-pill"
                    transition={{ type: "spring", stiffness: 450, damping: 35 }}
                    className="absolute inset-0 rounded-full bg-slate-950 dark:bg-indigo-600 -z-0"
                  />
                )}
                <ModIcon className="relative z-10 w-3.5 h-3.5" aria-hidden="true" />
                <span className="relative z-10">{mod.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Unobstructed 3D Stage + Specs Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Left: Open Transparent 3D Viewport over ShapeGrid */}
        <div
          ref={stageRef}
          className="lg:col-span-7 relative h-[300px] sm:h-[360px] rounded-3xl border border-indigo-950/15 dark:border-slate-800/90 bg-white/30 dark:bg-[#0a0e17]/35 overflow-hidden"
        >
          <div className="pointer-events-none absolute top-3.5 left-4 z-10 inline-flex items-center gap-1.5 rounded-full border border-indigo-950/15 dark:border-slate-700/80 bg-white/85 dark:bg-[#0a0e17]/85 px-3 py-1 text-[11px] font-mono text-slate-700 dark:text-slate-300">
            <Rotate3d className="w-3.5 h-3.5 text-indigo-700 dark:text-[#a3e635]" aria-hidden="true" />
            <span>Drag to orbit 360°</span>
          </div>

          <LabWebGLErrorBoundary>
            {canvasReady && (
              <div
                className={`w-full h-full transition-opacity duration-700 ease-out ${
                  glReady ? "opacity-100" : "opacity-0"
                }`}
              >
                <Canvas
                  frameloop={isStageVisible ? "always" : "never"}
                  dpr={isMobile ? 1 : [1, 1.5]}
                  camera={{ position: [0, 1.35, 4.35], fov: 40 }}
                  gl={{
                    alpha: true,
                    antialias: !isMobile,
                    powerPreference: "high-performance",
                  }}
                  onCreated={() => requestAnimationFrame(() => setGlReady(true))}
                  style={{ background: "transparent" }}
                >
                  <ambientLight intensity={0.65} />
                  <pointLight position={[4, 4, 4]} intensity={1.5} color="#a3e635" />
                  <pointLight position={[-4, -2, 3]} intensity={1.2} color="#6366f1" />
                  <directionalLight position={[0, 5, 2]} intensity={0.8} color="#ffffff" />

                  <SmoothModelStage key={selectedId} reducedMotion={!!prefersReducedMotion}>
                    {selectedId === "soc" && (
                      <SocModel reducedMotion={!!prefersReducedMotion} />
                    )}
                    {selectedId === "sensor" && (
                      <SensorModel reducedMotion={!!prefersReducedMotion} />
                    )}
                    {selectedId === "relay" && (
                      <RelayModel reducedMotion={!!prefersReducedMotion} />
                    )}
                  </SmoothModelStage>

                  <OrbitControls
                    enableZoom={false}
                    enablePan={false}
                    autoRotate={false}
                    dampingFactor={0.08}
                  />
                </Canvas>
              </div>
            )}
          </LabWebGLErrorBoundary>
        </div>

        {/* Right: 3D Tilt Specs Card */}
        <div className="lg:col-span-5">
          <TiltCard>
            <div className="rounded-3xl border border-indigo-950/15 dark:border-slate-800 bg-white/95 dark:bg-[#0a0e17]/95 backdrop-blur-sm p-6 sm:p-7 shadow-xl shadow-indigo-950/10 space-y-5">
              <AnimatePresence mode="wait">
                <Motion.div
                  key={activeModule.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center rounded-full bg-indigo-950/10 dark:bg-indigo-500/15 px-3 py-1 text-[11px] font-mono font-semibold text-indigo-900 dark:text-indigo-300">
                      {activeModule.tag}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white font-display">
                      {activeModule.name}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {activeModule.summary}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 pt-1">
                    {activeModule.specs.map((spec) => (
                      <div
                        key={spec.label}
                        className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/70 p-2.5"
                      >
                        <p className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          {spec.label}
                        </p>
                        <p className="mt-0.5 text-xs font-semibold text-slate-900 dark:text-white">
                          {spec.value}
                        </p>
                      </div>
                    ))}
                  </div>
                </Motion.div>
              </AnimatePresence>

              <ShimmerButton
                type="button"
                onClick={() => navigate("/inventory")}
                background="#a3e635"
                shimmerColor="#f7fee7"
                className="w-full justify-center gap-2 text-sm font-bold text-slate-950 shadow-sm border-lime-500/40"
              >
                <span>Open in Lab Inventory</span>
                <ArrowRight className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
              </ShimmerButton>
            </div>
          </TiltCard>
        </div>
      </div>
    </div>
  );
}
