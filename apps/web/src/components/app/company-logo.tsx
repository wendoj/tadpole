"use client";
import { useState } from "react";
/** The employer's logo from /api/logo, or its initial when there is none or it fails to load. */
export function CompanyLogo({
  companyId,
  name,
  hasLogo,
}: {
  companyId: string;
  name: string;
  hasLogo: boolean;
}) {
  const [failed, setFailed] = useState(false);
  if (!hasLogo || failed) {
    return (
      <span
        aria-hidden
        className="flex size-8 shrink-0 items-center justify-center rounded-panel bg-surface-sunken text-label font-medium text-fg-subtle"
      >
        {name.charAt(0).toUpperCase()}
      </span>
    );
  }
  return (
    <span className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-panel bg-surface-raised ring-1 ring-line">
      {/* biome-ignore lint/performance/noImgElement: a 20px cached logo from our own route gains nothing from next/image */}
      <img
        src={`/api/logo/${encodeURIComponent(companyId)}`}
        alt=""
        width={20}
        height={20}
        loading="lazy"
        onError={() => setFailed(true)}
        className="size-5 object-contain"
      />
    </span>
  );
}
