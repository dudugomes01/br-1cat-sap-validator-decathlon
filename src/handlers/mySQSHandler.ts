// src/handlers/mySQSHandler.ts

import { Context, SQSEvent } from "aws-lambda";
import { processMaterials } from "../lib/processMaterials";
import { publishToSNSInChunks } from "../lib/snsPublisher";

export const handler = async (event: SQSEvent, context: Context) => {
  try {
    console.log("Starting material sync from SAP via SQS...");

    const processedMaterials = await processMaterials(event.Records);

    console.log(`Processed ${processedMaterials.length} materials`);

    const invalids = processedMaterials.filter(m => m.status === "INVALID");
    if (invalids.length > 0) {
      console.warn(`${invalids.length} materials failed validation`);
    }

    const validMaterials = processedMaterials.filter(m => m.status === "VALID");
    const SNS_TOPIC_ARN = process.env.SNS_TOPIC_ARN || "";
    if (validMaterials.length > 0) {
      await publishToSNSInChunks(validMaterials, SNS_TOPIC_ARN);
    }
  } catch (error) {
    console.error("Error during material sync:", error);
    throw error;
  }
};
