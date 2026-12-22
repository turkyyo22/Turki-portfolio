import CaseStudyPage from "@/components/caseStudy/CaseStudyPage";
import { CaseSection } from "@/components/caseStudy/motionKit";
import AuditList from "@/components/caseStudy/portfolio/AuditList";
import BaseLayers from "@/components/caseStudy/portfolio/BaseLayers";
import GateRun from "@/components/caseStudy/portfolio/GateRun";
import PortfolioHero from "@/components/caseStudy/portfolio/PortfolioHero";
import PromptLab from "@/components/caseStudy/portfolio/PromptLab";
import SentBack from "@/components/caseStudy/portfolio/SentBack";
import TwoViews from "@/components/caseStudy/portfolio/TwoViews";
import VersionStory from "@/components/caseStudy/portfolio/VersionStory";
import WhoWrote from "@/components/caseStudy/portfolio/WhoWrote";
import { getDictionary } from "@/get-dictionary";
import { caseStudyMetadata, getCaseStudyCopy } from "@/lib/caseStudies/content";

const SLUG = "portfolio";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return caseStudyMetadata(lang, SLUG);
}

/** This site's own case study: a plain page that turns into it, its versions, its dashboard, and how the AI tools were kept in check. */
export default async function PortfolioCaseStudy({ params }) {
  const { lang } = await params;
  const [dict, copy] = await Promise.all([getDictionary(lang), getCaseStudyCopy(SLUG, lang)]);
  const isRtl = lang === "ar";
  const { versions, base, views, prompts, gates, review, share, next } = copy;

  return (
    <CaseStudyPage lang={lang} slug={SLUG} copy={copy} dict={dict}>
      <PortfolioHero copy={copy.hero} lang={lang} />

      <CaseSection id="versions" eyebrow={versions.eyebrow} title={versions.title} lead={versions.lead}>
        <VersionStory copy={versions} lang={lang} />
      </CaseSection>

      <CaseSection id="base" eyebrow={base.eyebrow} title={base.title} lead={base.lead}>
        <BaseLayers copy={base} />
      </CaseSection>

      <CaseSection id="views" eyebrow={views.eyebrow} title={views.title} lead={views.lead}>
        <TwoViews copy={views} lang={lang} />
      </CaseSection>

      <CaseSection id="prompts" eyebrow={prompts.eyebrow} title={prompts.title} lead={prompts.lead}>
        <PromptLab copy={prompts} isRtl={isRtl} />
      </CaseSection>

      <CaseSection id="gates" eyebrow={gates.eyebrow} title={gates.title} lead={gates.lead}>
        <GateRun copy={gates} />
      </CaseSection>

      <CaseSection id="review" eyebrow={review.eyebrow} title={review.title} lead={review.lead}>
        <SentBack copy={review} lang={lang} />
      </CaseSection>

      <CaseSection id="share" eyebrow={share.eyebrow} title={share.title} lead={share.lead}>
        <WhoWrote copy={share} />
      </CaseSection>

      <CaseSection id="next" eyebrow={next.eyebrow} title={next.title} lead={next.lead}>
        <AuditList copy={next} />
      </CaseSection>
    </CaseStudyPage>
  );
}
