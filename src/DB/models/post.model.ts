
import mongoose, { Types, Model, HydratedDocument } from "mongoose";
import { softDeleteCommentsCascade } from "./comment.model";
import { softDeletePlugin, type SoftDeletable } from "../plugins/softDelete.plugin";

export interface IPost extends SoftDeletable {content: string;createdBy: Types.ObjectId;}

export type PostDocument = HydratedDocument<IPost>;

const postSchema = new mongoose.Schema<IPost>(
  {
    content: { type: String, required: true, trim: true, minlength: 1, maxlength: 5000 },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

postSchema.plugin(softDeletePlugin);


postSchema.pre("save", async function () {
  if (this.isNew || !this.isModified("deletedAt") || !this.deletedAt) return;
  await softDeleteCommentsCascade({ postId: this._id }, this.deletedAt);
});

export const PostModel =
  (mongoose.models.Post as Model<IPost>) || mongoose.model<IPost>("Post", postSchema);