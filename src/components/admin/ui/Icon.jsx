// Outline icons for the dashboard, on a 24px grid.
const PATHS = {
  overview: "M3.75 5.25h16.5v9.5H3.75zM8 20h8M12 14.75V20",
  inbox: "M3.75 6.25h16.5v11.5H3.75zM4 6.75l8 6 8-6",
  logs: "M4 5.5h7v6H4zM13 5.5h7v6h-7zM4 13.5h7v5H4zM13 13.5h7v5h-7z",
  projects: "M8.5 6.5h11.5M8.5 12h11.5M8.5 17.5h11.5M4.25 6.5h.01M4.25 12h.01M4.25 17.5h.01",
  skills: "M8.75 7.5L4.25 12l4.5 4.5M15.25 7.5l4.5 4.5-4.5 4.5M13.25 5.5l-2.5 13",
  cv: "M6.5 3.75h7.25L18 8v12.25H6.5zM13.5 3.75V8.25H18M9.25 12.25h6M9.25 15.75h6",
  links: "M10.2 13.8a3.6 3.6 0 005.1 0l3-3a3.6 3.6 0 00-5.1-5.1l-1 1M13.8 10.2a3.6 3.6 0 00-5.1 0l-3 3a3.6 3.6 0 005.1 5.1l1-1",
  prompt: "M5 7.75h14v10.5H5zM12 7.75V4.5M9.5 12v1.75M14.5 12v1.75M2.75 11.5v3M21.25 11.5v3",
  questions: "M4 5.25h16v11h-8.5L7.5 20v-3.75H4zM10 9.4a2 2 0 113.1 1.7c-.7.4-1.1.8-1.1 1.5M12 14.4h.01",
  external: "M13.5 5h5.5v5.5M19 5l-8.5 8.5M10 6H5v13h13v-5",
  language: "M12 3.75a8.25 8.25 0 100 16.5 8.25 8.25 0 000-16.5zM3.75 12h16.5M12 3.75c2.2 2.3 3.3 5 3.3 8.25s-1.1 6-3.3 8.25c-2.2-2.3-3.3-5-3.3-8.25s1.1-6 3.3-8.25",
  signOut: "M14 8V5H5v14h9v-3M10 12h10.5M17.5 9l3 3-3 3",
  menu: "M4 7h16M4 12h16M4 17h16",
  close: "M6 6l12 12M18 6L6 18",
  back: "M19.5 12h-15M10 6.5L4.5 12l5.5 5.5",
  plus: "M12 5v14M5 12h14",
  edit: "M5 19l.9-3.9L16.3 4.7a1.6 1.6 0 012.3 0l.7.7a1.6 1.6 0 010 2.3L8.9 18.1zM14.5 6.5l3 3",
  delete: "M5 7h14M9.5 7V4.5h5V7M6.75 7l.75 12.5h9L17.25 7M10.25 10.5v5.5M13.75 10.5v5.5",
  up: "M12 19V5M6 11l6-6 6 6",
  down: "M12 5v14M6 13l6 6 6-6",
  check: "M5 12.5l4.5 4.5L19 7.5",
  alert: "M12 4L2.75 20h18.5zM12 10v4.5M12 17.25h.01",
  image: "M4 5.5h16v13H4zM4.5 16l4.75-4.75 3.5 3.5 2.5-2.5 4.25 4.25M15.5 9h.01",
  upload: "M12 16V4.5M7.5 9L12 4.5 16.5 9M4.5 15.5v4h15v-4",
  ai: "M10.5 4.5l1.7 4.8 4.8 1.7-4.8 1.7-1.7 4.8-1.7-4.8L4 11l4.8-1.7zM18 15l.8 2.2 2.2.8-2.2.8L18 21l-.8-2.2-2.2-.8 2.2-.8z",
};

const FLIPPED = new Set(["back", "external", "signOut"]);

export default function Icon({ name, className = "h-5 w-5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${FLIPPED.has(name) ? "rtl:-scale-x-100" : ""} ${className}`}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
