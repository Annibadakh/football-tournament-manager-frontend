import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Lock, LogIn, Mail } from "lucide-react";
import { toast } from "sonner";
import AuthCard from "@/components/layout/AuthCard";
import Button from "@/components/ui/Button";
import FormInput from "@/components/ui/FormInput";
import useForm from "@/hooks/useForm";
import { ROUTES } from "@/constants/routes.constants";
import { ACCOUNT_STATUS } from "@/constants/user.constants";
import { ERROR_CODES } from "@/constants/common.constants";
import TwoFactorStep from "@/pages/auth/TwoFactorStep";
import * as authService from "@/services/auth.service";
import { startSession } from "@/services/session";
import { loginSchema } from "@/validations/auth.schema";

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { values, errors, isSubmitting, handleChange, handleSubmit } = useForm(
    { email: "", password: "" },
    loginSchema,
  );

  // Admin roles get a challenge instead of a session: the emailed code finishes the sign-in
  const [challenge, setChallenge] = useState(null);
  const [lockedMessage, setLockedMessage] = useState("");

  const finishSignIn = (session) => {
    startSession(session);
    // Unverified accounts finish verification first; others return to where they were headed
    const isVerified = session.user.accountStatus === ACCOUNT_STATUS.VERIFIED;
    navigate(
      isVerified ? (location.state?.from?.pathname ?? ROUTES.DASHBOARD) : ROUTES.VERIFY_ACCOUNT,
      { replace: true },
    );
  };

  const onSubmit = handleSubmit(async (data) => {
    setLockedMessage("");
    const res = await authService.login(data, { successToast: false, errorToast: false });
    if (!res.ok) {
      // A lock is shown on the form (with the way out); other errors as the usual toast
      if (res.code === ERROR_CODES.ACCOUNT_LOCKED) setLockedMessage(res.message);
      else toast.error(res.message);
      return res;
    }
    if (res.data.twoFactorRequired) setChallenge(res.data);
    else finishSignIn(res.data);
    return res;
  });

  if (challenge) {
    return (
      <TwoFactorStep
        challenge={challenge}
        onSignedIn={finishSignIn}
        onCancel={() => setChallenge(null)}
      />
    );
  }

  return (
    <AuthCard
      title="Welcome back"
      description="Log in to manage your tournaments, teams and profile."
      footer={
        <>
          New to Maidaan?{" "}
          <Link to={ROUTES.SIGNUP} className="font-semibold text-link hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        {lockedMessage && (
          <div
            role="alert"
            className="flex gap-3 rounded-lg border border-danger/40 bg-red-50 p-3 text-sm text-danger dark:bg-red-950 dark:text-red-300"
          >
            <Lock className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <div className="flex flex-col gap-1">
              <p>{lockedMessage}</p>
              <Link to={ROUTES.FORGOT_PASSWORD} className="self-start font-semibold underline">
                Reset my password
              </Link>
            </div>
          </div>
        )}
        <FormInput
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
          required
          value={values.email}
          onChange={handleChange}
          error={errors.email}
          startIcon={<Mail className="size-4" />}
        />
        <FormInput
          name="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          required
          value={values.password}
          onChange={handleChange}
          error={errors.password}
        />
        <Link
          to={ROUTES.FORGOT_PASSWORD}
          className="self-end text-sm font-semibold text-link hover:underline"
        >
          Forgot password?
        </Link>
        <Button
          type="submit"
          size="lg"
          fullWidth
          loading={isSubmitting}
          startIcon={<LogIn className="size-4" />}
        >
          Log in
        </Button>
      </form>
    </AuthCard>
  );
};

export default LoginPage;
