"use client";

import { useEffect, useState, useTransition } from "react";
import {
  rotateAgentTokenAction,
  saveAgentGatewayAction,
  type AgentGatewayView,
} from "@/lib/actions/agent-gateway";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function AgentGatewayPanel({ initial }: { initial: AgentGatewayView }) {
  const [pending, start] = useTransition();
  const [view, setView] = useState(initial);
  const [publicBaseUrl, setPublicBaseUrl] = useState(initial.agentBase);
  const [allowDestructive, setAllowDestructive] = useState(initial.allowDestructive);
  const [allowCidrs, setAllowCidrs] = useState(initial.allowCidrs);
  const [manualToken, setManualToken] = useState("");
  const [revealedToken, setRevealedToken] = useState("");
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  useEffect(() => {
    setView(initial);
    setPublicBaseUrl(initial.agentBase);
    setAllowDestructive(initial.allowDestructive);
    setAllowCidrs(initial.allowCidrs);
    setManualToken("");
    setRevealedToken("");
    setError("");
    setOk("");
  }, [initial.siteId]); // eslint-disable-line react-hooks/exhaustive-deps -- 仅切换 Wiki 时重置，避免保存后清掉刚显示的 Token

  function copy(text: string) {
    void navigator.clipboard.writeText(text);
    setOk("已复制到剪贴板");
  }

  return (
    <div className="space-y-8">
      <section className="rounded-xl border border-zinc-200 bg-white p-5">
        <h3 className="text-sm font-semibold text-zinc-900">对外接入 · {view.siteName}</h3>
        <p className="mt-1 text-sm text-zinc-500">
          下面是 {view.siteName} 自己的地址。换到另一座 Wiki 时，路径里的站点名和 Token 都会换成那一站的。
        </p>
        <div className="mt-4 space-y-3">
          <div>
            <Label className="mb-1 block">本站 Agent Base</Label>
            <div className="flex gap-2">
              <Input value={publicBaseUrl} onChange={(e) => setPublicBaseUrl(e.target.value)} />
              <Button type="button" variant="outline" onClick={() => copy(publicBaseUrl)}>
                复制
              </Button>
            </div>
          </div>
          <div className="space-y-2 text-sm text-zinc-600">
            <p className="break-all">
              MCP： <code className="rounded bg-zinc-100 px-1 text-xs">{view.mcpUrl}</code>
            </p>
            <p className="break-all">
              命令： <code className="rounded bg-zinc-100 px-1 text-xs">{view.commandsUrl}/&#123;name&#125;</code>
            </p>
            <p className="break-all">
              清单： <code className="rounded bg-zinc-100 px-1 text-xs">{view.manifestUrl}</code>
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-zinc-200 bg-white p-5">
        <h3 className="text-sm font-semibold text-zinc-900">授权 Token</h3>
        <p className="mt-1 text-sm text-zinc-500">
          当前：{view.tokenMasked}
          {view.tokenConfigured ? " · 仅授权本 Wiki" : " · 未授权，调用会被拒绝"}
        </p>
        {revealedToken ? (
          <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm">
            <p className="font-medium text-amber-900">新 Token（仅显示一次，请立即保存）</p>
            <code className="mt-1 block break-all text-amber-950">{revealedToken}</code>
            <Button type="button" className="mt-2" size="sm" onClick={() => copy(revealedToken)}>
              复制 Token
            </Button>
          </div>
        ) : null}
        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            type="button"
            disabled={pending}
            onClick={() => {
              setError("");
              setOk("");
              start(async () => {
                const result = await rotateAgentTokenAction();
                if (!result.ok) {
                  setError(result.error);
                  return;
                }
                setView(result.view);
                setPublicBaseUrl(result.view.agentBase);
                setRevealedToken(result.token);
                setOk("已轮换 Token");
              });
            }}
          >
            轮换 Token
          </Button>
        </div>
        <div className="mt-4">
          <Label className="mb-1 block">或手动写入 Token（留空则保存时不改）</Label>
          <Input
            value={manualToken}
            onChange={(e) => setManualToken(e.target.value)}
            placeholder="cmsai-agent-…"
            autoComplete="off"
          />
        </div>
      </section>

      <section className="rounded-xl border border-zinc-200 bg-white p-5">
        <h3 className="text-sm font-semibold text-zinc-900">安全策略</h3>
        <label className="mt-3 flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={allowDestructive}
            onChange={(e) => setAllowDestructive(e.target.checked)}
          />
          允许本 Wiki 的破坏性命令（docs-delete，仍需 confirm）
        </label>
        <div className="mt-3">
          <Label className="mb-1 block">来源 IP / CIDR 白名单（逗号分隔，空=不限）</Label>
          <Textarea
            value={allowCidrs}
            onChange={(e) => setAllowCidrs(e.target.value)}
            placeholder="127.0.0.1,10.0.0.0/8"
            rows={2}
          />
        </div>
      </section>

      <section className="rounded-xl border border-zinc-200 bg-white p-5">
        <h3 className="text-sm font-semibold text-zinc-900">调用示例</h3>
        <pre className="mt-2 overflow-x-auto rounded-lg bg-zinc-950 p-3 text-xs text-zinc-100">
{`export CMS_AGENT_TOKEN='<${view.siteId} 的 token>'
export BASE='${publicBaseUrl}'

curl -sS -X POST -H "Authorization: Bearer $CMS_AGENT_TOKEN" \\
  -H "Content-Type: application/json" -H "X-CMS-Actor: cli:openclaw" \\
  -d '{"demo":true}' \\
  "$BASE/commands/docs-list"`}
        </pre>
      </section>

      <div className="flex items-center gap-3">
        <Button
          type="button"
          disabled={pending}
          onClick={() => {
            setError("");
            setOk("");
            start(async () => {
              const result = await saveAgentGatewayAction({
                publicBaseUrl,
                allowDestructive,
                allowCidrs,
                token: manualToken.trim() || undefined,
              });
              if (!result.ok) {
                setError(result.error);
                return;
              }
              setView(result.view);
              setPublicBaseUrl(result.view.agentBase);
              if (manualToken.trim()) {
                setRevealedToken(manualToken.trim());
                setManualToken("");
              }
              setOk("已保存");
            });
          }}
        >
          {pending ? "保存中…" : "保存配置"}
        </Button>
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        {ok ? <p className="text-sm text-emerald-700">{ok}</p> : null}
      </div>

      {view.updatedAt ? (
        <p className="text-xs text-zinc-400">
          上次更新 {view.updatedAt.replace("T", " ").slice(0, 19)}
          {view.updatedBy ? ` · ${view.updatedBy}` : ""}
        </p>
      ) : null}
    </div>
  );
}
