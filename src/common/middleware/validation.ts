

import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";
import { AppError } from "../utils/globalErrorHandling";
import { GraphQLError } from "graphql";



type ReqType = "body" | "query" | "params" | "headers";
type SchemaType = Partial<Record<ReqType, ZodType>>;

export const Validation = (schema: SchemaType) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const resultError: string[] = [];

    for (const key of Object.keys(schema) as ReqType[]) {
      const keySchema = schema[key];
      if (!keySchema) continue;

      const result = keySchema.safeParse(req[key]);

      if (!result.success) {
        result.error.issues.forEach((issue) => {
          const path = issue.path.length ? `.${issue.path.join(".")}` : "";
          resultError.push(`${key}${path}: ${issue.message}`);
        });
      } else if (key === "body") {
        req.body = result.data; 
      }
    }

    if (resultError.length > 0) {
      throw new AppError(resultError.join(", "), 400);
    }

    next();
  };
};

export const validation_gql = async (schema: ZodType, data: unknown) => {
  const result = schema.safeParse(data);

  if (result.error) {
    throw new GraphQLError("validation error", {
      extensions: {
          message: JSON.parse(result.error.message)
      
      },
    });
  }

  return true;
};