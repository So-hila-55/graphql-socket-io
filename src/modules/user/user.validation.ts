

import * as z from "zod";
import { GenderEnum, PrivacyEnum } from "../../common/enum/user.enum";
import { isValidObjectId } from "mongoose";

export const updateProfileSchema = {
  body: z
    .strictObject({
      fName: z.string().min(3).max(20).trim().optional(),
      lName: z.string().min(3).max(20).trim().optional(),
      phone: z.string().optional(),
      gender: z.enum(GenderEnum).optional(),
    })
    .refine((d) => Object.keys(d).length > 0, {
      message: "At least one field is required",
    }),
};

export const userIdSchema = {
  params: z.strictObject({
    id: z.string().refine((v) => isValidObjectId(v), "Invalid user id"),
  }),
};

export const updatePrivacySchema = {
  body: z.strictObject({
    privacy: z.enum(PrivacyEnum),
  }),
};

export const searchSchema = {
  query: z.strictObject({
    q: z.string().trim().min(1).max(50),
    page: z.string().regex(/^\d+$/).optional(),
    limit: z.string().regex(/^\d+$/).optional(),
  }),
};

export const profileImageUploadSchema = {
  body: z.strictObject({
    fileName: z.string().min(1).max(100),
    ContentType: z.enum(["image/jpeg", "image/png", "image/webp"]),
  }),
};

export const profileImageSaveSchema = {
  body: z.strictObject({
    key: z.string().min(1),
  }),
};