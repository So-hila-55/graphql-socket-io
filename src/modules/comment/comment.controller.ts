

import { Router } from "express";
import commentService from "./comment.service";
import { authentication } from "../../common/middleware/authentication";
import { Validation } from "../../common/middleware/validation";
import {
  createCommentSchema,
  postCommentsSchema,
  commentIdSchema,
  updateCommentSchema,
} from "./comment.validation";

const router = Router();

router.post("/post/:postId", authentication, Validation(createCommentSchema), commentService.createComment);
router.get("/post/:postId", authentication, Validation(postCommentsSchema), commentService.getPostComments);
router.get("/:commentId", authentication, Validation(commentIdSchema), commentService.getComment);
router.patch("/:commentId", authentication, Validation(updateCommentSchema), commentService.updateComment);
router.delete("/:commentId", authentication, Validation(commentIdSchema), commentService.deleteComment);

export default router;