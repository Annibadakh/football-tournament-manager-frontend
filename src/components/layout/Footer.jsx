import { Link } from "react-router-dom";
import InstallAppButton from "@/components/layout/InstallAppButton";
import { ROUTES } from "@/constants/routes.constants";
import { APP_NAME, SOCIAL_LINKS } from "@/constants/common.constants";

const Footer = () => (
  <footer className="border-t border-line bg-surface">
    <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-sm text-fg-muted">
      <p>
        © {new Date().getFullYear()} {APP_NAME}
      </p>
      <div className="flex flex-wrap gap-4">
        <InstallAppButton className="font-semibold text-link hover:underline" />
        <Link to={ROUTES.PRIVACY} className="hover:text-link">
          Privacy
        </Link>
        <Link to={ROUTES.TERMS} className="hover:text-link">
          Terms
        </Link>
        <a
          href={SOCIAL_LINKS.INSTAGRAM}
          target="_blank"
          rel="noreferrer"
          className="hover:text-link"
        >
          Instagram
        </a>
        <a href={SOCIAL_LINKS.YOUTUBE} target="_blank" rel="noreferrer" className="hover:text-link">
          YouTube
        </a>
      </div>
    </div>
  </footer>
);

export default Footer;
