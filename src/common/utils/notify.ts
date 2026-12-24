
import type { Types } from "mongoose";
import { NotificationModel } from "../../DB/models/notification.model";
import { NotificationTypeEnum,NotificationTargetEnum,} from "../enum/notification.enum";

interface NotifyInput {
  recipient: Types.ObjectId;
  sender: Types.ObjectId;
  type: NotificationTypeEnum;
  target: Types.ObjectId;
  targetModel: NotificationTargetEnum;
}

export const notify = async ({ recipient, sender, type, target, targetModel }: NotifyInput) => {
  if (recipient.equals(sender))
     return; 

  try {
    await NotificationModel.create({
      recipient_id: recipient,
      sender_id: sender,
      type,
      target_id: target,
      target_model: targetModel,
    });
  } catch (err) {
   
    console.error("Failed to create notification:", err);
  }
};