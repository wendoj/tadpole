import type { ReactNode } from "react";
import { Icon } from "./ui";

export function StepCard({
  number,
  title,
  text,
  children,
}: {
  number: string;
  title: string;
  text: string;
  children: ReactNode;
}) {
  return (
    <div className="step-card">
      <div className="snippet">{children}</div>
      <div className="text">
        <span className="number">{number}</span>
        <h3>{title}</h3>
        <p>{text}</p>
      </div>
    </div>
  );
}

export function DitherGlow({
  tone = "accent",
  anchor = "top",
}: {
  tone?: "accent" | "ink";
  anchor?: "top" | "bottom" | "edges" | "phone";
}) {
  return (
    <div className="dither" data-tone={tone} data-anchor={anchor} aria-hidden="true">
      <span className="layer" />
      <span className="layer" />
      <span className="layer" />
      <span className="layer" />
    </div>
  );
}

export function TabItem({ icon, label, active = false }: { icon: string; label: string; active?: boolean }) {
  return (
    <span className="tab-item" data-active={active}>
      <Icon name={icon} />
      {label}
    </span>
  );
}

export function LogoTile({
  name,
  logo,
  mark,
  size = "md",
}: {
  name: string;
  logo?: string;
  mark?: string;
  size?: "md" | "lg";
}) {
  return (
    <div className="logo-tile" data-size={size}>
      {logo && <img src={logo} alt="" width={28} height={28} />}
      {mark && <Icon name={mark} />}
      <span>{name}</span>
    </div>
  );
}

export function TrustItem({ icon, title, text }: { icon: string; title: string; text: string }) {
  return (
    <div className="trust">
      <span className="icon-box">
        <Icon name={icon} />
      </span>
      <div>
        <h3>{title}</h3>
        <p>{text}</p>
      </div>
    </div>
  );
}

export function StatBlock({ number, label }: { number: string; label: string }) {
  return (
    <div className="stat">
      <div className="number">{number}</div>
      <div className="label">{label}</div>
    </div>
  );
}
