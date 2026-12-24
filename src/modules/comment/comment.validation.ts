

import * as z from "zod";
import { isValidObjectId } from "mongoose";

const objectId = z.string().refine((v) => isValidObjectId(v), "Invalid id");
const content = z.string().trim().min(1).max(2000);

export const createCommentSchema = {
  params: z.strictObject({ postId: objectId }),
  body: z.strictObject({ content, parentId: objectId.optional() }),
};

export const postCommentsSchema = {
  params: z.strictObject({ postId: objectId }),
  query: z.strictObject({
    page: z.string().regex(/^\d+$/).optional(),
    limit: z.string().regex(/^\d+$/).optional(),
  }),
};

export const commentIdSchema = {
  params: z.strictObject({ commentId: objectId }),
};

export const updateCommentSchema = {
  params: z.strictObject({ commentId: objectId }),
  body: z.strictObject({ content }),
};