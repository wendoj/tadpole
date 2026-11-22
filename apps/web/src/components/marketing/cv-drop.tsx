"use client";

import { useId, useState } from "react";
import { Button, buttonClasses, cx, Heading, Icon, InlineAlert, Meta, Text } from "@/components/ui";

type State = { kind: "idle" } | { kind: "dragging" } | { kind: "held"; name: string } | { kind: "rejected" };

const MAX_BYTES = 5 * 1024 * 1024;

export function CvDrop() {
  const inputId = useId();
  const errorId = useId();
  const [state, setState] = useState<State>({ kind: "idle" });

  // The file never leaves the browser yet. TODO(M2): post it to /api/cv and start profile_build (spec §7.1).
  function accept(file: File | undefined) {
    if (!file) return;
    if (file.type !== "application/pdf" || file.size > MAX_BYTES) {
      setState({ kind: "rejected" });
      return;
    }
    setState({ kind: "held", name: file.name });
  }

  if (state.kind === "held") {
    return (
      <div className="flex flex-col gap-5 rounded-card bg-surface-page p-6 text-fg sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="min-w-0">
          <Meta>Your CV looks right</Meta>
          <Heading as="p" size="card-title" className="mt-1 break-all">
            {state.name}
          </Heading>
          <Text tone="subtle" className="mt-2">
            Matching opens soon. We haven't sent your file anywhere, so drop it here again when we launch.
          </Text>
        </div>
        <Button onClick={() => setState({ kind: "idle" })} className="self-start sm:self-auto">
          Choose another file
        </Button>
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
        "group flex cursor-pointer flex-col gap-5 rounded-card p-6 text-fg sm:flex-row sm:items-center sm:justify-between sm:p-8",
        "transition-[background-color,box-shadow] duration-(--duration-micro) ease-(--ease-press)",
        dragging ? "bg-surface-raised ring-4 ring-action-go" : "bg-surface-page",
      )}
    >
      <div>
        <Heading as="p" size="statement">
          Drop your CV here
        </Heading>
        <Text tone="subtle" className="mt-1">
          PDF, up to 5 MB.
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
          className: "self-start group-hover:bg-action-go-hover sm:self-auto",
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
