import CaseStudyPage from "@/components/caseStudy/CaseStudyPage";
import { CaseSection, Reveal } from "@/components/caseStudy/motionKit";
import BookingJourney from "@/components/caseStudy/quickcar/BookingJourney";
import CatalogueDemo from "@/components/caseStudy/quickcar/CatalogueDemo";
import FirebaseDoor from "@/components/caseStudy/quickcar/FirebaseDoor";
import Inspection from "@/components/caseStudy/quickcar/Inspection";
import PriceStory from "@/components/caseStudy/quickcar/PriceStory";
import QuickCarHero from "@/components/caseStudy/quickcar/QuickCarHero";
import RoadAhead from "@/components/caseStudy/quickcar/RoadAhead";
import RoleGauge from "@/components/caseStudy/quickcar/RoleGauge";
import TrickCheckout from "@/components/caseStudy/quickcar/TrickCheckout";
import { getDictionary } from "@/get-dictionary";
import { CARS, DRIFTED_CARS } from "@/lib/caseStudies/carRental";
import { caseStudyMetadata, getCaseStudyCopy } from "@/lib/caseStudies/content";
import { format } from "@/lib/i18n";

const SLUG = "car-rental";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return caseStudyMetadata(lang, SLUG);
}

/** The QuickCar case study: a car rental site, its booking journey, and one price kept in four places. */
export default async function CarRentalCaseStudy({ params }) {
  const { lang } = await params;
  const [dict, copy] = await Promise.all([getDictionary(lang), getCaseStudyCopy(SLUG, lang)]);
  const isRtl = lang === "ar";
  const { journey, system, price, inspection, role, next, cars } = copy;
  const { currency } = copy.try;

  return (
    <CaseStudyPage lang={lang} slug={SLUG} copy={copy} dict={dict}>
      <QuickCarHero copy={copy.hero} isRtl={isRtl} />

      <CaseSection id="journey" eyebrow={journey.eyebrow} title={journey.title} lead={journey.lead}>
        <BookingJourney copy={journey} isRtl={isRtl} />
      </CaseSection>

      <CaseSection id="try" eyebrow={copy.try.eyebrow} title={copy.try.title} lead={copy.try.lead}>
        <CatalogueDemo copy={copy.try} names={cars} />
      </CaseSection>

      <CaseSection id="system" eyebrow={system.eyebrow} title={system.title} lead={system.lead}>
        <FirebaseDoor copy={system} isRtl={isRtl} />
        <TrickCheckout copy={system} names={cars} currency={currency} />
        <Reveal>
          <h3 className="mt-14 text-2xl font-bold text-white">{system.decisionsTitle}</h3>
        </Reveal>
        <ul className="mt-6 grid gap-8 md:grid-cols-3">
          {system.decisions.map((decision, index) => (
            <li key={decision.title}>
              <Reveal delay={index * 0.1} className="h-full border-t-2 border-cyan/50 pt-4">
                <h4 className="text-lg font-bold text-white">{decision.title}</h4>
                <p className="mt-2 leading-relaxed text-muted">{decision.text}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </CaseSection>

      <CaseSection id="price" eyebrow={price.eyebrow} title={price.title} lead={format(price.lead, { count: DRIFTED_CARS.length, total: CARS.length })}>
        <PriceStory copy={price} names={cars} currency={currency} />
      </CaseSection>

      <CaseSection id="inspection" eyebrow={inspection.eyebrow} title={inspection.title} lead={inspection.lead}>
        <Inspection copy={inspection} shotCopy={journey} isRtl={isRtl} />
      </CaseSection>

      <CaseSection id="role" eyebrow={role.eyebrow} title={role.title} lead={role.lead}>
        <RoleGauge copy={role} />
      </CaseSection>

      <CaseSection id="next" eyebrow={next.eyebrow} title={next.title} lead={next.lead}>
        <RoadAhead copy={next} />
      </CaseSection>
    </CaseStudyPage>
  );
}
