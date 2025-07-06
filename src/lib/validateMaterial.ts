import { Material } from "../types/material";

export const isValidMaterial = (material: Material): boolean => {
  const requiredFields = [
    "ncm",
    "priceZP06",
    "ean",
    "height",
    "width",
    "length",
    "weight",
  ];

  for (const field of requiredFields) {
    const value = material[field as keyof Material];

    if (
      value === null ||
      value === "00000000" ||
      value === 0 ||
      (typeof value === "number" && Number.isNaN(value))
    ) {
      return false;
    }
  }

  return true;
};
