import dotenv from 'dotenv';
import { server } from '../__mocks__/mswServer';

// Load test environment variables
dotenv.config({ path: '.env.test' });

// Setup MSW
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
