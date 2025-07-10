import { Material } from "../types/material";
import { isValidMaterial } from "./validateMaterial";
import { publishToSNSInChunks } from "./snsPublisher";
import prisma from "./prismaClient"; 
import CatalogSnapshotModel from "@src/db/models/catalogSnapshot.model";

const SNS_TOPIC_ARN = process.env.SAP_SNS_TOPIC_ARN || "";

type ProcessedMaterial = {
  material: Material;
  status: "VALID" | "INVALID";
  validatedAt: string;
};

export async function processMaterials(records: any[]) {
  const processed: ProcessedMaterial[] = [];

  for (const record of records) {
    const material: Material = JSON.parse(record.body);
    const valid = isValidMaterial(material);

    if (valid) {
      await prisma.material.upsert({
        where: { ean: material.ean as string },
        update: {
          ncm: material.ncm as string,
          priceZP06: Number(material.priceZP06),
          height: Number(material.height),
          width: Number(material.width),
          length: Number(material.length),
          weight: Number(material.weight),
        },
        create: {
          ean: material.ean as string,
          ncm: material.ncm as string,
          priceZP06: Number(material.priceZP06),
          height: Number(material.height),
          width: Number(material.width),
          length: Number(material.length),
          weight: Number(material.weight),
        },
      });

      // Monta o objeto conforme o schema do CatalogSnapshotModel
      // Mapeia cada campo, com fallback undefined se não existir.
    // Assim você não toma erro de TS e pode evoluir depois.
    const itemToSave = {
      PK: material.ean,
      SK: `SKU#${material.ean}`,
      ean: material.ean,
      ncm: material.ncm,
      priceZP06: Number(material.priceZP06),
      height: Number(material.height),
      width: Number(material.width),
      length: Number(material.length),
      weight: Number(material.weight),
    };
    await CatalogSnapshotModel.create(itemToSave);
    }


    processed.push({
      material,
      status: valid ? "VALID" : "INVALID",
      validatedAt: new Date().toISOString(),
    });
  }

  return processed;
}
