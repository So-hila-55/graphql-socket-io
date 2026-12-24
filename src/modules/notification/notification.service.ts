

import type { Request, Response } from "express";
import { NotificationModel } from "../../DB/models/notification.model";
import { AppError } from "../../common/utils/globalErrorHandling";

class NotificationService {
  
  getMyNotifications = async (req: Request, res: Response) => {
    const me = req.user!._id;
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Number(req.query.limit) || 10, 50);

    const filter: Record<string, unknown> = { recipient_id: me };
    if (req.query.unseen === "true") filter.is_seen = false;

    const [notifications, unseenCount] = await Promise.all([
      NotificationModel.find(filter)
        .sort({ created_at: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate("sender_id", "fName lName profileImage"),
      NotificationModel.countDocuments({ recipient_id: me, is_seen: false }),
    ]);

    return res
      .status(200)
      .json({ message: "Done", data: { page, limit, unseenCount, notifications } });
  };

  
  markAsSeen = async (req: Request, res: Response) => {
    const notification = await NotificationModel.findOneAndUpdate(
      { notification_id: req.params.notification_id as string, recipient_id: req.user!._id },
      { is_seen: true },
      { new: true }
    );
    if (!notification) throw new AppError("Notification not found", 404);

    return res.status(200).json({ message: "Marked as seen", data: { notification } });
  };

 
  markAllAsSeen = async (req: Request, res: Response) => {
    const { modifiedCount } = await NotificationModel.updateMany(
      { recipient_id: req.user!._id, is_seen: false },
      { is_seen: true }
    );

    return res.status(200).json({ message: "All marked as seen", data: { modifiedCount } });
  };


   deleteNotification = async (req: Request, res: Response) => {
    const { matchedCount } = await NotificationModel.updateOne(
      {
        notification_id: req.params.notification_id as string,
        recipient_id: req.user!._id,
      },
      { deletedAt: new Date() }
    );
    if (!matchedCount) throw new AppError("Notification not found", 404);

    return res.status(200).json({ message: "Notification deleted" });
  };
}

export default new NotificationService();