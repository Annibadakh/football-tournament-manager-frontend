import { Link } from "react-router-dom";

// A CMS item's link: Maidaan pages stay in the app, other websites open in a new tab
const CmsLink = ({ link, className, children, ...rest }) => {
  if (!link?.href) return <div className={className}>{children}</div>;
  if (!link.isExternal)
    return (
      <Link to={link.href} className={className} {...rest}>
        {children}
      </Link>
    );
  return (
    <a href={link.href} target="_blank" rel="noopener noreferrer" className={className} {...rest}>
      {children}
    </a>
  );
};

export default CmsLink;
