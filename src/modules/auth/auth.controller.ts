

import { Router } from "express";
import authService from "./auth.service";
import { Validation } from "../../common/middleware/validation";
import { authentication } from "../../common/middleware/authentication";
import {
  signUpSchema,
  confirmEmailSchema,
  loginSchema,
  googleLoginSchema,
  refreshTokenSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "./auth.validation";

const router = Router();

router.post("/signup", Validation(signUpSchema), authService.signUp);
router.patch("/confirm-email", Validation(confirmEmailSchema), authService.confirmEmail);

router.post("/login", Validation(loginSchema), authService.login);
router.post("/google", Validation(googleLoginSchema), authService.loginWithGoogle);
router.post("/refresh-token", Validation(refreshTokenSchema), authService.refreshToken);
router.post("/logout", authentication, authService.logout);
router.post("/logout-all", authentication, authService.logoutAll);

router.post("/forgot-password", Validation(forgotPasswordSchema), authService.forgotPassword);
router.patch("/reset-password", Validation(resetPasswordSchema), authService.resetPassword);

export default router;