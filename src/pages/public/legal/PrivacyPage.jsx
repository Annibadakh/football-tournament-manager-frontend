import LegalPage from "@/pages/public/legal/LegalPage";
import { PRIVACY_SECTIONS, PRIVACY_SUMMARY } from "@/pages/public/legal/privacyContent";
import { ROUTES } from "@/constants/routes.constants";

const PrivacyPage = () => (
  <LegalPage
    title="Privacy policy"
    summary={PRIVACY_SUMMARY}
    sections={PRIVACY_SECTIONS}
    otherPage={{ to: ROUTES.TERMS, label: "Terms of use" }}
  />
);

export default PrivacyPage;
