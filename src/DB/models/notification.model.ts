
import mongoose, { Types, Model, HydratedDocument } from "mongoose";
import { randomUUID } from "node:crypto";
import { NotificationTypeEnum,NotificationTargetEnum,} from "../../common/enum/notification.enum";
import { softDeletePlugin, type SoftDeletable } from "../plugins/softDelete.plugin";

export interface INotification extends SoftDeletable {
  notification_id: string;
  recipient_id: Types.ObjectId;
  sender_id: Types.ObjectId;
  type: NotificationTypeEnum;
  target_id: Types.ObjectId;
  target_model: NotificationTargetEnum;
  is_seen: boolean;
  created_at: Date;
}

 export type NotificationDocument = HydratedDocument<INotification>;

 const notificationSchema = new mongoose.Schema<INotification>(
   {
    notification_id: { type: String, default: () => randomUUID(), unique: true },
    recipient_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    sender_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: Object.values(NotificationTypeEnum), required: true },
    target_id: { type: mongoose.Schema.Types.ObjectId, refPath: "target_model", required: true, index: true },
    target_model: { type: String, enum: Object.values(NotificationTargetEnum), required: true },
    is_seen: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: "created_at", updatedAt: false } }
 );

 notificationSchema.plugin(softDeletePlugin);
 notificationSchema.index({ recipient_id: 1, is_seen: 1, created_at: -1 });

 export const NotificationModel = (mongoose.models.Notification as Model<INotification>) ||mongoose.model<INotification>("Notification", notificationSchema);