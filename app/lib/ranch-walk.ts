import type { RanchScenarioId } from "./game-catalog.js";

export const outings = {
  "patio-central": ["Gira los rehiletes", "Girar rehilete", "¡Qué viento!"],
  "jardin-de-flores": ["Riega las flores", "Regar planta", "¡Mariposas!"],
  "el-huerto": ["Recoge las naranjas", "Recoger naranja", "¡Qué ricas!"],
  "el-corral": ["Busca a tus amigos", "Buscar amigo", "¡Todos juntos!"],
  "la-terraza": ["Enciende los faroles", "Encender farol", "¡A bailar!"],
} satisfies Record<RanchScenarioId, string[]>;

export type Point = { x: number; y: number };
export const stops: Point[] = [
  { x: 16, y: 72 },
  { x: 52, y: 92 },
  { x: 84, y: 68 },
];
export const bound = (p: Point) => ({
  x: Math.max(10, Math.min(90, p.x)),
  y: Math.max(58, Math.min(94, p.y)),
});
export const beside = (p: Point, portrait = false) => {
  const gap = portrait ? 21 : 15;
  return bound({ x: p.x + (p.x > 50 ? -gap : gap), y: p.y + 1 });
};
export type Trail = Partial<Record<RanchScenarioId, number[]>>;
export function discover(
  trail: Trail,
  place: RanchScenarioId,
  index: number,
): Trail {
  const seen = trail[place] ?? [];
  if (!stops[index] || seen.includes(index)) return trail;
  return { ...trail, [place]: [...seen, index] };
}
