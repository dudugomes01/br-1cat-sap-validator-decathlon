jest.mock('../../../src/lib/prismaClient', () => ({
  __esModule: true,
  default: {
    material: {
      upsert: jest.fn().mockResolvedValue({}),
    },
  },
}));

jest.mock('../../../src/lib/snsPublisher', () => ({
  __esModule: true,
  publishToSNSInChunks: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('../../../src/db/models/catalogSnapshot.model', () => ({
  __esModule: true,
  default: {
    create: jest.fn().mockResolvedValue({}),
  },
}));

beforeAll(() => {
  process.env.SAP_VALIDATED_SNS_TOPIC_ARN = 'arn:aws:sns:us-east-1:123456789012:test-topic';
});

import { processMaterials } from "../../../src/lib/processMaterials";
import { validMaterial, materialWithNull } from "../../fixtures/materials.fixture";
import CatalogSnapshotModel from "../../../src/db/models/catalogSnapshot.model";

import { setupServer } from "../../__mocks__/mswServer";
const server = setupServer();
beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe("processMaterials", () => {
  it("should process a batch of valid and invalid materials", async () => {
    const records = [
      { body: JSON.stringify(validMaterial) },
      { body: JSON.stringify(materialWithNull) },
    ];
    const result = await processMaterials(records);

    expect(result.length).toBe(2);
    expect(result[0].status).toBe("VALID");
    expect(result[1].status).toBe("INVALID");
    expect(CatalogSnapshotModel.create).toHaveBeenCalled();
  });

  it("should return an empty array when records is empty", async () => {
    const result = await processMaterials([]);
    expect(result).toEqual([]);
  });
});
