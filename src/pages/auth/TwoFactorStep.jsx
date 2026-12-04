import { useState } from "react";
import { KeyRound, ShieldCheck } from "lucide-react";
import AuthCard from "@/components/layout/AuthCard";
import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import FormInput from "@/components/ui/FormInput";
import useCountdown from "@/hooks/useCountdown";
import useForm from "@/hooks/useForm";
import { USER_RULES } from "@/constants/user.constants";
import * as authService from "@/services/auth.service";
import { twoFactorSchema } from "@/validations/auth.schema";

/**
 * Second sign-in step for superadmins, admins and organizers: the 6-digit code emailed after the
 * password. The code was just sent, so resend starts on cooldown.
 */
const TwoFactorStep = ({ challenge, onSignedIn, onCancel }) => {
  const { secondsLeft, restart } = useCountdown(USER_RULES.OTP_RESEND_SECONDS);
  const [isResending, setIsResending] = useState(false);
  const { values, errors, isSubmitting, handleChange, handleSubmit } = useForm(
    { otp: "", rememberDevice: false },
    twoFactorSchema,
  );

  const onSubmit = handleSubmit(async ({ otp, rememberDevice }) => {
    const res = await authService.completeTwoFactor({
      challengeToken: challenge.challengeToken,
      otp,
      rememberDevice,
    });
    if (res.ok) onSignedIn(res.data);
    // The challenge lasts 10 minutes: once it's gone, start again from the password
    else if (res.status === 401) onCancel();
    return res;
  });

  const handleResend = async () => {
    setIsResending(true);
    const res = await authService.resendTwoFactorCode(challenge.challengeToken);
    setIsResending(false);
    if (res.ok) restart(USER_RULES.OTP_RESEND_SECONDS);
    else if (res.status === 401) onCancel();
  };

  return (
    <AuthCard
      title="Check your email"
      description={`We sent a ${USER_RULES.OTP_LENGTH}-digit sign-in code to ${challenge.maskedEmail}. It's valid for 10 minutes.`}
      footer={
        <button
          type="button"
          onClick={onCancel}
          className="font-semibold text-link hover:underline"
        >
          Use a different account
        </button>
      }
    >
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <FormInput
          name="otp"
          label="Sign-in code"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={USER_RULES.OTP_LENGTH}
          required
          autoFocus
          value={values.otp}
          onChange={(name, value) => handleChange(name, value.replace(/\D/g, ""))}
          error={errors.otp}
          startIcon={<KeyRound className="size-4" />}
          className="[&_input]:tracking-[0.4em]"
        />
        <Checkbox
          name="rememberDevice"
          checked={values.rememberDevice}
          onChange={handleChange}
          label="Remember this device for 30 days (skip the code here). Don't tick this on a shared computer."
        />
        <Button
          type="submit"
          size="lg"
          fullWidth
          loading={isSubmitting}
          startIcon={<ShieldCheck className="size-4" />}
        >
          Verify and sign in
        </Button>
        <Button
          variant="ghost"
          onClick={handleResend}
          loading={isResending}
          disabled={secondsLeft > 0}
        >
          {secondsLeft > 0 ? `Resend code in ${secondsLeft}s` : "Resend code"}
        </Button>
      </form>
    </AuthCard>
  );
};

export default TwoFactorStep;
