export interface SQSMessagePayload {
  userId: string;
  action: string;
  data: Record<string, unknown>;
  [key: string]: unknown; // Add index signature for compatibility with Prisma's InputJsonValue
}

export interface ProcessedMessage {
  id: string;
  status: 'SUCCESS' | 'ERROR';
  errorInfo?: string;
}
