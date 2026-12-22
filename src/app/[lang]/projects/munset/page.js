import AppComparison from "@/components/caseStudy/AppComparison";
import CaseStudyPage from "@/components/caseStudy/CaseStudyPage";
import LayerSwap from "@/components/caseStudy/LayerSwap";
import MunsetHero from "@/components/caseStudy/MunsetHero";
import PeopleStory from "@/components/caseStudy/PeopleStory";
import ReportDiagrams from "@/components/caseStudy/ReportDiagrams";
import ResultSection from "@/components/caseStudy/ResultSection";
import RoleSection from "@/components/caseStudy/RoleSection";
import SessionToTasks, { SolutionSteps } from "@/components/caseStudy/SessionToTasks";
import SurveyCharts from "@/components/caseStudy/SurveyCharts";
import SystemFlow from "@/components/caseStudy/SystemFlow";
import { CaseSection, Reveal } from "@/components/caseStudy/motionKit";
import { getDictionary } from "@/get-dictionary";
import { caseStudyMetadata, getCaseStudyCopy } from "@/lib/caseStudies/content";

const SLUG = "munset";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return caseStudyMetadata(lang, SLUG);
}

/** The Munset case study: the graduation project told from the survey to the test results. */
export default async function MunsetCaseStudy({ params }) {
  const { lang } = await params;
  const [dict, copy] = await Promise.all([getDictionary(lang), getCaseStudyCopy(SLUG, lang)]);
  const isRtl = lang === "ar";
  const { problem, market, solution, system, role, diagrams, result } = copy;

  return (
    <CaseStudyPage lang={lang} slug={SLUG} copy={copy} dict={dict}>
      <MunsetHero copy={copy.hero} />

      <CaseSection id="problem" eyebrow={problem.eyebrow} title={problem.title}>
        <PeopleStory copy={problem} isRtl={isRtl} />
        <SurveyCharts copy={problem} isRtl={isRtl} />
        <Reveal>
          <p className="mt-6 max-w-3xl leading-relaxed text-muted">{problem.caveat}</p>
        </Reveal>
      </CaseSection>

      <CaseSection id="market" eyebrow={market.eyebrow} title={market.title} lead={market.lead}>
        <AppComparison copy={market} name={copy.hero.name} />
      </CaseSection>

      <CaseSection id="solution" eyebrow={solution.eyebrow} title={solution.title}>
        <SolutionSteps copy={solution} />
        <div className="mt-14">
          <SessionToTasks copy={solution} />
        </div>
        <Reveal className="mt-5 rounded-2xl border border-cyan/30 bg-cyan/[0.06] p-5 sm:p-7">
          <h3 className="text-lg font-bold text-white">{solution.decisionTitle}</h3>
          <p className="mt-2 max-w-3xl leading-relaxed text-white/80">{solution.decision}</p>
        </Reveal>
      </CaseSection>

      <CaseSection id="system" eyebrow={system.eyebrow} title={system.title}>
        <SystemFlow copy={system} isRtl={isRtl} />
        <LayerSwap copy={system} />
      </CaseSection>

      <CaseSection id="role" eyebrow={role.eyebrow} title={role.title} lead={role.lead}>
        <RoleSection copy={role} />
      </CaseSection>

      <CaseSection id="diagrams" eyebrow={diagrams.eyebrow} title={diagrams.title} lead={diagrams.lead}>
        <ReportDiagrams copy={diagrams} />
      </CaseSection>

      <CaseSection id="result" eyebrow={result.eyebrow} title={result.title}>
        <ResultSection copy={result} />
      </CaseSection>
    </CaseStudyPage>
  );
}
