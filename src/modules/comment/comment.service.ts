

import type { Request, Response } from "express";
import { CommentModel } from "../../DB/models/comment.model";
import { PostModel } from "../../DB/models/post.model";
import { assertCanViewPost } from "../../common/utils/postAccess";
import { notify } from "../../common/utils/notify";
import { AppError } from "../../common/utils/globalErrorHandling";
import {
  NotificationTypeEnum,
  NotificationTargetEnum,
} from "../../common/enum/notification.enum";

class CommentService {

  createComment = async (req: Request, res: Response) => {
    const me = req.user!._id;
    const { content, parentId } = req.body;

    const post = await PostModel.findById(req.params.postId as string);
    if (!post) throw new AppError("Post not found", 404);
    await assertCanViewPost(post, req.user!);

    let parent = null;
    if (parentId) {
      parent = await CommentModel.findOne({ _id: parentId, postId: post._id });
      if (!parent) throw new AppError("Parent comment not found", 404);
      if (parent.parentId) throw new AppError("You can only reply to a main comment", 400);
    }

    const comment = await CommentModel.create({
      content,
      postId: post._id,
      parentId: parent ? parent._id : null,
      createdBy: me,
    });

    
    await notify({
      recipient: parent ? parent.createdBy : post.createdBy,
      sender: me,
      type: parent ? NotificationTypeEnum.reply : NotificationTypeEnum.comment,
      target: comment._id,
      targetModel: NotificationTargetEnum.Comment,
    });

    return res.status(201).json({ message: "Comment created", data: { comment } });
  };

  getPostComments = async (req: Request, res: Response) => {
    const post = await PostModel.findById(req.params.postId as string);
    if (!post) throw new AppError("Post not found", 404);
    await assertCanViewPost(post, req.user!);

    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Number(req.query.limit) || 10, 50);

    const mains = await CommentModel.find({ postId: post._id, parentId: null })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    const replies = await CommentModel.find({
      parentId: { $in: mains.map((c) => c._id) },
    })
      .sort({ createdAt: 1 })
      .lean();

    const repliesByParent = new Map<string, typeof replies>();
    for (const reply of replies) {
      const key = String(reply.parentId);
      repliesByParent.set(key, [...(repliesByParent.get(key) ?? []), reply]);
    }

    const comments = mains.map((c) => ({
      ...c,
      replies: repliesByParent.get(String(c._id)) ?? [],
    }));

    return res.status(200).json({ message: "Done", data: { page, limit, comments } });
  };

  getComment = async (req: Request, res: Response) => {
    const comment = await CommentModel.findById(req.params.commentId as string);
    if (!comment) throw new AppError("Comment not found", 404);

    const post = await PostModel.findById(comment.postId);
    if (!post) throw new AppError("Post not found", 404);
    await assertCanViewPost(post, req.user!);

    const replies = await CommentModel.find({ parentId: comment._id }).sort({ createdAt: 1 });

    return res.status(200).json({ message: "Done", data: { comment, replies } });
  };


  updateComment = async (req: Request, res: Response) => {
    const comment = await CommentModel.findById(req.params.commentId as string);
    if (!comment) throw new AppError("Comment not found", 404);

    if (!comment.createdBy.equals(req.user!._id)) {
      throw new AppError("Only the comment owner can update this comment", 403);
    }

    comment.content = req.body.content;
    await comment.save();

    return res.status(200).json({ message: "Comment updated", data: { comment } });
  };

 
  deleteComment = async (req: Request, res: Response) => {
    const comment = await CommentModel.findById(req.params.commentId as string);
    if (!comment) throw new AppError("Comment not found", 404);

    const me = req.user!._id;
    const post = await PostModel.findById(comment.postId).select("createdBy");

    const isCommentOwner = comment.createdBy.equals(me);
    const isPostOwner = !!post && post.createdBy.equals(me);

    if (!isCommentOwner && !isPostOwner) {
      throw new AppError("Only the comment owner or the post owner can delete this comment", 403);
    }

        comment.deletedAt = new Date();
        await comment.save(); 

    return res.status(200).json({ message: "Comment deleted" });
  };
}

export default new CommentService();