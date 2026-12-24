

import express from "express";
import type { Request, Response, NextFunction } from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { PORT } from "./config/config.service";
import authRouter from "./modules/auth/auth.controller";
import userRouter from "./modules/user/user.controller";
import postRouter from "./modules/post/post.controller";
import commentRouter from "./modules/comment/comment.controller";
import { globalErrorHandling } from "./common/utils/globalErrorHandling";
import { connectionDB } from "./DB/connectionDB";
import notificationRouter from "./modules/notification/notification.controller";
import { createHandler } from "graphql-http/lib/use/express";
import { schema_gql } from "./modules/graphql/graphql.fields";
import type { GqlContext } from "./modules/graphql/graphql.context";



const app = express();
const port = PORT;

const limiter = rateLimit({
  windowMs: 60 * 5 * 1000,
  limit: process.env.NODE_ENV === "production" ? 20 : 1000,
  message: {
    success: false,
    message: "Too Many Request",
  },
});

export const bootstrap = async () => {
  await connectionDB();

  app.use(express.json(), cors(), helmet(), limiter);

  app.get("/", (req: Request, res: Response, next: NextFunction) => {
    res.status(200).json({ message: "hello on my app" });
  });

    app.use("/auth", authRouter);
  app.use("/user", userRouter);
  app.use("/post", postRouter);
  app.use("/comment", commentRouter);
  app.use("/notification", notificationRouter);
  app.all(
    "/graphql",
    createHandler({
      schema: schema_gql,
      context: (req): GqlContext => ({
        authorization: req.raw.headers.authorization,
      }),
    })
  );

  app.use("{/*demo}", (req: Request, res: Response, next: NextFunction) => {
    res.status(404).json({
      message: `Url:${req.originalUrl} with method:${req.method} not found`,
    });
  });

  app.use(globalErrorHandling);

  app.listen(port, () => console.log(`Example app listening on port ${port}!`));
};

