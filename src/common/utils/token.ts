

import jwt from "jsonwebtoken";
import type { JwtPayload, SignOptions } from "jsonwebtoken";
import { randomUUID } from "node:crypto";
import {
  ACCESS_SECRET,
  REFRESH_SECRET,
  ACCESS_EXPIRES,
  REFRESH_EXPIRES,
  
} from "../../config/config.service";
import { TokenModel } from "../../DB/models/token.model";
import type { UserDocument } from "../../DB/models/user.model";

export const generateTokens = async (user: UserDocument) => {
  const jti = randomUUID(); 
  const payload = { sub: String(user._id), role: user.role };

  const accessToken = jwt.sign(payload, ACCESS_SECRET, {
    expiresIn: ACCESS_EXPIRES as SignOptions["expiresIn"],
    jwtid: jti,
  });

  const refreshToken = jwt.sign(payload, REFRESH_SECRET, {
    expiresIn: REFRESH_EXPIRES as SignOptions["expiresIn"],
    jwtid: jti,
  });

  const { exp } = jwt.decode(refreshToken) as { exp: number };
  await TokenModel.create({
    jti,
    userId: user._id,
    expiresAt: new Date(exp * 1000),
  });

  return { accessToken, refreshToken };
};

export const verifyAccessToken = (token: string) =>
  jwt.verify(token, ACCESS_SECRET) as JwtPayload;

export const verifyRefreshToken = (token: string) =>
  jwt.verify(token, REFRESH_SECRET) as JwtPayload;