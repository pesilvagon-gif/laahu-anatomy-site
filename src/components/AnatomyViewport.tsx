import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { Crosshair, EyeOff, FileText, Focus } from "lucide-react";
import { isLeftSuperficialMuscle } from "../data/superficialMuscles";
import { extractLaterality } from "../data/muscleAnatomy";
import {
  ILEUM_USERDATA_OVERRIDES,
  JEJUNUM_USERDATA_OVERRIDES,
  SMALL_INTESTINE_JEJUNUM_FRACTION
} from "../data/smallIntestine";
import { splitSmallIntestineMesh } from "../utils/splitSmallIntestine";
import { getDisplayNamePtBr, normalizeSearchText } from "../lib/anatomyPtBr";
import type { CameraSnapshot } from "../utils/shareState";
import type {
  AnatomyNodeMeta,
  AnatomyRegion,
  AnatomySystem,
  CameraViewPreset,
  ClippingConfig,
  SelectionFocusMode
} from "../types/anatomy";

export interface ModelStatus {
  mode: "glb" | "demo";
  label: string;
  loading: boolean;
  progress?: number;
  error?: boolean;
}

export interface AnatomyViewportHandle {
  getCameraState: () => CameraSnapshot | null;
  focusOnIds: (ids: string[]) => void;
}

interface AnatomyViewportProps {
  modelUrl: string;
  visibleSystems: Record<AnatomySystem, boolean>;
  showAccessories: boolean;
  xrayMuscles: boolean;
  isolatedIds: string[] | null;
  hiddenIds: string[];
  highlightedPrefixes: string[];
  /** Destaque ativo (neurovascular ou grupo funcional) com tons próprios */
  highlightedIds: string[];
  selectedIds: string[];
  activeSelectedId: string | null;
  selectionFocusMode: SelectionFocusMode;
  seeThroughSelected: boolean;
  multiSelectMode: boolean;
  mirrorDissection: boolean;
  peelMode: boolean;
  aponeurosisTranslucent: boolean;
  clippingConfig: ClippingConfig;
  cameraPresetRequest: { preset: CameraViewPreset; seq: number } | null;
  cameraRestoreRequest: (CameraSnapshot & { seq: number }) | null;
  focusSelectedTrigger: number;
  resetCameraTrigger: number;
  onSelectMesh: (meta: AnatomyNodeMeta | null, additive: boolean) => void;
  onPeelMesh: (meta: AnatomyNodeMeta) => void;
  onIsolateMesh?: (meta: AnatomyNodeMeta) => void;
  onCatalogLoaded: (items: AnatomyNodeMeta[]) => void;
  onStatusChange: (status: ModelStatus) => void;
  /** Oculta o rótulo flutuante de hover (usado no Modo Prova para não revelar nomes). */
  redactHoverNames?: boolean;
  /** Tema visual ativo (sincroniza fundo da cena e grade de chão). */
  theme?: "dark" | "light";
  /** Exibe o esqueleto em baixa opacidade (~0.18) como guia espacial durante o modo Isolar. */
  skeletonGuide?: boolean;
}

const VALID_SYSTEMS = new Set<AnatomySystem>([
  "Skeletal",
  "Muscular",
  "Vascular",
  "Nervous",
  "Visceral",
  "Lymphoid"
]);

const HOME_POSITION = new THREE.Vector3(0.85, 1.3, 2.25);
const HOME_TARGET = new THREE.Vector3(0, 0.92, 0);

// Cor branco-nacarada / marfim para tendões e aponeuroses (#dcd2c8)
const TENDON_APONEUROSIS_COLOR = new THREE.Color("#dcd2c8");

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

interface SemilunarProfile {
  yMin: number;
  yMax: number;
  lateralAbsX: Float32Array;
}

/**
 * Extrai a curva anatômica real da linha semilunar (borda lateral do reto do abdome)
 * em fatias horizontais ao longo do eixo Y (altura) no espaço do grupo raiz normalizado.
 */
function buildSemilunarProfile(
  rectusMesh: THREE.Mesh,
  rootInverseMatrix: THREE.Matrix4,
  slices = 24
): SemilunarProfile {
  const pos = rectusMesh.geometry.getAttribute("position");
  const meshToRoot = new THREE.Matrix4().multiplyMatrices(
    rootInverseMatrix,
    rectusMesh.matrixWorld
  );
  const v = new THREE.Vector3();

  let yMin = Infinity;
  let yMax = -Infinity;
  const pts: { absX: number; y: number }[] = [];

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).applyMatrix4(meshToRoot);
    if (v.y < yMin) yMin = v.y;
    if (v.y > yMax) yMax = v.y;
    pts.push({ absX: Math.abs(v.x), y: v.y });
  }

  const raw = new Float32Array(slices);
  const span = Math.max(1e-4, yMax - yMin);

  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const idx = Math.min(slices - 1, Math.max(0, Math.floor(((p.y - yMin) / span) * slices)));
    if (p.absX > raw[idx]) {
      raw[idx] = p.absX;
    }
  }

  // Preenche eventuais fatias vazias por vizinhança
  for (let s = 1; s < slices; s++) {
    if (raw[s] <= 0.001) raw[s] = raw[s - 1];
  }
  for (let s = slices - 2; s >= 0; s--) {
    if (raw[s] <= 0.001) raw[s] = raw[s + 1];
  }

  // Suavização gaussiana leve (3-tap, 2 passadas) para evitar degraus entre fatias
  let curr = raw;
  for (let pass = 0; pass < 2; pass++) {
    const next = new Float32Array(slices);
    for (let s = 0; s < slices; s++) {
      const prevVal = curr[Math.max(0, s - 1)];
      const nextVal = curr[Math.min(slices - 1, s + 1)];
      next[s] = prevVal * 0.25 + curr[s] * 0.5 + nextVal * 0.25;
    }
    curr = next;
  }

  return { yMin, yMax, lateralAbsX: curr };
}

function sampleSemilunarAbsX(profile: SemilunarProfile | null, y: number): number {
  if (!profile) {
    // Curva anatômica de fallback caso o reto do abdome não esteja no modelo customizado
    const t = Math.max(0, Math.min(1, (y - 0.85) / 0.4));
    return 0.036 + 0.046 * Math.pow(t, 0.55);
  }
  const { yMin, yMax, lateralAbsX } = profile;
  const n = lateralAbsX.length;
  const u = Math.max(0, Math.min(1, (y - yMin) / Math.max(1e-4, yMax - yMin))) * (n - 1);
  const i0 = Math.floor(u);
  const i1 = Math.min(n - 1, i0 + 1);
  const f = u - i0;
  return lateralAbsX[i0] * (1 - f) + lateralAbsX[i1] * f;
}

type FlatAbdominalKind = "external-oblique" | "internal-oblique" | "transversus" | null;

function classifyFlatAbdominalMuscle(rawName: string): FlatAbdominalKind {
  const n = rawName.toLowerCase();
  if (n.includes("external-abdominal-oblique") || n.includes("externaloblique")) {
    return "external-oblique";
  }
  if (n.includes("internal-abdominal-oblique") || n.includes("internaloblique")) {
    return "internal-oblique";
  }
  if (n.includes("transversus-abdominis") || n.includes("transversusabdominis")) {
    return "transversus";
  }
  return null;
}

/**
 * Localiza o verdadeiro atributo `_TISSUE` no BufferGeometry carregado pelo GLTFLoader.
 * Quando exportado do Blender, `COLOR_0` (`color`) frequentemente vem preenchido com branco
 * uniforme `(1, 1, 1, 1)`, enquanto `_TISSUE` fica em `COLOR_1` (`color_1`), caracterizado por
 * canal G = 0 e canal R variando de 0 (ventre muscular) até 1 (tendão/aponeurose).
 */
function findTissueColorAttribute(
  geom: THREE.BufferGeometry
): { attr: THREE.BufferAttribute | THREE.InterleavedBufferAttribute; scale: number } | null {
  const candidateNames = ["color_1", "_tissue", "_TISSUE", "color"];

  for (const name of candidateNames) {
    const attr = geom.getAttribute(name);
    if (!attr || attr.count === 0) continue;

    let maxVal = 0;
    const sampleStep = Math.max(1, Math.floor(attr.count / 250));
    for (let i = 0; i < attr.count; i += sampleStep) {
      const r = attr.getX(i);
      const g = attr.itemSize >= 2 ? attr.getY(i) : 0;
      if (r > maxVal) maxVal = r;
      if (g > maxVal) maxVal = g;
    }
    const scale = maxVal > 1.5 ? 1 / 255 : 1.0;

    let minR = Infinity;
    let maxR = -Infinity;
    let maxG = 0;
    for (let i = 0; i < attr.count; i += sampleStep) {
      const r = attr.getX(i) * scale;
      const g = (attr.itemSize >= 2 ? attr.getY(i) : 0) * scale;
      if (r < minR) minR = r;
      if (r > maxR) maxR = r;
      if (g > maxG) maxG = g;
    }

    // Descarta COLOR_0 branco uniforme (R ~ 1 em toda a malha ou G alto)
    if (minR > 0.85 || maxG > 0.15) {
      continue;
    }

    return { attr, scale };
  }

  return null;
}

/**
 * Calcula o atributo por vértice `aTendonMask` (0 = ventre muscular vermelho, 1 = tendão/aponeurose #dcd2c8):
 * 1) Lê o canal R real de `_TISSUE` (`color_1` / `COLOR_0`) presente em reto do abdome, peitoral maior, reto femoral etc.
 * 2) Nos 3 músculos largos do abdome (oblíquo externo, oblíquo interno e transverso, L e R),
 *    calcula a transição suave (smoothstep) ventre → aponeurose guiada pela linha semilunar
 *    (borda lateral real do rectus-abdominis correspondente).
 */
function attachTendonMaskAttribute(
  mesh: THREE.Mesh,
  rawName: string,
  side: "L" | "R" | "C",
  rootInverseMatrix: THREE.Matrix4,
  profileL: SemilunarProfile | null,
  profileR: SemilunarProfile | null
): boolean {
  const geom = mesh.geometry;
  const pos = geom.getAttribute("position");
  if (!pos) return false;

  const tissueInfo = findTissueColorAttribute(geom);
  const flatKind = classifyFlatAbdominalMuscle(rawName);
  if (!tissueInfo && !flatKind) return false;

  const colorAttr = tissueInfo?.attr ?? null;
  const colorScale = tissueInfo?.scale ?? 1.0;

  const mask = new Float32Array(pos.count);
  let hasAnyNonZero = false;

  const meshToRoot = flatKind
    ? new THREE.Matrix4().multiplyMatrices(rootInverseMatrix, mesh.matrixWorld)
    : null;
  const profile = side === "R" ? profileR ?? profileL : profileL ?? profileR;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    let m = 0;

    // 1. Canal R de COLOR_0 (_TISSUE.r) — compensando curva linear p/ transição macia
    if (colorAttr && i < colorAttr.count) {
      const rawR = Math.max(0, Math.min(1, colorAttr.getX(i) * colorScale));
      if (rawR > 0.004) {
        const perceptualR = Math.pow(rawR, 0.62);
        m = smoothstep(0.04, 0.72, perceptualR);
      }
    }

    // 2. Transição anatômica ventre → aponeurose na linha semilunar para os músculos largos do abdome
    if (flatKind && meshToRoot) {
      v.fromBufferAttribute(pos, i).applyMatrix4(meshToRoot);
      const absX = Math.abs(v.x);
      const y = v.y;
      const z = v.z; // +Z é anterior (parede abdominal anterior), -Z é posterior (dorso)

      const semilunarX = sampleSemilunarAbsX(profile, y);

      // Ajuste anatômico fino por camada muscular + micro-ondulação orgânica das digitações
      let layerOffset = 0;
      let halfBand = 0.015; // largura de transição suave (~3.0 cm no total)

      if (flatKind === "external-oblique") {
        // Alarga suavemente na região inguinal inferior e recua nas digitações costais superiores
        const inguinalFlare = 0.017 * (1 - smoothstep(0.87, 1.03, y));
        const costalTaper = -0.012 * smoothstep(1.13, 1.24, y);
        layerOffset = 0.003 + inguinalFlare + costalTaper;
        halfBand = 0.016;
      } else if (flatKind === "internal-oblique") {
        layerOffset = 0.002;
        halfBand = 0.014;
      } else if (flatKind === "transversus") {
        // Curvatura clássica de Spiegel: avança medialmente junto ao xifoide e arqueia no umbigo
        const spiegelArc = 0.005 * Math.sin(smoothstep(0.86, 1.22, y) * Math.PI) - 0.006 * smoothstep(1.12, 1.24, y);
        layerOffset = spiegelArc;
        halfBand = 0.015;
      }

      const fiberWave = 0.0022 * Math.sin(y * 92.0 + absX * 58.0);
      const boundaryX = semilunarX + layerOffset + fiberWave;

      // 1.0 na aponeurose medial (absX < boundaryX), 0.0 no ventre muscular lateral (absX > boundaryX)
      const medialFactor = 1.0 - smoothstep(boundaryX - halfBand, boundaryX + halfBand, absX);
      // Restringe à parede anterolateral (evita pintar fibras lombares posteriores de branco)
      const anteriorFactor = smoothstep(-0.008, 0.036, z);

      const aponeurosisMask = medialFactor * anteriorFactor;
      if (aponeurosisMask > m) {
        m = aponeurosisMask;
      }
    }

    if (m > 0.001) {
      hasAnyNonZero = true;
    }
    mask[i] = m;
  }

  if (!hasAnyNonZero) return false;
  geom.setAttribute("aTendonMask", new THREE.BufferAttribute(mask, 1));
  return true;
}

/**
 * Cria um clone derivado do material muscular original que lê `aTendonMask`
 * para misturar suavemente o vermelho muscular com o branco-nacarado (#dcd2c8)
 * dos tendões e aponeuroses, sem modificar o material original do GLB.
 */
function createTendonAwareMuscleMaterial(orig: THREE.Material): THREE.MeshStandardMaterial {
  const mat =
    orig instanceof THREE.MeshStandardMaterial
      ? orig.clone()
      : new THREE.MeshStandardMaterial({ color: 0x8f1313, roughness: 0.62 });

  // Garante que o Three.js não multiplique COLOR_0 bruto (que escureceria o músculo)
  mat.vertexColors = false;

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTendonColor = { value: TENDON_APONEUROSIS_COLOR };

    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
         attribute float aTendonMask;
         varying float vTendonMask;`
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
         vTendonMask = aTendonMask;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
         uniform vec3 uTendonColor;
         varying float vTendonMask;`
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
         float tendonMix = clamp(vTendonMask, 0.0, 1.0) * 0.94;
         diffuseColor.rgb = mix(diffuseColor.rgb, uTendonColor, tendonMix);`
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>
         roughnessFactor = mix(roughnessFactor, 0.38, clamp(vTendonMask, 0.0, 1.0) * 0.72);`
      );
  };

  mat.customProgramCacheKey = () => "laahu-muscle-tendon-v1";
  mat.needsUpdate = true;
  return mat;
}

/**
 * Passe 1 (Opaco) da Aponeurose Translúcida: mantém o ventre muscular (vTendonMask <= 0.22)
 * 100% opaco com depthWrite ativo e descarta a região aponeurótica (_TISSUE.r alto) para não
 * ocluir estruturas subjacentes (ex.: reto do abdome atrás da bainha do reto).
 */
function createTendonCutoutMuscleMaterial(orig: THREE.Material): THREE.MeshStandardMaterial {
  const mat =
    orig instanceof THREE.MeshStandardMaterial
      ? orig.clone()
      : new THREE.MeshStandardMaterial({ color: 0x8f1313, roughness: 0.62 });

  mat.vertexColors = false;
  mat.transparent = false;
  mat.depthWrite = true;

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTendonColor = { value: TENDON_APONEUROSIS_COLOR };

    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
         attribute float aTendonMask;
         varying float vTendonMask;`
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
         vTendonMask = aTendonMask;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
         uniform vec3 uTendonColor;
         varying float vTendonMask;`
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
         if (vTendonMask > 0.22) discard;
         float tendonMix = clamp(vTendonMask, 0.0, 1.0) * 0.94;
         diffuseColor.rgb = mix(diffuseColor.rgb, uTendonColor, tendonMix);`
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>
         roughnessFactor = mix(roughnessFactor, 0.38, clamp(vTendonMask, 0.0, 1.0) * 0.72);`
      );
  };

  mat.customProgramCacheKey = () => "laahu-muscle-tendon-cutout-v1";
  mat.needsUpdate = true;
  return mat;
}

/**
 * Passe 2 (Translúcido) da Aponeurose Translúcida: renderiza apenas as regiões marcadas por
 * `_TISSUE.r` / aponeurose (vTendonMask > 0.22) com transição contínua de opacidade (1.0 -> 0.16)
 * e depthWrite desativado para revelar o reto do abdome através da bainha.
 */
function createTendonTranslucentOverlayMaterial(orig: THREE.Material): THREE.MeshStandardMaterial {
  const mat =
    orig instanceof THREE.MeshStandardMaterial
      ? orig.clone()
      : new THREE.MeshStandardMaterial({ color: 0x8f1313, roughness: 0.62 });

  mat.vertexColors = false;
  mat.transparent = true;
  mat.depthWrite = false;
  mat.depthTest = true;

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTendonColor = { value: TENDON_APONEUROSIS_COLOR };

    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
         attribute float aTendonMask;
         varying float vTendonMask;`
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
         vTendonMask = aTendonMask;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
         uniform vec3 uTendonColor;
         varying float vTendonMask;`
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
         if (vTendonMask <= 0.22) discard;
         float clampedMask = clamp(vTendonMask, 0.0, 1.0);
         float tendonMix = clampedMask * 0.94;
         diffuseColor.rgb = mix(diffuseColor.rgb, uTendonColor, tendonMix);
         float aponAlpha = mix(1.0, 0.16, smoothstep(0.22, 0.74, clampedMask));
         diffuseColor.a *= aponAlpha;`
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>
         roughnessFactor = mix(roughnessFactor, 0.38, clamp(vTendonMask, 0.0, 1.0) * 0.72);`
      );
  };

  mat.customProgramCacheKey = () => "laahu-muscle-tendon-trans-v1";
  mat.needsUpdate = true;
  return mat;
}

function inferSystem(name: string, ud: Record<string, unknown>): AnatomySystem {
  if (typeof ud.system === "string" && VALID_SYSTEMS.has(ud.system as AnatomySystem)) {
    return ud.system as AnatomySystem;
  }
  if (/artery|vein|aorta|cava|venous|heart|atrium|ventricle-of-heart|valve/i.test(name)) return "Vascular";
  if (/nerve|brain|cortex|cerebell|spinal-cord|ganglion|nucleus|tract|meninges/i.test(name)) return "Nervous";
  if (/lymph|spleen|thymus|tonsil/i.test(name)) return "Lymphoid";
  if (
    /lung|bronch|stomach|liver|intestin|jejun|ileum|colon|kidney|bladder|pancrea|thyroid|oesophag|uterus|cervix|vagina|ovary|uterine-tube|clitoris|labium|vestibul|breast|mammary|lactifer|nipple|areola|urethra/i.test(
      name
    )
  ) {
    return "Visceral";
  }
  if (
    /Skull|Orbit|Zygomatic|Maxilla|Mandible|Cervical|Thoracic|Lumbar|Sacrum|Coccyx|Sternum|Rib|Clavicle|Scapula|Humerus|Radius|Ulna|Carpal|Metacarpal|Phalanx|Ilium|Ischium|Pubis|Femur|Patella|Tibia|Fibula|Tarsal|Metatarsal|bone|vertebra|cartilage|tooth/i.test(
      name
    )
  ) {
    return "Skeletal";
  }
  return "Muscular";
}

function inferRegion(name: string, ud: Record<string, unknown>): AnatomyRegion {
  if (typeof ud.region === "string" && ud.region.length > 0) {
    return ud.region as AnatomyRegion;
  }
  if (/Skull|Orbit|Zygomatic|Maxilla|Mandible|Masseter|Sternocleidomastoid|Orbicularis|head|neck|cranial/i.test(name)) return "HeadNeck";
  if (/Cervical|Thoracic|Lumbar|Sacrum|Coccyx|vertebra|spinal/i.test(name)) return "Spine";
  if (/Sternum|Rib|Clavicle|thorax|intercostal|pleura|lung|breast|mammary|lactifer|nipple|areola/i.test(name)) return "Thorax";
  if (/abdomin|stomach|liver|pancrea|kidney|colon|jejun|ileum|duoden/i.test(name)) return "Abdomen";
  if (/Ilium|Ischium|Pubis|pelvi|bladder|uterus|cervix|vagina|ovary|uterine|clitoris|labium|vestibul|urethra|prostate|testis/i.test(name)) return "Pelvis";
  if (/Pectoralis|Latissimus|Rhomboid|Trapezius|Erector|RectusAbdominis|Oblique|Transversus|Diaphragm/i.test(name)) return "Torso";
  if (/Scapula|Humerus|Radius|Ulna|Carpal|Metacarpal|Phalanx|Deltoid|BicepsBrachii|Triceps|Brachialis|Flexor|Extensor|Thenar|Hypothenar|hand|pollicis/i.test(name)) return "UpperLimb";
  if (/Femur|Patella|Tibia|Fibula|Tarsal|Metatarsal|Foot|Gluteus|Tensor|RectusFemoris|Vastus|BicepsFemoris|Adductor|Sartorius|Gracilis|Gastrocnemius|Soleus|Tibialis|Fibularis|hallucis/i.test(name)) return "LowerLimb";
  return "Other";
}

/**
 * Clona um material para destaque de seleção com Anti-Z-Fighting métrico em view-space,
 * brilho de borda Fresnel e sutil diferenciação ciano-claro na zona tendínea/aponeurótica.
 */
function createSelectedClone(
  orig: THREE.Material,
  isActivePrimary: boolean
): THREE.MeshStandardMaterial {
  const base =
    orig instanceof THREE.MeshStandardMaterial
      ? orig.clone()
      : new THREE.MeshStandardMaterial();

  base.vertexColors = false;
  base.color.setHex(isActivePrimary ? 0x22d3ee : 0x14b8a6);
  base.emissive.setHex(isActivePrimary ? 0x0e7490 : 0x115e59);
  base.emissiveIntensity = isActivePrimary ? 0.45 : 0.34;
  base.roughness = 0.34;
  base.metalness = 0.06;
  base.transparent = false;
  base.opacity = 1.0;
  base.depthWrite = true;
  base.depthTest = true;

  base.polygonOffset = true;
  base.polygonOffsetFactor = isActivePrimary ? -4 : -2;
  base.polygonOffsetUnits = isActivePrimary ? -4 : -2;

  const rimHex = isActivePrimary ? new THREE.Color(0xa5f3fc) : new THREE.Color(0x5eead4);
  const tendonSelTint = isActivePrimary ? new THREE.Color(0xbae6fd) : new THREE.Color(0x99f6e4);
  const rimStrength = isActivePrimary ? 0.65 : 0.45;
  const depthPullMeters = isActivePrimary ? 0.018 : 0.01;

  base.onBeforeCompile = (shader) => {
    shader.uniforms.uRimColor = { value: rimHex };
    shader.uniforms.uTendonSelColor = { value: tendonSelTint };
    shader.uniforms.uRimStrength = { value: rimStrength };
    shader.uniforms.uDepthPull = { value: depthPullMeters };
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
         attribute float aTendonMask;
         varying float vTendonMask;
         uniform float uDepthPull;`
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
         vTendonMask = aTendonMask;`
      )
      .replace(
        "#include <project_vertex>",
        `vec4 mvPosition = vec4( transformed, 1.0 );
         #ifdef USE_BATCHING
           mvPosition = batchingMatrix * mvPosition;
         #endif
         #ifdef USE_INSTANCING
           mvPosition = instanceMatrix * mvPosition;
         #endif
         mvPosition = modelViewMatrix * mvPosition;
         vec4 clipOrig = projectionMatrix * mvPosition;
         vec4 mvPulled = vec4(mvPosition.xy, min(-0.031, mvPosition.z + uDepthPull), 1.0);
         vec4 clipPulled = projectionMatrix * mvPulled;
         gl_Position = vec4(clipOrig.xy, clipPulled.z * (clipOrig.w / clipPulled.w), clipOrig.w);`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
         uniform vec3 uRimColor;
         uniform vec3 uTendonSelColor;
         uniform float uRimStrength;
         varying float vTendonMask;`
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
         diffuseColor.rgb = mix(diffuseColor.rgb, uTendonSelColor, clamp(vTendonMask, 0.0, 1.0) * 0.28);`
      )
      .replace(
        "#include <dithering_fragment>",
        `float fresnel = pow(1.0 - clamp(abs(dot(normalize(vNormal), normalize(vViewPosition))), 0.0, 1.0), 2.3);
         gl_FragColor.rgb += uRimColor * fresnel * uRimStrength;
         #include <dithering_fragment>`
      );
  };
  base.customProgramCacheKey = () =>
    isActivePrimary ? "laahu-sel-v3-primary" : "laahu-sel-v3-secondary";
  base.needsUpdate = true;
  return base;
}

/** Clone com tom fúcsia para o destaque ativo de nervos/artérias e grupos funcionais. */
function createHighlightClone(orig: THREE.Material): THREE.MeshStandardMaterial {
  const base =
    orig instanceof THREE.MeshStandardMaterial
      ? orig.clone()
      : new THREE.MeshStandardMaterial();

  base.vertexColors = false;
  base.color.setHex(0xe879f9);
  base.emissive.setHex(0x86198f);
  base.emissiveIntensity = 0.55;
  base.roughness = 0.3;
  base.metalness = 0.05;
  base.transparent = false;
  base.opacity = 1.0;
  base.depthWrite = true;
  base.depthTest = true;

  base.polygonOffset = true;
  base.polygonOffsetFactor = -3;
  base.polygonOffsetUnits = -3;

  const rimColor = new THREE.Color(0xf5d0fe);
  const rimStrength = 0.55;

  base.onBeforeCompile = (shader) => {
    shader.uniforms.uRimColor = { value: rimColor };
    shader.uniforms.uRimStrength = { value: rimStrength };
    shader.vertexShader = shader.vertexShader.replace(
      "#include <project_vertex>",
      `vec4 mvPosition = vec4( transformed, 1.0 );
       #ifdef USE_BATCHING
         mvPosition = batchingMatrix * mvPosition;
       #endif
       #ifdef USE_INSTANCING
         mvPosition = instanceMatrix * mvPosition;
       #endif
       mvPosition = modelViewMatrix * mvPosition;
       gl_Position = projectionMatrix * mvPosition;`
    );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
         uniform vec3 uRimColor;
         uniform float uRimStrength;`
      )
      .replace(
        "#include <dithering_fragment>",
        `float fresnel = pow(1.0 - clamp(abs(dot(normalize(vNormal), normalize(vViewPosition))), 0.0, 1.0), 2.4);
         gl_FragColor.rgb += uRimColor * fresnel * uRimStrength;
         #include <dithering_fragment>`
      );
  };
  base.customProgramCacheKey = () => "laahu-highlight-v1";
  base.needsUpdate = true;
  return base;
}

function createOutlineMaterial(isActivePrimary: boolean): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uOffset: { value: isActivePrimary ? 0.0009 : 0.0006 },
      uDepthPull: { value: isActivePrimary ? 0.015 : 0.007 },
      uColor: { value: new THREE.Color(isActivePrimary ? 0x67e8f9 : 0x2dd4bf) },
      uOpacity: { value: isActivePrimary ? 0.85 : 0.62 }
    },
    vertexShader: `
      uniform float uOffset;
      uniform float uDepthPull;
      #include <clipping_planes_pars_vertex>
      void main() {
        vec3 displaced = position + normalize(normal) * uOffset;
        vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
        #include <clipping_planes_vertex>
        vec4 clipOrig = projectionMatrix * mvPosition;
        vec4 clipPulled = projectionMatrix * vec4(mvPosition.xy, min(-0.031, mvPosition.z + uDepthPull), 1.0);
        gl_Position = vec4(clipOrig.xy, clipPulled.z * (clipOrig.w / clipPulled.w), clipOrig.w);
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      #include <clipping_planes_pars_fragment>
      void main() {
        #include <clipping_planes_fragment>
        gl_FragColor = vec4(uColor, uOpacity);
      }
    `,
    clipping: true,
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    polygonOffset: true,
    polygonOffsetFactor: 3,
    polygonOffsetUnits: 3
  });
}

function createSeeThroughMaterial(isActivePrimary: boolean): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(isActivePrimary ? 0x38bdf8 : 0x2dd4bf) },
      uFillAlpha: { value: isActivePrimary ? 0.14 : 0.09 },
      uEdgeAlpha: { value: isActivePrimary ? 0.58 : 0.38 }
    },
    vertexShader: `
      varying vec3 vNormView;
      varying vec3 vViewDir;
      #include <clipping_planes_pars_vertex>
      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        #include <clipping_planes_vertex>
        vNormView = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPosition.xyz);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uFillAlpha;
      uniform float uEdgeAlpha;
      varying vec3 vNormView;
      varying vec3 vViewDir;
      #include <clipping_planes_pars_fragment>
      void main() {
        #include <clipping_planes_fragment>
        float rim = pow(1.0 - clamp(abs(dot(normalize(vNormView), normalize(vViewDir))), 0.0, 1.0), 1.75);
        float alpha = uFillAlpha + uEdgeAlpha * rim;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
    clipping: true,
    transparent: true,
    depthTest: false,
    depthWrite: false
  });
}

/**
 * Clona um material para efeito ghosting (Foco Translúcido / Raio-X),
 * preservando também a leitura suave de `aTendonMask` nos músculos translúcidos.
 */
function createGhostClone(orig: THREE.Material, opacity: number, withTendonShader: boolean): THREE.Material {
  const clone = withTendonShader ? createTendonAwareMuscleMaterial(orig) : orig.clone();
  if (clone instanceof THREE.MeshStandardMaterial) {
    clone.vertexColors = false;
    const hsl = { h: 0, s: 0, l: 0 };
    clone.color.getHSL(hsl);
    clone.color.setHSL(hsl.h, hsl.s * 0.38, Math.min(0.6, hsl.l * 0.82));
    clone.roughness = Math.min(1, clone.roughness + 0.15);
  }
  clone.transparent = true;
  clone.opacity = opacity;
  clone.depthWrite = false;
  clone.polygonOffset = true;
  clone.polygonOffsetFactor = 6;
  clone.polygonOffsetUnits = 6;
  if (withTendonShader) {
    clone.customProgramCacheKey = () => `laahu-ghost-tendon-${opacity}`;
  }
  clone.needsUpdate = true;
  return clone;
}

interface SelectionCloneRecord {
  materials: THREE.Material[];
  helpers: THREE.Mesh[];
}

interface CameraTween {
  fromPos: THREE.Vector3;
  toPos: THREE.Vector3;
  fromTarget: THREE.Vector3;
  toTarget: THREE.Vector3;
  start: number;
  duration: number;
}

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

function buildBufferGeometryFromSplitPart(
  part: {
    attributes: Record<string, Float32Array>;
    index: Uint32Array;
  },
  sourceGeo: THREE.BufferGeometry
): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  for (const [attrName, array] of Object.entries(part.attributes)) {
    const srcAttr = sourceGeo.getAttribute(attrName);
    const itemSize = srcAttr ? srcAttr.itemSize : 3;
    const normalized = srcAttr ? srcAttr.normalized : false;
    geo.setAttribute(attrName, new THREE.BufferAttribute(array, itemSize, normalized));
  }
  geo.setIndex(new THREE.BufferAttribute(part.index, 1));
  if (!geo.getAttribute("normal")) {
    geo.computeVertexNormals();
  }
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Divide em memória a malha `jejunum` (tubo pós-duodenal único no Z-Anatomy)
 * em `jejunum` (proximal) e `ileum` (distal), alinhando o corte à vascularização
 * da AMS quando ramos jejunais/ileais distintos existirem no GLB, ou mantendo o
 * corte geodésico contínuo 40%/60% caso contrário.
 */
function splitSmallIntestineInScene(loaded: THREE.Group): void {
  let jejunumMesh: THREE.Mesh | null = null;
  let hasIleum = false;
  const jejunalVesselMeshes: THREE.Mesh[] = [];
  const ilealVesselMeshes: THREE.Mesh[] = [];

  loaded.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    const raw = (
      obj.parent && obj.parent !== loaded && obj.parent.name && obj.name.endsWith("_mesh")
        ? obj.parent.name
        : obj.name
    ).toLowerCase();

    if (raw === "ileum") {
      hasIleum = true;
    } else if (raw === "jejunum" && !jejunumMesh) {
      jejunumMesh = obj;
    } else if (/jejunal[-_ ]?(arter|vein)/.test(raw)) {
      jejunalVesselMeshes.push(obj);
    } else if (/(ileal[-_ ]?(arter|vein)|ileocolic)/.test(raw)) {
      ilealVesselMeshes.push(obj);
    }
  });

  if (!jejunumMesh || hasIleum) return;
  const targetMesh: THREE.Mesh = jejunumMesh;
  const sourceGeo = targetMesh.geometry;
  const posAttr = sourceGeo.getAttribute("position");
  if (!posAttr || posAttr.itemSize !== 3) return;

  const attributes: Record<string, { array: ArrayLike<number>; itemSize: number }> = {};
  for (const [name, attr] of Object.entries(sourceGeo.attributes)) {
    if (attr && "array" in attr && typeof attr.itemSize === "number") {
      attributes[name] = { array: attr.array as ArrayLike<number>, itemSize: attr.itemSize };
    }
  }

  const invJejunumWorld = new THREE.Matrix4().copy(targetMesh.matrixWorld).invert();
  const extractPointsInJejunumSpace = (meshes: THREE.Mesh[]): Float32Array[] => {
    const out: Float32Array[] = [];
    const tmp = new THREE.Vector3();
    for (const mesh of meshes) {
      const p = mesh.geometry?.getAttribute("position");
      if (!p || p.itemSize !== 3) continue;
      const toLocal = new THREE.Matrix4().multiplyMatrices(invJejunumWorld, mesh.matrixWorld);
      const arr = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) {
        tmp.fromBufferAttribute(p, i).applyMatrix4(toLocal);
        arr[i * 3] = tmp.x;
        arr[i * 3 + 1] = tmp.y;
        arr[i * 3 + 2] = tmp.z;
      }
      out.push(arr);
    }
    return out;
  };

  try {
    const splitResult = splitSmallIntestineMesh(
      {
        attributes,
        index: sourceGeo.index ? sourceGeo.index.array : null
      },
      {
        jejunumFraction: SMALL_INTESTINE_JEJUNUM_FRACTION,
        vascularHints: {
          jejunalVesselPoints: extractPointsInJejunumSpace(jejunalVesselMeshes),
          ilealVesselPoints: extractPointsInJejunumSpace(ilealVesselMeshes)
        }
      }
    );

    const jejunumGeo = buildBufferGeometryFromSplitPart(splitResult.jejunum, sourceGeo);
    const ileumGeo = buildBufferGeometryFromSplitPart(splitResult.ileum, sourceGeo);

    const parentUd =
      targetMesh.parent && targetMesh.parent !== loaded ? targetMesh.parent.userData ?? {} : {};
    const baseUd = { ...parentUd, ...(targetMesh.userData ?? {}) };

    targetMesh.geometry = jejunumGeo;
    sourceGeo.dispose();
    targetMesh.userData = {
      ...baseUd,
      ...JEJUNUM_USERDATA_OVERRIDES
    };

    const ileumMesh = new THREE.Mesh(ileumGeo, targetMesh.material);
    ileumMesh.name = "ileum";
    ileumMesh.position.copy(targetMesh.position);
    ileumMesh.rotation.copy(targetMesh.rotation);
    ileumMesh.scale.copy(targetMesh.scale);
    ileumMesh.userData = {
      ...baseUd,
      ...ILEUM_USERDATA_OVERRIDES
    };

    const attachParent = targetMesh.parent ?? loaded;
    attachParent.add(ileumMesh);
    ileumMesh.updateMatrixWorld(true);
  } catch (err) {
    console.warn("Não foi possível dividir jejuno/íleo em memória:", err);
  }
}

export const AnatomyViewport = forwardRef<AnatomyViewportHandle, AnatomyViewportProps>(
  function AnatomyViewport(
    {
      modelUrl,
      visibleSystems,
      showAccessories,
      xrayMuscles,
      isolatedIds,
      hiddenIds,
      highlightedPrefixes,
      highlightedIds,
      selectedIds,
      activeSelectedId,
      selectionFocusMode,
      seeThroughSelected,
      multiSelectMode,
      mirrorDissection,
      peelMode,
      aponeurosisTranslucent,
      clippingConfig,
      cameraPresetRequest,
      cameraRestoreRequest,
      focusSelectedTrigger,
      resetCameraTrigger,
      onSelectMesh,
      onPeelMesh,
      onIsolateMesh,
      onCatalogLoaded,
      onStatusChange,
      redactHoverNames = false,
      theme = "dark",
      skeletonGuide = false
    }: AnatomyViewportProps,
    ref
  ) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const hoverBadgeRef = useRef<HTMLDivElement | null>(null);
  const meshesRef = useRef<Map<string, THREE.Mesh>>(new Map());
  // Materiais originais do GLB e materiais padrão em repouso (com tendão/aponeurose _TISSUE)
  const origMaterialsRef = useRef<Map<string, THREE.Material | THREE.Material[]>>(new Map());
  const restMaterialsRef = useRef<Map<string, THREE.Material | THREE.Material[]>>(new Map());
  const hasTendonMaskSetRef = useRef<Set<string>>(new Set());
  const derivedRestMaterialsRef = useRef<Set<THREE.Material>>(new Set());

  // Cache compartilhado e malhas auxiliares do modo Aponeurose Translúcida (_TISSUE.r)
  const aponeurosisCutoutCacheRef = useRef<Map<THREE.Material, THREE.MeshStandardMaterial>>(
    new Map()
  );
  const aponeurosisOverlayCacheRef = useRef<Map<THREE.Material, THREE.MeshStandardMaterial>>(
    new Map()
  );
  const aponeurosisHelpersRef = useRef<Map<string, THREE.Mesh>>(new Map());

  // Planos de corte anatômicos (Sagital = X, Coronal = Z, Axial = Y) e limites normalizados do modelo
  const clippingPlanesMapRef = useRef({
    sagittal: new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0),
    coronal: new THREE.Plane(new THREE.Vector3(0, 0, -1), 0),
    axial: new THREE.Plane(new THREE.Vector3(0, -1, 0), 0.875)
  });
  const activeClippingPlanesRef = useRef<THREE.Plane[]>([]);
  const activeClippingMaskRef = useRef<string>("");
  const modelBoundsRef = useRef<THREE.Box3>(
    new THREE.Box3(
      new THREE.Vector3(-0.36, -0.02, -0.15),
      new THREE.Vector3(0.36, 1.77, 0.15)
    )
  );

  const selectionClonesRef = useRef<Map<string, SelectionCloneRecord>>(new Map());
  const ghostMaterialCacheRef = useRef<Map<string, THREE.Material>>(new Map());
  const caseHighlightClonesRef = useRef<Map<string, THREE.Material[]>>(new Map());
  const highlightClonesRef = useRef<Map<string, THREE.Material[]>>(new Map());

  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const gridRef = useRef<THREE.GridHelper | null>(null);
  const rootGroupRef = useRef<THREE.Group | null>(null);
  const tweenRef = useRef<CameraTween | null>(null);
  const lastFocusTriggerRef = useRef(focusSelectedTrigger);
  const lastResetTriggerRef = useRef(resetCameraTrigger);
  const lastPresetSeqRef = useRef(0);
  const lastCameraRestoreSeqRef = useRef(0);

  useImperativeHandle(
    ref,
    () => ({
      getCameraState: () => {
        const camera = cameraRef.current;
        const controls = controlsRef.current;
        if (!camera || !controls) return null;
        return {
          position: [camera.position.x, camera.position.y, camera.position.z],
          target: [controls.target.x, controls.target.y, controls.target.z]
        };
      },
      focusOnIds: (ids: string[]) => {
        if (!cameraRef.current || !controlsRef.current || ids.length === 0) return;
        const combinedBox = new THREE.Box3();
        let found = false;
        ids.forEach((id) => {
          const m = meshesRef.current.get(id);
          if (m) {
            combinedBox.expandByObject(m);
            found = true;
          }
        });
        if (!found) return;
        focusCameraOnBox(combinedBox);
      }
    }),
    []
  );

  const onSelectRef = useRef(onSelectMesh);
  onSelectRef.current = onSelectMesh;
  const onPeelRef = useRef(onPeelMesh);
  onPeelRef.current = onPeelMesh;
  const onIsolateRef = useRef(onIsolateMesh);
  onIsolateRef.current = onIsolateMesh;
  const multiSelectModeRef = useRef(multiSelectMode);
  multiSelectModeRef.current = multiSelectMode;
  const xrayMusclesRef = useRef(xrayMuscles);
  xrayMusclesRef.current = xrayMuscles;
  const peelModeRef = useRef(peelMode);
  peelModeRef.current = peelMode;
  const redactHoverNamesRef = useRef(redactHoverNames);
  redactHoverNamesRef.current = redactHoverNames;
  const aponeurosisTranslucentRef = useRef(aponeurosisTranslucent);
  aponeurosisTranslucentRef.current = aponeurosisTranslucent;

  const [hoverInfo, setHoverInfo] = useState<{
    label: string;
    sideBadge: string | null;
  } | null>(null);
  const [contextMenu, setContextMenu] = useState<{
    meta: AnatomyNodeMeta;
    x: number;
    y: number;
  } | null>(null);
  const contextMenuRef = useRef<HTMLDivElement | null>(null);
  const [modelRevision, setModelRevision] = useState(0);
  const hoverIdRef = useRef<string | null>(null);

  const syncMaterialClipping = (
    matOrList: THREE.Material | THREE.Material[],
    planes: THREE.Plane[]
  ) => {
    const applyOne = (mat: THREE.Material) => {
      const prevCount = mat.clippingPlanes?.length ?? 0;
      mat.clippingPlanes = planes.length > 0 ? planes : null;
      mat.clipShadows = planes.length > 0;

      if (mat instanceof THREE.MeshStandardMaterial && !mat.transparent) {
        if (mat.userData.__origSide === undefined) {
          mat.userData.__origSide = mat.side;
        }
        const targetSide =
          planes.length > 0 ? THREE.DoubleSide : (mat.userData.__origSide as THREE.Side);
        if (mat.side !== targetSide) {
          mat.side = targetSide;
          mat.needsUpdate = true;
        }
      }

      if (prevCount !== planes.length) {
        mat.needsUpdate = true;
      }
    };

    if (Array.isArray(matOrList)) {
      matOrList.forEach(applyOne);
    } else {
      applyOne(matOrList);
    }
  };

  const syncAllActiveMaterialsClipping = (planes: THREE.Plane[]) => {
    restMaterialsRef.current.forEach((m) => syncMaterialClipping(m, planes));
    derivedRestMaterialsRef.current.forEach((m) => syncMaterialClipping(m, planes));
    ghostMaterialCacheRef.current.forEach((m) => syncMaterialClipping(m, planes));
    caseHighlightClonesRef.current.forEach((mats) => syncMaterialClipping(mats, planes));
    highlightClonesRef.current.forEach((mats) => syncMaterialClipping(mats, planes));
    selectionClonesRef.current.forEach((rec) => {
      syncMaterialClipping(rec.materials, planes);
      rec.helpers.forEach((h) => syncMaterialClipping(h.material, planes));
    });
  };

  const detachAponeurosisHelpers = () => {
    aponeurosisHelpersRef.current.forEach((helper, id) => {
      const mesh = meshesRef.current.get(id);
      if (mesh) {
        mesh.remove(helper);
      }
    });
    aponeurosisHelpersRef.current.clear();
  };

  const disposeSelectionClones = () => {
    selectionClonesRef.current.forEach((rec, id) => {
      const mesh = meshesRef.current.get(id);
      if (mesh) {
        rec.helpers.forEach((h) => {
          mesh.remove(h);
          if (Array.isArray(h.material)) h.material.forEach((m) => m.dispose());
          else h.material.dispose();
        });
        const rest = restMaterialsRef.current.get(id);
        if (rest) mesh.material = rest;
        mesh.renderOrder = 0;
      }
      rec.materials.forEach((m) => m.dispose());
    });
    selectionClonesRef.current.clear();
  };

  const disposeCaseClones = () => {
    caseHighlightClonesRef.current.forEach((mats, id) => {
      const mesh = meshesRef.current.get(id);
      const rest = restMaterialsRef.current.get(id);
      if (mesh && rest) {
        mesh.material = rest;
        mesh.renderOrder = 0;
      }
      mats.forEach((m) => m.dispose());
    });
    caseHighlightClonesRef.current.clear();
  };

  const disposeHighlightClones = () => {
    highlightClonesRef.current.forEach((mats, id) => {
      const mesh = meshesRef.current.get(id);
      const rest = restMaterialsRef.current.get(id);
      if (mesh && rest) {
        mesh.material = rest;
        mesh.renderOrder = 0;
      }
      mats.forEach((m) => m.dispose());
    });
    highlightClonesRef.current.clear();
  };

  const disposeGhostCache = () => {
    ghostMaterialCacheRef.current.forEach((m) => m.dispose());
    ghostMaterialCacheRef.current.clear();
  };

  const disposeDerivedRestMaterials = () => {
    detachAponeurosisHelpers();
    aponeurosisCutoutCacheRef.current.clear();
    aponeurosisOverlayCacheRef.current.clear();
    derivedRestMaterialsRef.current.forEach((m) => m.dispose());
    derivedRestMaterialsRef.current.clear();
  };

  const flyTo = (toPos: THREE.Vector3, toTarget: THREE.Vector3) => {
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!camera || !controls) return;
    tweenRef.current = {
      fromPos: camera.position.clone(),
      toPos: toPos.clone(),
      fromTarget: controls.target.clone(),
      toTarget: toTarget.clone(),
      start: performance.now(),
      duration: 460
    };
  };

  const focusCameraOnBox = (box: THREE.Box3) => {
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!camera || !controls || box.isEmpty()) return;

    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);

    const radius = Math.max(size.length(), 0.14);
    const dir = camera.position.clone().sub(controls.target).normalize();
    if (dir.lengthSq() < 1e-6) {
      dir.set(0, 0, 1);
    }
    flyTo(center.clone().add(dir.multiplyScalar(radius * 2.15)), center);
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = null;
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(40, container.clientWidth / container.clientHeight, 0.03, 12);
    camera.position.copy(HOME_POSITION);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance"
    });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.localClippingEnabled = true;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.target.copy(HOME_TARGET);
    controls.minDistance = 0.12;
    controls.maxDistance = 6;
    let isCameraDragging = false;
    let menuOpenCamPos: THREE.Vector3 | null = null;
    let menuOpenCamTarget: THREE.Vector3 | null = null;
    controls.addEventListener("start", () => {
      tweenRef.current = null;
      isCameraDragging = true;
      hoverIdRef.current = null;
      setHoverInfo(null);
    });
    controls.addEventListener("change", () => {
      if (!menuOpenCamPos || !menuOpenCamTarget) return;
      if (
        camera.position.distanceTo(menuOpenCamPos) > 0.004 ||
        controls.target.distanceTo(menuOpenCamTarget) > 0.004
      ) {
        menuOpenCamPos = null;
        menuOpenCamTarget = null;
        setContextMenu(null);
      }
    });
    controls.addEventListener("end", () => {
      isCameraDragging = false;
    });
    controlsRef.current = controls;

    scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const keyLight = new THREE.DirectionalLight(0xfff8f0, 1.85);
    keyLight.position.set(2.2, 3.8, 3.2);
    scene.add(keyLight);

    const backLight = new THREE.DirectionalLight(0x93c5fd, 1.05);
    backLight.position.set(-2.2, 2.4, -3.0);
    scene.add(backLight);

    const fillLight = new THREE.DirectionalLight(0xffffff, 0.65);
    fillLight.position.set(0, -1.2, 2.2);
    scene.add(fillLight);

    const grid = new THREE.GridHelper(
      2.6,
      16,
      theme === "light" ? 0xc8b9a6 : 0x3a262b,
      theme === "light" ? 0xdfd4c4 : 0x221619
    );
    scene.add(grid);
    gridRef.current = grid;

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);
    rootGroupRef.current = rootGroup;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const canvas = renderer.domElement;

    const isTranslucentAponeurosisHit = (h: THREE.Intersection): boolean => {
      if (!aponeurosisTranslucentRef.current) return false;
      const hitMesh = h.object as THREE.Mesh;
      const maskAttr = hitMesh.geometry?.getAttribute("aTendonMask");
      if (!maskAttr || !h.face) return false;
      const avgMask =
        (maskAttr.getX(h.face.a) + maskAttr.getX(h.face.b) + maskAttr.getX(h.face.c)) / 3;
      return avgMask > 0.5;
    };

    const pickStructure = (clientX: number, clientY: number): AnatomyNodeMeta | null => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const visibleMeshes: THREE.Mesh[] = [];
      meshesRef.current.forEach((m) => {
        if (m.visible) visibleMeshes.push(m);
      });

      const rawHits = raycaster.intersectObjects(visibleMeshes, false);
      if (rawHits.length === 0) return null;

      // Ignora interseções descartadas pelos planos de corte anatômicos ativos
      const activePlanes = activeClippingPlanesRef.current;
      const hits =
        activePlanes.length > 0
          ? rawHits.filter((h) => activePlanes.every((pl) => pl.distanceToPoint(h.point) >= -1e-4))
          : rawHits;
      if (hits.length === 0) return null;

      if (xrayMusclesRef.current) {
        const solidHit = hits.find((h) => {
          const mat = (h.object as THREE.Mesh).material;
          return !(mat instanceof THREE.Material && mat.transparent && mat.opacity < 0.25);
        });
        const chosen = solidHit ?? hits[0];
        return (chosen.object.userData.__meta as AnatomyNodeMeta | undefined) ?? null;
      }

      if (aponeurosisTranslucentRef.current) {
        const nonAponeurosisHit = hits.find((h) => !isTranslucentAponeurosisHit(h));
        const chosen = nonAponeurosisHit ?? hits[0];
        return (chosen.object.userData.__meta as AnatomyNodeMeta | undefined) ?? null;
      }

      return (hits[0].object.userData.__meta as AnatomyNodeMeta | undefined) ?? null;
    };

    let downPos = { x: 0, y: 0 };
    let rightDownPos = { x: 0, y: 0 };
    let isPointerDown = false;
    let lastHoverTime = 0;
    let hoverRafId = 0;
    let pendingHoverClient: { x: number; y: number } | null = null;

    const positionHoverBadge = (clientX: number, clientY: number) => {
      const badge = hoverBadgeRef.current;
      if (!badge) return;
      const rect = canvas.getBoundingClientRect();
      const offset = 14;
      const margin = 8;
      const badgeW = badge.offsetWidth || 180;
      const badgeH = badge.offsetHeight || 28;
      let x = clientX - rect.left + offset;
      let y = clientY - rect.top + offset;
      if (x + badgeW > rect.width - margin) {
        x = Math.max(margin, clientX - rect.left - badgeW - offset);
      }
      if (y + badgeH > rect.height - margin) {
        y = Math.max(margin, clientY - rect.top - badgeH - offset);
      }
      x = Math.max(margin, Math.min(x, Math.max(margin, rect.width - badgeW - margin)));
      y = Math.max(margin, Math.min(y, Math.max(margin, rect.height - badgeH - margin)));
      badge.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.button === 2) {
        rightDownPos = { x: e.clientX, y: e.clientY };
      } else {
        downPos = { x: e.clientX, y: e.clientY };
        menuOpenCamPos = null;
        menuOpenCamTarget = null;
        setContextMenu(null);
      }
      isPointerDown = true;
      setHoverInfo(null);
      hoverIdRef.current = null;
    };

    const handlePointerUp = (e: PointerEvent) => {
      isPointerDown = false;
      if (e.button !== 0) return;
      if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) return;

      const meta = pickStructure(e.clientX, e.clientY);
      if (peelModeRef.current) {
        if (meta) {
          onPeelRef.current(meta);
          hoverIdRef.current = null;
          setHoverInfo(null);
        }
        return;
      }

      const additive = e.shiftKey || e.ctrlKey || e.metaKey || multiSelectModeRef.current;
      onSelectRef.current(meta, additive);
    };

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      isPointerDown = false;

      if (redactHoverNamesRef.current) {
        menuOpenCamPos = null;
        menuOpenCamTarget = null;
        setContextMenu(null);
        return;
      }

      const dist = Math.hypot(e.clientX - rightDownPos.x, e.clientY - rightDownPos.y);
      if (dist >= 6) return;

      const meta = pickStructure(e.clientX, e.clientY);
      if (!meta) {
        menuOpenCamPos = null;
        menuOpenCamTarget = null;
        setContextMenu(null);
        return;
      }

      const rect = canvas.getBoundingClientRect();
      const menuW = 228;
      const menuH = 212;
      const margin = 8;
      const x = Math.max(
        margin,
        Math.min(e.clientX - rect.left, Math.max(margin, rect.width - menuW - margin))
      );
      const y = Math.max(
        margin,
        Math.min(e.clientY - rect.top, Math.max(margin, rect.height - menuH - margin))
      );
      hoverIdRef.current = null;
      setHoverInfo(null);
      menuOpenCamPos = camera.position.clone();
      menuOpenCamTarget = controls.target.clone();
      setContextMenu({ meta, x, y });
    };

    const handleDoubleClick = (e: MouseEvent) => {
      const meta = pickStructure(e.clientX, e.clientY);
      if (!meta) return;
      const mesh = meshesRef.current.get(meta.id);
      if (!mesh) return;

      const box = new THREE.Box3().setFromObject(mesh);
      focusCameraOnBox(box);
    };

    const runHoverRaycast = () => {
      hoverRafId = 0;
      const pt = pendingHoverClient;
      if (!pt || isPointerDown || isCameraDragging || redactHoverNamesRef.current) {
        return;
      }
      positionHoverBadge(pt.x, pt.y);
      const now = performance.now();
      if (now - lastHoverTime < 40) return;
      lastHoverTime = now;

      const meta = pickStructure(pt.x, pt.y);
      const id = meta?.id ?? null;
      const badgeKey = id ? `${peelModeRef.current ? "peel:" : "sel:"}${id}` : null;
      if (badgeKey !== hoverIdRef.current) {
        hoverIdRef.current = badgeKey;
        if (meta) {
          const baseName = getDisplayNamePtBr(meta.name, {
            side: meta.side,
            includeSide: false,
            fallbackName: meta.anatomical_name
          });
          const lat = extractLaterality(meta.name, meta.side);
          const sideBadge =
            lat.code === "R" ? "Direito" : lat.code === "L" ? "Esquerdo" : null;
          setHoverInfo({
            label: peelModeRef.current ? `Ocultar: ${baseName}` : baseName,
            sideBadge
          });
          requestAnimationFrame(() => positionHoverBadge(pt.x, pt.y));
        } else {
          setHoverInfo(null);
        }
        canvas.style.cursor = meta
          ? peelModeRef.current
            ? "crosshair"
            : "pointer"
          : "grab";
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") {
        if (hoverIdRef.current !== null) {
          hoverIdRef.current = null;
          setHoverInfo(null);
        }
        return;
      }
      if (isPointerDown || isCameraDragging) return;
      if (redactHoverNamesRef.current) {
        if (hoverIdRef.current !== null) {
          hoverIdRef.current = null;
          setHoverInfo(null);
        }
        canvas.style.cursor = "grab";
        return;
      }
      pendingHoverClient = { x: e.clientX, y: e.clientY };
      if (!hoverRafId) {
        hoverRafId = requestAnimationFrame(runHoverRaycast);
      }
    };

    const handlePointerLeave = () => {
      isPointerDown = false;
      pendingHoverClient = null;
      if (hoverRafId) {
        cancelAnimationFrame(hoverRafId);
        hoverRafId = 0;
      }
      hoverIdRef.current = null;
      setHoverInfo(null);
    };

    const handleWheel = () => {
      menuOpenCamPos = null;
      menuOpenCamTarget = null;
      setContextMenu(null);
    };

    canvas.addEventListener("pointerdown", handlePointerDown, { capture: true });
    canvas.addEventListener("pointerup", handlePointerUp);
    canvas.addEventListener("contextmenu", handleContextMenu, { capture: true });
    canvas.addEventListener("dblclick", handleDoubleClick);
    canvas.addEventListener("pointermove", handlePointerMove);
    canvas.addEventListener("pointerleave", handlePointerLeave);
    canvas.addEventListener("pointercancel", handlePointerLeave);
    canvas.addEventListener("wheel", handleWheel, { passive: true });

    const resizeObserver = new ResizeObserver(() => {
      if (container.clientWidth === 0 || container.clientHeight === 0) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    });
    resizeObserver.observe(container);

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const tw = tweenRef.current;
      if (tw) {
        const t = Math.min(1, (performance.now() - tw.start) / tw.duration);
        const k = easeOutCubic(t);
        camera.position.lerpVectors(tw.fromPos, tw.toPos, k);
        controls.target.lerpVectors(tw.fromTarget, tw.toTarget, k);
        if (t >= 1) tweenRef.current = null;
      }
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      if (hoverRafId) cancelAnimationFrame(hoverRafId);
      gridRef.current?.dispose();
      gridRef.current = null;
      sceneRef.current = null;
      resizeObserver.disconnect();
      canvas.removeEventListener("pointerdown", handlePointerDown, { capture: true });
      canvas.removeEventListener("pointerup", handlePointerUp);
      canvas.removeEventListener("contextmenu", handleContextMenu, { capture: true });
      canvas.removeEventListener("dblclick", handleDoubleClick);
      canvas.removeEventListener("pointermove", handlePointerMove);
      canvas.removeEventListener("pointerleave", handlePointerLeave);
      canvas.removeEventListener("pointercancel", handlePointerLeave);
      canvas.removeEventListener("wheel", handleWheel);
      disposeSelectionClones();
      disposeCaseClones();
      disposeHighlightClones();
      disposeGhostCache();
      disposeDerivedRestMaterials();
      controls.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  // Sincroniza a grade de chão com o tema (Dark / Light) em tempo real
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    if (gridRef.current) {
      scene.remove(gridRef.current);
      gridRef.current.dispose();
    }
    const nextGrid = new THREE.GridHelper(
      2.6,
      16,
      theme === "light" ? 0xc8b9a6 : 0x3a262b,
      theme === "light" ? 0xdfd4c4 : 0x221619
    );
    scene.add(nextGrid);
    gridRef.current = nextGrid;
  }, [theme]);

  // Carrega human_anatomy.glb e injeta shader de tendão/aponeurose em memória
  useEffect(() => {
    const rootGroup = rootGroupRef.current;
    if (!rootGroup) return;

    let cancelled = false;
    const loadingPrefix = modelUrl.startsWith("blob:")
      ? "Carregando GLB local"
      : modelUrl.includes("female")
      ? "Carregando modelo feminino"
      : "Carregando atlas 3D";
    onStatusChange({ mode: "glb", label: `${loadingPrefix}...`, loading: true, progress: 0 });

    const clearGroup = () => {
      disposeSelectionClones();
      disposeCaseClones();
      disposeHighlightClones();
      disposeGhostCache();
      disposeDerivedRestMaterials();
      while (rootGroup.children.length > 0) {
        rootGroup.remove(rootGroup.children[0]);
      }
      meshesRef.current.clear();
      origMaterialsRef.current.clear();
      restMaterialsRef.current.clear();
      hasTendonMaskSetRef.current.clear();
    };

    const registerLoadedGroup = (loaded: THREE.Group, mode: "glb" | "demo", label: string) => {
      if (cancelled) return;
      clearGroup();

      loaded.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(loaded);
      const size = new THREE.Vector3();
      box.getSize(size);
      if (size.y > 0.01) {
        loaded.scale.multiplyScalar(1.75 / size.y);
      }
      loaded.updateMatrixWorld(true);
      const boxAfter = new THREE.Box3().setFromObject(loaded);
      const center = new THREE.Vector3();
      boxAfter.getCenter(center);
      loaded.position.x -= center.x;
      loaded.position.z -= center.z;
      loaded.position.y -= boxAfter.min.y;
      loaded.updateMatrixWorld(true);

      const finalBounds = new THREE.Box3().setFromObject(loaded);
      if (!finalBounds.isEmpty()) {
        finalBounds.expandByScalar(0.015);
        modelBoundsRef.current.copy(finalBounds);
      }

      const rootInverseMatrix = new THREE.Matrix4().copy(loaded.matrixWorld).invert();

      // Divide jejuno e íleo em memória (preservando os arquivos .glb originais)
      splitSmallIntestineInScene(loaded);

      // 1ª passada rápida: localiza rectus-abdominis L e R para extrair a linha semilunar real
      let rectusMeshL: THREE.Mesh | null = null;
      let rectusMeshR: THREE.Mesh | null = null;

      loaded.traverse((obj) => {
        if (!(obj instanceof THREE.Mesh)) return;
        const raw = (
          obj.parent && obj.parent !== loaded && obj.parent.name && obj.name.endsWith("_mesh")
            ? obj.parent.name
            : obj.name
        ).toLowerCase();
        if (raw.includes("rectus-abdominis") || raw.includes("rectusabdominis")) {
          if (/([.\-_](?:r|right))$/.test(raw)) rectusMeshR = obj;
          else rectusMeshL = obj;
        }
      });

      const semilunarL = rectusMeshL
        ? buildSemilunarProfile(rectusMeshL, rootInverseMatrix)
        : null;
      const semilunarR = rectusMeshR
        ? buildSemilunarProfile(rectusMeshR, rootInverseMatrix)
        : null;

      // Cache de material muscular compartilhado com shader de tendão/aponeurose
      const sharedTendonMatByOrig = new Map<THREE.Material, THREE.MeshStandardMaterial>();
      const getSharedTendonMaterial = (orig: THREE.Material): THREE.MeshStandardMaterial => {
        let m = sharedTendonMatByOrig.get(orig);
        if (!m) {
          m = createTendonAwareMuscleMaterial(orig);
          sharedTendonMatByOrig.set(orig, m);
          derivedRestMaterialsRef.current.add(m);
        }
        return m;
      };

      const catalog: AnatomyNodeMeta[] = [];
      const usedIds = new Set<string>();

      loaded.traverse((obj) => {
        if (!(obj instanceof THREE.Mesh)) return;
        const parentUd = obj.parent && obj.parent !== loaded ? obj.parent.userData ?? {} : {};
        const ud: Record<string, unknown> = { ...parentUd, ...(obj.userData ?? {}) };

        const rawName =
          (obj.parent && obj.parent !== loaded && obj.parent.name && obj.name.endsWith("_mesh")
            ? obj.parent.name
            : obj.name) || `Structure_${catalog.length + 1}`;

        // Descarta malhas placeholder/artefato presentes no GLB (ex.: x-l, x-r)
        if (/^x[-._](l|r)$/i.test(rawName.trim())) {
          obj.visible = false;
          return;
        }

        let uniqueId = rawName;
        let dup = 2;
        while (usedIds.has(uniqueId)) {
          uniqueId = `${rawName}_${dup++}`;
        }
        usedIds.add(uniqueId);

        const system = inferSystem(rawName, ud);
        const region = inferRegion(rawName, ud);
        const sideRaw = ud.side;
        const side: "L" | "R" | "C" =
          sideRaw === "L" || sideRaw === "R" || sideRaw === "C"
            ? sideRaw
            : /([.\-_](?:l|left))$/i.test(rawName)
            ? "L"
            : /([.\-_](?:r|right))$/i.test(rawName)
            ? "R"
            : "C";

        const meta: AnatomyNodeMeta = {
          id: uniqueId,
          name: rawName,
          system,
          region,
          subregion: String(ud.subregion ?? ""),
          tissue_pt: String(ud.tissue_pt ?? ud.tissue ?? ""),
          kind_pt: String(ud.kind_pt ?? ud.kind ?? ""),
          group: String(ud.group ?? ""),
          side,
          anatomical_name: String(ud.anatomical_name || rawName.replace(/[-_]/g, " ")),
          latin_name: String(ud.latin_name || "—"),
          origin: String(ud.origin || "N/A"),
          insertion: String(ud.insertion || "N/A"),
          action: String(ud.action || "—"),
          fidelity_note: String(ud.fidelity_note || ""),
          accessory: Boolean(ud.accessory),
          default_hidden: Boolean(ud.default_hidden)
        };

        const origMaterial = obj.material;
        origMaterialsRef.current.set(uniqueId, origMaterial);
        let restMaterial: THREE.Material | THREE.Material[] = origMaterial;

        // Aplica máscara de tendão (_TISSUE.r) e aponeurose semilunar aos músculos (MAT_Muscle)
        if (system === "Muscular" && !meta.accessory) {
          const addedMask = attachTendonMaskAttribute(
            obj,
            rawName,
            side,
            rootInverseMatrix,
            semilunarL,
            semilunarR
          );
          if (addedMask) {
            hasTendonMaskSetRef.current.add(uniqueId);
            restMaterial = Array.isArray(origMaterial)
              ? origMaterial.map(getSharedTendonMaterial)
              : getSharedTendonMaterial(origMaterial);
            obj.material = restMaterial;
          }
        }

        restMaterialsRef.current.set(uniqueId, restMaterial);
        obj.userData.__meta = meta;
        meshesRef.current.set(uniqueId, obj);
        catalog.push(meta);
      });

      rootGroup.add(loaded);
      // Força re-sincronização dos planos de corte caso já houvesse corte ativo antes da troca de GLB
      activeClippingMaskRef.current = "__reload__";
      onCatalogLoaded(catalog);
      setModelRevision((r) => r + 1);
      onStatusChange({ mode, label, loading: false, progress: 100 });
    };

    const loader = new GLTFLoader();
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath("/draco/");
    loader.setDRACOLoader(dracoLoader);

    loader.load(
      modelUrl,
      (gltf) => {
        const modelLabel = modelUrl.startsWith("blob:")
          ? "Modelo GLB local"
          : modelUrl.includes("female")
          ? "Atlas Z-Anatomy · Feminino"
          : "Atlas Z-Anatomy · Masculino";
        registerLoadedGroup(gltf.scene, "glb", modelLabel);
      },
      (evt) => {
        if (cancelled || evt.total <= 0) return;
        const pct = Math.min(99, Math.round((evt.loaded / evt.total) * 100));
        const mbLoaded = (evt.loaded / (1024 * 1024)).toFixed(1);
        const mbTotal = (evt.total / (1024 * 1024)).toFixed(1);
        onStatusChange({
          mode: "glb",
          label: `${loadingPrefix} (${mbLoaded}/${mbTotal} MB)`,
          loading: true,
          progress: pct
        });
      },
      (err) => {
        if (cancelled) return;
        console.error("Erro ao carregar GLB:", err);
        onStatusChange({
          mode: "demo",
          label: `Erro ao carregar ${modelUrl.split("/").pop() || "modelo 3D"}`,
          loading: false,
          error: true
        });
      }
    );

    return () => {
      cancelled = true;
      dracoLoader.dispose();
    };
  }, [modelUrl]);

  // Atualiza planos de corte anatômicos (Sagital, Coronal, Axial) em tempo real via localClippingEnabled
  useEffect(() => {
    const bounds = modelBoundsRef.current;
    const planes = clippingPlanesMapRef.current;

    const toCoord = (minVal: number, maxVal: number, sliderPos: number) => {
      const t = THREE.MathUtils.clamp((sliderPos + 100) / 200, 0, 1);
      return THREE.MathUtils.lerp(minVal, maxVal, t);
    };

    const xCoord = toCoord(bounds.min.x, bounds.max.x, clippingConfig.sagittal.position);
    const zCoord = toCoord(bounds.min.z, bounds.max.z, clippingConfig.coronal.position);
    const yCoord = toCoord(bounds.min.y, bounds.max.y, clippingConfig.axial.position);

    planes.sagittal.setFromNormalAndCoplanarPoint(
      new THREE.Vector3(clippingConfig.sagittal.inverted ? 1 : -1, 0, 0),
      new THREE.Vector3(xCoord, 0, 0)
    );
    planes.coronal.setFromNormalAndCoplanarPoint(
      new THREE.Vector3(0, 0, clippingConfig.coronal.inverted ? 1 : -1),
      new THREE.Vector3(0, 0, zCoord)
    );
    planes.axial.setFromNormalAndCoplanarPoint(
      new THREE.Vector3(0, clippingConfig.axial.inverted ? 1 : -1, 0),
      new THREE.Vector3(0, yCoord, 0)
    );

    const active: THREE.Plane[] = [];
    const maskParts: string[] = [];
    if (clippingConfig.sagittal.enabled) {
      active.push(planes.sagittal);
      maskParts.push("S");
    }
    if (clippingConfig.coronal.enabled) {
      active.push(planes.coronal);
      maskParts.push("C");
    }
    if (clippingConfig.axial.enabled) {
      active.push(planes.axial);
      maskParts.push("A");
    }

    activeClippingPlanesRef.current = active;
    const nextMask = maskParts.join(",");
    if (nextMask !== activeClippingMaskRef.current) {
      activeClippingMaskRef.current = nextMask;
      syncAllActiveMaterialsClipping(active);
    }
  }, [modelRevision, clippingConfig]);

  // Atualiza visibilidade, Dissecação em Espelho, Aponeurose Translúcida, seleção anti-Z-fighting, Foco Translúcido e Ver Através
  useEffect(() => {
    disposeSelectionClones();
    disposeCaseClones();
    disposeHighlightClones();
    detachAponeurosisHelpers();

    const activePlanes = activeClippingPlanesRef.current;

    const selectedSet = new Set(selectedIds);
    const hasSelection = selectedSet.size > 0;
    const isIsolatingSelection = hasSelection && selectionFocusMode === "isolate";

    const topicIsolatedSet = !isIsolatingSelection && isolatedIds ? new Set(isolatedIds) : null;
    const isIsolatedAny = isIsolatingSelection || topicIsolatedSet !== null;
    const hiddenSet = new Set(hiddenIds);
    const highlightedSet = new Set(highlightedIds);
    const hasHighlight = highlightedSet.size > 0;
    const lowerPrefixes = highlightedPrefixes.map((p) => p.toLowerCase());
    const hasCaseHighlight = lowerPrefixes.length > 0;
    const isTranslucentFocus = hasSelection && selectionFocusMode === "translucent";
    const isContextHighlightGhost =
      (hasHighlight || hasCaseHighlight) && selectionFocusMode === "translucent";

    const getGhostMaterial = (
      rest: THREE.Material | THREE.Material[],
      opacity: number,
      hasTendon: boolean
    ): THREE.Material | THREE.Material[] => {
      const mapOne = (m: THREE.Material) => {
        const cacheKey = `${m.uuid}:${opacity}:${hasTendon ? 1 : 0}`;
        let cached = ghostMaterialCacheRef.current.get(cacheKey);
        if (!cached) {
          cached = createGhostClone(m, opacity, hasTendon);
          syncMaterialClipping(cached, activePlanes);
          ghostMaterialCacheRef.current.set(cacheKey, cached);
        }
        return cached;
      };
      return Array.isArray(rest) ? rest.map(mapOne) : mapOne(rest);
    };

    const getAponeurosisCutoutMaterial = (
      orig: THREE.Material | THREE.Material[]
    ): THREE.Material | THREE.Material[] => {
      const mapOne = (m: THREE.Material) => {
        let cached = aponeurosisCutoutCacheRef.current.get(m);
        if (!cached) {
          cached = createTendonCutoutMuscleMaterial(m);
          derivedRestMaterialsRef.current.add(cached);
          aponeurosisCutoutCacheRef.current.set(m, cached);
        }
        syncMaterialClipping(cached, activePlanes);
        return cached;
      };
      return Array.isArray(orig) ? orig.map(mapOne) : mapOne(orig);
    };

    const getAponeurosisOverlayMaterial = (
      orig: THREE.Material | THREE.Material[]
    ): THREE.Material | THREE.Material[] => {
      const mapOne = (m: THREE.Material) => {
        let cached = aponeurosisOverlayCacheRef.current.get(m);
        if (!cached) {
          cached = createTendonTranslucentOverlayMaterial(m);
          derivedRestMaterialsRef.current.add(cached);
          aponeurosisOverlayCacheRef.current.set(m, cached);
        }
        syncMaterialClipping(cached, activePlanes);
        return cached;
      };
      return Array.isArray(orig) ? orig.map(mapOne) : mapOne(orig);
    };

    if (!xrayMuscles && !isTranslucentFocus && !isContextHighlightGhost && !skeletonGuide) {
      disposeGhostCache();
    }

    meshesRef.current.forEach((mesh, id) => {
      const meta = mesh.userData.__meta as AnatomyNodeMeta | undefined;
      const restMat = restMaterialsRef.current.get(id);
      if (!meta || !restMat) return;

      const isSelected = selectedSet.has(id);
      const isHighlighted = highlightedSet.has(id);
      const isCaseMatch =
        hasCaseHighlight &&
        lowerPrefixes.some((p) => {
          const ptNorm = normalizeSearchText(
            getDisplayNamePtBr(meta.name, {
              side: meta.side,
              includeSide: false,
              fallbackName: meta.anatomical_name
            })
          );
          return (
            meta.id.toLowerCase() === p ||
            meta.name.toLowerCase().includes(p) ||
            meta.anatomical_name.toLowerCase().includes(p) ||
            meta.group.toLowerCase().includes(p) ||
            ptNorm.includes(normalizeSearchText(p))
          );
        });
      const isTarget = isSelected || isHighlighted || isCaseMatch;
      const sysVisible = visibleSystems[meta.system] ?? false;
      const accessoryFiltered =
        !showAccessories && meta.accessory && !isTarget && topicIsolatedSet === null;
      const isHidden = hiddenSet.has(id);
      const isMirrorHidden =
        mirrorDissection && !isTarget && isLeftSuperficialMuscle(meta);
      const isolatedOutBySelection = isIsolatingSelection && !isSelected;
      const isolatedOutByTopic = topicIsolatedSet !== null && !topicIsolatedSet.has(id) && !isSelected;
      const isSkeletonGuideMesh =
        skeletonGuide &&
        isIsolatedAny &&
        meta.system === "Skeletal" &&
        !isSelected &&
        !(topicIsolatedSet && topicIsolatedSet.has(id));

      if (isSkeletonGuideMesh) {
        mesh.visible = !isHidden;
        if (mesh.visible) {
          mesh.material = getGhostMaterial(restMat, 0.18, false);
          mesh.renderOrder = 1;
        } else {
          mesh.material = restMat;
          mesh.renderOrder = 0;
        }
        return;
      }

      mesh.visible =
        sysVisible &&
        !accessoryFiltered &&
        !isHidden &&
        !isMirrorHidden &&
        !isolatedOutBySelection &&
        !isolatedOutByTopic;

      if (!mesh.visible) {
        mesh.material = restMat;
        mesh.renderOrder = 0;
        return;
      }

      if (isSelected) {
        const isPrimary = activeSelectedId ? activeSelectedId === id : selectedIds[0] === id;
        const restList = Array.isArray(restMat) ? restMat : [restMat];
        const clonedList = restList.map((m) => {
          const selMat = createSelectedClone(m, isPrimary);
          syncMaterialClipping(selMat, activePlanes);
          return selMat;
        });
        mesh.material = Array.isArray(restMat) ? clonedList : clonedList[0];
        mesh.renderOrder = isPrimary ? 12 : 10;

        const helpers: THREE.Mesh[] = [];

        const outlineMat = createOutlineMaterial(isPrimary);
        syncMaterialClipping(outlineMat, activePlanes);
        const outlineMesh = new THREE.Mesh(mesh.geometry, outlineMat);
        outlineMesh.name = `${id}__outline`;
        outlineMesh.userData.__isHelper = true;
        outlineMesh.renderOrder = isPrimary ? 11 : 9;
        mesh.add(outlineMesh);
        helpers.push(outlineMesh);

        if (seeThroughSelected) {
          const xrayMat = createSeeThroughMaterial(isPrimary);
          syncMaterialClipping(xrayMat, activePlanes);
          const xrayMesh = new THREE.Mesh(mesh.geometry, xrayMat);
          xrayMesh.name = `${id}__seethrough`;
          xrayMesh.userData.__isHelper = true;
          xrayMesh.renderOrder = isPrimary ? 26 : 24;
          mesh.add(xrayMesh);
          helpers.push(xrayMesh);
        }

        selectionClonesRef.current.set(id, {
          materials: clonedList,
          helpers
        });
        return;
      }

      if (hasHighlight && isHighlighted) {
        const restList = Array.isArray(restMat) ? restMat : [restMat];
        const highlightClones = restList.map((m) => {
          const c = createHighlightClone(m);
          syncMaterialClipping(c, activePlanes);
          return c;
        });
        mesh.material = Array.isArray(restMat) ? highlightClones : highlightClones[0];
        mesh.renderOrder = 7;
        highlightClonesRef.current.set(id, highlightClones);
        return;
      }

      if (isCaseMatch) {
        const restList = Array.isArray(restMat) ? restMat : [restMat];
        const caseClones = restList.map((m) => {
          const c =
            m instanceof THREE.MeshStandardMaterial ? m.clone() : new THREE.MeshStandardMaterial();
          c.vertexColors = false;
          c.color.setHex(0xfbbf24);
          c.emissive.setHex(0xb45309);
          c.emissiveIntensity = 0.42;
          c.polygonOffset = true;
          c.polygonOffsetFactor = -2;
          c.polygonOffsetUnits = -2;
          syncMaterialClipping(c, activePlanes);
          return c;
        });
        mesh.material = Array.isArray(restMat) ? caseClones : caseClones[0];
        mesh.renderOrder = 8;
        caseHighlightClonesRef.current.set(id, caseClones);
        return;
      }

      const hasTendon = hasTendonMaskSetRef.current.has(id);
      if (xrayMuscles && meta.system === "Muscular") {
        mesh.material = getGhostMaterial(restMat, 0.15, hasTendon);
        mesh.renderOrder = 2;
      } else if (
        isContextHighlightGhost &&
        (meta.system === "Muscular" || meta.system === "Visceral" || meta.system === "Lymphoid")
      ) {
        mesh.material = getGhostMaterial(
          restMat,
          meta.system === "Muscular" ? 0.18 : 0.24,
          hasTendon
        );
        mesh.renderOrder = 1;
      } else if (isTranslucentFocus && meta.system === "Muscular") {
        mesh.material = getGhostMaterial(restMat, 0.28, hasTendon);
        mesh.renderOrder = 1;
      } else if (aponeurosisTranslucent && hasTendon) {
        const origMat = origMaterialsRef.current.get(id) ?? restMat;
        mesh.material = getAponeurosisCutoutMaterial(origMat);
        mesh.renderOrder = 0;

        const overlayMat = getAponeurosisOverlayMaterial(origMat);
        const overlayMesh = new THREE.Mesh(mesh.geometry, overlayMat);
        overlayMesh.name = `${id}__aponeurosis_trans`;
        overlayMesh.userData.__isHelper = true;
        const flatKind = classifyFlatAbdominalMuscle(meta.name);
        overlayMesh.renderOrder =
          flatKind === "external-oblique"
            ? 5
            : flatKind === "internal-oblique"
            ? 4
            : 3;
        mesh.add(overlayMesh);
        aponeurosisHelpersRef.current.set(id, overlayMesh);
      } else {
        mesh.material = restMat;
        mesh.renderOrder = 0;
      }
    });
  }, [
    modelRevision,
    visibleSystems,
    showAccessories,
    xrayMuscles,
    isolatedIds,
    hiddenIds,
    highlightedPrefixes,
    highlightedIds,
    selectedIds,
    activeSelectedId,
    selectionFocusMode,
    seeThroughSelected,
    mirrorDissection,
    aponeurosisTranslucent,
    skeletonGuide
  ]);

  useEffect(() => {
    if (focusSelectedTrigger === lastFocusTriggerRef.current) return;
    lastFocusTriggerRef.current = focusSelectedTrigger;
    if (!cameraRef.current || !controlsRef.current) return;

    const targetIds = activeSelectedId ? [activeSelectedId] : selectedIds;
    if (targetIds.length === 0) return;

    const combinedBox = new THREE.Box3();
    let found = false;
    targetIds.forEach((id) => {
      const m = meshesRef.current.get(id);
      if (m) {
        combinedBox.expandByObject(m);
        found = true;
      }
    });
    if (!found) return;

    focusCameraOnBox(combinedBox);
  }, [focusSelectedTrigger, activeSelectedId, selectedIds]);

  useEffect(() => {
    if (resetCameraTrigger === lastResetTriggerRef.current) return;
    lastResetTriggerRef.current = resetCameraTrigger;
    flyTo(HOME_POSITION, HOME_TARGET);
  }, [resetCameraTrigger]);

  // Restaura câmera e target compartilhados por URL após o carregamento do GLB
  useEffect(() => {
    if (!cameraRestoreRequest || modelRevision === 0) return;
    if (cameraRestoreRequest.seq === lastCameraRestoreSeqRef.current) return;
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!camera || !controls) return;
    lastCameraRestoreSeqRef.current = cameraRestoreRequest.seq;
    tweenRef.current = null;
    camera.position.set(
      cameraRestoreRequest.position[0],
      cameraRestoreRequest.position[1],
      cameraRestoreRequest.position[2]
    );
    controls.target.set(
      cameraRestoreRequest.target[0],
      cameraRestoreRequest.target[1],
      cameraRestoreRequest.target[2]
    );
    controls.update();
  }, [cameraRestoreRequest, modelRevision]);

  // Navegação rápida por vistas ortogonais anatômicas: 1 (Anterior), 2 (Posterior), 3 (Lateral D), 4 (Lateral E)
  useEffect(() => {
    if (!cameraPresetRequest || cameraPresetRequest.seq === lastPresetSeqRef.current) return;
    lastPresetSeqRef.current = cameraPresetRequest.seq;

    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!camera || !controls) return;

    const currentDist = camera.position.distanceTo(controls.target);
    const isNearHome =
      controls.target.distanceTo(HOME_TARGET) < 0.14 && currentDist > 2.0;

    const target = isNearHome
      ? new THREE.Vector3(0, 0.88, 0)
      : controls.target.clone();
    const dist = isNearHome
      ? 2.55
      : THREE.MathUtils.clamp(currentDist, 0.2, 5.5);

    const offset = new THREE.Vector3();
    switch (cameraPresetRequest.preset) {
      case "anterior":
        offset.set(0, 0, dist);
        break;
      case "posterior":
        offset.set(0, 0, -dist);
        break;
      case "right":
        // No referencial anatômico do paciente (olhando para +Z), o antímero direito (-r) fica em -X
        offset.set(-dist, 0, 0);
        break;
      case "left":
        // O antímero esquerdo (-l) fica em +X
        offset.set(dist, 0, 0);
        break;
    }

    flyTo(target.clone().add(offset), target);
  }, [cameraPresetRequest]);

  // Atualiza cursor/badge imediatamente ao alternar o Modo Bisturi ou Modo Prova
  useEffect(() => {
    const container = containerRef.current;
    const canvas = container?.querySelector("canvas");
    if (!canvas) return;
    hoverIdRef.current = null;
    setHoverInfo(null);
    if (redactHoverNames) {
      setContextMenu(null);
    }
    canvas.style.cursor = peelMode && !redactHoverNames ? "crosshair" : "grab";
  }, [peelMode, redactHoverNames]);

  // Fecha o menu contextual ao clicar fora (ignorando botão direito) ou apertar Esc
  useEffect(() => {
    if (!contextMenu) return;
    const onGlobalPointerDown = (e: PointerEvent) => {
      if (e.button === 2) return;
      if (contextMenuRef.current && contextMenuRef.current.contains(e.target as Node)) {
        return;
      }
      setContextMenu(null);
    };
    const onGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setContextMenu(null);
      }
    };
    window.addEventListener("pointerdown", onGlobalPointerDown, true);
    window.addEventListener("keydown", onGlobalKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onGlobalPointerDown, true);
      window.removeEventListener("keydown", onGlobalKeyDown);
    };
  }, [contextMenu]);

  const contextMenuTitle = contextMenu
    ? getDisplayNamePtBr(contextMenu.meta.name, {
        side: contextMenu.meta.side,
        includeSide: false,
        fallbackName: contextMenu.meta.anatomical_name
      })
    : "";
  const contextMenuLaterality = contextMenu
    ? extractLaterality(contextMenu.meta.name, contextMenu.meta.side)
    : null;

  return (
    <div className="laahu-viewport-bg relative h-full w-full select-none">
      <div ref={containerRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      {/* Tooltip instantâneo flutuante no hover (Desktop) */}
      <div
        ref={hoverBadgeRef}
        aria-hidden="true"
        className={`pointer-events-none absolute left-0 top-0 z-20 flex max-w-80 items-center gap-1.5 rounded-full border px-3 py-1 text-[11.5px] font-medium shadow-lg transition-opacity duration-100 ${
          peelMode
            ? "border-rose-500/60 bg-rose-950/92 text-rose-100"
            : "laahu-panel text-[var(--laahu-text)]"
        } ${hoverInfo && !redactHoverNames && !contextMenu ? "opacity-100" : "opacity-0"}`}
      >
        {!redactHoverNames && hoverInfo && (
          <>
            <span className="truncate">{hoverInfo.label}</span>
            {hoverInfo.sideBadge && (
              <span
                className={`shrink-0 rounded-full px-1.5 py-0.5 text-[9.5px] font-semibold ${
                  peelMode
                    ? "bg-rose-500/30 text-rose-100"
                    : "bg-[var(--laahu-accent-soft)] text-[var(--laahu-accent)]"
                }`}
              >
                {hoverInfo.sideBadge}
              </span>
            )}
          </>
        )}
      </div>

      {/* Menu contextual rápido no clique direito sobre uma malha 3D (Desktop) */}
      {contextMenu && !redactHoverNames && (
        <div
          ref={contextMenuRef}
          role="menu"
          aria-label={`Ações rápidas para ${contextMenuTitle}`}
          style={{ left: `${contextMenu.x}px`, top: `${contextMenu.y}px` }}
          className="laahu-panel animate-panel-in pointer-events-auto absolute z-50 w-56 overflow-hidden rounded-xl border p-1.5 shadow-2xl"
          onContextMenu={(e) => e.preventDefault()}
        >
          <div className="border-b border-[var(--laahu-border)] px-2.5 py-1.5">
            <p className="laahu-serif truncate text-[13px] font-semibold text-[var(--laahu-text)]">
              {contextMenuTitle}
            </p>
            {contextMenuLaterality && contextMenuLaterality.code !== "C" && (
              <p className="text-[10px] font-medium text-[var(--laahu-text-secondary)]">
                Lado {contextMenuLaterality.code === "R" ? "Direito" : "Esquerdo"}
              </p>
            )}
          </div>

          <div className="mt-1 space-y-0.5">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                const target = contextMenu.meta;
                setContextMenu(null);
                onSelectRef.current(target, false);
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-[var(--laahu-text)] transition hover:bg-[var(--laahu-surface-hover)]"
            >
              <FileText className="h-3.5 w-3.5 text-[var(--laahu-accent)]" />
              Abrir ficha / Selecionar
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                const target = contextMenu.meta;
                setContextMenu(null);
                const mesh = meshesRef.current.get(target.id);
                if (mesh) {
                  focusCameraOnBox(new THREE.Box3().setFromObject(mesh));
                }
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-[var(--laahu-text)] transition hover:bg-[var(--laahu-surface-hover)]"
            >
              <Crosshair className="h-3.5 w-3.5 text-[var(--laahu-gold)]" />
              Focar câmera
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                const target = contextMenu.meta;
                setContextMenu(null);
                onIsolateRef.current?.(target);
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-[var(--laahu-text)] transition hover:bg-[var(--laahu-surface-hover)]"
            >
              <Focus className="h-3.5 w-3.5 text-amber-400" />
              Isolar apenas esta
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                const target = contextMenu.meta;
                setContextMenu(null);
                onPeelRef.current(target);
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-rose-400 transition hover:bg-rose-500/15"
            >
              <EyeOff className="h-3.5 w-3.5" />
              Ocultar (Bisturi)
            </button>
          </div>
        </div>
      )}
    </div>
  );
  }
);
