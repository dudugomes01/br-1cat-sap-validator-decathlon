import { Context, APIGatewayProxyEvent, SQSEvent } from 'aws-lambda';
import { handler as sqsHandler } from './handlers/mySQSHandler';

// Type guard for SQS events
const isSQSEvent = (event: any): event is SQSEvent => {
  return Array.isArray(event.Records) && 
         event.Records.length > 0 && 
         event.Records[0].eventSource === 'aws:sqs';
};

// Type guard for API Gateway events
const isAPIGatewayEvent = (event: any): event is APIGatewayProxyEvent => {
  return event.httpMethod !== undefined && event.requestContext !== undefined;
};

/**
 * Main Lambda handler that routes events to specific handlers
 */
export const handler = async (event: any, context: Context) => {
  console.log('Event received:', JSON.stringify(event));
  
  try {
    // Route event to appropriate handler
    if (isSQSEvent(event)) {
      return await sqsHandler(event, context);
    }
    
    if (isAPIGatewayEvent(event)) {
      // TODO: Add API Gateway handler when needed
      throw new Error('API Gateway handler not implemented');
    }
    
    throw new Error(`Unsupported event type: ${JSON.stringify(event)}`);
    
  } catch (error) {
    console.error('Error processing event:', error);
    throw error;
  }
};
