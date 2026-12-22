import { normalizeZAnatomyId } from "./muscleAnatomy";
import type { AnatomyNodeMeta } from "../types/anatomy";

/**
 * Conjunto canônico (normalizado via `normalizeZAnatomyId`) dos músculos da camada
 * superficial clássica por região anatômica (Cabeça/Pescoço, Tórax, Abdome, Dorso,
 * Membro Superior e Membro Inferior). Usado pela Dissecação em Espelho para ocultar
 * apenas o antímero esquerdo superficial e expor o plano muscular intermédio/profundo.
 */
export const SUPERFICIAL_MUSCLE_IDS = new Set<string>([
  // Cabeça e pescoço superficial
  "platysma",
  "sternocleidomastoid",
  "frontalis",
  "occipitalis",
  "temporoparietalis",
  "orbital-part-of-orbicularis-oculi",
  "palpebral-part-of-orbicularis-oculi",
  "orbicularis-oris",
  "zygomaticus-major",
  "zygomaticus-minor",
  "risorius",
  "levator-labii-superioris",
  "levator-nasolabialis",
  "depressor-anguli-oris",
  "depressor-labii-inferioris",
  "nasalis",
  "procerus",
  "superficial-part-of-masseter",

  // Tórax e parede anterolateral do abdome superficial
  "pectoralis-major",
  "clavicular-head-of-pectoralis-major",
  "sternocostal-head-of-pectoralis-major",
  "abdominal-part-of-pectoralis-major",
  "external-abdominal-oblique",

  // Dorso superficial (1ª camada extrínseca)
  "trapezius",
  "descending-part-of-trapezius",
  "transverse-part-of-trapezius",
  "ascending-part-of-trapezius",
  "latissimus-dorsi",

  // Ombro, braço e 1ª camada do antebraço
  "deltoid",
  "clavicular-part-of-deltoid",
  "acromial-part-of-deltoid",
  "scapular-spinal-part-of-deltoid",
  "biceps-brachii",
  "long-head-of-biceps-brachii",
  "short-head-of-biceps-brachii",
  "long-head-of-triceps-brachii",
  "lateral-head-of-triceps-brachii",
  "palmaris-longus",
  "flexor-carpi-radialis",
  "humeral-head-of-flexor-carpi-ulnaris",
  "ulnar-head-of-flexor-carpi-ulnaris",
  "superficial-head-of-pronator-teres",
  "humero-ulnar-head-of-flexor-digitorum-superficialis",
  "radial-head-of-flexor-digitorum-superficialis",
  "brachioradialis",
  "extensor-digitorum",
  "extensor-digiti-minimi",
  "humeral-head-of-extensor-carpi-ulnaris",
  "ulnar-head-of-extensor-carpi-ulnaris",
  "extensor-carpi-radialis-longus",

  // Região glútea, coxa e perna superficial
  "gluteus-maximus",
  "tensor-fasciae-latae",
  "sartorius",
  "rectus-femoris",
  "gracilis",
  "long-head-of-biceps-femoris",
  "semitendinosus",
  "gastrocnemius",
  "lateral-head-of-gastrocnemius",
  "medial-head-of-gastrocnemius",
  "plantaris",
  "tibialis-anterior",
  "fibularis-longus"
]);

export function isLeftSuperficialMuscle(meta: AnatomyNodeMeta): boolean {
  if (meta.system !== "Muscular" || meta.accessory || meta.side !== "L") {
    return false;
  }
  return SUPERFICIAL_MUSCLE_IDS.has(normalizeZAnatomyId(meta.name));
}
