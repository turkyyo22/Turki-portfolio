"use client";

import { useEffect, useId, useRef, useState } from "react";

import { saveCv } from "@/lib/adminContent";
import { cvProblem, formatDay } from "@/lib/adminDrafts";
import { format } from "@/lib/i18n";
import { useAdminText } from "../AdminText";
import Button from "../ui/Button";
import { useFeedback } from "../ui/Feedback";
import Icon from "../ui/Icon";
import { Loadable, Note, PageHeader, Panel } from "../ui/Page";

/** The first page of the published PDF. Draws nothing if the file can't be read. */
function FirstPage({ dataUrl, label }) {
  const canvasRef = useRef(null);
  const [isDrawn, setIsDrawn] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
      const bytes = new Uint8Array(await (await fetch(dataUrl)).arrayBuffer());
      const page = await (await pdfjs.getDocument({ data: bytes }).promise).getPage(1);
      const canvas = canvasRef.current;
      if (cancelled || !canvas) return;
      const viewport = page.getViewport({ scale: 1.2 });
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const canvasContext = canvas.getContext("2d");
      canvasContext.direction = "ltr";
      await page.render({ canvasContext, viewport }).promise;
      if (!cancelled) setIsDrawn(true);
    })().catch((error) => console.warn("CV preview failed:", error));
    return () => {
      cancelled = true;
    };
  }, [dataUrl]);

  return (
    <canvas
      ref={canvasRef}
      dir="ltr"
      role="img"
      aria-label={label}
      className={`w-full max-w-72 border border-rule transition-opacity duration-300 ${isDrawn ? "opacity-100" : "h-0 border-0 opacity-0"}`}
    />
  );
}

/** Publishes the PDF visitors view and download. */
export default function Cv({ content }) {
  const { lang, t, errorText } = useAdminText();
  const { toast } = useFeedback();
  const inputId = useId();
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const cv = content.data.cv;

  const choose = (next) => {
    if (!next) return;
    const problem = cvProblem(next);
    setError(problem ? t.cv.errors[problem] : "");
    setFile(problem ? null : next);
  };

  const publish = async () => {
    setError("");
    setIsSaving(true);
    try {
      content.set("cv", await saveCv(file));
      setFile(null);
      toast(t.cv.saved);
    } catch (failure) {
      console.error("Publishing the CV failed:", failure);
      setError(failure?.code ? errorText(failure, { document: "cv" }) : t.cv.errors.failed);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <PageHeader title={t.cv.title} lead={t.cv.lead} />
      <Loadable status={content.status.cv} onReload={() => content.retry("cv")} rows={2}>
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]">
          <Panel>
            <label
              htmlFor={inputId}
              onDragOver={(event) => {
                event.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setIsDragging(false);
                choose(event.dataTransfer.files?.[0]);
              }}
              className={`flex cursor-pointer flex-col items-center gap-2 rounded-md border border-dashed px-4 py-12 text-center transition-colors focus-within:border-ink focus-within:bg-floor/60 ${
                isDragging ? "border-tape bg-tape/10" : "border-edge hover:border-ink hover:bg-floor/60"
              }`}
            >
              <Icon name="upload" className="h-8 w-8" />
              <span className="font-medium">{t.cv.drop}</span>
              <span className="text-xs text-soft">{t.cv.limit}</span>
              <input
                id={inputId}
                type="file"
                accept="application/pdf,.pdf"
                onChange={(event) => {
                  choose(event.target.files?.[0]);
                  event.target.value = "";
                }}
                className="sr-only"
              />
            </label>
            {error && <Note className="mt-4">{error}</Note>}
            {file && (
              <div className="backstage-in mt-4 flex flex-wrap items-center gap-3 rounded-md bg-floor p-3">
                <Icon name="cv" className="h-6 w-6" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    <bdi>{file.name}</bdi>
                  </p>
                  <p className="text-xs text-soft">
                    {t.cv.selected}, <bdi>{Math.ceil(file.size / 1024)} KB</bdi>
                  </p>
                </div>
                <Button look="quiet" onClick={() => setFile(null)} disabled={isSaving}>
                  {t.common.cancel}
                </Button>
                <Button look="primary" onClick={publish} busy={isSaving}>
                  {isSaving ? t.cv.publishing : cv?.url ? t.cv.replace : t.cv.publish}
                </Button>
              </div>
            )}
          </Panel>

          <Panel title={t.cv.live}>
            {cv?.url ? (
              <>
                <FirstPage key={cv.updatedAt} dataUrl={cv.url} label={cv.fileName} />
                <p className="mt-4 break-words text-sm font-medium">
                  <bdi>{cv.fileName}</bdi>
                </p>
                {cv.updatedAt && <p className="mt-0.5 text-xs text-soft">{format(t.cv.updated, { date: formatDay(cv.updatedAt, lang) })}</p>}
              </>
            ) : (
              <p className="text-sm text-soft">{t.cv.none}</p>
            )}
          </Panel>
        </div>
      </Loadable>
    </>
  );
}
