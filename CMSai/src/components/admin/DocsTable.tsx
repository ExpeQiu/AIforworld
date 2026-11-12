"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { deleteDocumentsAction, setDocumentsStatusAction } from "@/lib/actions/documents";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export type DocRow = {
  id: string;
  title: string;
  slug: string;
  collection: string;
  status: string;
  updatedAt: string;
  type: string;
  /** 标题点击目标；默认 `/docs/:id` */
  href?: string;
};

export function DocsTable({
  rows,
}: {
  rows: DocRow[];
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [selected, setSelected] = useState<string[]>([]);
  const [message, setMessage] = useState("");

  function toggle(id: string) {
    setSelected((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  }

  function run(action: () => Promise<{ ok: boolean; count?: number }>, label: string) {
    setMessage("");
    start(async () => {
      const result = await action();
      setSelected([]);
      setMessage(result.ok ? `${label} ${result.count ?? 0} 篇` : "操作失败");
      router.refresh();
    });
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          disabled={pending || selected.length === 0}
          onClick={() => run(() => setDocumentsStatusAction(selected, "PUBLISHED"), "已发布")}
        >
          批量发布
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={pending || selected.length === 0}
          onClick={() => run(() => setDocumentsStatusAction(selected, "DRAFT"), "已撤为草稿")}
        >
          批量撤稿
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={pending || selected.length === 0}
          onClick={() => run(() => setDocumentsStatusAction(selected, "ARCHIVED"), "已归档")}
        >
          批量归档
        </Button>
        <Button
          size="sm"
          variant="danger"
          disabled={pending || selected.length === 0}
          onClick={() => {
            if (!confirm(`删除选中的 ${selected.length} 篇？仅删库，不删前台仓文件。`)) return;
            run(() => deleteDocumentsAction(selected), "已删除");
          }}
        >
          批量删除
        </Button>
        {message ? <span className="text-sm text-zinc-500">{message}</span> : null}
      </div>
      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-50 text-zinc-500">
            <tr>
              <th className="px-3 py-2">
                <input
                  type="checkbox"
                  checked={rows.length > 0 && selected.length === rows.length}
                  onChange={(e) => setSelected(e.target.checked ? rows.map((r) => r.id) : [])}
                />
              </th>
              <th className="px-4 py-2 font-medium">标题</th>
              <th className="px-4 py-2 font-medium">slug</th>
              <th className="px-4 py-2 font-medium">集合</th>
              <th className="px-4 py-2 font-medium">状态</th>
              <th className="px-4 py-2 font-medium">更新</th>
              <th className="px-4 py-2 font-medium">操作</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((doc) => (
              <tr key={doc.id} className="border-t border-zinc-100">
                <td className="px-3 py-2">
                  <input type="checkbox" checked={selected.includes(doc.id)} onChange={() => toggle(doc.id)} />
                </td>
                <td className="px-4 py-2">
                  <Link className="hover:underline" href={doc.href || `/docs/${doc.id}`}>
                    {doc.title}
                  </Link>
                </td>
                <td className="px-4 py-2 font-mono text-xs">{doc.slug}</td>
                <td className="px-4 py-2">{doc.collection}</td>
                <td className="px-4 py-2">
                  <Badge
                    tone={
                      doc.status === "PUBLISHED" ? "green" : doc.status === "ARCHIVED" ? "zinc" : "amber"
                    }
                  >
                    {doc.status === "ARCHIVED" ? "已归档" : doc.status}
                  </Badge>
                </td>
                <td className="px-4 py-2 text-zinc-500">
                  {doc.updatedAt}
                  {doc.type ? ` · ${doc.type}` : ""}
                </td>
                <td className="px-4 py-2">
                  <div className="flex gap-2">
                    <button
                      className="text-xs text-sky-700 hover:underline"
                      disabled={pending || doc.status === "ARCHIVED"}
                      onClick={() =>
                        run(
                          () =>
                            setDocumentsStatusAction(
                              [doc.id],
                              doc.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED"
                            ),
                          doc.status === "PUBLISHED" ? "已撤稿" : "已发布"
                        )
                      }
                    >
                      {doc.status === "PUBLISHED" ? "撤稿" : "发布"}
                    </button>
                    <button
                      className="text-xs text-zinc-600 hover:underline"
                      disabled={pending || doc.status === "ARCHIVED"}
                      onClick={() => run(() => setDocumentsStatusAction([doc.id], "ARCHIVED"), "已归档")}
                    >
                      归档
                    </button>
                    <button
                      className="text-xs text-red-700 hover:underline"
                      disabled={pending}
                      onClick={() => {
                        if (!confirm(`删除「${doc.title}」？`)) return;
                        run(() => deleteDocumentsAction([doc.id]), "已删除");
                      }}
                    >
                      删除
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 ? (
              <tr>
                <td className="px-4 py-8 text-center text-zinc-500" colSpan={7}>
                  没有匹配的文档
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
