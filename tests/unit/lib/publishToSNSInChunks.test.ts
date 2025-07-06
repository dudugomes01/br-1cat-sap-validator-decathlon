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
  const mockTopicArn = "arn:aws:sns:us-east-1:123456789012:mock-topic";

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should publish small dataset in a single chunk", async () => {
    const data = Array.from({ length: 5 }, (_, i) => ({
      id: i,
      name: `Item ${i}`,
    }));

    await publishToSNSInChunks(data, mockTopicArn);

    const sns = new SNS();
    expect(sns.publish).toHaveBeenCalledTimes(1);
  });

  it("should publish large dataset in multiple chunks", async () => {
    const data = Array.from({ length: 100 }, (_, i) => ({
      id: i,
      name: `Item ${i}`,
    }));

    await publishToSNSInChunks(data, mockTopicArn);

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
      publishToSNSInChunks(hugePayload, mockTopicArn)
    ).rejects.toThrow(/SNS message size exceeds 256 KB limit/);
  });

  it("should throw an error if chunk size is exactly 256 KB", async () => {
    const record = { id: "1", name: "test", data: "a".repeat(256 * 1024 - 30) };
    await expect(
      publishToSNSInChunks([record], "test-topic")
    ).rejects.toThrow();
  });

  it("should not publish if dataset is empty", async () => {
    const mockSNSInstance = new SNS();
    const publishSpy = jest.spyOn(mockSNSInstance, "publish");

    await publishToSNSInChunks(
      [],
      "arn:aws:sns:region:123456789012:topic-name"
    );

    expect(publishSpy).not.toHaveBeenCalled();
  });
});
