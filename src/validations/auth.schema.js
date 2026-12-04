import { z } from "zod";
import {
  emailField,
  fullNameField,
  otpField,
  passwordField,
  phoneField,
  withPasswordConfirmation,
} from "@/validations/user.schema";

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Password is required"),
});

// The checkbox must be ticked: consent is recorded with the account
export const acceptTermsField = z.literal(true, {
  error: "Please accept the terms and privacy policy to continue",
});

export const signupSchema = withPasswordConfirmation(
  z.object({
    fullName: fullNameField,
    email: emailField,
    password: passwordField,
    acceptTerms: acceptTermsField,
  }),
);

export const twoFactorSchema = z.object({ otp: otpField, rememberDevice: z.boolean() });

export const verifyAccountSchema = z.object({ otp: otpField, phone: phoneField });

export const forgotPasswordSchema = z.object({ email: emailField });

export const resetPasswordSchema = withPasswordConfirmation(
  z.object({ otp: otpField, newPassword: passwordField }),
  "newPassword",
);

export const acceptInviteSchema = withPasswordConfirmation(
  z.object({
    fullName: fullNameField,
    password: passwordField,
    phone: phoneField,
    acceptTerms: acceptTermsField,
  }),
);
