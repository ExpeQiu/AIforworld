"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { restoreVersionAction } from "@/lib/actions/documents";
import { Button } from "@/components/ui/button";

export type VersionRow = {
  id: string;
  version: number;
  title: string;
  status: string;
  createdAt: string;
};

export function VersionList({ documentId, versions }: { documentId: string; versions: VersionRow[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();

  if (versions.length === 0) {
    return <p className="text-sm text-zinc-500">尚无版本快照</p>;
  }

  return (
    <ul className="space-y-2">
      {versions.map((v) => (
        <li key={v.id} className="flex items-center justify-between rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm">
          <div>
            <p className="font-medium">
              v{v.version} · {v.title}
            </p>
            <p className="text-xs text-zinc-500">
              {v.status} · {v.createdAt}
            </p>
          </div>
          <Button
            size="sm"
            variant="outline"
            disabled={pending}
            onClick={() => {
              if (!confirm(`回滚到 v${v.version}？会生成新版本。`)) return;
              start(async () => {
                await restoreVersionAction(documentId, v.id);
                router.refresh();
              });
            }}
          >
            回滚
          </Button>
        </li>
      ))}
    </ul>
  );
}
