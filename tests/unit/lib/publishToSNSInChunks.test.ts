import { SNS } from "aws-sdk";
import { publishToSNSInChunks } from "../../../src/lib/snsPublisher";

jest.mock('aws-sdk', () => {
  const SNS = {
    publish: jest.fn().mockReturnThis(),
    promise: jest.fn().mockResolvedValue({}),
  };
  return { SNS: jest.fn(() => SNS) };
});

describe("publishToSNSInChunks", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // IMPORTANTE: seta a env para todos os testes!
    process.env.SAP_VALIDATED_SNS_TOPIC_ARN = "arn:aws:sns:us-east-1:123456789012:mock-topic";
  });

  it("should publish small dataset in a single chunk", async () => {
    const data = Array.from({ length: 5 }, (_, i) => ({
      id: i,
      name: `Item ${i}`,
    }));

    await publishToSNSInChunks(data);

    const sns = new SNS();
    expect(sns.publish).toHaveBeenCalledTimes(1);
  });

  it("should publish large dataset in multiple chunks", async () => {
    const data = Array.from({ length: 100 }, (_, i) => ({
      id: i,
      name: `Item ${i}`,
    }));

    await publishToSNSInChunks(data);

    const sns = new SNS();
    expect(sns.publish).toHaveBeenCalledTimes(Math.ceil(100 / 20));
  });

  it("should throw an error if chunk size exceeds 256 KB", async () => {
    const hugePayload = [
      {
        id: 1,
        bigField: "x".repeat(300 * 1024),
      },
    ];

    await expect(
      publishToSNSInChunks(hugePayload)
    ).rejects.toThrow(/SNS message size exceeds 256 KB limit/);
  });

  it("should throw an error if chunk size is exactly 256 KB", async () => {
    const record = { id: "1", name: "test", data: "a".repeat(256 * 1024 - 30) };
    await expect(
      publishToSNSInChunks([record])
    ).rejects.toThrow();
  });

  it("should not publish if dataset is empty", async () => {
    const mockSNSInstance = new SNS();
    const publishSpy = jest.spyOn(mockSNSInstance, "publish");

    await publishToSNSInChunks([]);

    expect(publishSpy).not.toHaveBeenCalled();
  });
});
