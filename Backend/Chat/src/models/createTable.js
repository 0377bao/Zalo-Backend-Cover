require("dotenv").config();
const {CreateTableCommand, DynamoDBClient, ListTablesCommand, DescribeTableCommand, DeleteTableCommand} = require("@aws-sdk/client-dynamodb") 
const { DynamoDBDocumentClient } = require("@aws-sdk/lib-dynamodb")

// Cấu hình kết nối với DynamoDB Local
// AWS.config.update({
//     region: "us-east-1",
//     endpoint: "http://localhost:8000",
//     accessKeyId: "local",
//     secretAccessKey: "local"
// });

const client = new DynamoDBClient({
  region: "local",
  endpoint: "http://localhost:8000"
})

const DB = DynamoDBDocumentClient.from(client);

// const dynamoDB = new AWS.DynamoDB();

const params = {
  TableName: "Users",
  KeySchema: [{ AttributeName: "userId", KeyType: "HASH" }],
  AttributeDefinitions: [{ AttributeName: "userId", AttributeType: "S" }],
  ProvisionedThroughput: { ReadCapacityUnits: 1, WriteCapacityUnits: 1 }
};

const createTable = async (params) => {
  try {
    // const data = await DB.send(new CreateTableCommand(params));
    const data = await DB.send(new ListTablesCommand())
    console.log("Dữ liệu đã được thêm:", data);
  } catch (err) {
    console.error("Lỗi khi thêm dữ liệu:", err);
  }
}

createTable(params);
