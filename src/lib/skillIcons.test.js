import { existsSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { DRAWN_ICONS, LOGOS, skillIcons } from "./skillIcons";

describe("skillIcons", () => {
  it.each([
    ["Android Development (Android Studio)", ["androidstudio"]],
    ["Flutter", ["flutter"]],
    ["Java", ["java"]],
    ["React.js", ["react"]],
    ["Next.js", ["nextjs"]],
    ["JavaScript", ["javascript"]],
    ["HTML+CSS", ["html5", "css3"]],
    ["Tailwind CSS", ["tailwindcss"]],
    ["Framer Motion", ["framer"]],
    ["Python", ["python"]],
    ["Django", ["django"]],
    ["SQL", ["database"]],
    ["MongoDB", ["mongodb"]],
    ["Firebase", ["firebase"]],
    ["Supabase", ["supabase"]],
    ["PostgreSQL", ["postgresql"]],
    ["Git & GitHub", ["git", "github"]],
    ["JUnit", ["junit"]],
    ["Figma", ["figma"]],
    ["Vercel", ["vercel"]],
    ["Render.com", ["render"]],
    ["Prompt Engineering", ["prompt"]],
  ])("knows the site's own skill %s", (name, icons) => {
    expect(skillIcons(name)).toEqual(icons);
  });

  it.each([
    ["REACT NATIVE", ["react"]],
    ["C++", ["cplusplus"]],
    ["C#", ["csharp"]],
    ["C", ["c"]],
    ["Node.js / Express", ["nodejs", "express"]],
    ["MySQL", ["mysql"]],
    ["REST APIs", ["api"]],
    ["CSS & HTML & JavaScript", ["css3", "html5"]],
  ])("reads %s", (name, icons) => {
    expect(skillIcons(name)).toEqual(icons);
  });

  it("falls back to a plain drawing for a name it does not know", () => {
    for (const name of ["Problem solving", "Google Drive", "إدارة المشاريع", "", undefined]) expect(skillIcons(name)).toEqual(["code"]);
  });

  it("has a file for every logo, and no file without a rule", () => {
    for (const logo of LOGOS) expect(existsSync(`public/skills/${logo}.svg`), logo).toBe(true);
    const files = readdirSync("public/skills").filter((file) => file.endsWith(".svg"));
    expect(files.map((file) => file.replace(".svg", "")).sort()).toEqual([...LOGOS].sort());
    for (const drawn of DRAWN_ICONS) expect(LOGOS).not.toContain(drawn);
  });
});
