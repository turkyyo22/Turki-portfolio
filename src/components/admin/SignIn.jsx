"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { useRouter } from "next/navigation";

import CoreBot from "@/components/assistant/CoreBot";
import { auth } from "@/lib/firebase";
import { useAdminText } from "./AdminText";
import Button from "./ui/Button";
import Field, { inputClass } from "./ui/Field";
import Icon from "./ui/Icon";

const ADMIN_EMAIL = process.env.NEXT_PUBLIC_FIREBASE_ADMIN_EMAIL;

const clampUnit = (value) => Math.max(-1, Math.min(1, value));

/** The stage door: the site's robot on its dark stage, and the key to the workshop behind it. */
export default function SignIn() {
  const { lang, t } = useAdminText();
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [mood, setMood] = useState("idle"); // idle | typing | wrong | open
  const [isChecking, setIsChecking] = useState(false);
  const botRef = useRef(null);
  const texts = t.login;

  // The robot watches the cursor, except while the key is being typed.
  const watch = (event) => {
    const bot = botRef.current;
    if (!bot || event.pointerType === "touch") return;
    const box = bot.getBoundingClientRect();
    bot.style.setProperty("--look-x", clampUnit((event.clientX - (box.left + box.width / 2)) / 300).toFixed(2));
    bot.style.setProperty("--look-y", clampUnit((event.clientY - (box.top + box.height / 2)) / 300).toFixed(2));
  };
  const looksAway = mood === "typing";
  const away = lang === "ar" ? 1 : -1;
  const look = looksAway ? { "--bot-look-x": away, "--bot-look-y": -1 } : { "--bot-look-x": "var(--look-x, 0)", "--bot-look-y": "var(--look-y, 0)" };

  const signIn = async (event) => {
    event.preventDefault();
    setIsChecking(true);
    try {
      await signInWithEmailAndPassword(auth, ADMIN_EMAIL, password);
      setMood("open");
      router.push(`/${lang}/admin/dashboard`);
    } catch {
      setMood("wrong");
      setPassword("");
      setIsChecking(false);
    }
  };

  return (
    <main onPointerMove={watch} className="grid min-h-dvh grid-rows-[minmax(15rem,34dvh)_1fr] lg:grid-cols-2 lg:grid-rows-1">
      <section data-stage="" aria-label={texts.stage} className="relative isolate grid place-items-center overflow-hidden">
        {/* The light over the robot opens up once the key fits. */}
        <span
          aria-hidden="true"
          className={`absolute inset-0 -z-10 bg-[radial-gradient(ellipse_50%_55%_at_50%_52%,rgb(var(--accent-cyan-rgb)/0.24),transparent_72%)] transition-transform duration-700 ${mood === "open" ? "scale-[2.2]" : ""}`}
        />
        <div className="flex flex-col items-center gap-5 lg:gap-8">
          <p role="status" key={mood} className="backstage-in rounded-2xl border border-cyan/30 bg-white/[0.06] px-5 py-2.5 text-sm text-white lg:text-lg">
            {texts.robot[mood]}
          </p>
          <div ref={botRef} style={look} className="[&_g]:transition-transform [&_g]:duration-200">
            <CoreBot size={220} floating className="h-28 w-28 lg:h-56 lg:w-56" />
          </div>
        </div>
      </section>

      <section className="flex flex-col px-6 py-6 sm:px-12 lg:px-16">
        <Link href={`/${lang}`} className="over-network -ms-3 inline-flex min-h-10 items-center gap-2 self-start rounded-md px-3 text-sm text-soft transition-colors hover:bg-ink/[0.06] hover:text-ink">
          <Icon name="back" /> {texts.home}
        </Link>
        <div className="over-network my-auto w-full max-w-sm py-8">
          <h1 className="text-4xl font-bold leading-tight tracking-tight rtl:tracking-normal lg:text-5xl">{texts.title}</h1>
          <p className="mt-3 leading-7 text-soft">{texts.text}</p>
          <form onSubmit={signIn} className={`mt-8 space-y-5 ${mood === "wrong" ? "backstage-no" : ""}`}>
            <Field label={texts.key} error={mood === "wrong" ? texts.wrong : ""}>
              {(field) => (
                <input
                  {...field}
                  type="password"
                  autoComplete="current-password"
                  dir="ltr"
                  required
                  value={password}
                  disabled={isChecking}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setMood(event.target.value ? "typing" : "idle");
                  }}
                  onBlur={() => setMood((current) => (current === "typing" ? "idle" : current))}
                  className={`${inputClass} min-h-12 !bg-floor !text-lg`}
                />
              )}
            </Field>
            <Button type="submit" look="primary" busy={isChecking} className="min-h-12 w-full !text-base">
              {isChecking ? texts.checking : texts.submit}
            </Button>
          </form>
        </div>
      </section>
    </main>
  );
}
