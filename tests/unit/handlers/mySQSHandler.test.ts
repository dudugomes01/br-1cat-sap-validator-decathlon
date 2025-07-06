// Mock das dependências ANTES das importações
const mockPublishToSNSInChunks = jest.fn();
const mockProcessMaterials = jest.fn();

jest.mock('../../../src/lib/snsPublisher', () => ({
  __esModule: true,
  publishToSNSInChunks: mockPublishToSNSInChunks,
}));

jest.mock('../../../src/lib/processMaterials', () => ({
  __esModule: true,
  processMaterials: mockProcessMaterials,
}));

// Importações após os mocks
import { handler } from "../../../src/handlers/mySQSHandler";
import { SQSEvent, Context } from 'aws-lambda';

// Mock do contexto Lambda
const mockContext = {} as Context;

describe("mySQSHandler", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockPublishToSNSInChunks.mockReset();
    mockProcessMaterials.mockReset();
    process.env.SNS_TOPIC_ARN = "arn:aws:sns:us-east-1:123456789012:test-topic"; 
    process.env.SAP_SNS_TOPIC_ARN = "arn:aws:sns:us-east-1:123456789012:test-topic"; 
  });

  it("should publish valid materials to SNS", async () => {
    // Mock retorna array com materiais válidos
    const mockValidMaterials = [
      { material: { id: "sku-1", name: "Tênis 1" }, status: "VALID" },
      { material: { id: "sku-2", name: "Tênis 2" }, status: "VALID" },
    ];
    
    mockProcessMaterials.mockResolvedValue(mockValidMaterials);
    mockPublishToSNSInChunks.mockResolvedValue(undefined);

    const sqsEvent: SQSEvent = {
      Records: []
    };

    await handler(sqsEvent, mockContext);

    expect(mockProcessMaterials).toHaveBeenCalledWith([]);
    // O handler filtra os válidos antes de publicar
    expect(mockPublishToSNSInChunks).toHaveBeenCalledWith(
      mockValidMaterials, // todos são válidos
      process.env.SNS_TOPIC_ARN
    );
  });

  it("should skip publishing if no valid materials are found", async () => {
    mockProcessMaterials.mockResolvedValue([]);
    mockPublishToSNSInChunks.mockResolvedValue(undefined);

    const sqsEvent: SQSEvent = {
      Records: []
    };

    await handler(sqsEvent, mockContext);

    expect(mockProcessMaterials).toHaveBeenCalledWith([]);
    expect(mockPublishToSNSInChunks).not.toHaveBeenCalled();
  });

  it("should only publish materials with VALID status", async () => {
    const mockMaterials = [
      { material: { id: "sku-1", name: "Tênis 1" }, status: "VALID" },
      { material: { id: "sku-2", name: "Tênis 2" }, status: "INVALID" },
      { material: { id: "sku-3", name: "Tênis 3" }, status: "VALID" },
    ];
    
    mockProcessMaterials.mockResolvedValue(mockMaterials);
    mockPublishToSNSInChunks.mockResolvedValue(undefined);

    const sqsEvent: SQSEvent = {
      Records: []
    };

    await handler(sqsEvent, mockContext);

    expect(mockProcessMaterials).toHaveBeenCalledWith([]);
    // O handler filtra os válidos antes de publicar
    expect(mockPublishToSNSInChunks).toHaveBeenCalledWith(
      mockMaterials.filter(m => m.status === "VALID"),
      process.env.SNS_TOPIC_ARN
    );
  });

  it("should skip publishing if only invalid materials are found", async () => {
    const mockInvalidMaterials = [
      { material: { id: "sku-1", name: "Tênis 1" }, status: "INVALID" },
      { material: { id: "sku-2", name: "Tênis 2" }, status: "INVALID" },
    ];
    
    mockProcessMaterials.mockResolvedValue(mockInvalidMaterials);
    mockPublishToSNSInChunks.mockResolvedValue(undefined);

    const sqsEvent: SQSEvent = {
      Records: []
    };

    await handler(sqsEvent, mockContext);

    expect(mockProcessMaterials).toHaveBeenCalledWith([]);
    expect(mockPublishToSNSInChunks).not.toHaveBeenCalled();
  });

  it("should throw error if something fails", async () => {
    const error = new Error("mock error");
    mockProcessMaterials.mockRejectedValue(error);

    const sqsEvent: SQSEvent = {
      Records: []
    };

    await expect(handler(sqsEvent, mockContext)).rejects.toThrow("mock error");
  });
});