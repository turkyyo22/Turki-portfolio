"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { auth } from "@/lib/firebase";
import { format } from "@/lib/i18n";
import { useAdminText } from "./AdminText";
import Cv from "./sections/Cv";
import Inbox from "./sections/Inbox";
import Links from "./sections/Links";
import Logs from "./sections/Logs";
import Overview from "./sections/Overview";
import ProjectsMenu from "./sections/ProjectsMenu";
import Prompt from "./sections/Prompt";
import Questions from "./sections/Questions";
import Skills from "./sections/Skills";
import Shell, { SECTION_IDS } from "./Shell";
import { useFeedback } from "./ui/Feedback";
import { usePromptDraft } from "./usePromptDraft";
import { BUILT_IN_QUESTIONS, useQuestionsDraft } from "./useQuestionsDraft";
import { useLinksDraft, useLogEditor, useSiteContent } from "./useSiteContent";

export function DashboardLoading() {
  const { t } = useAdminText();
  return (
    <div role="status" aria-label={t.common.loading} className="grid min-h-dvh place-items-center">
      <span className="loader-spin h-9 w-9 rounded-full border-[3px] border-ink border-t-transparent" />
    </div>
  );
}

/** The dashboard for a signed-in admin; anyone else is sent to the sign-in page. */
export default function Dashboard() {
  const { lang } = useAdminText();
  const router = useRouter();
  const [isSignedIn, setIsSignedIn] = useState(false);

  useEffect(
    () =>
      onAuthStateChanged(auth, (user) => {
        setIsSignedIn(Boolean(user));
        if (!user) router.push(`/${lang}/admin`);
      }),
    [router, lang]
  );

  return isSignedIn ? <Backstage /> : <DashboardLoading />;
}

function Backstage() {
  const { lang, t } = useAdminText();
  const { confirm } = useFeedback();
  const router = useRouter();
  const pathname = usePathname();
  const asked = useSearchParams().get("section");
  const section = SECTION_IDS.includes(asked) ? asked : "overview";

  // Opened sections stay mounted, so what was being typed or tested in one is
  // still there after a look at another.
  const [opened, setOpened] = useState([section]);
  if (!opened.includes(section)) setOpened([...opened, section]);

  const content = useSiteContent();
  const assistant = usePromptDraft();
  const questions = useQuestionsDraft();
  const editor = useLogEditor();
  const links = useLinksDraft(content.data.links, (saved) => content.set("links", saved));

  const dirty = { logs: editor.isDirty, links: links.isDirty, prompt: assistant.isDirty, questions: questions.isDirty };
  const unsaved = Object.keys(dirty).filter((id) => dirty[id]);
  const isDirty = unsaved.length > 0;
  const unread = content.data.messages.filter((message) => !message.isRead).length;

  // Warn before closing or reloading the page with unsaved edits.
  useEffect(() => {
    if (!isDirty) return undefined;
    const onBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  const go = (id) => {
    if (id !== section) window.history.pushState(null, "", id === "overview" ? pathname : `${pathname}?section=${id}`);
  };

  const mayLeave = async () => {
    if (!isDirty) return true;
    const sections = unsaved.map((id) => t.shell.sections[id]).join(lang === "ar" ? "، " : ", ");
    return confirm({ title: t.shell.leaveTitle, text: format(t.shell.leaveText, { sections }), action: t.shell.leaveAction, danger: true });
  };

  const switchLanguage = async () => {
    if (!(await mayLeave())) return;
    const other = lang === "ar" ? "en" : "ar";
    router.push(`/${other}/admin/dashboard${section === "overview" ? "" : `?section=${section}`}`);
  };

  const leave = async () => {
    if (!(await mayLeave())) return;
    await signOut(auth);
    router.push(`/${lang}/admin`);
  };

  // A log with unsaved changes stays in the editor; opening another would lose them.
  const openLog = (log) => {
    if (!editor.isDirty) editor.open(log);
    go("logs");
  };

  const views = {
    overview: <Overview content={content} assistant={assistant} questions={questions} dirty={dirty} go={go} openLog={openLog} />,
    inbox: <Inbox content={content} />,
    logs: <Logs content={content} editor={editor} />,
    projects: <ProjectsMenu content={content} />,
    skills: <Skills content={content} />,
    cv: <Cv content={content} />,
    links: <Links content={content} links={links} />,
    prompt: <Prompt assistant={assistant} />,
    questions: <Questions questions={questions} builtIn={BUILT_IN_QUESTIONS} />,
  };

  return (
    <Shell section={section} go={go} unread={unread} dirty={dirty} onSwitchLanguage={switchLanguage} onSignOut={leave}>
      {opened.map((id) => (
        <div key={id} hidden={id !== section} className="backstage-in">
          {views[id]}
        </div>
      ))}
    </Shell>
  );
}
