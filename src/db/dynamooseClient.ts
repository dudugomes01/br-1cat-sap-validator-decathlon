import dynamoose from "dynamoose";

if (process.env.DYNAMODB_ENDPOINT) {
  dynamoose.aws.ddb.local(process.env.DYNAMODB_ENDPOINT);
} else {
  console.log("Conectando ao DynamoDB na AWS.");
}

export default dynamoose;
