import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

let cachedPcbTexture = null;

/** Shared 512x512 procedural PCB copper trace + via + silkscreen bump/roughness map */
function getPcbTraceTexture() {
  if (cachedPcbTexture || typeof document === "undefined") return cachedPcbTexture;
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  // Matte solder-mask base
  ctx.fillStyle = "#5a5a5a";
  ctx.fillRect(0, 0, 512, 512);

  // Subtle fiberglass weave
  ctx.strokeStyle = "rgba(255,255,255,0.06)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 512; i += 8) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  // Crisp copper traces & 45-degree bus routes
  ctx.strokeStyle = "#d4d4d4";
  ctx.lineWidth = 3;
  for (let y = 32; y < 480; y += 36) {
    ctx.beginPath();
    ctx.moveTo(20, y);
    ctx.lineTo(170, y);
    ctx.lineTo(205, y + 18);
    ctx.lineTo(350, y + 18);
    ctx.lineTo(380, y);
    ctx.lineTo(492, y);
    ctx.stroke();
  }

  // Plated via pads
  ctx.fillStyle = "#f5f5f5";
  for (let x = 48; x < 480; x += 64) {
    for (let y = 48; y < 480; y += 72) {
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Silkscreen border & micro reference ticks
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 492, 492);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  cachedPcbTexture = tex;
  return tex;
}

/** Single-draw-call instanced gold pin header strip */
export function InstancedPinHeader({
  rows = 2,
  cols = 15,
  spacing = 0.05,
  pinRadius = 0.01,
  pinHeight = 0.12,
  position = [0, 0, 0],
  color = "#e2b857",
}) {
  const meshRef = useRef(null);
  const count = rows * cols;

  useEffect(() => {
    if (!meshRef.current) return;
    const dummy = new THREE.Object3D();
    let idx = 0;
    const xStart = -((cols - 1) * spacing) / 2;
    const zStart = -((rows - 1) * spacing) / 2;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        dummy.position.set(xStart + c * spacing, 0, zStart + r * spacing);
        dummy.updateMatrix();
        meshRef.current.setMatrixAt(idx++, dummy.matrix);
      }
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [rows, cols, spacing]);

  return (
    <instancedMesh ref={meshRef} args={[null, null, count]} position={position}>
      <cylinderGeometry args={[pinRadius, pinRadius, pinHeight, 6]} />
      <meshStandardMaterial color={color} metalness={0.88} roughness={0.22} />
    </instancedMesh>
  );
}

function SbcModel({ active, pcbTex }) {
  return (
    <group>
      <mesh>
        <boxGeometry args={[1.38, 0.05, 0.9]} />
        <meshStandardMaterial
          color="#0f2d2e"
          metalness={0.38}
          roughness={0.38}
          bumpMap={pcbTex}
          bumpScale={0.012}
          roughnessMap={pcbTex}
        />
      </mesh>
      {/* Crisp Gold Mounting Pads */}
      {[
        [-0.62, 0.028, -0.38],
        [0.62, 0.028, -0.38],
        [-0.62, 0.028, 0.38],
        [0.62, 0.028, 0.38],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]}>
          <cylinderGeometry args={[0.036, 0.036, 0.008, 12]} />
          <meshStandardMaterial color="#e2b857" metalness={0.9} roughness={0.18} />
        </mesh>
      ))}
      <mesh position={[-0.08, 0.05, 0.02]}>
        <boxGeometry args={[0.34, 0.04, 0.34]} />
        <meshStandardMaterial color="#111827" roughness={0.5} />
      </mesh>
      <mesh position={[-0.08, 0.085, 0.02]}>
        <boxGeometry args={[0.28, 0.04, 0.28]} />
        <meshStandardMaterial
          color="#cbd5e1"
          metalness={0.9}
          roughness={0.18}
          emissive={active ? "#a3e635" : "#312e81"}
          emissiveIntensity={active ? 0.35 : 0.08}
        />
      </mesh>
      {[
        [0.58, 0.12, -0.2],
        [0.58, 0.12, 0.05],
      ].map(([x, y, z], idx) => (
        <mesh key={idx} position={[x, y, z]}>
          <boxGeometry args={[0.24, 0.18, 0.2]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.88} roughness={0.22} />
        </mesh>
      ))}
      <mesh position={[0.56, 0.13, 0.29]}>
        <boxGeometry args={[0.28, 0.2, 0.22]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.24} />
      </mesh>
      <mesh position={[-0.12, 0.045, -0.34]}>
        <boxGeometry args={[0.98, 0.036, 0.1]} />
        <meshStandardMaterial color="#0b101b" roughness={0.65} />
      </mesh>
      <InstancedPinHeader rows={2} cols={18} spacing={0.048} position={[-0.12, 0.09, -0.34]} />
      <mesh position={[-0.58, 0.04, 0.22]}>
        <boxGeometry args={[0.05, 0.025, 0.03]} />
        <meshBasicMaterial color="#a3e635" />
      </mesh>
    </group>
  );
}

function Esp32Model({ active, pcbTex, isNodeMcu = false }) {
  return (
    <group>
      <mesh>
        <boxGeometry args={[0.88, 0.04, 0.48]} />
        <meshStandardMaterial
          color={isNodeMcu ? "#111827" : "#141829"}
          metalness={0.38}
          roughness={0.4}
          bumpMap={pcbTex}
          bumpScale={0.01}
          roughnessMap={pcbTex}
        />
      </mesh>
      <mesh position={[-0.16, 0.058, 0]}>
        <boxGeometry args={[0.34, 0.075, 0.32]} />
        <meshStandardMaterial
          color="#cbd5e1"
          metalness={0.92}
          roughness={0.16}
          emissive={active ? "#a3e635" : "#000000"}
          emissiveIntensity={active ? 0.25 : 0}
        />
      </mesh>
      <mesh position={[-0.38, 0.025, 0]}>
        <boxGeometry args={[0.09, 0.01, 0.26]} />
        <meshStandardMaterial color="#e2b857" metalness={0.85} roughness={0.22} />
      </mesh>
      <mesh position={[0.4, 0.048, 0]}>
        <boxGeometry args={[0.11, 0.05, 0.16]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.18} />
      </mesh>
      <InstancedPinHeader rows={1} cols={14} spacing={0.05} pinHeight={0.1} position={[0, -0.035, 0.19]} />
      <InstancedPinHeader rows={1} cols={14} spacing={0.05} pinHeight={0.1} position={[0, -0.035, -0.19]} />
      <mesh position={[0.2, 0.035, -0.12]}>
        <sphereGeometry args={[0.02, 8, 8]} />
        <meshBasicMaterial color="#a3e635" />
      </mesh>
    </group>
  );
}

function ArduinoUnoModel({ active, pcbTex }) {
  return (
    <group>
      <mesh>
        <boxGeometry args={[0.92, 0.042, 0.64]} />
        <meshStandardMaterial
          color="#163049"
          metalness={0.4}
          roughness={0.36}
          bumpMap={pcbTex}
          bumpScale={0.011}
          roughnessMap={pcbTex}
        />
      </mesh>
      <mesh position={[0.05, 0.04, 0]} rotation={[0, Math.PI / 4, 0]}>
        <boxGeometry args={[0.2, 0.038, 0.2]} />
        <meshStandardMaterial
          color="#0f172a"
          roughness={0.42}
          emissive={active ? "#4f46e5" : "#000000"}
          emissiveIntensity={active ? 0.45 : 0}
        />
      </mesh>
      <mesh position={[-0.4, 0.075, -0.11]}>
        <boxGeometry args={[0.18, 0.1, 0.16]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.18} />
      </mesh>
      <mesh position={[-0.38, 0.07, 0.17]}>
        <boxGeometry args={[0.2, 0.09, 0.13]} />
        <meshStandardMaterial color="#0b101b" roughness={0.6} />
      </mesh>
      <mesh position={[0.08, 0.045, -0.26]}>
        <boxGeometry args={[0.6, 0.055, 0.055]} />
        <meshStandardMaterial color="#0b101b" roughness={0.65} />
      </mesh>
      <mesh position={[0.08, 0.045, 0.26]}>
        <boxGeometry args={[0.6, 0.055, 0.055]} />
        <meshStandardMaterial color="#0b101b" roughness={0.65} />
      </mesh>
      <mesh position={[0.36, 0.04, -0.15]}>
        <cylinderGeometry args={[0.028, 0.028, 0.03, 10]} />
        <meshStandardMaterial color="#a3e635" roughness={0.35} />
      </mesh>
    </group>
  );
}

function SlimMcuModel({ active, isPico = false }) {
  return (
    <group>
      <mesh>
        <boxGeometry args={[0.68, 0.036, 0.28]} />
        <meshStandardMaterial color={isPico ? "#113b2f" : "#1e2a5a"} metalness={0.38} roughness={0.42} />
      </mesh>
      <mesh position={[0.02, 0.032, 0]} rotation={isPico ? [0, 0, 0] : [0, Math.PI / 4, 0]}>
        <boxGeometry args={[0.14, 0.03, 0.14]} />
        <meshStandardMaterial
          color="#0b101b"
          emissive={active ? "#a3e635" : "#312e81"}
          emissiveIntensity={active ? 0.55 : 0.15}
        />
      </mesh>
      <mesh position={[-0.31, 0.04, 0]}>
        <boxGeometry args={[0.09, 0.045, 0.11]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
      </mesh>
      {isPico && (
        <mesh position={[-0.14, 0.035, 0]}>
          <boxGeometry args={[0.06, 0.03, 0.05]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.4} />
        </mesh>
      )}
      <InstancedPinHeader rows={1} cols={12} spacing={0.048} pinHeight={0.09} position={[0, -0.03, 0.11]} />
      <InstancedPinHeader rows={1} cols={12} spacing={0.048} pinHeight={0.09} position={[0, -0.03, -0.11]} />
    </group>
  );
}

function UltrasonicModel({ active, pcbTex }) {
  return (
    <group>
      <mesh>
        <boxGeometry args={[0.84, 0.4, 0.04]} />
        <meshStandardMaterial
          color="#1e2a5a"
          metalness={0.42}
          roughness={0.35}
          bumpMap={pcbTex}
          bumpScale={0.01}
        />
      </mesh>
      {[-0.22, 0.22].map((x) => (
        <group key={x} position={[x, 0.02, 0.12]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh>
            <cylinderGeometry args={[0.145, 0.145, 0.2, 20]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.88} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0.095, 0]}>
            <cylinderGeometry args={[0.11, 0.11, 0.02, 20]} />
            <meshStandardMaterial
              color="#0b101b"
              emissive={active ? "#a3e635" : "#4f46e5"}
              emissiveIntensity={active ? 0.9 : 0.4}
            />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.1, 0.035]}>
        <boxGeometry args={[0.13, 0.055, 0.045]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.18} />
      </mesh>
      <InstancedPinHeader rows={1} cols={4} spacing={0.052} pinHeight={0.1} position={[0, -0.22, 0.02]} />
    </group>
  );
}

function PirModel({ active }) {
  return (
    <group>
      <mesh>
        <boxGeometry args={[0.52, 0.04, 0.52]} />
        <meshStandardMaterial color="#113b2f" metalness={0.35} roughness={0.42} />
      </mesh>
      {/* Translucent Fresnel Dome */}
      <mesh position={[0, 0.02, 0]}>
        <sphereGeometry args={[0.21, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial
          color="#f8fafc"
          roughness={0.35}
          metalness={0.05}
          transparent
          opacity={0.88}
          emissive={active ? "#a3e635" : "#4f46e5"}
          emissiveIntensity={active ? 0.35 : 0.1}
        />
      </mesh>
      <InstancedPinHeader rows={1} cols={3} spacing={0.055} pinHeight={0.1} position={[0, -0.05, 0.22]} />
    </group>
  );
}

function TempSensorModel({ active, isDht11 = false }) {
  return (
    <group>
      <mesh position={[0, -0.12, 0]}>
        <boxGeometry args={[0.36, 0.22, 0.036]} />
        <meshStandardMaterial color="#141829" metalness={0.35} roughness={0.42} />
      </mesh>
      <mesh position={[0, 0.06, 0.02]}>
        <boxGeometry args={[0.32, 0.3, 0.14]} />
        <meshStandardMaterial
          color={isDht11 ? "#2563eb" : "#e2e8f0"}
          roughness={0.5}
          emissive={active ? "#a3e635" : "#000000"}
          emissiveIntensity={active ? 0.15 : 0}
        />
      </mesh>
      {[-0.06, 0.02].map((y, i) => (
        <mesh key={i} position={[0, 0.06 + y, 0.092]}>
          <boxGeometry args={[0.22, 0.03, 0.012]} />
          <meshStandardMaterial color="#0f172a" roughness={0.6} />
        </mesh>
      ))}
      <InstancedPinHeader rows={1} cols={3} spacing={0.055} pinHeight={0.1} position={[0, -0.26, 0]} />
    </group>
  );
}

function BreakoutChipModel({ active }) {
  return (
    <group>
      <mesh>
        <boxGeometry args={[0.36, 0.035, 0.32]} />
        <meshStandardMaterial color="#312e81" metalness={0.4} roughness={0.38} />
      </mesh>
      <mesh position={[0, 0.035, -0.03]}>
        <boxGeometry args={[0.12, 0.035, 0.12]} />
        <meshStandardMaterial
          color="#cbd5e1"
          metalness={0.9}
          roughness={0.18}
          emissive={active ? "#a3e635" : "#000000"}
          emissiveIntensity={active ? 0.35 : 0}
        />
      </mesh>
      <InstancedPinHeader rows={1} cols={4} spacing={0.055} pinHeight={0.1} position={[0, -0.035, 0.12]} />
    </group>
  );
}

function IrSensorModel({ active }) {
  return (
    <group>
      <mesh>
        <boxGeometry args={[0.56, 0.035, 0.26]} />
        <meshStandardMaterial color="#1e2a5a" metalness={0.38} roughness={0.4} />
      </mesh>
      {/* IR Emitter & Photodiode */}
      <mesh position={[0.28, 0.03, -0.05]} rotation={[0, 0, -Math.PI / 2]}>
        <cylinderGeometry args={[0.035, 0.035, 0.1, 10]} />
        <meshStandardMaterial color="#e2e8f0" transparent opacity={0.85} />
      </mesh>
      <mesh position={[0.28, 0.03, 0.05]} rotation={[0, 0, -Math.PI / 2]}>
        <cylinderGeometry args={[0.035, 0.035, 0.1, 10]} />
        <meshStandardMaterial color="#0b101b" emissive={active ? "#a3e635" : "#000000"} emissiveIntensity={0.4} />
      </mesh>
      {/* Blue Trimpot */}
      <mesh position={[-0.04, 0.045, 0]}>
        <boxGeometry args={[0.13, 0.06, 0.13]} />
        <meshStandardMaterial color="#2563eb" roughness={0.45} />
      </mesh>
      <InstancedPinHeader rows={1} cols={3} spacing={0.052} pinHeight={0.09} position={[-0.22, -0.03, 0]} />
    </group>
  );
}

function GasSensorModel({ active }) {
  return (
    <group>
      <mesh>
        <boxGeometry args={[0.48, 0.038, 0.34]} />
        <meshStandardMaterial color="#1e1b4b" metalness={0.4} roughness={0.4} />
      </mesh>
      {/* Stainless Mesh Gas Cap */}
      <mesh position={[0.06, 0.12, 0]}>
        <cylinderGeometry args={[0.13, 0.13, 0.2, 16]} />
        <meshStandardMaterial
          color="#cbd5e1"
          metalness={0.85}
          roughness={0.28}
          emissive={active ? "#a3e635" : "#000000"}
          emissiveIntensity={active ? 0.22 : 0}
        />
      </mesh>
      <InstancedPinHeader rows={1} cols={4} spacing={0.052} pinHeight={0.09} position={[-0.18, -0.03, 0]} />
    </group>
  );
}

function SoilSensorModel({ active }) {
  return (
    <group>
      <mesh position={[0, 0.14, 0]}>
        <boxGeometry args={[0.3, 0.22, 0.035]} />
        <meshStandardMaterial color="#141829" metalness={0.4} roughness={0.4} />
      </mesh>
      {[-0.08, 0.08].map((x) => (
        <mesh key={x} position={[x, -0.18, 0]}>
          <boxGeometry args={[0.07, 0.44, 0.025]} />
          <meshStandardMaterial
            color="#e2b857"
            metalness={0.85}
            roughness={0.25}
            emissive={active ? "#a3e635" : "#000000"}
            emissiveIntensity={active ? 0.2 : 0}
          />
        </mesh>
      ))}
    </group>
  );
}

function LdrSoundModel({ active }) {
  return (
    <group>
      <mesh>
        <boxGeometry args={[0.5, 0.035, 0.28]} />
        <meshStandardMaterial color="#1e2a5a" metalness={0.38} roughness={0.4} />
      </mesh>
      {/* Electret Mic Capsule / LDR */}
      <mesh position={[0.16, 0.06, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.09, 14]} />
        <meshStandardMaterial
          color="#cbd5e1"
          metalness={0.88}
          roughness={0.22}
          emissive={active ? "#a3e635" : "#000000"}
          emissiveIntensity={active ? 0.25 : 0}
        />
      </mesh>
      <mesh position={[-0.06, 0.045, 0]}>
        <boxGeometry args={[0.12, 0.055, 0.12]} />
        <meshStandardMaterial color="#312e81" roughness={0.45} />
      </mesh>
      <InstancedPinHeader rows={1} cols={3} spacing={0.05} pinHeight={0.09} position={[-0.2, -0.03, 0]} />
    </group>
  );
}

function GpsModel({ active }) {
  return (
    <group>
      <mesh>
        <boxGeometry args={[0.56, 0.04, 0.46]} />
        <meshStandardMaterial color="#1e2a5a" metalness={0.4} roughness={0.38} />
      </mesh>
      {/* Ceramic Patch Antenna */}
      <mesh position={[0, 0.065, 0]}>
        <boxGeometry args={[0.38, 0.08, 0.38]} />
        <meshStandardMaterial
          color="#e2e8f0"
          roughness={0.35}
          emissive={active ? "#a3e635" : "#000000"}
          emissiveIntensity={active ? 0.18 : 0}
        />
      </mesh>
      <mesh position={[0, 0.108, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.01, 12]} />
        <meshStandardMaterial color="#e2b857" metalness={0.9} roughness={0.2} />
      </mesh>
      <InstancedPinHeader rows={1} cols={4} spacing={0.052} pinHeight={0.09} position={[0, -0.03, 0.19]} />
    </group>
  );
}

function LoraModel({ active }) {
  return (
    <group>
      <mesh>
        <boxGeometry args={[0.52, 0.04, 0.4]} />
        <meshStandardMaterial color="#141829" metalness={0.4} roughness={0.4} />
      </mesh>
      <mesh position={[-0.04, 0.05, 0]}>
        <boxGeometry args={[0.26, 0.06, 0.24]} />
        <meshStandardMaterial
          color="#cbd5e1"
          metalness={0.9}
          roughness={0.18}
          emissive={active ? "#a3e635" : "#000000"}
          emissiveIntensity={active ? 0.22 : 0}
        />
      </mesh>
      {/* Helical / SMA Antenna Mast */}
      <mesh position={[0.22, 0.22, 0]}>
        <cylinderGeometry args={[0.025, 0.032, 0.42, 10]} />
        <meshStandardMaterial color="#0b101b" metalness={0.5} roughness={0.35} />
      </mesh>
      <mesh position={[0.22, 0.44, 0]}>
        <sphereGeometry args={[0.03, 8, 8]} />
        <meshBasicMaterial color="#a3e635" />
      </mesh>
    </group>
  );
}

function RfidModel({ active }) {
  return (
    <group>
      <mesh>
        <boxGeometry args={[0.78, 0.038, 0.52]} />
        <meshStandardMaterial color="#1e2a5a" metalness={0.4} roughness={0.38} />
      </mesh>
      {/* Spiral Coil Antenna Rings */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[-0.08, 0.024, 0]}>
        <torusGeometry args={[0.17, 0.012, 8, 28]} />
        <meshStandardMaterial
          color="#e2b857"
          metalness={0.88}
          roughness={0.2}
          emissive={active ? "#a3e635" : "#000000"}
          emissiveIntensity={active ? 0.45 : 0}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[-0.08, 0.024, 0]}>
        <torusGeometry args={[0.11, 0.01, 8, 24]} />
        <meshStandardMaterial color="#e2b857" metalness={0.88} roughness={0.2} />
      </mesh>
      <mesh position={[0.22, 0.035, 0]}>
        <boxGeometry args={[0.12, 0.03, 0.12]} />
        <meshStandardMaterial color="#0b101b" />
      </mesh>
      <InstancedPinHeader rows={1} cols={8} spacing={0.048} pinHeight={0.09} position={[0.33, -0.03, 0]} />
    </group>
  );
}

function CommBoardModel({ active }) {
  return (
    <group>
      <mesh>
        <boxGeometry args={[0.48, 0.035, 0.28]} />
        <meshStandardMaterial color="#1e2a5a" metalness={0.4} roughness={0.4} />
      </mesh>
      <mesh position={[0.04, 0.035, 0]}>
        <boxGeometry args={[0.14, 0.03, 0.14]} />
        <meshStandardMaterial
          color="#0b101b"
          emissive={active ? "#a3e635" : "#4f46e5"}
          emissiveIntensity={active ? 0.5 : 0.15}
        />
      </mesh>
      <mesh position={[-0.16, 0.024, 0]}>
        <boxGeometry args={[0.09, 0.01, 0.18]} />
        <meshStandardMaterial color="#e2b857" metalness={0.85} roughness={0.22} />
      </mesh>
      <InstancedPinHeader rows={1} cols={4} spacing={0.05} pinHeight={0.09} position={[0.19, -0.03, 0]} />
    </group>
  );
}

function OledModel({ active }) {
  return (
    <group>
      <mesh>
        <boxGeometry args={[0.56, 0.56, 0.04]} />
        <meshStandardMaterial color="#1e2a5a" metalness={0.4} roughness={0.38} />
      </mesh>
      {/* Glass OLED Panel */}
      <mesh position={[0, -0.02, 0.03]}>
        <boxGeometry args={[0.48, 0.34, 0.025]} />
        <meshStandardMaterial
          color="#05070c"
          metalness={0.85}
          roughness={0.1}
          emissive={active ? "#4f46e5" : "#0b101b"}
          emissiveIntensity={active ? 0.45 : 0.2}
        />
      </mesh>
      {/* Telemetry Bar Pixels */}
      {[-0.12, -0.04, 0.04, 0.12].map((x, idx) => (
        <mesh key={x} position={[x, -0.04 + idx * 0.015, 0.046]}>
          <boxGeometry args={[0.045, 0.06 + idx * 0.03, 0.008]} />
          <meshBasicMaterial color={idx >= 2 ? "#a3e635" : "#6366f1"} />
        </mesh>
      ))}
      <InstancedPinHeader rows={1} cols={4} spacing={0.055} pinHeight={0.1} position={[0, 0.24, -0.02]} />
    </group>
  );
}

function LcdModel({ active }) {
  return (
    <group>
      <mesh>
        <boxGeometry args={[0.96, 0.48, 0.045]} />
        <meshStandardMaterial color="#113b2f" metalness={0.38} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, 0.045]}>
        <boxGeometry args={[0.82, 0.34, 0.05]} />
        <meshStandardMaterial color="#0b101b" roughness={0.45} />
      </mesh>
      {/* Backlit Screen */}
      <mesh position={[0, 0, 0.072]}>
        <boxGeometry args={[0.72, 0.24, 0.01]} />
        <meshStandardMaterial
          color="#4d7c0f"
          emissive="#a3e635"
          emissiveIntensity={active ? 0.75 : 0.4}
          roughness={0.25}
        />
      </mesh>
    </group>
  );
}

function RelayModel({ active }) {
  return (
    <group>
      <mesh>
        <boxGeometry args={[0.78, 0.042, 0.56]} />
        <meshStandardMaterial color="#141829" metalness={0.38} roughness={0.4} />
      </mesh>
      {/* Dual Relay Coils */}
      {[-0.18, 0.18].map((x) => (
        <mesh key={x} position={[x, 0.14, -0.04]}>
          <boxGeometry args={[0.26, 0.24, 0.3]} />
          <meshStandardMaterial
            color="#312e81"
            roughness={0.35}
            emissive={active ? "#4f46e5" : "#000000"}
            emissiveIntensity={active ? 0.35 : 0}
          />
        </mesh>
      ))}
      {/* Green Screw Terminals */}
      <mesh position={[0, 0.09, 0.21]}>
        <boxGeometry args={[0.64, 0.12, 0.1]} />
        <meshStandardMaterial color="#65a30d" roughness={0.45} />
      </mesh>
    </group>
  );
}

function MotorDriverModel({ active }) {
  return (
    <group>
      <mesh>
        <boxGeometry args={[0.68, 0.042, 0.68]} />
        <meshStandardMaterial color="#312e81" metalness={0.4} roughness={0.38} />
      </mesh>
      {/* Tall Finned Aluminum Heatsink */}
      <mesh position={[0, 0.19, -0.12]}>
        <boxGeometry args={[0.42, 0.34, 0.18]} />
        <meshStandardMaterial
          color="#cbd5e1"
          metalness={0.9}
          roughness={0.18}
          emissive={active ? "#a3e635" : "#000000"}
          emissiveIntensity={active ? 0.2 : 0}
        />
      </mesh>
      {/* Terminal Blocks */}
      {[-0.25, 0.25].map((x) => (
        <mesh key={x} position={[x, 0.08, 0.12]}>
          <boxGeometry args={[0.12, 0.11, 0.2]} />
          <meshStandardMaterial color="#4f46e5" roughness={0.45} />
        </mesh>
      ))}
    </group>
  );
}

function BreadboardModel({ active }) {
  return (
    <group>
      <mesh>
        <boxGeometry args={[0.92, 0.09, 0.56]} />
        <meshStandardMaterial
          color="#e2e8f0"
          roughness={0.5}
          emissive={active ? "#a3e635" : "#000000"}
          emissiveIntensity={active ? 0.1 : 0}
        />
      </mesh>
      {/* Power Rail Accent Lines */}
      <mesh position={[0, 0.048, 0.22]}>
        <boxGeometry args={[0.84, 0.008, 0.02]} />
        <meshBasicMaterial color="#4f46e5" />
      </mesh>
      <mesh position={[0, 0.048, -0.22]}>
        <boxGeometry args={[0.84, 0.008, 0.02]} />
        <meshBasicMaterial color="#a3e635" />
      </mesh>
      {/* Instanced Tie-Point Matrix */}
      <InstancedPinHeader rows={4} cols={14} spacing={0.055} pinRadius={0.009} pinHeight={0.02} position={[0, 0.046, 0]} color="#0f172a" />
    </group>
  );
}

function PowerPackModel({ active }) {
  return (
    <group>
      {/* Holder Base */}
      <mesh>
        <boxGeometry args={[0.74, 0.05, 0.48]} />
        <meshStandardMaterial color="#0b101b" roughness={0.55} />
      </mesh>
      {/* Dual 18650 Li-Ion Cells */}
      {[-0.12, 0.12].map((z) => (
        <mesh key={z} position={[0, 0.11, z]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.09, 0.09, 0.64, 16]} />
          <meshStandardMaterial
            color="#312e81"
            metalness={0.55}
            roughness={0.28}
            emissive={active ? "#a3e635" : "#000000"}
            emissiveIntensity={active ? 0.22 : 0}
          />
        </mesh>
      ))}
      {/* Passives: Electrolytic Cap + LED + Resistor Accent */}
      <mesh position={[0.28, 0.08, 0.2]}>
        <cylinderGeometry args={[0.04, 0.04, 0.09, 12]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
      </mesh>
      <mesh position={[-0.25, 0.065, 0.2]}>
        <sphereGeometry args={[0.028, 10, 10]} />
        <meshBasicMaterial color="#a3e635" />
      </mesh>
    </group>
  );
}

export function HardwareModelMesh({ modelType, active }) {
  const pcbTex = useMemo(() => getPcbTraceTexture(), []);

  switch (modelType) {
    case "sbc":
      return <SbcModel active={active} pcbTex={pcbTex} />;
    case "esp32":
      return <Esp32Model active={active} pcbTex={pcbTex} />;
    case "nodemcu":
      return <Esp32Model active={active} pcbTex={pcbTex} isNodeMcu />;
    case "arduino-uno":
      return <ArduinoUnoModel active={active} pcbTex={pcbTex} />;
    case "nano":
      return <SlimMcuModel active={active} />;
    case "pico":
      return <SlimMcuModel active={active} isPico />;
    case "ultrasonic":
      return <UltrasonicModel active={active} pcbTex={pcbTex} />;
    case "pir":
      return <PirModel active={active} />;
    case "dht11":
      return <TempSensorModel active={active} isDht11 />;
    case "dht22":
      return <TempSensorModel active={active} />;
    case "breakout-chip":
      return <BreakoutChipModel active={active} />;
    case "ir-sensor":
      return <IrSensorModel active={active} />;
    case "gas-sensor":
      return <GasSensorModel active={active} />;
    case "soil-sensor":
      return <SoilSensorModel active={active} />;
    case "ldr-sound":
      return <LdrSoundModel active={active} />;
    case "gps":
      return <GpsModel active={active} />;
    case "lora":
      return <LoraModel active={active} />;
    case "rfid":
      return <RfidModel active={active} />;
    case "comm-board":
      return <CommBoardModel active={active} />;
    case "oled":
      return <OledModel active={active} />;
    case "lcd":
      return <LcdModel active={active} />;
    case "relay":
      return <RelayModel active={active} />;
    case "motor-driver":
      return <MotorDriverModel active={active} />;
    case "breadboard":
      return <BreadboardModel active={active} />;
    case "power-pack":
      return <PowerPackModel active={active} />;
    default:
      return <BreakoutChipModel active={active} />;
  }
}
