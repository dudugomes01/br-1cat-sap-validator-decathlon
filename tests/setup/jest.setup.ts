process.env.DATABASE_URL = "postgresql://fake:fake@localhost:5432/fake";
process.env.AWS_REGION = "us-east-1";
process.env.AWS_ACCESS_KEY_ID = "test";
process.env.AWS_SECRET_ACCESS_KEY = "test";
process.env.SNS_TOPIC_ARN = "arn:aws:sns:us-east-1:123456789012:test";

jest.setTimeout(20000);

import dotenv from 'dotenv';
import { server } from '../__mocks__/mswServer';
// Load test environment variables
dotenv.config({ path: '.env.test' });

// Setup MSW
beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

