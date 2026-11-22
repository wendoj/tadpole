"use client";
import { useActionState } from "react";
import { type ConfirmState, confirmProfile } from "@/app/actions";
import { buttonClasses, InlineAlert, Meta } from "@/components/ui";
import { GB_WORK_STATUSES, UK_PLACES, YEAR_LABELS } from "@/lib/places";

type Defaults = {
  yearOfStudy?: string;
  gradYear?: number;
  gbStatus?: string;
  places: string[];
  remoteOk: boolean;
};

const field = "flex flex-col gap-1.5";
const control =
  "h-10 rounded-panel border border-line bg-surface-raised px-3 text-body focus-visible:outline-2 focus-visible:outline-(--color-focus)";

export function ConfirmForm({ defaults, fromCv }: { defaults: Defaults; fromCv?: string }) {
  const [state, action, pending] = useActionState<ConfirmState, FormData>(confirmProfile, {});
  const thisYear = new Date().getFullYear();

  return (
    <form action={action} className="mt-8 flex flex-col gap-6">
      <div className={field}>
        <label htmlFor="yearOfStudy" className="text-label font-medium">
          Year of study
        </label>
        <select
          id="yearOfStudy"
          name="yearOfStudy"
          defaultValue={defaults.yearOfStudy ?? ""}
          required
          className={control}
        >
          <option value="" disabled>
            Choose one
          </option>
          {Object.entries(YEAR_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        {fromCv && <Meta tone="faint">From your CV: {fromCv}</Meta>}
      </div>

      <div className={field}>
        <label htmlFor="gradYear" className="text-label font-medium">
          Graduation year
        </label>
        <input
          id="gradYear"
          name="gradYear"
          type="number"
          inputMode="numeric"
          min={thisYear - 5}
          max={thisYear + 7}
          defaultValue={defaults.gradYear}
          required
          className={`${control} tabular-nums`}
        />
      </div>

      <fieldset className={field}>
        <legend className="text-label font-medium">Your right to work in the UK</legend>
        {GB_WORK_STATUSES.map((s) => (
          <label key={s.value} className="flex items-center gap-2 text-body">
            <input
              type="radio"
              name="gbStatus"
              value={s.value}
              defaultChecked={defaults.gbStatus === s.value}
              required
              className="size-4 accent-(--color-action-primary)"
            />
            {s.label}
          </label>
        ))}
        <Meta tone="faint">
          This only hides roles that say they can't sponsor visas. For what your visa allows, see{" "}
          <a
            href="https://www.gov.uk/student-visa/work"
            className="text-fg-link"
            target="_blank"
            rel="noreferrer"
          >
            GOV.UK
          </a>
          .
        </Meta>
      </fieldset>

      <fieldset className={field}>
        <legend className="text-label font-medium">Where do you want to work?</legend>
        <Meta tone="faint">Leave them all unticked for anywhere in the UK.</Meta>
        <div className="mt-1 grid grid-cols-2 gap-x-4 gap-y-1.5 sm:grid-cols-3">
          {UK_PLACES.map((p) => (
            <label key={p.id} className="flex items-center gap-2 text-body">
              <input
                type="checkbox"
                name="places"
                value={p.id}
                defaultChecked={defaults.places.includes(p.id)}
                className="size-4 accent-(--color-action-primary)"
              />
              {p.label}
            </label>
          ))}
        </div>
        <label className="mt-2 flex items-center gap-2 text-body">
          <input
            type="checkbox"
            name="remoteOk"
            defaultChecked={defaults.remoteOk}
            className="size-4 accent-(--color-action-primary)"
          />
          Remote roles are fine too
        </label>
      </fieldset>

      {state.error && <InlineAlert>{state.error}</InlineAlert>}
      <button
        type="submit"
        aria-busy={pending || undefined}
        disabled={pending}
        className={buttonClasses({ variant: "primary", size: "lg", className: "self-start" })}
      >
        {pending ? "Finding your matches…" : "Show my matches"}
      </button>
    </form>
  );
}
