import { isValidMaterial } from "../../../src/lib/validateMaterial";
import { validMaterial, materialWithNull, materialWithInvalidEAN } from "../../fixtures/materials.fixture";

describe("isValidMaterial", () => {
  it("should return true for a valid material", () => {
    expect(isValidMaterial(validMaterial)).toBe(true);
  });

  it("should return false for a material with null fields", () => {
    expect(isValidMaterial(materialWithNull)).toBe(false);
  });

  it("should return false for a material with invalid EAN", () => {
    expect(isValidMaterial(materialWithInvalidEAN)).toBe(false);
  });
});
