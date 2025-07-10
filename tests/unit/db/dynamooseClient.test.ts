import * as dynamoose from "dynamoose";

describe("dynamooseClient", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it("should call dynamoose.aws.ddb.local if DYNAMODB_ENDPOINT is set", () => {
    process.env.DYNAMODB_ENDPOINT = "http://localhost:8000";

    // Mock dinamicamente ANTES do require
    const localMock = jest.fn();
    jest.doMock("dynamoose", () => {
      const actual = jest.requireActual("dynamoose");
      return {
        ...actual,
        aws: {
          ...actual.aws,
          ddb: {
            ...actual.aws.ddb,
            local: localMock,
          },
        },
      };
    });

    // Agora sim, importe o client (vai usar o mock acima)
    require("../../../src/db/dynamooseClient");
    expect(localMock).toHaveBeenCalledWith("http://localhost:8000");
    jest.dontMock("dynamoose");
  });

  it("should log to console if DYNAMODB_ENDPOINT is not set", () => {
    delete process.env.DYNAMODB_ENDPOINT;
    const logSpy = jest.spyOn(console, "log").mockImplementation(() => {});
    require("../../../src/db/dynamooseClient");
    expect(logSpy).toHaveBeenCalledWith("Conectando ao DynamoDB na AWS.");
    logSpy.mockRestore();
  });
});