import {
  acceptInviteSchema,
  signupSchema,
  twoFactorSchema,
  verifyAccountSchema,
} from "@/validations/auth.schema";
import { validateWithSchema } from "@/utils/form";

describe("auth schemas", () => {
  it("requires matching passwords on sign-up", () => {
    const result = validateWithSchema(signupSchema, {
      fullName: "Aniket B",
      email: "A@B.com",
      password: "Pass1234",
      confirmPassword: "Pass12345",
      acceptTerms: true,
    });
    expect(result.errors).toEqual({ confirmPassword: "Passwords don't match" });
  });

  it("accepts a 6-digit code and a 10-digit Indian mobile", () => {
    expect(
      validateWithSchema(verifyAccountSchema, { otp: "123456", phone: "9876543210" }).isValid,
    ).toBe(true);
    expect(
      validateWithSchema(verifyAccountSchema, { otp: "12345", phone: "1234567890" }).errors,
    ).toEqual({
      otp: "Enter the 6-digit code",
      phone: "Enter a valid 10-digit mobile number",
    });
  });

  it("requires the terms checkbox on sign-up and account setup", () => {
    const signup = {
      fullName: "Aniket B",
      email: "a@b.com",
      password: "Pass1234",
      confirmPassword: "Pass1234",
    };
    const message = "Please accept the terms and privacy policy to continue";
    expect(validateWithSchema(signupSchema, { ...signup, acceptTerms: false }).errors).toEqual({
      acceptTerms: message,
    });
    expect(validateWithSchema(signupSchema, { ...signup, acceptTerms: true }).isValid).toBe(true);
    expect(
      validateWithSchema(acceptInviteSchema, {
        fullName: "Guest Player",
        password: "Pass1234",
        confirmPassword: "Pass1234",
        phone: "9876543210",
        acceptTerms: false,
      }).errors,
    ).toEqual({ acceptTerms: message });
  });

  it("checks the 2-step sign-in code", () => {
    expect(
      validateWithSchema(twoFactorSchema, { otp: "123456", rememberDevice: true }).isValid,
    ).toBe(true);
    expect(
      validateWithSchema(twoFactorSchema, { otp: "12a", rememberDevice: false }).errors,
    ).toEqual({
      otp: "Enter the 6-digit code",
    });
  });
});
