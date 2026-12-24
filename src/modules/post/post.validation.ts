

import * as z from "zod";
import { isValidObjectId } from "mongoose";

const objectId = z.string().refine((v) => isValidObjectId(v), "Invalid id");
const content = z.string().trim().min(1).max(5000);

export const createPostSchema = {
  body: z.strictObject({ content }),
};

export const postIdSchema = {
  params: z.strictObject({ postId: objectId }),
};

export const updatePostSchema = {
  params: z.strictObject({ postId: objectId }),
  body: z.strictObject({ content }),
};

export const myPostsSchema = {
  query: z.strictObject({
    page: z.string().regex(/^\d+$/).optional(),
    limit: z.string().regex(/^\d+$/).optional(),
  }),
};