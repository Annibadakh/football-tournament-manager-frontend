import LegalPage from "@/pages/public/legal/LegalPage";
import { TERMS_SECTIONS, TERMS_SUMMARY } from "@/pages/public/legal/termsContent";
import { ROUTES } from "@/constants/routes.constants";

const TermsPage = () => (
  <LegalPage
    title="Terms of use"
    summary={TERMS_SUMMARY}
    sections={TERMS_SECTIONS}
    otherPage={{ to: ROUTES.PRIVACY, label: "Privacy policy" }}
  />
);

export default TermsPage;
