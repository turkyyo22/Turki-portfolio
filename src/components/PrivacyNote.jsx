import Link from "next/link";

/**
 * One line about what happens to the text a visitor is about to send, with a link to the privacy page.
 * The link opens in a new tab, so a half-written message or an open chat is not lost.
 */
export default function PrivacyNote({ lang, copy, className = "text-center" }) {
  return (
    <p className={`text-xs leading-relaxed text-muted ${className}`}>
      {copy.text}{" "}
      <Link
        href={`/${lang}/privacy`}
        target="_blank"
        rel="noopener"
        className="whitespace-nowrap font-semibold text-cyan underline underline-offset-4 transition-colors hover:text-white"
      >
        {copy.link}
        <span className="sr-only"> {copy.newTab}</span>
      </Link>
    </p>
  );
}
