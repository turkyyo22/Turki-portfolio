"use client";

import Link from "next/link";
import { motion } from "framer-motion";

import { format } from "@/lib/i18n";
import { SITE_VERSION } from "@/lib/site";

export default function Footer({ dict, lang }) {
  if (!dict) return null;

  return (
    <motion.footer 
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8 }}
      className="w-full border-t border-white/5 bg-black/20 backdrop-blur-md pt-6 pb-24 md:pb-6 mt-10 z-10 relative"
    >
      <div className="max-w-7xl mx-auto px-4 md:px-24 min-[1480px]:px-4 flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* حقوق النشر */}
        <p className="font-label text-sm text-muted">
          {dict.copyright}
        </p>

        {/* حالة النظام والإصدار */}
        <div className="flex items-center gap-2 whitespace-nowrap min-[360px]:gap-3 sm:gap-6">
          <div className="flex items-center gap-2 group cursor-default">
            {/* النقطة النابضة */}
            <span className="w-2 h-2 rounded-full bg-cyan animate-pulse shadow-[0_0_8px_rgb(var(--accent-cyan-rgb))]"></span>
            <span className="font-label text-xs font-medium uppercase tracking-wider text-cyan transition-colors group-hover:text-white rtl:text-sm rtl:tracking-normal">
              {dict.status}
            </span>
          </div>
          
          {/* فاصل زجاجي */}
          <div className="w-[1px] h-4 bg-white/10"></div>
          
          <Link href={`/${lang}/privacy`} className="font-label text-xs text-muted underline-offset-4 transition-colors hover:text-cyan hover:underline rtl:text-sm">
            {dict.privacy}
          </Link>

          <div className="w-[1px] h-4 bg-white/10"></div>

          {/* The version number doubles as a quiet link to the admin sign-in. */}
          <Link
            href={`/${lang}/admin`}
            aria-label={dict.admin}
            className="font-label text-xs text-muted transition-colors hover:text-cyan rtl:text-sm"
          >
            {format(dict.version, { version: SITE_VERSION })}
          </Link>
        </div>

      </div>
    </motion.footer>
  );
}