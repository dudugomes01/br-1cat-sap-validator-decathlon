import { SQSEvent, SQSRecord, Context } from 'aws-lambda';
import { SQSMessagePayload } from '@src/types';
import prisma from '@src/lib/prismaClient';

/**
 * Processes a single SQS record
 * @param record The SQS record to process
 * @returns Promise that resolves when processing is complete
 */
async function processRecord(record: SQSRecord): Promise<void> {
  const messageId = record.messageId;
  const body = JSON.parse(record.body);

  try {
    // Create a record of the processed message
    await prisma.sQSProcessedMessage.create({
      data: {
        messageId,
        body,
        receivedAt: new Date(record.attributes.SentTimestamp),
        status: 'SUCCESS',
        userId: body.userId
      }
    });

    // Add your message processing logic here
    // Example: Update user data based on message
    if (body.userId && body.action === 'UPDATE_USER') {
      await prisma.user.update({
        where: { id: body.userId },
        data: body.data as any
      });
    }

  } catch (error) {
    // Log error and create error record
    console.error('Error processing message:', error);
    await prisma.sQSProcessedMessage.create({
      data: {
        messageId,
        body,
        receivedAt: new Date(record.attributes.SentTimestamp),
        status: 'ERROR',
        errorInfo: error instanceof Error ? error.message : 'Unknown error',
        userId: body.userId
      }
    });
    throw error; // Re-throw to trigger SQS retry/DLQ
  }
}

/**
 * Lambda handler for SQS events
 * Processes each record in the event batch
 */
export const handler = async (
  event: SQSEvent, 
  context: Context
): Promise<void> => {
  try {
    console.log('Processing SQS event:', JSON.stringify(event));

    // Process all records in parallel
    await Promise.all(
      event.Records.map(record => processRecord(record))
    );

    console.log('Successfully processed all records');
  } catch (error) {
    console.error('Error in SQS handler:', error);
    throw error; // Ensure Lambda fails if any record processing fails
  }
};
