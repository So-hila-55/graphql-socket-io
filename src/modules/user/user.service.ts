
import type { Request, Response } from "express";
import { UserModel } from "../../DB/models/user.model";
import { PrivacyEnum } from "../../common/enum/user.enum";
import { AppError } from "../../common/utils/globalErrorHandling";
import s3Service from "../../common/service/s3.service";
import { notify } from "../../common/utils/notify";
import { NotificationTypeEnum, NotificationTargetEnum,} from "../../common/enum/notification.enum";






const HIDDEN = "-password -emailOtp -resetOtp";
const PUBLIC_FIELDS = "fName lName profileImage privacy";

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

class UserService {
  getProfile = async (req: Request, res: Response) => {
    const user = await UserModel.findById(req.user!._id).select(HIDDEN);
    if (!user) throw new AppError("User not found", 404);

    return res.status(200).json({ message: "Done", data: { user } });
  };

  updateProfile = async (req: Request, res: Response) => {
    const user = await UserModel.findByIdAndUpdate(req.user!._id, req.body, {
      new: true,
      runValidators: true,
    }).select(HIDDEN);

    return res.status(200).json({ message: "Profile updated", data: { user } });
  };

  updatePrivacy = async (req: Request, res: Response) => {
    await UserModel.updateOne({ _id: req.user!._id }, { privacy: req.body.privacy });
    return res
      .status(200)
      .json({ message: "Privacy updated", data: { privacy: req.body.privacy } });
  };

  getUser = async (req: Request, res: Response) => {
    const target = await UserModel.findOne({
      _id: req.params.id as string,
      isConfirmed: true,
    }).select(HIDDEN);
    if (!target) throw new AppError("User not found", 404);

    const meId = String(req.user!._id);
    const isOwner = String(target._id) === meId;
    const isFollower = target.followers.some((f) => String(f) === meId);

    if (target.privacy === PrivacyEnum.private && !isOwner && !isFollower) {
      return res.status(200).json({
        message: "Done",
        data: {
          user: {
            _id: target._id,
            fName: target.fName,
            lName: target.lName,
            profileImage: target.profileImage,
            privacy: target.privacy,
          },
          restricted: true,
        },
      });
    }

    return res.status(200).json({
      message: "Done",
      data: {
        user: {
          _id: target._id,
          fName: target.fName,
          lName: target.lName,
          profileImage: target.profileImage,
          gender: target.gender,
          privacy: target.privacy,
          followersCount: target.followers.length,
          followingCount: target.following.length,
        },
        restricted: false,
      },
    });
  };

  
     follow = async (req: Request, res: Response) => {
    const targetId = req.params.id as string;
    const me = req.user!._id;

    if (String(me) === targetId) throw new AppError("You can't follow yourself", 400);

    const target = await UserModel.findOne({ _id: targetId, isConfirmed: true });
    if (!target) throw new AppError("User not found", 404);

    const [, targetUpdate] = await Promise.all([
      UserModel.updateOne({ _id: me }, { $addToSet: { following: target._id } }),
      UserModel.updateOne({ _id: target._id }, { $addToSet: { followers: me } }),
    ]);

    
    if (targetUpdate.modifiedCount > 0) {
      await notify({
        recipient: target._id,
        sender: me,
        type: NotificationTypeEnum.follow,
        target: me,
        targetModel: NotificationTargetEnum.User,
      });
    }

    return res.status(200).json({ message: "Followed" });
  };

  unfollow = async (req: Request, res: Response) => {
    const targetId = req.params.id as string;
    const me = req.user!._id;

    await Promise.all([
      UserModel.updateOne({ _id: me }, { $pull: { following: targetId } }),
      UserModel.updateOne({ _id: targetId }, { $pull: { followers: me } }),
    ]);

    return res.status(200).json({ message: "Unfollowed" });
  };

  search = async (req: Request, res: Response) => {
    const regex = new RegExp(escapeRegex(String(req.query.q)), "i");
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Number(req.query.limit) || 10, 50);

    const users = await UserModel.find({
      _id: { $ne: req.user!._id },
      isConfirmed: true,
      $or: [{ fName: regex }, { lName: regex }],
    })
      .select(PUBLIC_FIELDS)
      .skip((page - 1) * limit)
      .limit(limit);

    return res.status(200).json({ message: "Done", data: { page, limit, users } });
  };

  suggestions = async (req: Request, res: Response) => {
    const me = req.user!;

    const users = await UserModel.aggregate([
      { $match: { _id: { $nin: [me._id, ...me.following] }, isConfirmed: true } },
      { $sample: { size: 10 } },
      { $project: { fName: 1, lName: 1, profileImage: 1, privacy: 1 } },
    ]);

    return res.status(200).json({ message: "Done", data: { users } });
  };

  profileImageUploadUrl = async (req: Request, res: Response) => {
    const { fileName, ContentType } = req.body;
    const data = await s3Service.createSignedUrl({
      fileName,
      ContentType,
      path: `users/${req.user!._id}`,
    });
    return res.status(200).json({ message: "Done", data });
  };

  saveProfileImage = async (req: Request, res: Response) => {
    const { key } = req.body;
    const me = req.user!;

   
    if (!key.startsWith(`social_media_app/users/${me._id}/`)) {
      throw new AppError("Invalid file key", 400);
    }

    const old = me.profileImage;
    me.profileImage = key;
    await me.save();

    if (old && !old.startsWith("http")) {
      await s3Service.deleteFile(old).catch(() => {});
    }

    return res.status(200).json({
      message: "Profile image updated",
      data: { url: await s3Service.getSignedUrl(key) },
    });
  };
   deleteAccount = async (req: Request, res: Response) => {
    const me = req.user!;
    me.deletedAt = new Date();
    await me.save(); 
    return res.status(200).json({ message: "Account deleted" });
  };
 
}

export default new UserService();