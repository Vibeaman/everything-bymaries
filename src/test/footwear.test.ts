import { describe, expect, it } from "vitest";
import { footwearMessage, FOOTWEAR_SIZES } from "@/lib/footwear";

describe("Footwear size requests", () => {
  it("offers exactly the owner's 38 through 46 size range", () => {
    expect(FOOTWEAR_SIZES.map((option) => option.size)).toEqual(["38", "39", "40", "41", "42", "43", "44", "45", "46"]);
  });
  it("preserves the supplier's UK labels for every size", () => {
    expect(FOOTWEAR_SIZES.map((option) => option.system)).toEqual(["UK", "UK", "UK", "UK", "UK", "UK", "UK", "UK", "UK"]);
    const selection = FOOTWEAR_SIZES.find((option) => option.size === "38");
    expect(selection).toBeDefined();
    expect(footwearMessage("Sandals", selection)).toBe("Hello Maries, I'd like to order: Sandals — size UK 38");
  });
  it("includes the shopper's size and sizing system in the order", () => {
    expect(footwearMessage("Sandals", { system: "EU", size: "39" })).toBe("Hello Maries, I'd like to order: Sandals — size EU 39");
  });
  it("asks about availability without claiming stock", () => {
    expect(footwearMessage("Slides", { system: "UK", size: "6.5" }, true)).toBe("Hello Maries, is Slides — size UK 6.5 available?");
  });
  it("does not attach sizes to other product orders", () => {
    expect(footwearMessage("Handbag", undefined)).toBe("Hello Maries, I'd like to order: Handbag");
  });
});