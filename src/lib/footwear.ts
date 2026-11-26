export type FootwearSize = { size: string; system: "EU" | "UK" };

export const FOOTWEAR_SIZES: FootwearSize[] = Array.from({ length: 9 }, (_, index) => ({ size: String(38 + index), system: "UK" }));

export function footwearMessage(name: string, selection: FootwearSize | undefined, checkAvailability = false) {
  const size = selection?.size.trim();
  const detail = size && selection ? ` — size ${selection.system} ${size}` : "";
  return checkAvailability
    ? `Hello Maries, is ${name}${detail} available?`
    : `Hello Maries, I'd like to order: ${name}${detail}`;
}