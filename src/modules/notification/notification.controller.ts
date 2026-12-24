

import { Router } from "express";
import notificationService from "./notification.service";
import { authentication } from "../../common/middleware/authentication";
import { Validation } from "../../common/middleware/validation";
import { listNotificationsSchema, notificationIdSchema } from "./notification.validation";

const router = Router();


router.get("/", authentication, Validation(listNotificationsSchema), notificationService.getMyNotifications);
router.patch("/seen-all", authentication, notificationService.markAllAsSeen);
router.patch("/:notification_id/seen", authentication, Validation(notificationIdSchema), notificationService.markAsSeen);
router.delete("/:notification_id", authentication, Validation(notificationIdSchema), notificationService.deleteNotification);

export default router;