import serverless from "serverless-http";
import { createApp } from "./app.js";

// AWS Lambda entry point (API Gateway). Settings come from the Lambda environment, not api/.env.
export const handler = serverless(createApp());
