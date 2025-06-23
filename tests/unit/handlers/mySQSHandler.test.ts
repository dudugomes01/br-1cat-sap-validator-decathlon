// Place this mock before any imports
jest.mock('@src/lib/prismaClient', () => ({
  __esModule: true,
  default: mockDeep<PrismaClient>()
}));

import { SQSEvent, SQSRecord, Context } from 'aws-lambda';
import { mockDeep, DeepMockProxy } from 'jest-mock-extended';
import { PrismaClient } from '@prisma/client';
import { faker } from '@faker-js/faker';
import { handler } from '@src/handlers/mySQSHandler';
import prisma from '@src/lib/prismaClient';

// Get the mocked instance
const mockPrisma = prisma as unknown as DeepMockProxy<PrismaClient>;

describe('SQS Handler', () => {
  let mockContext: Context;
  let mockSQSEvent: SQSEvent;

  beforeEach(() => {
    // Reset all mocks before each test
    jest.clearAllMocks();
    
    // Create mock context
    mockContext = {
      awsRequestId: faker.string.uuid(),
      callbackWaitsForEmptyEventLoop: true,
      functionName: 'test-function',
      functionVersion: '1',
      invokedFunctionArn: 'arn:aws:lambda:us-east-1:123456789012:function:test-function',
      memoryLimitInMB: '128',
      logGroupName: '/aws/lambda/test-function',
      logStreamName: '2021/01/01/[$LATEST]123456789012',
      getRemainingTimeInMillis: () => 1000,
      done: () => {},
      fail: () => {},
      succeed: () => {},
    };

    // Create mock SQS event
    const mockRecord: SQSRecord = {
      messageId: faker.string.uuid(),
      receiptHandle: faker.string.alphanumeric(20),
      body: JSON.stringify({
        userId: faker.string.uuid(),
        action: 'UPDATE_USER',
        data: {
          name: faker.person.fullName(),
          email: faker.internet.email()
        }
      }),
      attributes: {
        ApproximateReceiveCount: '1',
        SentTimestamp: faker.date.past().getTime().toString(),
        SenderId: faker.string.alphanumeric(20),
        ApproximateFirstReceiveTimestamp: faker.date.recent().getTime().toString(),
      },
      messageAttributes: {},
      md5OfBody: faker.string.hexadecimal({ length: 32 }),
      eventSource: 'aws:sqs',
      eventSourceARN: `arn:aws:sqs:us-east-1:123456789012:test-queue`,
      awsRegion: 'us-east-1',
    };

    mockSQSEvent = {
      Records: [mockRecord]
    };
  });

  it('should process SQS messages successfully', async () => {
    // Configure mock responses
    mockPrisma.sQSProcessedMessage.create.mockResolvedValueOnce({} as any);
    mockPrisma.user.update.mockResolvedValueOnce({} as any);

    // Execute handler
    await handler(mockSQSEvent, mockContext);

    // Verify Prisma calls
    expect(mockPrisma.sQSProcessedMessage.create).toHaveBeenCalledTimes(1);
    expect(mockPrisma.user.update).toHaveBeenCalledTimes(1);
  });

  it('should handle multiple records in parallel', async () => {
    // Create event with multiple records
    mockSQSEvent.Records = Array(3).fill(null).map(() => ({
      ...mockSQSEvent.Records[0],
      messageId: faker.string.uuid()
    }));

    mockPrisma.sQSProcessedMessage.create.mockResolvedValue({} as any);
    mockPrisma.user.update.mockResolvedValue({} as any);

    await handler(mockSQSEvent, mockContext);

    expect(mockPrisma.sQSProcessedMessage.create).toHaveBeenCalledTimes(3);
    expect(mockPrisma.user.update).toHaveBeenCalledTimes(3);
  });

  it('should handle processing errors correctly', async () => {
    const testError = new Error('Test error');
    mockPrisma.sQSProcessedMessage.create
      .mockRejectedValueOnce(testError)
      .mockResolvedValueOnce({} as any); // For error recording

    await expect(handler(mockSQSEvent, mockContext))
      .rejects
      .toThrow(testError);

    // Verify error was recorded
    expect(mockPrisma.sQSProcessedMessage.create).toHaveBeenCalledTimes(2);
    expect(mockPrisma.sQSProcessedMessage.create).toHaveBeenLastCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          status: 'ERROR'
        })
      })
    );
  });

  it('should skip user update for non-UPDATE_USER actions', async () => {
    mockSQSEvent.Records[0].body = JSON.stringify({
      userId: faker.string.uuid(),
      action: 'DIFFERENT_ACTION',
      data: {}
    });

    mockPrisma.sQSProcessedMessage.create.mockResolvedValueOnce({} as any);

    await handler(mockSQSEvent, mockContext);

    expect(mockPrisma.sQSProcessedMessage.create).toHaveBeenCalledTimes(1);
    expect(mockPrisma.user.update).not.toHaveBeenCalled();
  });
});
