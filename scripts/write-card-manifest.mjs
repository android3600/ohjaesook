import { writeFileSync } from "node:fs";
import { HWATU_MONTHS } from "./card-reference.mjs";

const manifest = HWATU_MONTHS.flatMap((reference) =>
  reference.variants.map((role, variant) => {
    const monthLabel = String(reference.month).padStart(2, "0");
    const variantLabel = String(variant + 1).padStart(2, "0");

    return {
      month: reference.month,
      variant,
      koreanName: reference.koreanName,
      plant: reference.plant,
      role,
      asset: `assets/cards/generated/month-${monthLabel}-${variantLabel}.png`,
    };
  }),
);

writeFileSync("assets/cards/generated/manifest.json", `${JSON.stringify(manifest, null, 2)}\n`, "utf8");

