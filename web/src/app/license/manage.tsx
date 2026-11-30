"use client";

import { useSearchParams } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";
import { call, formatPrice, type License } from "@/lib/api";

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

  if (!session) {
    return (
      <>
        <p>Enter the email you bought with. We will send a sign-in link that works for 15 minutes.</p>
        <form onSubmit={sendLink} className="actions">
          <input type="email" name="email" required placeholder="you@example.com" />
          <button type="submit" className="button">
            Send link
          </button>
        </form>
        {message && <p className="muted">{message}</p>}
      </>
    );
  }

  return (
    <>
      {message && <p className="muted">{message}</p>}
      {newKey && (
        <>
          <p>Your new key. Copy it now; it will not be shown again.</p>
          <pre>tadpole sync --key {newKey}</pre>
        </>
      )}
      {licenses.map((license) => (
        <div key={license.id} className="box">
          <p>
            License from {new Date(license.createdAt).toLocaleDateString("en-GB")} ·{" "}
            {formatPrice(license.priceMinor, license.currency)}
            {license.revokedAt ? " · revoked" : ""}
          </p>
          <table>
            <thead>
              <tr>
                <th>Machine</th>
                <th>Last sync</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {license.machines.map((machine) => (
                <tr key={machine.id}>
                  <td>
                    <code>{machine.id.slice(0, 8)}</code> {machine.active ? "" : "(inactive)"}
                  </td>
                  <td>{new Date(machine.lastSeen).toLocaleString("en-GB")}</td>
                  <td>
                    <button type="button" onClick={() => removeMachine(license.id, machine.id)}>
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!license.revokedAt && (
            <div className="actions">
              <button type="button" className="button" onClick={() => rotate(license.id)}>
                Rotate key
              </button>
            </div>
          )}
        </div>
      ))}
    </>
  );
}
