/** A strip of tape with a few words on it. Yellow: needs you. Pink (`ai`): the AI wrote it. */
export default function Tape({ ai = false, className = "", children }) {
  return <span className={`tape inline-block whitespace-nowrap px-3 py-0.5 text-xs font-medium leading-5 ${ai ? "tape-ai" : ""} ${className}`}>{children}</span>;
}
