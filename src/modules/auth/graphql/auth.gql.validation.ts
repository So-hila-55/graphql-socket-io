

import * as z from "zod";

export const createUserGqlSchema = z.strictObject({
  id: z.number().int().positive(),
  age: z.number().int().min(1).max(120),
  name: z.string().trim().min(3).max(20),
  gender: z.enum(["male", "female"]),
});