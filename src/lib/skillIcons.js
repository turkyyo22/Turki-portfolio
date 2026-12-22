// Finds the logo for a skill from its name, so a skill added in the dashboard
// gets its logo without touching the code. The files are in public/skills.

/** Skills that have no logo of their own get one of these simple drawings (see SkillIcon.jsx). */
export const DRAWN_ICONS = ["database", "prompt", "api", "test", "code"];

// The first rule that matches takes its part of the name, and the rest of the name
// goes on to the next rules. So longer names come first: "Tailwind CSS" is not CSS.
const RULES = [
  [/android.*studio/i, "androidstudio"],
  [/\bandroid\b/i, "android"],
  [/\bflutter\b/i, "flutter"],
  [/\bdart\b/i, "dart"],
  [/\bkotlin\b/i, "kotlin"],
  [/\bswift(ui)?\b/i, "swift"],
  [/\breact(\.?js| native)?\b/i, "react"],
  [/\bnext\.?js\b/i, "nextjs"],
  [/\bnode(\.?js)?\b/i, "nodejs"],
  [/\bexpress(\.?js)?\b/i, "express"],
  [/\bvue(\.?js)?\b/i, "vuejs"],
  [/\bangular(\.?js)?\b/i, "angular"],
  [/\bthree\.?js\b/i, "threejs"],
  [/\bjavascript\b|\bjs\b/i, "javascript"],
  [/\btypescript\b|\bts\b/i, "typescript"],
  [/\btailwind(\s?css)?\b/i, "tailwindcss"],
  [/\bbootstrap\b/i, "bootstrap"],
  [/\bsass\b|\bscss\b/i, "sass"],
  [/\bhtml5?\b/i, "html5"],
  [/\bcss3?\b/i, "css3"],
  [/\bframer(\s?motion)?\b/i, "framer"],
  [/\bspring(\s?boot)?\b/i, "spring"],
  [/\bjava\b/i, "java"],
  [/\bpython\b/i, "python"],
  [/\bdjango\b/i, "django"],
  [/\bfast\s?api\b/i, "fastapi"],
  [/\bflask\b/i, "flask"],
  [/\bphp\b/i, "php"],
  [/\blaravel\b/i, "laravel"],
  [/\bgo(lang)?\b/i, "go"],
  [/\bc\+\+/i, "cplusplus"],
  [/\bc#|\bc\s?sharp\b/i, "csharp"],
  [/^c$/i, "c"],
  [/\bfire(base|store)\b/i, "firebase"],
  [/\bsupabase\b/i, "supabase"],
  [/\bmongo(\s?db)?\b/i, "mongodb"],
  [/\bpostgres(ql)?\b/i, "postgresql"],
  [/\bmysql\b/i, "mysql"],
  [/\bsqlite\b/i, "sqlite"],
  [/\bredis\b/i, "redis"],
  [/\bgraphql\b/i, "graphql"],
  [/\bgithub\b/i, "github"],
  [/\bgit\b/i, "git"],
  [/\bjunit\b/i, "junit"],
  [/\bvitest\b/i, "vitest"],
  [/\bjest\b/i, "jest"],
  [/\bpostman\b/i, "postman"],
  [/\bfigma\b/i, "figma"],
  [/\bvercel\b/i, "vercel"],
  [/\brender(\.com)?\b/i, "render"],
  [/\bdocker\b/i, "docker"],
  [/\baws\b|\bamazon web services\b/i, "aws"],
  [/\bgoogle cloud\b|\bgcp\b/i, "googlecloud"],
  [/\blinux\b/i, "linux"],
  [/\bvs\s?code\b|\bvisual studio code\b/i, "vscode"],
  [/\bgemini\b/i, "gemini"],
  [/\bclaude\b/i, "claude"],
  [/\b(no)?sql\b|\bdatabases?\b/i, "database"],
  [/\bprompt|\bai\b|\bllms?\b/i, "prompt"],
  [/\bapis?\b/i, "api"],
  [/\btest(s|ing)?\b/i, "test"],
];

/** Every logo file a rule can ask for. */
export const LOGOS = RULES.map(([, icon]) => icon).filter((icon) => !DRAWN_ICONS.includes(icon));

/** The icons for a skill, in the order its name mentions them: two at most, for names like "Git & GitHub". */
export function skillIcons(name) {
  let rest = String(name ?? "");
  const found = [];
  for (const [pattern, icon] of RULES) {
    const match = rest.match(pattern);
    if (!match) continue;
    found.push({ icon, at: match.index });
    // Blanked out, not cut, so the places of the other words stay the same.
    rest = rest.slice(0, match.index) + " ".repeat(match[0].length) + rest.slice(match.index + match[0].length);
  }
  if (found.length === 0) return ["code"];
  return found
    .sort((a, b) => a.at - b.at)
    .slice(0, 2)
    .map(({ icon }) => icon);
}
