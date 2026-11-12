"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function nextPath(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/";
  return value;
}

function AccessForm() {
  const params = useSearchParams();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      if (!response.ok) {
        setError("授权码不正确");
        return;
      }
      window.location.assign(nextPath(params.get("next")));
    } catch {
      setError("暂时无法验证，请稍后再试");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} style={{ display: "grid", gap: 12, width: "min(100%, 360px)" }}>
      <label htmlFor="access-code" style={{ fontSize: 13, letterSpacing: "0.08em" }}>授权码</label>
      <input
        id="access-code"
        name="code"
        type="password"
        autoComplete="current-password"
        value={code}
        onChange={(event) => setCode(event.target.value)}
        required
        style={{ border: "1px solid #cbd5e1", background: "#fff", padding: "12px 14px", fontSize: 16 }}
      />
      {error ? <p role="alert" style={{ color: "#b91c1c", fontSize: 14 }}>{error}</p> : null}
      <button type="submit" disabled={pending} style={{ background: "#0f172a", color: "#fff", padding: "12px 16px" }}>
        {pending ? "验证中" : "进入"}
      </button>
    </form>
  );
}

export default function AccessPage() {
  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24 }}>
      <div>
        <p style={{ fontSize: 13, letterSpacing: "0.14em", color: "#64748b" }}>QIUBIN</p>
        <h1 style={{ fontSize: 40, margin: "8px 0 20px" }}>Qbin</h1>
        <Suspense fallback={null}>
          <AccessForm />
        </Suspense>
      </div>
    </main>
  );
}
