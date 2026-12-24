

import type { NextFunction, Request, Response } from "express";

export class AppError extends Error {
  constructor(message: string, public statusCode: number = 400) {
    super(message);
  }
}

export const globalErrorHandling = (
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ message: err.message });
  }

  console.error(err);
  return res.status(500).json({ message: "Internal server error" });
};