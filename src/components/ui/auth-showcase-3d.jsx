import { Component, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { motion as Motion, useReducedMotion } from "motion/react";
import * as THREE from "three";
import { AuthLabIllustration } from "@/components/svg/ProductIllustrations";

const CHIP_VERTEX = /* glsl */ `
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

const CHIP_FRAGMENT = /* glsl */ `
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
    float scan = 0.5 + 0.5 * sin(uTime * 2.4 + (vUv.x + vUv.y) * 9.0);
    vec3 col = mix(uPrimary, uAccent, clamp(scan * 0.55 + fresnel * 0.7, 0.0, 1.0));
    gl_FragColor = vec4(col, 0.94);
  }
`;

/** Login 3D Visual: NFC Hardware Keycard & Security Telemetry Vault */
function LoginKeycardScene({ reducedMotion }) {
  const groupRef = useRef(null);
  const ringARef = useRef(null);
  const ringBRef = useRef(null);
  const scaleRef = useRef(reducedMotion ? 1 : 0.85);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPrimary: { value: new THREE.Color("#312e81") },
      uAccent: { value: new THREE.Color("#a3e635") },
    }),
    []
  );

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    uniforms.uTime.value += dt;

    if (groupRef.current) {
      scaleRef.current = THREE.MathUtils.damp(scaleRef.current, 1, 5, dt);
      groupRef.current.scale.setScalar(scaleRef.current);
      groupRef.current.rotation.y =
        Math.sin(t * 0.55) * 0.35 + state.pointer.x * 0.28;
      groupRef.current.rotation.x =
        0.22 + Math.cos(t * 0.45) * 0.08 - state.pointer.y * 0.18;
      groupRef.current.position.y = Math.sin(t * 1.3) * 0.06;
    }
    if (ringARef.current) ringARef.current.rotation.z += dt * 0.42;
    if (ringBRef.current) ringBRef.current.rotation.z -= dt * 0.32;
  });

  return (
    <group ref={groupRef}>
      {/* Smart Keycard Body */}
      <mesh>
        <boxGeometry args={[2.25, 1.38, 0.09]} />
        <meshStandardMaterial color="#1e1b4b" metalness={0.55} roughness={0.28} />
      </mesh>
      {/* Lime Wireframe Circuit Border */}
      <mesh position={[0, 0, 0.052]}>
        <boxGeometry args={[2.16, 1.28, 0.01]} />
        <meshBasicMaterial color="#a3e635" wireframe transparent opacity={0.35} />
      </mesh>
      {/* GLSL Secure Enclave Chip */}
      <mesh position={[-0.55, 0.06, 0.065]}>
        <boxGeometry args={[0.56, 0.46, 0.05]} />
        <shaderMaterial
          vertexShader={CHIP_VERTEX}
          fragmentShader={CHIP_FRAGMENT}
          uniforms={uniforms}
          transparent
        />
      </mesh>
      {/* NFC Antenna Coil */}
      <mesh position={[0.48, 0.06, 0.06]}>
        <torusGeometry args={[0.32, 0.022, 10, 36]} />
        <meshStandardMaterial
          color="#a3e635"
          emissive="#a3e635"
          emissiveIntensity={0.45}
        />
      </mesh>
      <mesh position={[0.48, 0.06, 0.06]}>
        <torusGeometry args={[0.18, 0.018, 10, 32]} />
        <meshStandardMaterial color="#6366f1" metalness={0.7} roughness={0.2} />
      </mesh>
      {/* Status LED Strip */}
      {[-0.75, -0.58, -0.41].map((x) => (
        <mesh key={x} position={[x, -0.44, 0.055]}>
          <sphereGeometry args={[0.036, 10, 10]} />
          <meshBasicMaterial color="#a3e635" />
        </mesh>
      ))}
      {/* Security Orbital Rings */}
      <mesh ref={ringARef} rotation={[Math.PI / 2.6, 0.3, 0]}>
        <torusGeometry args={[1.58, 0.016, 10, 64]} />
        <meshBasicMaterial color="#6366f1" transparent opacity={0.62} />
      </mesh>
      <mesh ref={ringBRef} rotation={[-Math.PI / 2.8, -0.35, 0]}>
        <torusGeometry args={[1.76, 0.012, 10, 64]} />
        <meshBasicMaterial color="#a3e635" transparent opacity={0.45} />
      </mesh>
    </group>
  );
}

/** Register 3D Visual: IoT Starter Kit (MCU + Sensor + Curved Jumper Wires) */
function RegisterKitScene({ reducedMotion }) {
  const groupRef = useRef(null);
  const packetRef = useRef(null);
  const scaleRef = useRef(reducedMotion ? 1 : 0.85);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPrimary: { value: new THREE.Color("#4f46e5") },
      uAccent: { value: new THREE.Color("#a3e635") },
    }),
    []
  );

  const wires = useMemo(() => {
    const specs = [
      {
        color: "#a3e635",
        pts: [
          [-0.4, 0.14, 0.1],
          [0.05, 0.72, 0.35],
          [0.52, 0.56, 0.15],
          [0.86, 0.18, 0.0],
        ],
      },
      {
        color: "#6366f1",
        pts: [
          [-0.4, 0.08, -0.1],
          [0.05, -0.42, 0.32],
          [0.52, -0.25, 0.15],
          [0.86, 0.08, 0.05],
        ],
      },
    ];
    return specs.map((s) => {
      const curve = new THREE.CatmullRomCurve3(
        s.pts.map(([x, y, z]) => new THREE.Vector3(x, y, z))
      );
      return {
        color: s.color,
        curve,
        geometry: new THREE.TubeGeometry(curve, 20, 0.024, 8, false),
      };
    });
  }, []);

  useEffect(() => {
    return () => wires.forEach((w) => w.geometry.dispose());
  }, [wires]);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    uniforms.uTime.value += dt;

    if (groupRef.current) {
      scaleRef.current = THREE.MathUtils.damp(scaleRef.current, 1, 5, dt);
      groupRef.current.scale.setScalar(scaleRef.current);
      groupRef.current.rotation.y =
        Math.sin(t * 0.5) * 0.32 + state.pointer.x * 0.25;
      groupRef.current.rotation.x =
        0.28 + Math.cos(t * 0.4) * 0.07 - state.pointer.y * 0.16;
      groupRef.current.position.y = Math.sin(t * 1.25) * 0.05;
    }
    if (packetRef.current && wires[0]) {
      wires[0].curve.getPointAt((t * 0.45) % 1, packetRef.current.position);
    }
  });

  return (
    <group ref={groupRef}>
      {/* Left: Microcontroller Board */}
      <group position={[-0.78, 0, 0]} rotation={[0.1, 0.25, 0]}>
        <mesh>
          <boxGeometry args={[1.18, 0.12, 0.82]} />
          <meshStandardMaterial color="#1e1b4b" metalness={0.5} roughness={0.3} />
        </mesh>
        <mesh position={[-0.18, 0.1, 0]}>
          <boxGeometry args={[0.42, 0.09, 0.42]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[0.28, 0.09, 0]}>
          <boxGeometry args={[0.3, 0.06, 0.3]} />
          <shaderMaterial
            vertexShader={CHIP_VERTEX}
            fragmentShader={CHIP_FRAGMENT}
            uniforms={uniforms}
            transparent
          />
        </mesh>
      </group>

      {/* Right: Ultrasonic Sensor Module */}
      <group position={[0.96, 0.1, 0]} rotation={[0.15, -0.35, 0]}>
        <mesh>
          <boxGeometry args={[0.82, 0.48, 0.1]} />
          <meshStandardMaterial color="#312e81" metalness={0.5} roughness={0.3} />
        </mesh>
        {[-0.22, 0.22].map((x) => (
          <group key={x} position={[x, 0, 0.14]} rotation={[Math.PI / 2, 0, 0]}>
            <mesh>
              <cylinderGeometry args={[0.15, 0.15, 0.2, 18]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
            </mesh>
            <mesh position={[0, 0.095, 0]}>
              <cylinderGeometry args={[0.11, 0.11, 0.03, 18]} />
              <meshStandardMaterial
                color="#0b101b"
                emissive="#a3e635"
                emissiveIntensity={0.8}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Connecting Jumper Wires + Packet */}
      {wires.map((w, idx) => (
        <mesh key={idx} geometry={w.geometry}>
          <meshStandardMaterial
            color={w.color}
            emissive={w.color}
            emissiveIntensity={0.3}
          />
        </mesh>
      ))}
      <mesh ref={packetRef}>
        <sphereGeometry args={[0.055, 10, 10]} />
        <meshBasicMaterial color="#bef264" />
      </mesh>
    </group>
  );
}

class AuthWebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return <AuthLabIllustration className="w-full max-w-[260px] h-auto" />;
    }
    return this.props.children;
  }
}

const STEPS_BY_VARIANT = {
  login: ["Authenticate", "Roll Profile", "Checkout Gear"],
  register: ["Create Account", "Verify Email", "Join Lab"],
};

export default function AuthShowcase3D({ variant = "login" }) {
  const prefersReducedMotion = useReducedMotion();
  const [glReady, setGlReady] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [isDesktop] = useState(
    () => typeof window !== "undefined" && window.innerWidth >= 1024
  );

  useEffect(() => {
    if (prefersReducedMotion) return;
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % 3);
    }, 2200);
    return () => clearInterval(timer);
  }, [prefersReducedMotion]);

  const steps = STEPS_BY_VARIANT[variant] || STEPS_BY_VARIANT.login;
  const progressPct = activeStep === 0 ? 18 : activeStep === 1 ? 58 : 100;

  return (
    <div className="space-y-3">
      {/* 3D Hardware Visual */}
      <div className="relative h-[155px] w-full flex items-center justify-center">
        {prefersReducedMotion || !isDesktop ? (
          <AuthLabIllustration className="w-full max-w-[260px] h-auto" />
        ) : (
          <AuthWebGLErrorBoundary>
            <div
              className={`w-full h-full transition-opacity duration-700 ease-out ${
                glReady ? "opacity-100" : "opacity-0"
              }`}
            >
              <Canvas
                dpr={[1, 1.5]}
                camera={{ position: [0, 0.22, 3.85], fov: 40 }}
                gl={{
                  alpha: true,
                  antialias: true,
                  powerPreference: "high-performance",
                }}
                onCreated={() => requestAnimationFrame(() => setGlReady(true))}
                style={{ background: "transparent" }}
              >
                <ambientLight intensity={0.65} />
                <pointLight position={[3, 3, 4]} intensity={1.4} color="#a3e635" />
                <pointLight position={[-3, -2, 3]} intensity={1.1} color="#6366f1" />
                {variant === "register" ? (
                  <RegisterKitScene reducedMotion={!!prefersReducedMotion} />
                ) : (
                  <LoginKeycardScene reducedMotion={!!prefersReducedMotion} />
                )}
              </Canvas>
            </div>
          </AuthWebGLErrorBoundary>
        )}
      </div>

      {/* Progressive Pipeline Line */}
      <div className="rounded-xl border border-slate-800/90 bg-slate-900/60 px-3.5 py-2.5 space-y-2">
        <div className="relative h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
          <Motion.div
            className="h-full rounded-full bg-gradient-to-r from-[#4f46e5] via-sky-400 to-[#a3e635]"
            initial={false}
            animate={{ width: `${progressPct}%` }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.55, ease: [0.16, 1, 0.3, 1] }
            }
          />
        </div>
        <div className="grid grid-cols-3 gap-2 text-[11px] font-mono">
          {steps.map((label, idx) => {
            const isCurrent = idx === activeStep;
            const isPassed = idx <= activeStep;
            return (
              <div
                key={label}
                className={`flex items-center gap-1.5 transition-colors ${
                  isCurrent
                    ? "text-[#a3e635] font-semibold"
                    : isPassed
                      ? "text-slate-200"
                      : "text-slate-500"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full flex-shrink-0 transition-colors ${
                    isCurrent
                      ? "bg-[#a3e635] shadow-[0_0_8px_#a3e635]"
                      : isPassed
                        ? "bg-indigo-400"
                        : "bg-slate-700"
                  }`}
                />
                <span className="truncate">{label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
