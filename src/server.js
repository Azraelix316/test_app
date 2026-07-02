import express from "express";
import cors from "cors";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand } from "@aws-sdk/lib-dynamodb";
import { fromIni } from "@aws-sdk/credential-providers";

const app = express();

app.use(cors());
app.use(express.json());

const client = new DynamoDBClient({
  credentials: fromIni({ profile: "test_only" }),
});

const docClient = DynamoDBDocumentClient.from(client);

app.get("/api/races/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await docClient.send(
      new GetCommand({
        TableName: "test_table",
        Key: { id },
      })
    );

    if (!result.Item) {
      return res.status(404).json({ message: "Race not found" });
    }

    return res.json(result.Item);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Failed to load race data" });
  }
});

app.listen(3001, () => {
  console.log("API running on http://localhost:3001");
});