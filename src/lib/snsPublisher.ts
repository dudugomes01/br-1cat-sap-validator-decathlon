import { SNS } from "aws-sdk";

const sns = new SNS();
const MAX_MESSAGE_SIZE_BYTES = 256 * 1024;

function estimateJsonSizeInBytes(obj: any): number {
  return Buffer.byteLength(JSON.stringify(obj), "utf-8");
}

export async function publishToSNSInChunks(data: any[], SNS_TOPIC_ARN?: string): Promise<void> {
  const topicArn = process.env.SAP_VALIDATED_SNS_TOPIC_ARN;

  if (!topicArn) {
    throw new Error("SAP_VALIDATED_SNS_TOPIC_ARN is not set in environment variables.");
  }

  const chunkSize = 20;

  for (let i = 0; i < data.length; i += chunkSize) {
    const chunk = data.slice(i, i + chunkSize);
    const size = estimateJsonSizeInBytes(chunk);

    if (size > MAX_MESSAGE_SIZE_BYTES) {
      throw new Error(
        `SNS message size exceeds 256 KB limit. Chunk size: ${size} bytes`
      );
    }

    await sns
      .publish({
        TopicArn: topicArn,
        Message: JSON.stringify(chunk),
      })
      .promise();
  }
}
