import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ROUTES } from "@/constants/routes.constants";
import { TERMS_UPDATED_ON } from "@/constants/user.constants";

// Text with **bold** runs, so the content files stay plain strings
const RichText = ({ text }) =>
  text.split(/(\*\*[^*]+\*\*)/g).map((part, index) =>
    part.startsWith("**") ? (
      <strong key={index} className="font-semibold text-fg">
        {part.slice(2, -2)}
      </strong>
    ) : (
      part
    ),
  );

const Block = ({ block }) => {
  if (Array.isArray(block)) {
    return (
      <ul className="ml-5 list-disc space-y-1.5">
        {block.map((item) => (
          <li key={item}>
            <RichText text={item} />
          </li>
        ))}
      </ul>
    );
  }
  if (block.table) {
    return (
      <div className="overflow-x-auto rounded-lg border border-line">
        <table className="w-full min-w-[28rem] text-left text-sm">
          <thead className="bg-ink-50 text-fg dark:bg-ink-800">
            <tr>
              {block.table.head.map((cell) => (
                <th key={cell} className="px-3 py-2 font-semibold">
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.table.rows.map((row) => (
              <tr key={row[0]} className="border-t border-line">
                {row.map((cell) => (
                  <td key={cell} className="px-3 py-2 align-top">
                    <RichText text={cell} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  return (
    <p>
      <RichText text={block} />
    </p>
  );
};

/** Privacy policy / terms: title, date, a short summary, then numbered sections. */
const LegalPage = ({ title, summary, sections, otherPage }) => {
  useEffect(() => {
    document.title = `${title} · Maidaan`;
  }, [title]);

  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-8 px-4 py-10">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl text-fg sm:text-4xl">{title}</h1>
        <p className="text-sm text-fg-muted">Last updated {TERMS_UPDATED_ON}</p>
        <div className="mt-2 rounded-xl border border-brand-200 bg-brand-50 p-4 text-sm text-brand-900 dark:border-brand-800 dark:bg-brand-950 dark:text-brand-100">
          <Block block={summary} />
        </div>
      </header>
      {sections.map((section, index) => (
        <section
          key={section.heading}
          className="flex flex-col gap-3 text-sm leading-relaxed text-fg-muted"
        >
          <h2 className="text-xl text-fg">
            {index + 1}. {section.heading}
          </h2>
          {section.body.map((block, blockIndex) => (
            <Block key={blockIndex} block={block} />
          ))}
        </section>
      ))}
      <footer className="border-t border-line pt-6 text-sm text-fg-muted">
        See also our{" "}
        <Link to={otherPage.to} className="font-semibold text-link hover:underline">
          {otherPage.label}
        </Link>
        .{" "}
        <Link to={ROUTES.HOME} className="font-semibold text-link hover:underline">
          Back to Maidaan
        </Link>
      </footer>
    </article>
  );
};

export default LegalPage;
