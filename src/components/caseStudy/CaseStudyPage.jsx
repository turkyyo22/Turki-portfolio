import AssistantWidget from "@/components/assistant/AssistantWidget";
import Footer from "@/components/Footer";
import MouseSpotlight from "@/components/MouseSpotlight";
import NetworkBackground from "@/components/NetworkBackground";
import ScrollToTop from "@/components/ScrollToTop";
import CaseStudyEnd from "./CaseStudyEnd";
import CaseStudyNav from "./CaseStudyNav";

/**
 * What every case-study page shares: its bar, background, closing section, footer and the assistant.
 * `greeting` is false on a page where the assistant is already on stage.
 */
export default function CaseStudyPage({ lang, slug, copy, dict, greeting = true, children }) {
  return (
    // "clip" rather than "hidden": parts of the pages stick while the page scrolls.
    <div className="relative min-h-screen overflow-x-clip">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-cyan focus:px-4 focus:py-2 focus:font-bold focus:text-[#050a15]"
      >
        {dict.a11y.skipToContent}
      </a>
      <NetworkBackground />
      {/* "case-chrome" is hidden while a page shows itself as a plain one (see globals.css). */}
      <div className="case-chrome">
        <CaseStudyNav lang={lang} slug={slug} copy={copy.nav} accentDict={dict.nav.accent} />
      </div>

      <main id="main" tabIndex={-1} className="relative z-10 mx-auto w-full max-w-6xl px-4 outline-none sm:px-8">
        {children}
        <CaseStudyEnd copy={copy.end} lang={lang} slug={slug} />
      </main>

      <Footer dict={dict.footer} lang={lang} />
      <div className="case-chrome">
        <MouseSpotlight />
        <AssistantWidget lang={lang} dict={{ ...dict.assistant, suggestions: copy.end.questions }} greeting={greeting} />
        <ScrollToTop label={dict.nav.home} />
      </div>
    </div>
  );
}
