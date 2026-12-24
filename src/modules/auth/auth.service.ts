
import type { Request, Response } from "express";
import { hash, compare } from "bcrypt";
import { OAuth2Client } from "google-auth-library";
import { UserModel } from "../../DB/models/user.model";
import { TokenModel } from "../../DB/models/token.model";
import { ProviderEnum } from "../../common/enum/user.enum";
import { sendEmail } from "../../common/service/sendEmail";
import { generateOtp } from "../../common/utils/otp";
import { generateTokens, verifyRefreshToken } from "../../common/utils/token";
import { AppError } from "../../common/utils/globalErrorHandling";
import { GOOGLE_CLIENT_ID } from "../../config/config.service";

const OTP_TTL = 10 * 60 * 1000; 

class AuthService {
  signUp = async (req: Request, res: Response) => {
    const { cPassword, ...data } = req.body;

    if (await UserModel.findOne({ email: data.email })) {
      throw new AppError("Email already exists", 409);
    }

    const otp = generateOtp();

    const user = await UserModel.create({
      ...data,
      emailOtp: {
        code: await hash(otp, 10),
        expiresAt: new Date(Date.now() + OTP_TTL),
      },
    });

    await sendEmail({
      to: data.email,
      subject: "Confirm your email",
      html: `<h2>Your verification code: ${otp}</h2><p>Valid for 10 minutes.</p>`,
    });

    return res
      .status(201)
      .json({ message: "Done, check your email", data: { _id: user._id } });
  };

  confirmEmail = async (req: Request, res: Response) => {
    const { email, otp } = req.body;

    const user = await UserModel.findOne({ email, isConfirmed: false });
    if (!user || !user.emailOtp) {
      throw new AppError("User not found or already confirmed", 404);
    }

    if (user.emailOtp.expiresAt < new Date()) throw new AppError("OTP expired", 400);
    if (!(await compare(otp, user.emailOtp.code))) throw new AppError("Invalid OTP", 400);

    await UserModel.updateOne(
      { _id: user._id },
      { isConfirmed: true, $unset: { emailOtp: 1 } }
    );

    return res.status(200).json({ message: "Email confirmed" });
  };

  login = async (req: Request, res: Response) => {
    const { email, password } = req.body;

    const user = await UserModel.findOne({ email, provider: ProviderEnum.system });

    if (!user || !user.password || !(await compare(password, user.password))) {
      throw new AppError("Invalid email or password", 401);
    }
    if (!user.isConfirmed) {
      throw new AppError("Please confirm your email first", 403);
    }

    const tokens = await generateTokens(user);
    return res.status(200).json({ message: "Done", data: tokens });
  };

  loginWithGoogle = async (req: Request, res: Response) => {
    const { idToken } = req.body;
    const client = new OAuth2Client(GOOGLE_CLIENT_ID);

    let payload;
    try {
      const ticket = await client.verifyIdToken({
        idToken,
        audience: GOOGLE_CLIENT_ID,
      });
      payload = ticket.getPayload();
    } catch {
      throw new AppError("Invalid Google token", 401);
    }

    if (!payload?.email || !payload.email_verified) {
      throw new AppError("Google email is not verified", 401);
    }

    let user = await UserModel.findOne({ email: payload.email });

    
    if (user && user.provider !== ProviderEnum.google) {
      throw new AppError("Email already registered, please login with password", 409);
    }

    if (!user) {
      const fix = (name?: string) => {
        const n = (name || "").trim().slice(0, 20);
        return n.length >= 3 ? n : "User";
      };

      user = await UserModel.create({
        fName: fix(payload.given_name),
        lName: fix(payload.family_name),
        email: payload.email,
        provider: ProviderEnum.google,
        isConfirmed: true,
        profileImage: payload.picture,
      });
    }

    const tokens = await generateTokens(user);
    return res.status(200).json({ message: "Done", data: tokens });
  };

  refreshToken = async (req: Request, res: Response) => {
    const { refreshToken } = req.body;

    let decoded;
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch {
      throw new AppError("Invalid or expired refresh token", 401);
    }

    const { deletedCount } = await TokenModel.deleteOne({ jti: decoded.jti });
    if (!deletedCount) throw new AppError("Token revoked, please login again", 401);

    const user = await UserModel.findById(decoded.sub);
    if (!user) throw new AppError("User not found", 401);

    const tokens = await generateTokens(user);
    return res.status(200).json({ message: "Done", data: tokens });
  };

  logout = async (req: Request, res: Response) => {
    await TokenModel.deleteOne({ jti: req.jti });
    return res.status(200).json({ message: "Logged out" });
  };

  logoutAll = async (req: Request, res: Response) => {
    await TokenModel.deleteMany({ userId: req.user!._id });
    return res.status(200).json({ message: "Logged out from all devices" });
  };

  forgotPassword = async (req: Request, res: Response) => {
    const { email } = req.body;

    const user = await UserModel.findOne({
      email,
      provider: ProviderEnum.system,
      isConfirmed: true,
    });

    if (user) {
      const otp = generateOtp();
      user.resetOtp = {
        code: await hash(otp, 10),
        expiresAt: new Date(Date.now() + OTP_TTL),
      };
      await user.save();

      await sendEmail({
        to: email,
        subject: "Reset your password",
        html: `<h2>Your reset code: ${otp}</h2><p>Valid for 10 minutes.</p>`,
      });
    }

    return res.status(200).json({ message: "If the email exists, a code was sent" });
  };

  resetPassword = async (req: Request, res: Response) => {
    const { email, otp, password } = req.body;

    const user = await UserModel.findOne({ email, provider: ProviderEnum.system });
    if (!user || !user.resetOtp) throw new AppError("Invalid or expired code", 400);

    if (user.resetOtp.expiresAt < new Date()) throw new AppError("Invalid or expired code", 400);
    if (!(await compare(otp, user.resetOtp.code))) throw new AppError("Invalid or expired code", 400);

    user.password = password; 
    user.resetOtp = undefined;
    await user.save();

    await TokenModel.deleteMany({ userId: user._id });

    return res.status(200).json({ message: "Password updated, please login again" });
  };
}

export default new AuthService();