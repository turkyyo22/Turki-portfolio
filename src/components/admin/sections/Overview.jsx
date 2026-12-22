"use client";

import Image from "next/image";

import CoreBot from "@/components/assistant/CoreBot";
import { formatDay, logDraft, logTextFields } from "@/lib/adminDrafts";
import { coverOf } from "@/lib/caseStudies";
import { bilingualGaps } from "@/lib/content/bilingual";
import { localizePost } from "@/lib/content/normalize";
import { localizeQuestions } from "@/lib/content/questions";
import { format } from "@/lib/i18n";
import { useAdminText } from "../AdminText";
import { SITE_TEXTS } from "../siteTexts";
import Button from "../ui/Button";
import Icon from "../ui/Icon";
import { PageHeader } from "../ui/Page";

const LINK_KEYS = ["github", "linkedin", "email", "phone"];

// The light follows the cursor across the stage.
function followCursor(event) {
  const box = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--light-x", `${event.clientX - box.left}px`);
  event.currentTarget.style.setProperty("--light-y", `${event.clientY - box.top}px`);
}

/** One part of the home page on the map. Pressing it opens the section that edits it. */
function Region({ name, cue, onOpen, className = "", children }) {
  const { t } = useAdminText();
  return (
    <button
      type="button"
      onClick={onOpen}
      style={{ "--cue": cue }}
      className={`stage-up group relative flex min-w-0 flex-col rounded-xl border border-white/10 bg-white/[0.04] p-3 text-start transition-colors hover:border-tape focus-visible:border-tape sm:p-4 ${className}`}
    >
      <span className="mb-3 flex w-full items-center justify-between gap-2 text-xs text-white/65">
        <span className="tape-label -ms-2 px-2 leading-5 transition-colors duration-150">{name}</span>
        <span className="flex items-center gap-1 opacity-60 transition-opacity group-hover:opacity-100">
          <Icon name="edit" className="h-4 w-4" />
          <span className="sr-only">{t.overview.edit}</span>
        </span>
      </span>
      {children}
    </button>
  );
}

const Muted = ({ children }) => <span className="text-sm text-white/55">{children}</span>;

const liveVersion = (assistant, t) => (assistant.live ? format(t.overview.version, { version: assistant.live.version }) : t.overview.builtIn);

/** The home page in miniature, drawn from the live content. */
function SiteMap({ content, assistant, questions, go }) {
  const { lang, t } = useAdminText();
  const { data, status } = content;
  const site = SITE_TEXTS[lang];
  const names = t.shell.sections;
  const other = lang === "ar" ? "en" : "ar";
  const pick = (item, suffix) => item[`${lang}${suffix}`] || item[`${other}${suffix}`];
  const unread = data.messages.filter((message) => !message.isRead).length;
  const cardQuestions = (localizeQuestions(questions.live.card, lang) ?? []).slice(0, 3);
  const links = LINK_KEYS.filter((key) => data.links[key]);
  const waiting = (part) => status[part] !== "ready" && <Muted>{status[part] === "error" ? t.overview.notLoaded : t.common.loading}</Muted>;

  return (
    <section data-stage="" aria-label={t.overview.map} onPointerMove={followCursor} className="relative overflow-hidden rounded-xl p-3 sm:p-5">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(22rem_circle_at_var(--light-x,70%)_var(--light-y,18%),rgb(var(--accent-cyan-rgb)/0.13),transparent_70%)]"
      />
      <div className="relative grid grid-cols-1 gap-3 sm:grid-cols-12">
        <Region name={names.projects} cue={0} onOpen={() => go("projects")} className="sm:col-span-12">
          {waiting("projects") || (
            <span className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
              {data.projects.length === 0 && <Muted>{t.overview.noProjects}</Muted>}
              {data.projects.slice(0, 6).map((project) => (
                <span key={project.id} className="flex items-baseline gap-2">
                  <bdi>{pick(project, "Name")}</bdi>
                  <span className="text-xs text-white/55 tabular-nums">{project.progress}%</span>
                </span>
              ))}
            </span>
          )}
        </Region>

        <div className="stage-up flex flex-col justify-center px-2 py-5 sm:col-span-6 sm:py-8" style={{ "--cue": 1 }}>
          <p className="text-3xl font-bold leading-tight sm:text-4xl">
            {site.hero.titleFirst} <span className="text-cyan">{site.hero.titleLast}</span>
          </p>
          <p className="mt-2 text-sm leading-6 text-muted">{site.hero.role}</p>
        </div>

        <div className="grid gap-3 sm:col-span-6">
          <Region name={names.prompt} cue={2} onOpen={() => go("prompt")}>
            <span className="flex items-center gap-3">
              <CoreBot size={40} />
              <span className="min-w-0 text-sm">
                <span className="block">{t.overview.assistantLive}</span>
                <span className="block text-xs leading-5 text-white/55">
                  {assistant.status === "ready" ? liveVersion(assistant, t) : assistant.status === "error" ? t.overview.notLoaded : t.common.loading}
                </span>
              </span>
            </span>
          </Region>
          <Region name={names.questions} cue={3} onOpen={() => go("questions")}>
            <span className="flex flex-col gap-1.5 text-sm">
              {questions.status !== "ready" && <Muted>{questions.status === "error" ? t.overview.notLoaded : t.common.loading}</Muted>}
              {questions.status === "ready" && cardQuestions.map((question) => (
                <span key={question} className="truncate rounded-lg border border-cyan/25 bg-cyan/5 px-3 py-1.5">
                  {question}
                </span>
              ))}
            </span>
          </Region>
        </div>

        <Region name={names.logs} cue={4} onOpen={() => go("logs")} className="sm:col-span-12">
          {waiting("logs") || (
            <span className="grid w-full grid-cols-2 gap-3 md:grid-cols-4">
              {data.logs.length === 0 && <Muted>{t.overview.noLogs}</Muted>}
              {data.logs.slice(0, 4).map((log) => (
                <span key={log.id} className="min-w-0">
                  <span className="relative block aspect-video overflow-hidden rounded-lg bg-white/5">
                    {coverOf(log) ? <Image src={coverOf(log)} alt="" fill sizes="240px" loading="eager" className="object-cover" /> : <Icon name="image" className="absolute inset-0 m-auto h-6 w-6 text-white/35" />}
                  </span>
                  <span dir="auto" className="mt-1.5 line-clamp-2 text-xs leading-5">
                    {localizePost(log, lang).title}
                  </span>
                </span>
              ))}
              {data.logs.length > 4 && <span className="col-span-full text-xs text-white/55">{format(t.overview.moreLogs, { count: data.logs.length - 4 })}</span>}
            </span>
          )}
        </Region>

        <Region name={names.cv} cue={5} onOpen={() => go("cv")} className="sm:col-span-4">
          {waiting("cv") || (
            <span className="flex items-center gap-3 text-sm">
              <Icon name="cv" className="h-8 w-8 text-cyan" />
              <span dir="auto" className="min-w-0 break-words">
                {data.cv?.url ? data.cv.fileName : <Muted>{t.overview.noCv}</Muted>}
              </span>
            </span>
          )}
        </Region>

        <Region name={names.skills} cue={6} onOpen={() => go("skills")} className="sm:col-span-8">
          {waiting("skills") || (
            <span className="flex flex-wrap gap-1.5 text-xs">
              {data.skills.length === 0 && <Muted>{t.overview.noSkills}</Muted>}
              {data.skills.map((skill) => (
                <span key={skill.id} className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5">
                  <bdi>{pick(skill, "Title")}</bdi> <span className="text-white/55 tabular-nums">{skill.items?.length || 0}</span>
                </span>
              ))}
            </span>
          )}
        </Region>

        <Region name={names.inbox} cue={7} onOpen={() => go("inbox")} className="sm:col-span-7">
          {waiting("messages") || (
            <span className="flex flex-wrap items-center gap-3 text-sm">
              <Icon name="inbox" className="h-6 w-6 text-cyan" />
              {format(t.overview.messages, { count: data.messages.length })}
              {unread > 0 && <span className="tape px-3 text-xs leading-6">{format(t.shell.unread, { count: unread })}</span>}
            </span>
          )}
        </Region>

        <Region name={names.links} cue={8} onOpen={() => go("links")} className="sm:col-span-5">
          {waiting("links") || (
            <span className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
              {links.length === 0 && <Muted>{t.overview.noLinks}</Muted>}
              {links.map((key) => (
                <span key={key}>{site.contact.social[key]}</span>
              ))}
            </span>
          )}
        </Region>
      </div>
    </section>
  );
}

/** What still needs the admin, each with the way to it. */
function listTasks({ content, dirty, go, openLog, lang, t }) {
  const { data, status } = content;
  const texts = t.overview.tasks;
  const tasks = [];
  const unread = data.messages.filter((message) => !message.isRead).length;
  if (unread > 0) tasks.push({ id: "unread", text: format(texts.unread, { count: unread }), open: () => go("inbox") });
  const unsaved = { log: "logs", prompt: "prompt", questions: "questions", links: "links" };
  for (const [id, section] of Object.entries(unsaved)) if (dirty[section]) tasks.push({ id, text: texts[id], open: () => go(section) });
  for (const log of data.logs) {
    const languages = new Set(bilingualGaps(log, logTextFields(logDraft(log))).missing.map((gap) => gap.lang));
    for (const gap of languages) {
      const text = format(texts.language, { title: localizePost(log, lang).title, language: t.common.languages[gap] });
      tasks.push({ id: `${log.id}-${gap}`, text, open: () => openLog(log) });
    }
  }
  if (status.cv === "ready" && !data.cv?.url) tasks.push({ id: "cv", text: texts.cv, open: () => go("cv") });
  return tasks;
}

/** The first thing after signing in: the live site as a map, what is waiting, and what is published. */
export default function Overview({ content, assistant, questions, dirty, go, openLog }) {
  const { lang, t } = useAdminText();
  const { data, status } = content;
  const tasks = listTasks({ content, dirty, go, openLog, lang, t });
  const states = [...Object.values(status), assistant.status, questions.status];
  const isLoading = states.includes("loading");
  const failed = Object.keys(status).filter((part) => status[part] === "error");
  const questionCount = new Set([...questions.live.card, ...questions.live.chat].map((item) => item.en || item.ar)).size;
  const newest = data.logs[0];

  const facts = [
    {
      id: "prompt",
      state: assistant.status,
      value: liveVersion(assistant, t),
      note: assistant.live && formatDay(assistant.live.updatedAt, lang, { time: true }),
    },
    { id: "questions", state: questions.status, value: format(questions.isBuiltIn ? t.overview.questionsBuiltIn : t.overview.questionsYours, { count: questionCount }) },
    { id: "latest", state: status.logs, value: newest ? localizePost(newest, lang).title : t.overview.noLogs, note: newest && formatDay(newest.date, lang) },
    { id: "cv", state: status.cv, value: data.cv?.url ? data.cv.fileName : t.overview.noCv, note: data.cv?.updatedAt && formatDay(data.cv.updatedAt, lang) },
  ];

  return (
    <>
      <PageHeader title={t.overview.title} lead={t.overview.lead} />
      <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,18rem)]">
        <SiteMap content={content} assistant={assistant} questions={questions} go={go} />

        <div className="over-network grid gap-8 md:grid-cols-2 xl:grid-cols-1">
          <section>
            <h2 className="text-lg font-semibold">{t.overview.waiting}</h2>
            {isLoading ? (
              <div role="status" aria-label={t.common.loading} className="mt-3 h-12 animate-pulse rounded-md bg-paper/70" />
            ) : tasks.length === 0 && !states.includes("error") ? (
              <p className="mt-2 text-sm leading-6 text-soft">{t.overview.clear}</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {states.includes("error") && (
                  <li className="space-y-3 text-sm leading-6 text-soft">
                    <p>{t.overview.failed}</p>
                    {failed.length > 0 && <Button onClick={() => failed.forEach(content.retry)}>{t.common.reload}</Button>}
                  </li>
                )}
                {tasks.map((task) => (
                  <li key={task.id}>
                    <button type="button" onClick={task.open} className="flex min-h-11 w-full items-center gap-3 rounded-md border border-tape/50 bg-tape/10 px-3 py-2 text-start text-sm leading-6 transition-colors hover:bg-tape hover:text-tape-ink">
                      <span className="min-w-0 flex-1">{task.text}</span>
                      <Icon name="back" className="h-4 w-4 rotate-180" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <h2 className="text-lg font-semibold">{t.overview.live}</h2>
            <dl className="mt-2 divide-y divide-rule">
              {facts.map((fact) => (
                <div key={fact.id} className="py-3">
                  <dt className="text-xs leading-5 text-soft">{t.overview.facts[fact.id]}</dt>
                  <dd className="break-words text-sm font-medium leading-6">
                    <bdi>{fact.state === "ready" ? fact.value : fact.state === "error" ? t.overview.notLoaded : t.common.loading}</bdi>
                  </dd>
                  {fact.state === "ready" && fact.note && <dd className="text-xs leading-5 text-soft">{fact.note}</dd>}
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>
    </>
  );
}
