

import { Router } from "express";
import postService from "./post.service";
import { authentication } from "../../common/middleware/authentication";
import { Validation } from "../../common/middleware/validation";
import {
  createPostSchema,
  postIdSchema,
  updatePostSchema,
  myPostsSchema,
} from "./post.validation";

const router = Router();

router.post("/", authentication, Validation(createPostSchema), postService.createPost);
router.get("/", authentication, Validation(myPostsSchema), postService.getMyPosts);
router.get("/feed", authentication, Validation(myPostsSchema), postService.getFeed);
router.get("/:postId", authentication, Validation(postIdSchema), postService.getPost);
router.patch("/:postId", authentication, Validation(updatePostSchema), postService.updatePost);
router.delete("/:postId", authentication, Validation(postIdSchema), postService.deletePost);

export default router;