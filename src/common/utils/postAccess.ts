

import type { PostDocument } from "../../DB/models/post.model";
import { UserModel, type UserDocument } from "../../DB/models/user.model";
import { PrivacyEnum } from "../enum/user.enum";
import { AppError } from "./globalErrorHandling";

export const assertCanViewPost = async (post: PostDocument, me: UserDocument) => {
  if (post.createdBy.equals(me._id)) return;

  const author = await UserModel.findById(post.createdBy).select("privacy followers");
  const isFollower = author?.followers.some((f) => f.equals(me._id));

  if (author?.privacy === PrivacyEnum.private && !isFollower) {
    throw new AppError("This account is private", 403);
  }
};