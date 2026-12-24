"use client";

import { useState } from "react";

import { useAdminText } from "../AdminText";
import Button from "../ui/Button";
import Field, { inputClass } from "../ui/Field";
import { useFeedback } from "../ui/Feedback";
import { Loadable, Note, PageHeader, Panel } from "../ui/Page";

const FIELDS = [
  { key: "github", type: "url", placeholder: "https://github.com/…" },
  { key: "linkedin", type: "url", placeholder: "https://www.linkedin.com/in/…" },
  { key: "phone", type: "tel", placeholder: "+966…" },
  { key: "email", type: "email", placeholder: "name@example.com" },
];

/** The buttons beside the site's contact form. */
export default function Links({ content, links }) {
  const { t, errorText } = useAdminText();
  const { toast } = useFeedback();
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const save = async (event) => {
    event.preventDefault();
    setError("");
    setIsSaving(true);
    try {
      await links.save();
      toast(t.links.saved);
    } catch (failure) {
      console.error("Saving the links failed:", failure);
      setError(errorText(failure, { document: "socials" }));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <PageHeader title={t.links.title} lead={t.links.lead} />
      <Loadable status={content.status.links} onReload={() => content.retry("links")} rows={2}>
        <Panel className="max-w-2xl">
          <form onSubmit={save} className="space-y-5">
            {FIELDS.map(({ key, type, placeholder }) => (
              <Field key={key} label={t.links[key]}>
                {(field) => (
                  <input {...field} type={type} dir="ltr" placeholder={placeholder} value={links.value[key] ?? ""} onChange={(event) => links.change({ [key]: event.target.value })} className={inputClass} />
                )}
              </Field>
            ))}
            {error && <Note>{error}</Note>}
            <div className="flex flex-wrap gap-2 pt-1">
              <Button type="submit" look="primary" busy={isSaving} disabled={!links.isDirty}>
                {isSaving ? t.common.saving : t.links.save}
              </Button>
              {links.isDirty && (
                <Button look="quiet" onClick={links.discard} disabled={isSaving}>
                  {t.common.discard}
                </Button>
              )}
            </div>
          </form>
        </Panel>
      </Loadable>
    </>
  );
}
