

import * as z from "zod";

export const listNotificationsSchema = {
  query: z.strictObject({
    page: z.string().regex(/^\d+$/).optional(),
    limit: z.string().regex(/^\d+$/).optional(),
    unseen: z.enum(["true", "false"]).optional(),
  }),
};

export const notificationIdSchema = {
  params: z.strictObject({ notification_id: z.uuid() }),
};