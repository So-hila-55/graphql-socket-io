

import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/globalErrorHandling";
import { verifyAccessToken } from "../utils/token";
import { TokenModel } from "../../DB/models/token.model";
import { UserModel, type UserDocument } from "../../DB/models/user.model";

declare global {
  namespace Express {
    interface Request {
      user?: UserDocument;
      jti?: string;
    }
  }
}

export const authentication = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    throw new AppError("Token is required", 401);
  }

  let decoded;
  try {
    decoded = verifyAccessToken(header.split(" ")[1]);
  } catch {
    throw new AppError("Invalid or expired token", 401);
  }

  
  const stored = await TokenModel.findOne({ jti: decoded.jti });
  if (!stored) throw new AppError("Token revoked, please login again", 401);

  const user = await UserModel.findById(decoded.sub);
  if (!user) throw new AppError("User not found", 401);

  req.user = user;
  req.jti = decoded.jti;
  next();
};

export const authentication_gql = async (authorization?: string) => {
  const [prefix, token] = authorization?.split(" ") ?? [];
  if (prefix !== "Bearer" || !token) {
    throw new AppError("Token is required", 401);
  }

  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch {
    throw new AppError("Invalid or expired token", 401);
  }

 
  const stored = await TokenModel.findOne({ jti: decoded.jti });
  if (!stored) throw new AppError("Token revoked, please login again", 401);

  const user = await UserModel.findById(decoded.sub);
  if (!user) throw new AppError("User not found", 401);

  return user;
};