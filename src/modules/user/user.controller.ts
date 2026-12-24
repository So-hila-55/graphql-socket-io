

import { Router } from "express";
import userService from "./user.service";
import { authentication } from "../../common/middleware/authentication";
import { Validation } from "../../common/middleware/validation";
import {
  updateProfileSchema,
  updatePrivacySchema,
  userIdSchema,
  searchSchema,
  profileImageUploadSchema,
  profileImageSaveSchema,
} from "./user.validation";

const router = Router();


router.get("/profile", authentication, userService.getProfile);

router.patch("/profile", authentication, Validation(updateProfileSchema), userService.updateProfile);
router.patch("/privacy", authentication, Validation(updatePrivacySchema), userService.updatePrivacy);

router.get("/search", authentication, Validation(searchSchema), userService.search);
router.get("/suggestions", authentication, userService.suggestions);

router.post("/profile-image/upload-url", authentication, Validation(profileImageUploadSchema), userService.profileImageUploadUrl);
router.patch("/profile-image", authentication, Validation(profileImageSaveSchema), userService.saveProfileImage);
router.delete("/account", authentication, userService.deleteAccount);

router.patch("/:id/follow", authentication, Validation(userIdSchema), userService.follow);
router.patch("/:id/unfollow", authentication, Validation(userIdSchema), userService.unfollow);

router.get("/:id", authentication, Validation(userIdSchema), userService.getUser);

export default router;