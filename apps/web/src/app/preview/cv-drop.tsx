"use client";

import { useId, useState } from "react";
import { Button, buttonClasses, cx, Heading, Icon, InlineAlert, Meta, Text } from "@/components/ui";

type State =
  | { kind: "idle" }
  | { kind: "dragging" }
  | { kind: "reading"; name: string }
  | { kind: "rejected" };

const MAX_BYTES = 5 * 1024 * 1024;

export function CvDrop() {
  const inputId = useId();
  const errorId = useId();
  const [state, setState] = useState<State>({ kind: "idle" });

  // Preview only: the file never leaves the browser (spec §10 applies once uploads are real).
  function accept(file: File | undefined) {
    if (!file) return;
    if (file.type !== "application/pdf" || file.size > MAX_BYTES) {
      setState({ kind: "rejected" });
      return;
    }
    setState({ kind: "reading", name: file.name });
  }

  if (state.kind === "reading") {
    return (
      <div className="flex min-h-70 flex-col justify-between rounded-card bg-surface-page p-6 text-fg">
        <div>
          <Meta>Reading your CV</Meta>
          <Heading as="p" size="card-title" className="mt-2 break-all">
            {state.name}
          </Heading>
          <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-surface-sunken" aria-hidden>
            <div className="h-full w-1/3 animate-loader rounded-full bg-surface-brand motion-reduce:animate-none" />
          </div>
        </div>
        <div className="flex items-end justify-between gap-4">
          <Meta weight="regular">Preview only. Nothing was uploaded.</Meta>
          <Button onClick={() => setState({ kind: "idle" })}>Start again</Button>
        </div>
      </div>
    );
  }

  const dragging = state.kind === "dragging";
  const rejected = state.kind === "rejected";

  return (
    <label
      htmlFor={inputId}
      onDragOver={(e) => {
        e.preventDefault();
        setState({ kind: "dragging" });
      }}
      onDragLeave={() => setState({ kind: "idle" })}
      onDrop={(e) => {
        e.preventDefault();
        accept(e.dataTransfer.files[0]);
      }}
      className={cx(
        "group flex min-h-70 cursor-pointer flex-col justify-between rounded-card p-6 text-fg",
        "transition-[background-color,box-shadow] duration-(--duration-micro) ease-(--ease-press)",
        dragging ? "bg-surface-raised ring-4 ring-action-go" : "bg-surface-page",
      )}
    >
      <div>
        <Meta>Start here</Meta>
        <Heading as="p" size="statement" className="mt-2">
          Drop your CV
        </Heading>
        <Text tone="subtle" className="mt-2">
          PDF, up to 5 MB. We read it and show you what fits.
        </Text>
        {rejected && (
          <InlineAlert id={errorId} className="mt-3">
            That file isn't a PDF under 5 MB. Export your CV as a PDF and try again.
          </InlineAlert>
        )}
      </div>
      <span
        className={buttonClasses({
          variant: "go",
          size: "lg",
          icon: true,
          className: "self-start group-hover:bg-action-go-hover",
        })}
      >
        <Icon name="upload" stroke={2} />
        Find my matches
      </span>
      <input
        id={inputId}
        type="file"
        accept="application/pdf"
        className="sr-only"
        aria-describedby={rejected ? errorId : undefined}
        aria-invalid={rejected || undefined}
        onChange={(e) => accept(e.target.files?.[0])}
      />
    </label>
  );
}
