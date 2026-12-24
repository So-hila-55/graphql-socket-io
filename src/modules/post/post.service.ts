

import type { Request, Response } from "express";
import { PostModel } from "../../DB/models/post.model";
import { UserModel } from "../../DB/models/user.model";
import { PrivacyEnum } from "../../common/enum/user.enum";
import { AppError } from "../../common/utils/globalErrorHandling";

class PostService {
  createPost = async (req: Request, res: Response) => {
    const post = await PostModel.create({
      content: req.body.content,
      createdBy: req.user!._id,
    });

    return res.status(201).json({ message: "Post created", data: { post } });
  };

  
  getMyPosts = async (req: Request, res: Response) => {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Number(req.query.limit) || 10, 50);

    const posts = await PostModel.find({ createdBy: req.user!._id })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    return res.status(200).json({ message: "Done", data: { page, limit, posts } });
  };
   

  getFeed = async (req: Request, res: Response) => {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Number(req.query.limit) || 10, 50);

    const posts = await PostModel.find({ createdBy: { $in: req.user!.following } })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("createdBy", "fName lName profileImage");

    return res.status(200).json({ message: "Done", data: { page, limit, posts } });
  };

  getPost = async (req: Request, res: Response) => {
    const me = req.user!;
    const post = await PostModel.findById(req.params.postId as string);
    if (!post) throw new AppError("Post not found", 404);

   
    if (!post.createdBy.equals(me._id)) {
      const author = await UserModel.findById(post.createdBy).select("privacy followers");
      const isFollower = author?.followers.some((f) => f.equals(me._id));

      if (author?.privacy === PrivacyEnum.private && !isFollower) {
        throw new AppError("This account is private", 403);
      }
    }

    return res.status(200).json({ message: "Done", data: { post } });
  };

  updatePost = async (req: Request, res: Response) => {
    const post = await PostModel.findById(req.params.postId as string);
    if (!post) throw new AppError("Post not found", 404);

    if (!post.createdBy.equals(req.user!._id)) {
      throw new AppError("Only the post owner can update this post", 403);
    }

    post.content = req.body.content;
    await post.save();

    return res.status(200).json({ message: "Post updated", data: { post } });
  };

  deletePost = async (req: Request, res: Response) => {
    const post = await PostModel.findById(req.params.postId as string);
    if (!post) throw new AppError("Post not found", 404);

    if (!post.createdBy.equals(req.user!._id)) {
      throw new AppError("Only the post owner can delete this post", 403);
    }

       post.deletedAt = new Date();
       await post.save(); 

    return res.status(200).json({ message: "Post deleted" });
  };
}

export default new PostService();