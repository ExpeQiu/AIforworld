"use client";

import { useState, useTransition } from "react";
import { exportCurrentSiteAction, importCurrentSiteAction } from "@/lib/actions/export";
import { Button } from "@/components/ui/button";

export function ExportPanel() {
  const [pending, start] = useTransition();
  const [includeDraft, setIncludeDraft] = useState(false);
  const [runVerify, setRunVerify] = useState(true);
  const [message, setMessage] = useState("");

  return (
    <div className="space-y-4">
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={includeDraft} onChange={(e) => setIncludeDraft(e.target.checked)} />
        草稿预览（写入 .cms-preview，不改正式站点）
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={runVerify} onChange={(e) => setRunVerify(e.target.checked)} />
        导出后跑本机 verify（不 deploy）
      </label>
      <div className="flex flex-wrap gap-3">
        <Button
          disabled={pending}
          onClick={() => {
            setMessage("");
            start(async () => {
              const result = await exportCurrentSiteAction({ includeDraft, runVerify });
              setMessage(result.ok ? `导出成功 ${result.exported} 篇 job=${result.jobId}` : result.error);
            });
          }}
        >
          {pending ? "处理中…" : "导出当前站"}
        </Button>
        <Button
          variant="outline"
          disabled={pending}
          onClick={() => {
            setMessage("");
            start(async () => {
              const result = await importCurrentSiteAction(false);
              setMessage(result.ok ? `导入 ${result.imported}，跳过 ${result.skipped}` : "导入失败");
            });
          }}
        >
          从仓导入（跳过已有）
        </Button>
        <Button
          variant="outline"
          disabled={pending}
          onClick={() => {
            setMessage("");
            start(async () => {
              const result = await importCurrentSiteAction(true);
              setMessage(result.ok ? `覆盖导入 ${result.imported}` : "导入失败");
            });
          }}
        >
          从仓覆盖导入
        </Button>
      </div>
      {message ? <p className="text-sm text-zinc-700">{message}</p> : null}
    </div>
  );
}
