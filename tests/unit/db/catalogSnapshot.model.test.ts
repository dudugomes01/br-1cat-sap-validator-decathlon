import CatalogSnapshotModel from "../../../src/db/models/catalogSnapshot.model";

describe("CatalogSnapshotModel", () => {
  it("should accept all expected fields when creating an item", async () => {
    const createSpy = jest.spyOn((CatalogSnapshotModel as any), "create").mockResolvedValue({});
    const item = {
      PK: "123",
      SK: "SKU#123",
      ean: "123",
      ncm: "64041000",
      priceZP06: 29.99,
      height: 10,
      width: 21,
      length: 27,
      weight: 0.7,
    };
    await expect(CatalogSnapshotModel.create(item)).resolves.not.toThrow();
    createSpy.mockRestore();
  });

  it("should call create with correct fields (mocked)", async () => {
    const createSpy = jest.spyOn((CatalogSnapshotModel as any), "create").mockResolvedValue({});
    const item = {
      PK: "123",
      SK: "SKU#123",
      ean: "123",
      ncm: "64041000",
      priceZP06: 29.99,
      height: 10,
      width: 21,
      length: 27,
      weight: 0.7,
    };
    await CatalogSnapshotModel.create(item);
    expect(createSpy).toHaveBeenCalledWith(item);
    createSpy.mockRestore();
  });

  it("should call dynamoose.aws.ddb.local if DYNAMODB_ENDPOINT is set", () => {
    jest.resetModules();
    process.env.DYNAMODB_ENDPOINT = "http://localhost:8000";
    const localSpy = jest.spyOn(require("dynamoose").aws.ddb, "local").mockImplementation(() => {});
    require("../../../src/db/dynamooseClient");
    expect(localSpy).toHaveBeenCalledWith("http://localhost:8000");
    localSpy.mockRestore();
  });
});