


import { config } from "dotenv";
import { resolve } from "node:path";

const NODE_ENV = process.env.NODE_ENV || "development";
config({ path: resolve(__dirname, `../../.env.${NODE_ENV}`) });

export const PORT = Number(process.env.PORT) || 3000;
export const DB_URI = process.env.DB_URI as string;
export const EMAIL = process.env.EMAIL as string;
export const EMAIL_PASS = process.env.EMAIL_PASS as string;

export const ACCESS_SECRET = process.env.ACCESS_SECRET as string;
export const REFRESH_SECRET = process.env.REFRESH_SECRET as string;
export const ACCESS_EXPIRES = process.env.ACCESS_EXPIRES || "15m";
export const REFRESH_EXPIRES = process.env.REFRESH_EXPIRES || "7d";

export const AWS_REGION = process.env.AWS_REGION || "eu-central-1";
export const AWS_ACCESS_KEY_ID = process.env.AWS_ACCESS_KEY_ID as string;
export const AWS_SECRET_ACCESS_KEY = process.env.AWS_SECRET_ACCESS_KEY as string;
export const AWS_BUCKET_NAME = process.env.AWS_BUCKET_NAME as string;
export const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID as string;