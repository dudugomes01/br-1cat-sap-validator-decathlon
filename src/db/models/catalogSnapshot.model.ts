import dynamoose from "../dynamooseClient";

export const CatalogSnapshotSchema = new dynamoose.Schema({
  PK: { type: String, hashKey: true },
  SK: { type: String, rangeKey: true },
  ean: String,
  ncm: String,
  priceZP06: Number,
  height: Number,
  width: Number,
  length: Number,
  weight: Number,
}, { 
  timestamps: {
    createdAt: "created_at",
    updatedAt: "updated_at",
  },
  saveUnknown: false // agora aceita só esses campos
});

const CatalogSnapshotModel = dynamoose.model("DB_CATALOG_SNAPSHOT", CatalogSnapshotSchema);

export default CatalogSnapshotModel;
