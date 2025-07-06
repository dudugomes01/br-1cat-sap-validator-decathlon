import { Material } from "../types/material";
import { isValidMaterial } from "./validateMaterial";
import { publishToSNSInChunks } from "./snsPublisher";
import prisma from "./prismaClient"; 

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
    }

    processed.push({
      material,
      status: valid ? "VALID" : "INVALID",
      validatedAt: new Date().toISOString(),
    });
  }

  return processed;
}
