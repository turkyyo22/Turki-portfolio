import LostPage from "@/components/LostPage";
import MouseSpotlight from "@/components/MouseSpotlight";
import NetworkBackground from "@/components/NetworkBackground";
import ShootingStars from "@/components/ShootingStars";
import { getDictionary } from "@/get-dictionary";
import { applySavedAccentScript } from "@/lib/accent";
import { DEFAULT_LOCALE, LOCALES, applyPathLanguageScript, directionOf } from "@/lib/i18n";
import { arabic, label } from "./fonts";
import "./globals.css";

// The 404 page for every address that matches no page. The site's layout is inside
// [lang], so this one brings its own <html> (see experimental.globalNotFound in
// next.config.mjs). It is built once, for all addresses, so it holds both languages;
// the script in its <head> picks the one the address asks for before anything is painted.

export async function generateMetadata() {
  const titles = await Promise.all(LOCALES.map(async (lang) => (await getDictionary(lang)).notFound.title));
  return { title: `404 | ${titles.join(" · ")}` };
}

export const viewport = {
  themeColor: "#050A15",
  colorScheme: "dark",
};

export default async function GlobalNotFound() {
  const pages = await Promise.all(LOCALES.map(async (lang) => ({ lang, dict: await getDictionary(lang) })));

  return (
    <html lang={DEFAULT_LOCALE} dir={directionOf(DEFAULT_LOCALE)} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: applyPathLanguageScript + applySavedAccentScript }} />
      </head>
      <body className={`${label.variable} antialiased`}>
        <NetworkBackground />
        <ShootingStars />
        {pages.map(({ lang, dict }) => (
          <LostPage
            key={lang}
            lang={lang}
            copy={dict.notFound}
            links={{ projects: dict.nav.projects, explore: dict.nav.explore, switchLanguage: dict.nav.switchLanguage }}
            digitFont={arabic.className}
            className={lang === "ar" ? arabic.className : ""}
          />
        ))}
        <MouseSpotlight />
      </body>
    </html>
  );
}
