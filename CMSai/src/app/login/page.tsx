"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { withBasePath } from "@/lib/site-base";

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("admin");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--sidebar)] p-6">
      <Card className="w-full max-w-sm space-y-4 border-white/10 bg-[var(--card)]">
        <div>
          <p className="text-[10px] uppercase tracking-[0.16em] text-[var(--muted)]">CMSai</p>
          <h1 className="text-xl font-semibold tracking-tight text-[var(--foreground)]">登录内容后台</h1>
        </div>
        <form
          className="space-y-3"
          onSubmit={async (e) => {
            e.preventDefault();
            setPending(true);
            setError("");
            const result = await signIn("credentials", {
              identifier,
              password,
              redirect: false,
              callbackUrl: withBasePath("/"),
            });
            setPending(false);
            if (!result?.ok) {
              setError(result?.error === "CredentialsSignin" ? "账号或密码错误" : "登录失败，请重试");
              return;
            }
            router.push("/");
            router.refresh();
          }}
        >
          <div>
            <Label>账号</Label>
            <Input value={identifier} onChange={(e) => setIdentifier(e.target.value)} />
          </div>
          <div>
            <Label>密码</Label>
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          {error ? <p className="text-sm text-red-700">{error}</p> : null}
          <Button className="w-full" type="submit" disabled={pending}>
            {pending ? "登录中…" : "登录"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
