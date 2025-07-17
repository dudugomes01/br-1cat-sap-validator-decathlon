import { Context, APIGatewayProxyEvent, SQSEvent } from 'aws-lambda';
import { handler as sqsHandler } from './handlers/mySQSHandler';

const isSQSEvent = (event: any): event is SQSEvent => {
  return Array.isArray(event.Records) && 
         event.Records.length > 0 && 
         event.Records[0].eventSource === 'aws:sqs';
};

const isAPIGatewayEvent = (event: any): event is APIGatewayProxyEvent => {
  return event.httpMethod !== undefined && event.requestContext !== undefined;
};

export const handler = async (event: any, context: Context) => {
  console.log('Event received:', JSON.stringify(event));
  
  try {
    if (isSQSEvent(event)) {
      return await sqsHandler(event, context);
    }
    
    if (isAPIGatewayEvent(event)) {
      throw new Error('API Gateway handler not implemented');
    }
    
    throw new Error(`Unsupported event type: ${JSON.stringify(event)}`);
    
  } catch (error) {
    console.error('Error processing event:', error);
    throw error;
  }
};
