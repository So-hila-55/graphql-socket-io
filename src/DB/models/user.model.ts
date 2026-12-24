

import mongoose, { Types, HydratedDocument, Model } from "mongoose";
import { hashSync } from "bcrypt";
import { TokenModel } from "./token.model";
import { PostModel } from "./post.model";
import { softDeleteCommentsCascade } from "./comment.model";
import { NotificationModel } from "./notification.model";
import { softDeletePlugin, type SoftDeletable } from "../plugins/softDelete.plugin";
import { AppError } from "../../common/utils/globalErrorHandling";

import {
  GenderEnum,
  RoleEnum,
  ProviderEnum,
  PrivacyEnum,
} from "../../common/enum/user.enum";

interface IOtp {
  code: string;
  expiresAt: Date;
}

export interface IUser extends SoftDeletable {
  fName: string;
  lName: string;
  email: string;
  password?: string;
  gender: GenderEnum;
  phone?: string;
  role: RoleEnum;
  profileImage?: string;
  isConfirmed: boolean;

  provider: ProviderEnum;
  privacy: PrivacyEnum;

  emailOtp?: IOtp;
  resetOtp?: IOtp;

  followers: Types.ObjectId[];
  following: Types.ObjectId[];
}

export type UserDocument = HydratedDocument<IUser>;

const otpSchema = new mongoose.Schema<IOtp>(
  { code: String, expiresAt: Date },
  { _id: false }
);

const userSchema = new mongoose.Schema<IUser>(
  {
    fName: { type: String, required: true, minlength: 3, maxlength: 20, trim: true },
    lName: { type: String, required: true, minlength: 3, maxlength: 20, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    password: {
      type: String,
      required: function (this: IUser) {
        return this.provider === ProviderEnum.system;
      },
    },
    gender: { type: String, enum: Object.values(GenderEnum), default: GenderEnum.male },
    role: { type: String, enum: Object.values(RoleEnum), default: RoleEnum.user },
    phone: String,
    profileImage: String,
    isConfirmed: { type: Boolean, default: false },

    provider: { type: String, enum: Object.values(ProviderEnum), default: ProviderEnum.system },
    privacy: { type: String, enum: Object.values(PrivacyEnum), default: PrivacyEnum.public },

    emailOtp: otpSchema,
    resetOtp: otpSchema,

    followers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    following: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  {
    timestamps: true,
    strictQuery: true,
  }
);

userSchema.plugin(softDeletePlugin);
userSchema.index({ fName: "text", lName: "text" });

// ================= Hooks =================

userSchema.pre("save", function () {
  if (this.password && this.isModified("password")) {
    this.password = hashSync(this.password, 12);
  }
  if (!this.isNew && this.isModified("email")) {
    this.isConfirmed = false;
  }
});

userSchema.post("save", function (error: any, _doc: any, next: (err?: Error) => void) {
  if (error?.code === 11000) return next(new AppError("Email already exists", 409));
  next(error);
});


userSchema.pre("save", async function () {
  if (this.isNew || !this.isModified("deletedAt") || !this.deletedAt) return;
  const at = this.deletedAt;

  const postIds = await PostModel.find({ createdBy: this._id }).distinct("_id");

  await softDeleteCommentsCascade(
    { $or: [{ createdBy: this._id }, { postId: { $in: postIds } }] },
    at
  );
  await PostModel.updateMany({ createdBy: this._id }, { deletedAt: at });
  await NotificationModel.updateMany(
    { $or: [{ recipient_id: this._id }, { sender_id: this._id }, { target_id: this._id }] },
    { deletedAt: at }
  );
  await TokenModel.deleteMany({ userId: this._id }); 
});

export const UserModel =
  (mongoose.models.User as Model<IUser>) ||
  mongoose.model<IUser>("User", userSchema);