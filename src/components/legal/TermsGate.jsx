import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { FileCheck2 } from "lucide-react";
import Logo from "@/components/layout/Logo";
import Button from "@/components/ui/Button";
import { ROUTES } from "@/constants/routes.constants";
import { TERMS_UPDATED_ON, TERMS_VERSION } from "@/constants/user.constants";
import { acceptTerms } from "@/services/me.service";
import { endSession } from "@/services/session";
import { setUser } from "@/store/slices/authSlice";

// Shown instead of the dashboard until the signed-in person accepts the current terms
const TermsGate = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [isAccepting, setIsAccepting] = useState(false);

  const handleAccept = async () => {
    setIsAccepting(true);
    const res = await acceptTerms(TERMS_VERSION);
    setIsAccepting(false);
    if (res.ok) dispatch(setUser(res.data));
  };

  const handleLogout = async () => {
    await endSession();
    navigate(ROUTES.HOME, { replace: true });
  };

  return (
    <div className="flex min-h-dvh items-start justify-center bg-page px-4 py-10 sm:items-center">
      <div className="flex w-full max-w-md flex-col gap-6 rounded-2xl border border-line bg-surface p-6 shadow-sm">
        <Logo size="sm" />
        <div className="flex flex-col gap-2">
          <span className="flex size-11 items-center justify-center rounded-full bg-brand-50 text-brand-600 dark:bg-brand-900 dark:text-brand-300">
            <FileCheck2 className="size-5" aria-hidden="true" />
          </span>
          <h1 className="text-2xl text-fg">We&apos;ve updated our terms</h1>
          <p className="text-sm text-fg-muted">
            Please read the{" "}
            <Link
              to={ROUTES.TERMS}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-link hover:underline"
            >
              Terms of use
            </Link>{" "}
            and{" "}
            <Link
              to={ROUTES.PRIVACY}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-link hover:underline"
            >
              Privacy policy
            </Link>{" "}
            (updated {TERMS_UPDATED_ON}). They explain what we collect, why, and the choices you
            have, including deleting your account.
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <Button size="lg" fullWidth loading={isAccepting} onClick={handleAccept}>
            I agree, continue
          </Button>
          <Button variant="ghost" fullWidth onClick={handleLogout} disabled={isAccepting}>
            Log out
          </Button>
        </div>
      </div>
    </div>
  );
};

export default TermsGate;
