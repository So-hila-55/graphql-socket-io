

import nodemailer from "nodemailer";
import Mail from "nodemailer/lib/mailer";
import { EMAIL, EMAIL_PASS } from "../../config/config.service";

export const sendEmail = async (data: Mail.Options) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user: EMAIL, pass: EMAIL_PASS },
  });

  return transporter.sendMail({
    from: `"Social App" <${EMAIL}>`,
    ...data,
  });
};