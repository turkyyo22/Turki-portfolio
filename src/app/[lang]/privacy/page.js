import Footer from "@/components/Footer";
import NetworkBackground from "@/components/NetworkBackground";
import PrivacyPage from "@/components/PrivacyPage";
import { getDictionary } from "@/get-dictionary";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const { title, description } = (await getDictionary(lang)).privacy.meta;
  return {
    title,
    description,
    alternates: {
      canonical: `/${lang}/privacy`,
      languages: { en: "/en/privacy", ar: "/ar/privacy", "x-default": "/en/privacy" },
    },
    openGraph: {
      type: "website",
      url: `/${lang}/privacy`,
      siteName: "Turki Aloufi",
      title,
      description,
      locale: lang === "ar" ? "ar_SA" : "en_US",
      alternateLocale: lang === "ar" ? ["en_US"] : ["ar_SA"],
    },
    twitter: { card: "summary", title, description },
  };
}

/** The privacy page: what the site keeps about its visitors, in plain words. */
export default async function Privacy({ params }) {
  const { lang } = await params;
  const dict = await getDictionary(lang);

  return (
    <div className="relative min-h-screen overflow-x-clip">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-cyan focus:px-4 focus:py-2 focus:font-bold focus:text-[#050a15]"
      >
        {dict.a11y.skipToContent}
      </a>
      <NetworkBackground />
      <PrivacyPage lang={lang} copy={dict.privacy} accentDict={dict.nav.accent} />
      <Footer dict={dict.footer} lang={lang} />
    </div>
  );
}
