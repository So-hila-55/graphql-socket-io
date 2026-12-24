

import mongoose, { Types, Model } from "mongoose";

export interface IToken {
  jti: string;
  userId: Types.ObjectId;
  expiresAt: Date;
}

const tokenSchema = new mongoose.Schema<IToken>(
  {
    jti: { type: String, required: true, unique: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);


tokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const TokenModel =
  (mongoose.models.Token as Model<IToken>) ||
  mongoose.model<IToken>("Token", tokenSchema);