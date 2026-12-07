import { Component, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, OrbitControls } from "@react-three/drei";
import { AnimatePresence, motion as Motion, useInView, useReducedMotion } from "motion/react";
import { RotateCcw, X } from "lucide-react";
import * as THREE from "three";
import { useTheme } from "../../context/ThemeContext.jsx";
import { CATEGORIES, INVENTORY_CATALOG } from "./inventoryCatalog.js";
import { HardwareModelMesh } from "./HardwareModels.jsx";

const DECK_VERTEX_SHADER = /* glsl */ `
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

const DECK_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uHover;
  uniform vec3 uBaseColor;
  uniform vec3 uTraceColor;
  uniform vec3 uAccentColor;
  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  void main() {
    vec2 centered = vUv - 0.5;
    float dist = length(centered) * 2.0;

    vec2 gridUv = vUv * 22.0;
    float gx = smoothstep(0.93, 0.985, abs(sin(gridUv.x * 3.14159)));
    float gy = smoothstep(0.93, 0.985, abs(sin(gridUv.y * 3.14159)));
    float traceGrid = max(gx, gy) * 0.24;

    float ring1 = smoothstep(0.014, 0.0, abs(dist - 0.36));
    float ring2 = smoothstep(0.012, 0.0, abs(dist - 0.64));
    float ring3 = smoothstep(0.015, 0.0, abs(dist - 0.92));

    float wave = 0.5 + 0.5 * sin(dist * 14.0 - uTime * 1.4);
    float pulseBand = smoothstep(0.76, 0.99, wave) * (traceGrid * 2.0 + ring1 + ring2);

    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(vViewDir);
    float fresnel = pow(1.0 - max(0.0, dot(N, V)), 2.5);

    vec3 col = uBaseColor;
    col = mix(col, uTraceColor, clamp(traceGrid + ring1 * 0.45 + ring2 * 0.4, 0.0, 1.0));
    col += uAccentColor * (pulseBand * (0.28 + uHover * 0.22) + ring3 * 0.35 + fresnel * 0.16);

    float alpha = smoothstep(1.02, 0.95, dist) * 0.96;
    gl_FragColor = vec4(col, alpha);
  }
`;

const HALO_VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const HALO_FRAGMENT_SHADER = /* glsl */ `
  uniform float uIntensity;
  uniform float uTime;
  uniform vec3 uPrimaryColor;
  uniform vec3 uRimColor;
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(vViewDir);
    float fresnel = pow(1.0 - max(0.0, dot(N, V)), 2.8);
    float pulse = 0.88 + 0.12 * sin(uTime * 2.2);
    vec3 col = mix(uPrimaryColor, uRimColor, fresnel * 0.85);
    float alpha = clamp(fresnel * uIntensity * pulse * 0.65, 0.0, 0.72);
    gl_FragColor = vec4(col, alpha);
  }
`;

/** Safely cross-reference cached inventory stock if user has visited /inventory */
function enrichCatalogWithCachedStock(catalog) {
  try {
    const raw = localStorage.getItem("cachedProducts");
    if (!raw) return catalog.map((item) => ({ ...item, isLiveStock: false }));
    const products = JSON.parse(raw);
    if (!Array.isArray(products) || products.length === 0) {
      return catalog.map((item) => ({ ...item, isLiveStock: false }));
    }
    return catalog.map((item) => {
      const keyword = item.name.split(" ")[0].toLowerCase();
      const match = products.find((p) =>
        p.name?.toLowerCase().includes(keyword)
      );
      if (match && typeof match.quantityAvailable === "number") {
        const q = match.quantityAvailable;
        return {
          ...item,
          qty: q,
          status: q <= 0 ? "Out of Stock" : q <= 10 ? "Low Stock" : "In Stock",
          isLiveStock: true,
        };
      }
      return { ...item, isLiveStock: false };
    });
  } catch {
    return catalog.map((item) => ({ ...item, isLiveStock: false }));
  }
}

/** Smoothly glides camera + OrbitControls target when selecting an item or category */
function CameraRig({
  controlsRef,
  activeCategory,
  selectedItem,
  transitionKey,
  isMobile,
}) {
  const { camera } = useThree();
  const isTransitioningRef = useRef(false);
  const desiredPosRef = useRef(new THREE.Vector3(0, 2.2, isMobile ? 7.2 : 6.2));
  const desiredTargetRef = useRef(new THREE.Vector3(0, 0.15, 0));

  useEffect(() => {
    if (selectedItem) {
      const [x, y, z] = selectedItem.position;
      desiredTargetRef.current.set(x, y, z);
      desiredPosRef.current.set(
        x + (x >= 0 ? 1.05 : -1.05),
        y + 1.05,
        z + (z >= 0 ? 2.15 : -2.15)
      );
      isTransitioningRef.current = true;
      return;
    }

    const cat =
      CATEGORIES.find((c) => c.id === activeCategory) || CATEGORIES[0];
    const zoomScale = isMobile ? 1.18 : 1;
    desiredPosRef.current.set(
      cat.focusPos[0] * zoomScale,
      cat.focusPos[1] * zoomScale,
      cat.focusPos[2] * zoomScale
    );
    desiredTargetRef.current.set(...cat.focusTarget);
    isTransitioningRef.current = true;
  }, [activeCategory, selectedItem, transitionKey, isMobile]);

  useFrame((_, delta) => {
    if (!isTransitioningRef.current || !controlsRef.current) return;
    const dt = Math.min(delta, 0.05);

    camera.position.x = THREE.MathUtils.damp(
      camera.position.x,
      desiredPosRef.current.x,
      5,
      dt
    );
    camera.position.y = THREE.MathUtils.damp(
      camera.position.y,
      desiredPosRef.current.y,
      5,
      dt
    );
    camera.position.z = THREE.MathUtils.damp(
      camera.position.z,
      desiredPosRef.current.z,
      5,
      dt
    );

    const tgt = controlsRef.current.target;
    tgt.x = THREE.MathUtils.damp(tgt.x, desiredTargetRef.current.x, 5.5, dt);
    tgt.y = THREE.MathUtils.damp(tgt.y, desiredTargetRef.current.y, 5.5, dt);
    tgt.z = THREE.MathUtils.damp(tgt.z, desiredTargetRef.current.z, 5.5, dt);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(desiredPosRef.current) < 0.05 &&
      tgt.distanceTo(desiredTargetRef.current) < 0.05
    ) {
      isTransitioningRef.current = false;
    }
  });

  return null;
}

/** Interactive wrapper for each hardware module in the 3D ecosystem */
function EcosystemModule({
  item,
  isHovered,
  isSelected,
  isDimmed,
  onHover,
  onSelect,
  reducedMotion,
}) {
  const groupRef = useRef(null);
  const scaleRef = useRef(reducedMotion ? item.scale : item.scale * 0.7);
  const yOffsetRef = useRef(reducedMotion ? 0 : -0.3);
  const glowRef = useRef(0);
  const ringRef = useRef(null);
  const mountTimeRef = useRef(null);

  const haloUniforms = useMemo(
    () => ({
      uIntensity: { value: 0 },
      uTime: { value: 0 },
      uPrimaryColor: { value: new THREE.Color("#4f46e5") },
      uRimColor: { value: new THREE.Color("#a3e635") },
    }),
    []
  );

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    if (mountTimeRef.current === null) {
      mountTimeRef.current = state.clock.elapsedTime;
    }

    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const elapsed = t - mountTimeRef.current;
    haloUniforms.uTime.value = t;

    // Smoothly compute 4-state selection glow (Normal -> Hover -> Selected -> Camera Zoom)
    const camDist = state.camera.position.distanceTo(groupRef.current.position);
    const zoomFactor = isSelected
      ? THREE.MathUtils.clamp(1.3 - (camDist - 2.2) * 0.18, 0.75, 1.18)
      : 1;
    const targetGlow = isSelected
      ? 0.92 * zoomFactor
      : isHovered
        ? 0.34
        : 0;
    glowRef.current = THREE.MathUtils.damp(glowRef.current, targetGlow, 4.5, dt);
    haloUniforms.uIntensity.value = glowRef.current;

    if (ringRef.current) {
      ringRef.current.visible = glowRef.current > 0.02;
      ringRef.current.material.opacity = glowRef.current * 0.75;
      ringRef.current.scale.setScalar(0.92 + glowRef.current * 0.14);
    }

    if (reducedMotion) {
      const s = isDimmed ? item.scale * 0.72 : isSelected || isHovered ? item.scale * 1.1 : item.scale;
      groupRef.current.scale.setScalar(s);
      groupRef.current.position.set(...item.position);
      return;
    }

    const unlocked = elapsed >= item.delay;
    const baseTarget = isDimmed
      ? item.scale * 0.72
      : isSelected
        ? item.scale * 1.2
        : isHovered
          ? item.scale * 1.1
          : item.scale;

    const targetScale = unlocked ? baseTarget : item.scale * 0.7;
    const targetY = unlocked
      ? isSelected
        ? 0.18
        : isHovered
          ? 0.09
          : isDimmed
            ? -0.08
            : 0
      : -0.3;

    scaleRef.current = THREE.MathUtils.damp(scaleRef.current, targetScale, 5.5, dt);
    yOffsetRef.current = THREE.MathUtils.damp(yOffsetRef.current, targetY, 5.0, dt);

    const floatY = isDimmed
      ? 0
      : Math.sin(t * 0.95 + item.phase) * item.floatAmp;

    groupRef.current.position.set(
      item.position[0],
      item.position[1] + yOffsetRef.current + floatY,
      item.position[2]
    );
    groupRef.current.scale.setScalar(scaleRef.current);

    // Subtle inspection presentation rotation when selected
    const targetRotY = isSelected
      ? item.rotation[1] + Math.sin(t * 0.75) * 0.12
      : item.rotation[1];
    groupRef.current.rotation.y = THREE.MathUtils.damp(
      groupRef.current.rotation.y,
      targetRotY,
      4.0,
      dt
    );
  });

  const active = isHovered || isSelected;

  return (
    <group
      ref={groupRef}
      position={item.position}
      rotation={item.rotation}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = "pointer";
        onHover(item.id);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        document.body.style.cursor = "auto";
        onHover(null);
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(item.id);
      }}
    >
      <HardwareModelMesh modelType={item.modelType} active={active} />

      {/* Controlled GLSL Fresnel Rim & Halo Aura (visible on hover / selection) */}
      <mesh scale={1.18}>
        <sphereGeometry args={[0.56, 20, 16]} />
        <shaderMaterial
          vertexShader={HALO_VERTEX_SHADER}
          fragmentShader={HALO_FRAGMENT_SHADER}
          uniforms={haloUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Luminous Pedestal Inspection Ring */}
      <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]} position={[0, -0.09, 0]}>
        <torusGeometry args={[0.52, 0.014, 8, 36]} />
        <meshBasicMaterial color="#a3e635" transparent opacity={0} />
      </mesh>

      {/* Integrated lightweight hover tooltip (shown when hovered & not yet clicked) */}
      {isHovered && !isSelected && (
        <Html
          position={[0, 0.52, 0]}
          center
          distanceFactor={5.6}
          className="pointer-events-none select-none"
        >
          <div className="rounded-xl border border-[#a3e635]/60 bg-[#070b14]/95 px-2.5 py-1.5 text-left shadow-lg backdrop-blur-md whitespace-nowrap">
            <p className="text-[9px] font-mono uppercase tracking-wider text-[#a3e635]">
              {item.sku} · {item.qty} in stock
            </p>
            <p className="text-[11px] font-bold text-white font-display">
              {item.name}
            </p>
          </div>
        </Html>
      )}
    </group>
  );
}

/** Precision-engineered 5-layer lab display platform with instanced standoffs & markers */
function LabDisplayPlatform({
  isMobile,
  deckUniforms,
  chassisMatRef,
  plinthMatRef,
  pedestalMatRef,
  bezelMatRef,
}) {
  const feetRef = useRef(null);
  const markersRef = useRef(null);
  const standoffsRef = useRef(null);

  useEffect(() => {
    const dummy = new THREE.Object3D();

    if (feetRef.current) {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        dummy.position.set(Math.cos(a) * 2.72, -0.155, Math.sin(a) * 2.72);
        dummy.rotation.set(0, -a, 0);
        dummy.updateMatrix();
        feetRef.current.setMatrixAt(i, dummy.matrix);
      }
      feetRef.current.instanceMatrix.needsUpdate = true;
    }

    if (markersRef.current) {
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        dummy.position.set(Math.cos(a) * 2.46, 0.042, Math.sin(a) * 2.46);
        dummy.rotation.set(0, -a, 0);
        dummy.updateMatrix();
        markersRef.current.setMatrixAt(i, dummy.matrix);
      }
      markersRef.current.instanceMatrix.needsUpdate = true;
    }

    if (standoffsRef.current) {
      const offsets = [
        [-0.64, 0.06, -0.4],
        [0.64, 0.06, -0.4],
        [-0.64, 0.06, 0.4],
        [0.64, 0.06, 0.4],
      ];
      offsets.forEach(([x, y, z], idx) => {
        dummy.position.set(x, y, z);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        standoffsRef.current.setMatrixAt(idx, dummy.matrix);
      });
      standoffsRef.current.instanceMatrix.needsUpdate = true;
    }
  }, []);

  const segs = isMobile ? 36 : 64;

  return (
    <group position={[0, -0.09, 0]}>
      {/* Layer 1: Machined 12-Sided Isolation Plinth */}
      <mesh position={[0, -0.115, 0]}>
        <cylinderGeometry args={[2.8, 2.94, 0.075, 12]} />
        <meshStandardMaterial
          ref={plinthMatRef}
          color="#0f172a"
          metalness={0.55}
          roughness={0.38}
        />
      </mesh>

      {/* 8 Instanced Anodized Standoff Feet */}
      <instancedMesh ref={feetRef} args={[null, null, 8]}>
        <cylinderGeometry args={[0.09, 0.11, 0.045, 10]} />
        <meshStandardMaterial color="#312e81" metalness={0.75} roughness={0.28} />
      </instancedMesh>

      {/* Layer 2: Primary Brushed Aluminum / Graphite Chassis */}
      <mesh position={[0, -0.028, 0]}>
        <cylinderGeometry args={[2.62, 2.76, 0.11, segs]} />
        <meshStandardMaterial
          ref={chassisMatRef}
          color="#111827"
          metalness={0.76}
          roughness={0.28}
        />
      </mesh>

      {/* Layer 3: Recessed Chamfered Indigo Bezel + Lime Perimeter Light Channel */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <torusGeometry args={[2.62, 0.024, 10, segs]} />
        <meshStandardMaterial
          ref={bezelMatRef}
          color="#4f46e5"
          metalness={0.82}
          roughness={0.22}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.036, 0]}>
        <torusGeometry args={[2.53, 0.009, 8, segs]} />
        <meshBasicMaterial color="#a3e635" transparent opacity={0.52} />
      </mesh>

      {/* Layer 4: GLSL Precision Circuit & Calibration Deck */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.034, 0]}>
        <circleGeometry args={[2.53, segs]} />
        <shaderMaterial
          vertexShader={DECK_VERTEX_SHADER}
          fragmentShader={DECK_FRAGMENT_SHADER}
          uniforms={deckUniforms}
          transparent
        />
      </mesh>

      {/* 12 Instanced Perimeter Calibration Index Markers */}
      <instancedMesh ref={markersRef} args={[null, null, 12]}>
        <boxGeometry args={[0.08, 0.016, 0.028]} />
        <meshStandardMaterial color="#a3e635" metalness={0.4} roughness={0.3} />
      </instancedMesh>

      {/* Layer 5: Elevated Central SBC Mounting Pad + 4 Brass Standoffs */}
      <mesh position={[0, 0.055, 0]}>
        <cylinderGeometry args={[0.9, 0.98, 0.042, 32]} />
        <meshStandardMaterial
          ref={pedestalMatRef}
          color="#162032"
          metalness={0.55}
          roughness={0.34}
        />
      </mesh>
      <instancedMesh ref={standoffsRef} args={[null, null, 4]}>
        <cylinderGeometry args={[0.028, 0.028, 0.08, 8]} />
        <meshStandardMaterial color="#e2b857" metalness={0.9} roughness={0.2} />
      </instancedMesh>
    </group>
  );
}

/** Complete 3D IoT Hardware Inventory Ecosystem Scene */
function InventoryEcosystemScene({
  catalog,
  hovered,
  isDark,
  activeCategory,
  hoveredId,
  setHoveredId,
  selectedId,
  setSelectedId,
  selectedItem,
  transitionKey,
  reducedMotion,
  isMobile,
}) {
  const controlsRef = useRef(null);
  const pulseRefs = useRef([]);
  const inspectLightRef = useRef(null);
  const ambientLightRef = useRef(null);
  const hemiLightRef = useRef(null);
  const keyLightRef = useRef(null);
  const fillLightRef = useRef(null);
  const rimLightRef = useRef(null);
  const chassisMatRef = useRef(null);
  const plinthMatRef = useRef(null);
  const pedestalMatRef = useRef(null);
  const bezelMatRef = useRef(null);
  const themeBlendRef = useRef(isDark ? 1 : 0);

  const themePalette = useMemo(
    () => ({
      darkBase: new THREE.Color("#0b101b"),
      lightBase: new THREE.Color("#e8edf5"),
      darkTrace: new THREE.Color("#312e81"),
      lightTrace: new THREE.Color("#6366f1"),
      darkAccent: new THREE.Color("#a3e635"),
      lightAccent: new THREE.Color("#65a30d"),
      darkChassis: new THREE.Color("#111827"),
      lightChassis: new THREE.Color("#d5dde8"),
      darkPlinth: new THREE.Color("#090d16"),
      lightPlinth: new THREE.Color("#b8c4d4"),
      darkPedestal: new THREE.Color("#162032"),
      lightPedestal: new THREE.Color("#edf2f7"),
      darkBezel: new THREE.Color("#4f46e5"),
      lightBezel: new THREE.Color("#4338ca"),
    }),
    []
  );

  const deckUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uHover: { value: 0 },
      uBaseColor: { value: new THREE.Color("#0b101b") },
      uTraceColor: { value: new THREE.Color("#312e81") },
      uAccentColor: { value: new THREE.Color("#a3e635") },
    }),
    []
  );

  // Subtle circuit pathways radiating from central SBC to surrounding hardware clusters
  const pathways = useMemo(() => {
    const endpoints = [
      [-1.45, 0.25, 0.72],
      [1.45, 0.3, 0.65],
      [-1.38, 0.36, -0.88],
      [0.55, 0.24, -1.46],
      [-0.28, 0.28, 1.48],
      [1.68, 0.45, -0.38],
    ];
    return endpoints.map((end, i) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(end[0] * 0.24, 0.04, end[2] * 0.24),
        new THREE.Vector3(end[0] * 0.62, -0.02, end[2] * 0.62),
        new THREE.Vector3(...end),
      ]);
      return {
        phase: i * 0.17,
        curve,
        geometry: new THREE.TubeGeometry(curve, isMobile ? 10 : 18, 0.011, 6, false),
      };
    });
  }, [isMobile]);

  useEffect(() => {
    return () => pathways.forEach((p) => p.geometry.dispose());
  }, [pathways]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    deckUniforms.uTime.value = t;
    deckUniforms.uHover.value = THREE.MathUtils.lerp(
      deckUniforms.uHover.value,
      hovered || selectedId || hoveredId ? 1 : 0,
      dt * 4
    );

    if (!reducedMotion) {
      pathways.forEach((p, idx) => {
        const mesh = pulseRefs.current[idx];
        if (mesh) {
          p.curve.getPointAt((t * 0.32 + p.phase) % 1, mesh.position);
        }
      });
    }

    // Smoothly transition all platform materials, GLSL deck, and studio lighting on Light/Dark mode toggle
    themeBlendRef.current = THREE.MathUtils.damp(
      themeBlendRef.current,
      isDark ? 1 : 0,
      5.0,
      dt
    );
    const tb = themeBlendRef.current;

    deckUniforms.uBaseColor.value.lerpColors(themePalette.lightBase, themePalette.darkBase, tb);
    deckUniforms.uTraceColor.value.lerpColors(themePalette.lightTrace, themePalette.darkTrace, tb);
    deckUniforms.uAccentColor.value.lerpColors(themePalette.lightAccent, themePalette.darkAccent, tb);

    if (chassisMatRef.current) {
      chassisMatRef.current.color.lerpColors(themePalette.lightChassis, themePalette.darkChassis, tb);
    }
    if (plinthMatRef.current) {
      plinthMatRef.current.color.lerpColors(themePalette.lightPlinth, themePalette.darkPlinth, tb);
    }
    if (pedestalMatRef.current) {
      pedestalMatRef.current.color.lerpColors(themePalette.lightPedestal, themePalette.darkPedestal, tb);
    }
    if (bezelMatRef.current) {
      bezelMatRef.current.color.lerpColors(themePalette.lightBezel, themePalette.darkBezel, tb);
    }

    if (ambientLightRef.current) {
      ambientLightRef.current.intensity = THREE.MathUtils.lerp(1.18, 0.62, tb);
    }
    if (hemiLightRef.current) {
      hemiLightRef.current.intensity = THREE.MathUtils.lerp(0.95, 0.35, tb);
    }
    if (keyLightRef.current) {
      keyLightRef.current.intensity = THREE.MathUtils.lerp(1.75, 1.35, tb);
    }
    if (fillLightRef.current) {
      fillLightRef.current.intensity = THREE.MathUtils.lerp(0.72, 1.1, tb);
    }
    if (rimLightRef.current) {
      rimLightRef.current.intensity = THREE.MathUtils.lerp(0.58, 0.95, tb);
    }

    // Dynamic inspection rim light tracking the selected component
    if (inspectLightRef.current) {
      const targetPos = selectedItem
        ? selectedItem.position
        : [0, 1.5, 0];
      inspectLightRef.current.position.x = THREE.MathUtils.damp(
        inspectLightRef.current.position.x,
        targetPos[0] + 0.4,
        5,
        dt
      );
      inspectLightRef.current.position.y = THREE.MathUtils.damp(
        inspectLightRef.current.position.y,
        targetPos[1] + 1.15,
        5,
        dt
      );
      inspectLightRef.current.position.z = THREE.MathUtils.damp(
        inspectLightRef.current.position.z,
        targetPos[2] + 0.55,
        5,
        dt
      );
      inspectLightRef.current.intensity = THREE.MathUtils.damp(
        inspectLightRef.current.intensity,
        selectedItem ? 1.85 : 0,
        4.5,
        dt
      );
    }
  });

  return (
    <>
      {/* Dual Light/Dark Studio Lighting Rig + Dynamic Selection Inspection Light */}
      <ambientLight ref={ambientLightRef} intensity={isDark ? 0.62 : 1.18} />
      <hemisphereLight
        ref={hemiLightRef}
        args={["#ffffff", isDark ? "#05070c" : "#cbd5e1", isDark ? 0.35 : 0.95]}
      />
      <directionalLight ref={keyLightRef} position={[5, 7, 5]} intensity={isDark ? 1.35 : 1.75} color="#ffffff" />
      <pointLight ref={fillLightRef} position={[-4, 3, 3]} intensity={isDark ? 1.1 : 0.72} color="#6366f1" />
      <pointLight ref={rimLightRef} position={[4, 2, -3]} intensity={isDark ? 0.95 : 0.58} color="#a3e635" />
      <pointLight
        ref={inspectLightRef}
        position={[0, 1.5, 0]}
        intensity={0}
        distance={3.6}
        color="#bef264"
      />

      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.07}
        enablePan={false}
        enableZoom={!isMobile && hovered}
        minDistance={2.6}
        maxDistance={8.8}
        maxPolarAngle={Math.PI / 2.1}
        minPolarAngle={0.25}
      />

      <CameraRig
        controlsRef={controlsRef}
        activeCategory={activeCategory}
        selectedItem={selectedItem}
        transitionKey={transitionKey}
        isMobile={isMobile}
      />

      {/* Precision-Engineered 5-Layer Lab Display Platform */}
      <LabDisplayPlatform
        isMobile={isMobile}
        deckUniforms={deckUniforms}
        chassisMatRef={chassisMatRef}
        plinthMatRef={plinthMatRef}
        pedestalMatRef={pedestalMatRef}
        bezelMatRef={bezelMatRef}
      />

      {/* Illuminated Circuit Bus Pathways */}
      {pathways.map((p, idx) => (
        <group key={idx}>
          <mesh geometry={p.geometry}>
            <meshStandardMaterial
              color="#4f46e5"
              emissive="#312e81"
              emissiveIntensity={0.35}
            />
          </mesh>
          <mesh ref={(el) => (pulseRefs.current[idx] = el)}>
            <sphereGeometry args={[0.025, 8, 8]} />
            <meshBasicMaterial color="#a3e635" />
          </mesh>
        </group>
      ))}

      {/* 28 Interactive IoT Hardware Components */}
      {catalog.map((item) => {
        const categoryMismatch =
          activeCategory !== "all" && item.category !== activeCategory;
        const selectionMismatch = selectedId && selectedId !== item.id;
        return (
          <EcosystemModule
            key={item.id}
            item={item}
            isHovered={hoveredId === item.id}
            isSelected={selectedId === item.id}
            isDimmed={categoryMismatch || selectionMismatch}
            onHover={setHoveredId}
            onSelect={(id) =>
              setSelectedId((prev) => (prev === id ? null : id))
            }
            reducedMotion={reducedMotion}
          />
        );
      })}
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
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef(null);
  const inView = useInView(containerRef, { margin: "120px" });

  const [glReady, setGlReady] = useState(false);
  const [activeCategory, setActiveCategory] = useState("all");
  const [hoveredId, setHoveredId] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [transitionKey, setTransitionKey] = useState(0);
  const [isMobile] = useState(
    () => typeof window !== "undefined" && window.innerWidth < 768
  );

  const catalog = useMemo(() => enrichCatalogWithCachedStock(INVENTORY_CATALOG), []);
  const selectedItem = useMemo(
    () => catalog.find((item) => item.id === selectedId) || null,
    [catalog, selectedId]
  );

  const categoryCounts = useMemo(() => {
    const counts = { all: catalog.length };
    catalog.forEach((item) => {
      counts[item.category] = (counts[item.category] || 0) + 1;
    });
    return counts;
  }, [catalog]);

  const handleCategorySelect = (catId) => {
    setActiveCategory(catId);
    setSelectedId(null);
    setTransitionKey((k) => k + 1);
  };

  const handleReset = () => {
    setActiveCategory("all");
    setSelectedId(null);
    setHoveredId(null);
    setTransitionKey((k) => k + 1);
  };

  if (prefersReducedMotion) {
    return null;
  }

  return (
    <WebGLErrorBoundary>
      <div
        ref={containerRef}
        className={`relative select-none transition-opacity duration-700 ease-out ${
          glReady ? "opacity-100" : "opacity-0"
        } ${className}`}
      >
        {/* Top Touch-Friendly Category Filter Pills */}
        <div className="absolute top-1 left-1 right-1 z-20 flex flex-wrap items-center justify-center gap-1.5 pointer-events-auto">
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id && !selectedId;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategorySelect(cat.id)}
                className={`px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-mono font-semibold border transition-all cursor-pointer ${
                  active
                    ? "border-[#84cc16] bg-[#a3e635] text-slate-950 shadow-xs"
                    : "border-indigo-950/15 dark:border-slate-700/80 bg-white/80 dark:bg-[#070b14]/85 text-slate-700 dark:text-slate-300 hover:border-indigo-500/50"
                }`}
              >
                {cat.label} ({categoryCounts[cat.id] || 0})
              </button>
            );
          })}
          {(activeCategory !== "all" || selectedId) && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-mono font-semibold border border-indigo-500/40 bg-indigo-950 text-[#a3e635] hover:bg-indigo-900 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>

        {/* 3D Canvas with ACESFilmic Tone Mapping & Sharp DPR */}
        <Canvas
          frameloop={inView ? "always" : "never"}
          dpr={isMobile ? [1, 1.5] : [1, 2]}
          camera={{ position: [0, 2.2, isMobile ? 7.2 : 6.2], fov: 40 }}
          gl={{
            alpha: true,
            antialias: true,
            powerPreference: "high-performance",
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
          onPointerMissed={() => setSelectedId(null)}
          onCreated={() => requestAnimationFrame(() => setGlReady(true))}
          style={{ background: "transparent", touchAction: "pan-y" }}
        >
          <InventoryEcosystemScene
            catalog={catalog}
            hovered={hovered}
            isDark={isDark}
            activeCategory={activeCategory}
            hoveredId={hoveredId}
            setHoveredId={setHoveredId}
            selectedId={selectedId}
            setSelectedId={setSelectedId}
            selectedItem={selectedItem}
            transitionKey={transitionKey}
            reducedMotion={!!prefersReducedMotion}
            isMobile={isMobile}
          />
        </Canvas>

        {/* Compact Component Information Panel when clicked/tapped */}
        <AnimatePresence>
          {selectedItem && (
            <Motion.div
              key={selectedItem.id}
              initial={{ opacity: 0, y: 10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-auto absolute bottom-10 right-2 left-2 sm:left-auto sm:w-72 z-20 rounded-2xl border border-[#a3e635]/55 bg-white/95 dark:bg-[#070b14]/95 p-3.5 shadow-xl shadow-indigo-950/25 backdrop-blur-md"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-indigo-700 dark:text-[#a3e635]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#a3e635]" />
                    SKU: {selectedItem.sku}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white font-display">
                    {selectedItem.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={handleReset}
                  aria-label="Close component details"
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              <p className="mt-1.5 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                {selectedItem.description}
              </p>

              <div className="mt-2.5 pt-2 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between text-[11px] font-mono">
                <span className="text-slate-600 dark:text-slate-400">
                  {selectedItem.categoryLabel}
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
                    Stock: {selectedItem.qty}
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[10px] font-semibold ${
                      selectedItem.status === "Low Stock"
                        ? "bg-amber-500/20 text-amber-700 dark:text-amber-300"
                        : "bg-[#a3e635]/25 text-slate-900 dark:text-[#bef264]"
                    }`}
                  >
                    {selectedItem.status}
                  </span>
                </div>
              </div>
              <p className="mt-1 text-[9px] font-mono text-slate-400 dark:text-slate-500">
                {selectedItem.isLiveStock ? "Synced with lab inventory cache" : "Demonstration lab stock"}
              </p>
            </Motion.div>
          )}
        </AnimatePresence>
      </div>
    </WebGLErrorBoundary>
  );
}
