import { Readex_Pro } from "next/font/google";

import { AdminTextProvider } from "@/components/admin/AdminText";
import { FeedbackProvider } from "@/components/admin/ui/Feedback";
import WorkshopBackground from "@/components/admin/WorkshopBackground";
import "./backstage.css";

// One family for both languages, so the bilingual forms read as one piece.
const readex = Readex_Pro({
  subsets: ["arabic", "latin"],
  display: "swap",
});

// The admin area must never show up in search results.
export const metadata = {
  title: "Backstage | Turki Aloufi",
  robots: { index: false, follow: false },
};

export const viewport = {
  themeColor: "#38383E",
  colorScheme: "dark",
};

export default async function AdminLayout({ children, params }) {
  const { lang } = await params;
  return (
    <div data-backstage="" className={`${readex.className} min-h-dvh text-ink`}>
      <WorkshopBackground />
      <AdminTextProvider lang={lang}>
        <FeedbackProvider>{children}</FeedbackProvider>
      </AdminTextProvider>
    </div>
  );
}
