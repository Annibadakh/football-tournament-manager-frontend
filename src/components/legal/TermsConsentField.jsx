import { Link } from "react-router-dom";
import Checkbox from "@/components/ui/Checkbox";
import { ROUTES } from "@/constants/routes.constants";

// "I agree" checkbox for sign-up and account setup; the pages open in a new tab so the form stays
const LegalLink = ({ to, children }) => (
  <Link
    to={to}
    target="_blank"
    rel="noreferrer"
    className="font-semibold text-link hover:underline"
  >
    {children}
  </Link>
);

const TermsConsentField = ({ checked, onChange, error }) => (
  <Checkbox
    name="acceptTerms"
    checked={checked}
    onChange={onChange}
    error={error}
    label={
      <>
        I agree to the <LegalLink to={ROUTES.TERMS}>Terms of use</LegalLink> and the{" "}
        <LegalLink to={ROUTES.PRIVACY}>Privacy policy</LegalLink>
      </>
    }
  />
);

export default TermsConsentField;
