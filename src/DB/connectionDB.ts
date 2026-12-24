

import mongoose from "mongoose";
import { DB_URI } from "../config/config.service";

export const connectionDB = async () => {
  try {
    await mongoose.connect(DB_URI);
    console.log("DB connected successfully");
  } catch (error) {
    console.log("DB connection failed", error);
    process.exit(1);
  }
};