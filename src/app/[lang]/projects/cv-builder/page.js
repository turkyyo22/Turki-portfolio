import CaseStudyPage from "@/components/caseStudy/CaseStudyPage";
import { CaseSection } from "@/components/caseStudy/motionKit";
import ArabicPdf from "@/components/caseStudy/sevenSeconds/ArabicPdf";
import EngineRun from "@/components/caseStudy/sevenSeconds/EngineRun";
import FactCheck from "@/components/caseStudy/sevenSeconds/FactCheck";
import HomeLook from "@/components/caseStudy/sevenSeconds/HomeLook";
import Locks from "@/components/caseStudy/sevenSeconds/Locks";
import ProductPath from "@/components/caseStudy/sevenSeconds/ProductPath";
import RoleRules from "@/components/caseStudy/sevenSeconds/RoleRules";
import SevenHero from "@/components/caseStudy/sevenSeconds/SevenHero";
import SevenSecondTest from "@/components/caseStudy/sevenSeconds/SevenSecondTest";
import StatusBoard from "@/components/caseStudy/sevenSeconds/StatusBoard";
import { getDictionary } from "@/get-dictionary";
import { caseStudyMetadata, getCaseStudyCopy } from "@/lib/caseStudies/content";

const SLUG = "cv-builder";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return caseStudyMetadata(lang, SLUG);
}

/** Seven Seconds: the recruiter's seven seconds, the product step by step, and how it keeps a CV honest. */
export default async function SevenSecondsCaseStudy({ params }) {
  const { lang } = await params;
  const [dict, copy] = await Promise.all([getDictionary(lang), getCaseStudyCopy(SLUG, lang)]);
  const isRtl = lang === "ar";
  const { test, path, facts, arabic, engine, locks, look, role, status } = copy;

  return (
    <CaseStudyPage lang={lang} slug={SLUG} copy={copy} dict={dict}>
      <SevenHero copy={copy.hero} isRtl={isRtl} />

      <CaseSection id="test" eyebrow={test.eyebrow} title={test.title} lead={test.lead}>
        <SevenSecondTest copy={test} isRtl={isRtl} />
      </CaseSection>

      <CaseSection id="path" eyebrow={path.eyebrow} title={path.title} lead={path.lead}>
        <ProductPath copy={path} lang={lang} />
      </CaseSection>

      <CaseSection id="facts" eyebrow={facts.eyebrow} title={facts.title} lead={facts.lead}>
        <FactCheck copy={facts} />
      </CaseSection>

      <CaseSection id="arabic" eyebrow={arabic.eyebrow} title={arabic.title} lead={arabic.lead}>
        <ArabicPdf copy={arabic} lang={lang} />
      </CaseSection>

      <CaseSection id="engine" eyebrow={engine.eyebrow} title={engine.title} lead={engine.lead}>
        <EngineRun copy={engine} isRtl={isRtl} />
      </CaseSection>

      <CaseSection id="locks" eyebrow={locks.eyebrow} title={locks.title} lead={locks.lead}>
        <Locks copy={locks} />
      </CaseSection>

      <CaseSection id="look" eyebrow={look.eyebrow} title={look.title} lead={look.lead}>
        <HomeLook copy={look} lang={lang} />
      </CaseSection>

      <CaseSection id="role" eyebrow={role.eyebrow} title={role.title} lead={role.lead}>
        <RoleRules copy={role} decisionsLabel={status.counts.decisions} />
      </CaseSection>

      <CaseSection id="status" eyebrow={status.eyebrow} title={status.title} lead={status.lead}>
        <StatusBoard copy={status} />
      </CaseSection>
    </CaseStudyPage>
  );
}
