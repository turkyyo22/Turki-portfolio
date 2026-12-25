import CaseStudyPage from "@/components/caseStudy/CaseStudyPage";
import { CaseSection } from "@/components/caseStudy/motionKit";
import Album from "@/components/caseStudy/taCore/Album";
import Confession from "@/components/caseStudy/taCore/Confession";
import Mind from "@/components/caseStudy/taCore/Mind";
import Review from "@/components/caseStudy/taCore/Review";
import TaHero from "@/components/caseStudy/taCore/TaHero";
import TaStage from "@/components/caseStudy/taCore/TaStage";
import TrickGame from "@/components/caseStudy/taCore/TrickGame";
import { getDictionary } from "@/get-dictionary";
import { caseStudyMetadata, getCaseStudyCopy } from "@/lib/caseStudies/content";

const SLUG = "ta-core";
const heading = ({ eyebrow, title, lead }) => ({ eyebrow, title, lead });

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return caseStudyMetadata(lang, SLUG);
}

/** T.A Core tells his own story: his album, a question's trip through his head, a game, confessions and a review. */
export default async function TaCoreCaseStudy({ params }) {
  const { lang } = await params;
  const [dict, copy] = await Promise.all([getDictionary(lang), getCaseStudyCopy(SLUG, lang)]);
  const isRtl = lang === "ar";

  return (
    <CaseStudyPage lang={lang} slug={SLUG} copy={copy} dict={dict} greeting={false}>
      <TaStage copy={copy.robot}>
        <TaHero copy={copy.hero} isRtl={isRtl} />

        <CaseSection id="album" {...heading(copy.album)}>
          <Album copy={copy.album} lang={lang} />
        </CaseSection>

        <CaseSection id="mind" {...heading(copy.mind)}>
          <Mind copy={copy.mind} lang={lang} errors={dict.assistant.errors} />
        </CaseSection>

        <CaseSection id="trick" {...heading(copy.trick)}>
          <TrickGame copy={copy.trick} lang={lang} errors={dict.assistant.errors} />
        </CaseSection>

        <CaseSection id="confess" {...heading(copy.confess)}>
          <Confession copy={copy.confess} isRtl={isRtl} />
        </CaseSection>

        <CaseSection id="review" {...heading(copy.review)}>
          <Review copy={copy.review} isRtl={isRtl} />
        </CaseSection>
      </TaStage>
    </CaseStudyPage>
  );
}
