

import mongoose, { Types, Model, HydratedDocument } from "mongoose";
import { NotificationModel } from "./notification.model";
import { softDeletePlugin, type SoftDeletable } from "../plugins/softDelete.plugin";

export interface IComment extends SoftDeletable {
  content: string;
  postId: Types.ObjectId;
  parentId?: Types.ObjectId | null;
  createdBy: Types.ObjectId;
}

export type CommentDocument = HydratedDocument<IComment>;

const commentSchema = new mongoose.Schema<IComment>(
  {
    content: { type: String, required: true, trim: true, minlength: 1, maxlength: 2000 },
    postId: { type: mongoose.Schema.Types.ObjectId, ref: "Post", required: true, index: true },
    parentId: { type: mongoose.Schema.Types.ObjectId, ref: "Comment", default: null, index: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  },
  { timestamps: true }
);

 commentSchema.plugin(softDeletePlugin);


 commentSchema.pre("save", async function () {
  if (this.isNew || !this.isModified("deletedAt") || !this.deletedAt) return;
  await softDeleteCommentsCascade({ _id: this._id }, this.deletedAt);
 });

 export const CommentModel =
  (mongoose.models.Comment as Model<IComment>) ||
  mongoose.model<IComment>("Comment", commentSchema);


 export const softDeleteCommentsCascade = async (filter: Record<string, any>, at: Date) => {
  const roots = await CommentModel.find(filter).distinct("_id");
  if (roots.length === 0) return;

  const replies = await CommentModel.find({ parentId: { $in: roots } }).distinct("_id");
  const ids = [...roots, ...replies];

  await NotificationModel.updateMany({ target_id: { $in: ids } }, { deletedAt: at });
  await CommentModel.updateMany({ _id: { $in: ids } }, { deletedAt: at });
 };