import dotenv from "dotenv";
dotenv.config();

const { AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY } = process.env;
import { RekognitionClient } from "@aws-sdk/client-rekognition";
import { TextractClient } from "@aws-sdk/client-textract";

const credentials = {
  accessKeyId: AWS_ACCESS_KEY_ID,
  secretAccessKey: AWS_SECRET_ACCESS_KEY,
};

const rekognitionClient = new RekognitionClient({
  region: "us-east-1",
  credentials,
});

const textractClient = new TextractClient({
  region: "us-east-1",
  credentials,
});

export { rekognitionClient, textractClient };
