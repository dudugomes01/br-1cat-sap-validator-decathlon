import { handler } from '../../../src/index';
import { SQSEvent } from 'aws-lambda';
import * as sqsHandlerModule from '../../../src/handlers/mySQSHandler';

jest.mock('../../../src/handlers/mySQSHandler');

describe('index.ts handler', () => {
  const fakeContext = {} as any;

  it('should route to SQS handler when event is SQS', async () => {
    const mockHandler = jest.fn();
    (sqsHandlerModule.handler as jest.Mock).mockImplementation(mockHandler);

    const mockSQSEvent: SQSEvent = {
      Records: [
        {
          messageId: '1',
          receiptHandle: 'xyz',
          body: '{}',
          attributes: {
            ApproximateReceiveCount: '1',
            SentTimestamp: Date.now().toString(),
            SenderId: 'sender',
            ApproximateFirstReceiveTimestamp: Date.now().toString(),
          },
          messageAttributes: {},
          md5OfBody: '',
          eventSource: 'aws:sqs',
          eventSourceARN: 'arn:aws:sqs:::my-queue',
          awsRegion: 'us-east-1',
        },
      ],
    };

    await handler(mockSQSEvent, fakeContext);
    expect(mockHandler).toHaveBeenCalledWith(mockSQSEvent, fakeContext);
  });

  it('should throw if event is from API Gateway', async () => {
    const mockEvent = {
      httpMethod: 'POST',
      requestContext: {},
    };

    await expect(handler(mockEvent, fakeContext)).rejects.toThrow('API Gateway handler not implemented');
  });

  it('should throw if event type is unsupported', async () => {
    const unknownEvent = { foo: 'bar' };

    await expect(handler(unknownEvent, fakeContext)).rejects.toThrow('Unsupported event type');
  });
});
