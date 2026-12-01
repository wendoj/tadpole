"use client";

import { useSearchParams } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";
import { CommandBlock, KeyField } from "@/components/copy";
import { Button, DotSeparator, Icon } from "@/components/ui";
import { call, formatPrice, type License, type Machine } from "@/lib/api";

const machineLimit = 3;

function day(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function moment(iso: string) {
  return new Date(iso).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function SignIn({
  message,
  onSubmit,
}: {
  message: string;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <section className="panel">
      <h2>Sign in</h2>
      <p className="panel-note">
        Enter the email you bought with. We will send a sign-in link that works for 15 minutes.
      </p>
      <form onSubmit={onSubmit} className="sign-in">
        <label className="input">
          <span className="sr-only">Email</span>
          <input type="email" name="email" required placeholder="you@example.com" autoComplete="email" />
        </label>
        <button type="submit" className="button" data-tone="solid" data-size="md">
          Send link
        </button>
      </form>
      {message && (
        <p className="notice" role="status">
          {message}
        </p>
      )}
    </section>
  );
}

function MachineRow({ machine, onRemove }: { machine: Machine; onRemove: () => void }) {
  return (
    <div className="machine">
      <span className="icon-box">
        <Icon name="laptop" />
      </span>
      <div className="text">
        <div className="name">
          <span>{machine.id.slice(0, 8)}</span>
          {!machine.active && <span className="tag">Inactive</span>}
        </div>
        <div className="meta">
          <span>First seen {day(machine.firstSeen)}</span>
          <DotSeparator />
          <span>Synced {moment(machine.lastSeen)}</span>
        </div>
      </div>
      <Button tone="danger" size="sm" onClick={onRemove}>
        Remove
      </Button>
    </div>
  );
}

function LicensePanels({
  license,
  onRotate,
  onRemove,
}: {
  license: License;
  onRotate: () => void;
  onRemove: (machine: string) => void;
}) {
  const active = license.machines.filter((machine) => machine.active).length;
  const free = Math.max(machineLimit - active, 0);
  return (
    <>
      <section className="panel">
        <h2>Feed · lifetime</h2>
        <dl className="facts">
          <dt>Paid</dt>
          <dd>
            {formatPrice(license.priceMinor, license.currency)} on {day(license.createdAt)}
          </dd>
          <dt>Machines</dt>
          <dd>
            {active} of {machineLimit}
          </dd>
          <dt>Status</dt>
          <dd>{license.revokedAt ? `Revoked on ${day(license.revokedAt)}` : "Active"}</dd>
        </dl>
      </section>
      <section className="panel panel-machines">
        <div className="panel-head">
          <h2>Machines</h2>
          <span>
            {active} of {machineLimit} in use · {free} free
          </span>
        </div>
        {license.machines.map((machine) => (
          <MachineRow key={machine.id} machine={machine} onRemove={() => onRemove(machine.id)} />
        ))}
        {!license.revokedAt && free > 0 && (
          <div className="free-seat">
            <span className="icon-box" />
            <span>
              {free === 1 ? "One free seat." : `${free} free seats.`} Run{" "}
              <code className="inline-code">tadpole sync --key</code> on another machine to use it.
            </span>
          </div>
        )}
      </section>
      {!license.revokedAt && (
        <section className="panel panel-row">
          <div>
            <h2>Rotate key</h2>
            <p className="panel-note">
              Issue a new key if this one leaked. The old key stops working on every machine, so you&rsquo;ll
              sync each one again.
            </p>
          </div>
          <Button tone="danger" onClick={onRotate}>
            Rotate key
          </Button>
        </section>
      )}
    </>
  );
}

function NewKey({ licenseKey }: { licenseKey: string }) {
  return (
    <section className="panel key-panel">
      <div className="panel-head">
        <h2>Your new key</h2>
        <span>Copy it now. It will not be shown again.</span>
      </div>
      <KeyField licenseKey={licenseKey} />
      <div className="divider">
        <h2>Sync it on each machine</h2>
        <CommandBlock command={`tadpole sync --key ${licenseKey}`} />
      </div>
    </section>
  );
}

export function Manage() {
  const token = useSearchParams().get("token") ?? "";
  const [session, setSession] = useState("");
  const [licenses, setLicenses] = useState<License[]>([]);
  const [message, setMessage] = useState("");
  const [newKey, setNewKey] = useState("");

  useEffect(() => {
    if (!token) return;
    call<{ session: string; licenses: License[] }>("/v1/license/session", {
      method: "POST",
      body: JSON.stringify({ token }),
    })
      .then((result) => {
        setSession(result.session);
        setLicenses(result.licenses);
        window.history.replaceState(null, "", "/license");
      })
      .catch((e) => setMessage(e instanceof Error ? e.message : "sign-in failed"));
  }, [token]);

  async function sendLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = new FormData(event.currentTarget).get("email");
    try {
      const result = await call<{ status: string }>("/v1/license/link", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      setMessage(result.status);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "could not send the link");
    }
  }

  async function refresh() {
    const result = await call<{ licenses: License[] }>("/v1/license", { session });
    setLicenses(result.licenses);
  }

  async function rotate(id: string) {
    if (!window.confirm("The current key stops working on every machine. Continue?")) return;
    try {
      const result = await call<{ key: string }>(`/v1/license/${id}/rotate`, { method: "POST", session });
      setNewKey(result.key);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "could not rotate the key");
    }
  }

  async function removeMachine(id: string, machine: string) {
    try {
      await call(`/v1/license/${id}/machines/${machine}/remove`, { method: "POST", session });
      await refresh();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "could not remove the machine");
    }
  }

  if (!session) return <SignIn message={message} onSubmit={sendLink} />;

  return (
    <>
      {message && (
        <p className="notice" data-tone="danger" role="alert">
          {message}
        </p>
      )}
      {newKey && <NewKey licenseKey={newKey} />}
      {licenses.map((license) => (
        <LicensePanels
          key={license.id}
          license={license}
          onRotate={() => rotate(license.id)}
          onRemove={(machine) => removeMachine(license.id, machine)}
        />
      ))}
    </>
  );
}
