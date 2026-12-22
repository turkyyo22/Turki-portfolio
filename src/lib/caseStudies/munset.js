// The Munset case study's facts, shared by both languages. The words are in
// dictionaries/case-studies/munset.{en,ar}.json, keyed by the ids used here.
//
// Sources: the team's graduation report (survey, comparison, plan, test cases)
// and the app's public repository (the file moves and the task library).

export const REPO_URL = "https://github.com/Muhannad180/Munset";

// --- The survey: 53 people, 11 questions ------------------------------------
export const RESPONDENTS = 53;

/** The scenes of the "53 people" story: how many of the 53 are lit in each. */
export const PEOPLE_SCENES = [
  { id: "asked", count: 0 },
  { id: "needed", count: 23 },
  { id: "treated", count: 11 },
  { id: "wouldUse", count: 45 },
];

// Both questions allowed more than one answer, so the counts add up to more than 53.
export const BARRIERS = [
  { id: "access", count: 36 },
  { id: "stigma", count: 34 },
  { id: "stranger", count: 34 },
  { id: "distrust", count: 29 },
  { id: "none", count: 2 },
];

export const WANTED = [
  { id: "arabic", count: 41 },
  { id: "progress", count: 40 },
  { id: "exercises", count: 35 },
  { id: "notifications", count: 27 },
];

/** "I would be comfortable talking to…", from strongly agree to strongly disagree. */
export const COMFORT = [
  { id: "human", counts: [10, 16, 18, 7, 2] },
  { id: "ai", counts: [22, 14, 11, 5, 1] },
];

// --- The comparison with other apps -----------------------------------------
export const CRITERIA = [
  "arabic",
  "agent",
  "journaling",
  "tasks",
  "reminders",
  "reinforcement",
  "patterns",
  "selfGuided",
  "progress",
  "gamification",
  "leastBurden",
  "helpline",
  "assessment",
];

// One digit per criterion, in the order above. Munset's row is its planned scope.
export const APPS = [
  { id: "munset", name: "Munset", has: "1111111111111" },
  { id: "wysa", name: "Wysa", has: "0111111011111" },
  { id: "resilify", name: "Resilify", has: "0001110111100" },
  { id: "moodnotes", name: "Moodnotes", has: "0000100111001" },
  { id: "youper", name: "Youper", has: "0100000110101" },
  { id: "cbt", name: "CBT Companion", has: "0001100100000" },
  { id: "iam", name: "I Am", has: "0000010110100" },
  { id: "hakini", name: "Hakini", has: "1001000000000" },
];

export const criteriaMet = (app) => [...app.has].filter((digit) => digit === "1").length;

// --- From a session to tasks ------------------------------------------------
export const SESSIONS = 8;

/** The app's fixed task library, in its own order. */
export const TASK_LIBRARY = [
  "relax_deep_breathing",
  "relax_progressive_muscle",
  "grounding_54321",
  "relax_safe_place_visualization",
  "thought_record_basic",
  "distortion_spotting_log",
  "gratitude_journal",
  "evidence_log_self_worth",
  "emotion_vs_fact_journal",
  "should_to_preference_practice",
  "behavioral_experiment_social",
  "fear_ladder_step",
  "experiment_failure_prediction",
  "anger_delay_experiment",
  "pleasant_activity_scheduling",
  "mastery_activity_scheduling",
  "physical_exercise_routine",
  "sleep_hygiene_plan",
  "daily_strengths_log",
  "self_compassion_letter",
];

/** The illustration's examples. The picks were chosen by hand; no model runs on the page. */
export const TASK_EXAMPLES = [
  { id: "exam", picks: ["grounding_54321", "relax_deep_breathing", "experiment_failure_prediction"] },
  { id: "sleep", picks: ["sleep_hygiene_plan", "relax_progressive_muscle"] },
  { id: "mistakes", picks: ["daily_strengths_log", "evidence_log_self_worth", "gratitude_journal"] },
];

// --- How it works -----------------------------------------------------------
/** The path of one message, in the order the server's code runs it. */
export const MESSAGE_PATH = [
  { id: "send", from: "app", to: "server" },
  { id: "history", from: "server", to: "supabase" },
  { id: "context", from: "server", to: "chroma" },
  { id: "model", from: "server", to: "openai" },
  { id: "save", from: "server", to: "supabase" },
  { id: "reply", from: "server", to: "app" },
];

// --- The role ---------------------------------------------------------------
/** The phases of the project, and the tasks the team's plan assigned to Turki in each. */
export const PHASES = [
  { id: "planning", mine: ["outline"] },
  { id: "understanding", mine: ["criteria"] },
  { id: "analysis", mine: ["functional", "hardware", "activity"] },
  { id: "design", mine: [] },
  { id: "conclusion", mine: ["conclusion", "future"] },
  { id: "development", mine: ["restructure", "screens", "tasksTable"] },
];

/** The 24 files moved into a structure split by feature: old folder → new folder. */
export const FILE_MOVES = [
  ["style.dart", "lib", "core/theme"],
  ["theme.dart", "login", "core/theme"],
  ["auth_service.dart", "login", "data/services"],
  ["signin_screen.dart", "login", "features/auth"],
  ["signup_screen.dart", "login", "features/auth"],
  ["auth_gate.dart", "login", "features/auth"],
  ["custom_scaffold.dart", "login", "features/auth"],
  ["forgot_password_screen.dart", "login", "features/auth"],
  ["otp_verification_screen.dart", "login", "features/auth"],
  ["reset_password_screen.dart", "login", "features/auth"],
  ["test_questions.dart", "test_screens", "features/assessment"],
  ["questions.dart", "test_screens", "features/assessment"],
  ["results.dart", "test_screens", "features/assessment"],
  ["start_screen.dart", "test_screens", "features/assessment"],
  ["test_screen.dart", "test_screens", "features/assessment"],
  ["answer_button.dart", "test_screens", "features/assessment"],
  ["chat_session_page.dart", "lib", "features/chat"],
  ["sessions.dart", "nav_pages", "features/chat"],
  ["home.dart", "nav_pages", "features/home"],
  ["journal.dart", "nav_pages", "features/journal"],
  ["tasks.dart", "nav_pages", "features/tasks"],
  ["profile.dart", "nav_pages", "features/profile"],
  ["welcome_page.dart", "lib", "features/onboarding"],
  ["main_navigation.dart", "lib", "shared/navigation"],
].map(([name, from, to]) => ({ name, from, to }));

/** Groups the moved files by their old ("from") or new ("to") folder, in list order. */
export function filesByFolder(side) {
  const folders = new Map();
  for (const file of FILE_MOVES) {
    if (!folders.has(file[side])) folders.set(file[side], []);
    folders.get(file[side]).push(file.name);
  }
  return [...folders].map(([folder, files]) => ({ folder, files }));
}

export const SCREENS_REBUILT = 11;
export const LINES_REMOVED = 2300;

// --- Diagrams from the report -----------------------------------------------
export const DIAGRAMS = [
  { id: "activity", width: 953, height: 1113, mine: true },
  { id: "state", width: 1220, height: 1579 },
  { id: "class", width: 746, height: 852 },
  { id: "useCase", file: "use-case", width: 995, height: 822 },
  { id: "deployment", width: 1406, height: 707 },
].map((diagram) => ({ mine: false, ...diagram, src: `/case-studies/munset/${diagram.file ?? diagram.id}.webp` }));

// --- Testing ----------------------------------------------------------------
export const TEST_GROUPS = [
  { id: "signup", count: 25 },
  { id: "login", count: 7 },
  { id: "activities", count: 25 },
];

export const TEST_CASES = TEST_GROUPS.reduce((sum, group) => sum + group.count, 0);
