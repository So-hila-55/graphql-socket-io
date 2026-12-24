

import * as z from "zod";
import { GenderEnum } from "../../common/enum/user.enum";

export const signUpSchema = {
  body: z
    .strictObject({
      fName: z.string().min(3).max(20).trim(),
      lName: z.string().min(3).max(20).trim(),
      email: z.email(),
      password: z.string().regex(/^(?=.*[A-Za-z])(?=.*\d).{8,}$/),
      cPassword: z.string(),
      gender: z.enum(GenderEnum).default(GenderEnum.male),
      phone: z.string(),
    })
    .superRefine((arg, ctx) => {
      if (arg.password !== arg.cPassword) {
        ctx.addIssue({
          code: "custom",
          message: "Passwords do not match",
          path: ["cPassword"],
        });
      }
    }),
};

export const confirmEmailSchema = {
  body: z.strictObject({
    email: z.email(),
    otp: z.string().length(6),
  }),
};

export const forgotPasswordSchema = {
  body: z.strictObject({
    email: z.email(),
  }),
};

export const resetPasswordSchema = {
  body: z
    .strictObject({
      email: z.email(),
      otp: z.string().length(6),
      password: z.string().regex(/^(?=.*[A-Za-z])(?=.*\d).{8,}$/),
      cPassword: z.string(),
    })
    .superRefine((arg, ctx) => {
      if (arg.password !== arg.cPassword) {
        ctx.addIssue({
          code: "custom",
          message: "Passwords do not match",
          path: ["cPassword"],
        });
      }
    }),
};

export const loginSchema = {
  body: z.strictObject({
    email: z.email(),
    password: z.string().min(1),
  }),
};

export const refreshTokenSchema = {
  body: z.strictObject({
    refreshToken: z.string().min(1),
  }),
};

export const googleLoginSchema = {
  body: z.strictObject({
    idToken: z.string().min(1),
  }),
};