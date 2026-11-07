"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  createHubCardAction,
  deleteHubCardAction,
  reorderHubCardsAction,
  saveHubCardAction,
  saveHubSectionsAction,
} from "@/lib/actions/hub";
import type { HubSection } from "@/lib/portal-defaults";
import type { MediaItem } from "@/components/admin/MediaLibrary";
import { MediaPicker } from "@/components/admin/MediaPicker";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import type { DocumentStatus } from "@/lib/utils";

export type HubCardRow = {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  summary: string;
  image: string;
  status: DocumentStatus;
  order: number;
  collection: "hub" | "techIP";
};

export function HubPageClient({
  sections: initialSections,
  cards: initialCards,
  mediaItems,
}: {
  sections: HubSection[];
  cards: HubCardRow[];
  mediaItems: MediaItem[];
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  const [sections, setSections] = useState(initialSections);
  const [cards, setCards] = useState(initialCards);
  const [activeKey, setActiveKey] = useState<HubSection["key"]>(initialSections[0]?.key ?? "hub");
  const [newTitle, setNewTitle] = useState("");

  const active = sections.find((s) => s.key === activeKey) ?? sections[0];
  const sectionCards = useMemo(
    () =>
      cards
        .filter((c) => c.collection === active?.collection)
        .sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug)),
    [cards, active]
  );

  function run(fn: () => Promise<{ ok: boolean; error?: string }>, done?: string) {
    setError("");
    setOk("");
    start(async () => {
      const result = await fn();
      if (!result.ok) setError(result.error || "失败");
      else if (done) setOk(done);
    });
  }

  function patchCard(id: string, patch: Partial<HubCardRow>) {
    setCards((list) => list.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  }

  function move(index: number, dir: -1 | 1) {
    const next = index + dir;
    if (next < 0 || next >= sectionCards.length) return;
    const ordered = [...sectionCards];
    [ordered[index], ordered[next]] = [ordered[next], ordered[index]];
    const ids = ordered.map((c) => c.id);
    setCards((list) =>
      list.map((c) => {
        const i = ids.indexOf(c.id);
        return i >= 0 ? { ...c, order: i + 1 } : c;
      })
    );
    run(() => reorderHubCardsAction(ids), "已排序");
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[220px_1fr]">
      <Card className="space-y-3">
        <p className="text-sm font-medium">分区</p>
        <ul className="space-y-1">
          {sections.map((section) => (
            <li key={section.key}>
              <button
                type="button"
                className={`w-full rounded-md px-3 py-2 text-left text-sm ${
                  section.key === activeKey ? "bg-zinc-900 text-white" : "hover:bg-zinc-100"
                }`}
                onClick={() => setActiveKey(section.key)}
              >
                <span className="block font-medium">{section.title}</span>
                <span className={section.key === activeKey ? "text-xs text-white/70" : "text-xs text-zinc-500"}>
                  {section.collection} · {cards.filter((c) => c.collection === section.collection).length} 张卡
                  {section.visible ? "" : " · 隐藏"}
                </span>
              </button>
            </li>
          ))}
        </ul>
        {active ? (
          <div className="space-y-2 border-t border-zinc-100 pt-3">
            <Label className="text-xs">分区标题</Label>
            <Input
              value={active.title}
              onChange={(e) =>
                setSections((list) =>
                  list.map((s) => (s.key === active.key ? { ...s, title: e.target.value } : s))
                )
              }
            />
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={active.visible}
                onChange={(e) =>
                  setSections((list) =>
                    list.map((s) => (s.key === active.key ? { ...s, visible: e.target.checked } : s))
                  )
                }
              />
              门户可见
            </label>
            <Button
              size="sm"
              disabled={pending}
              onClick={() => run(() => saveHubSectionsAction(sections), "分区已保存")}
            >
              保存分区
            </Button>
          </div>
        ) : null}
      </Card>

      <div className="space-y-3">
        <p className="text-sm text-zinc-500">
          对齐 Techstore「首页 Hub」：左选分区，中编卡片（标题 / 封面 / 排序）。正文仍在文档页。
        </p>
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        {ok ? <p className="text-sm text-emerald-700">{ok}</p> : null}

        {sectionCards.map((card, index) => (
          <Card key={card.id} className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs text-zinc-500">卡片 {index + 1} · {card.slug}</p>
              <div className="flex gap-1">
                <Button type="button" size="sm" variant="outline" disabled={index === 0} onClick={() => move(index, -1)}>
                  上移
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={index === sectionCards.length - 1}
                  onClick={() => move(index, 1)}
                >
                  下移
                </Button>
                <Link href={`/docs/${card.id}`} className="text-xs text-sky-700 hover:underline self-center px-2">
                  编辑正文
                </Link>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    run(async () => {
                      const result = await deleteHubCardAction(card.id);
                      if (result.ok) setCards((list) => list.filter((c) => c.id !== card.id));
                      return result;
                    }, "已删除")
                  }
                >
                  删除
                </Button>
              </div>
            </div>
            <div className="grid gap-3 md:grid-cols-[160px_1fr]">
              <div className="overflow-hidden rounded-lg bg-zinc-100">
                {card.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={card.image} alt="" className="h-28 w-full object-cover" />
                ) : (
                  <div className="flex h-28 items-center justify-center text-xs text-zinc-400">无封面</div>
                )}
              </div>
              <div className="grid gap-2 md:grid-cols-2">
                <div className="md:col-span-2">
                  <Label className="mb-1 block text-xs">标题</Label>
                  <Input value={card.title} onChange={(e) => patchCard(card.id, { title: e.target.value })} />
                </div>
                <div>
                  <Label className="mb-1 block text-xs">副标题</Label>
                  <Input value={card.subtitle} onChange={(e) => patchCard(card.id, { subtitle: e.target.value })} />
                </div>
                <div>
                  <Label className="mb-1 block text-xs">状态</Label>
                  <Select
                    value={card.status}
                    onChange={(e) => patchCard(card.id, { status: e.target.value as DocumentStatus })}
                  >
                    <option value="PUBLISHED">已发布</option>
                    <option value="DRAFT">草稿（门户不显示）</option>
                    <option value="ARCHIVED">已归档</option>
                  </Select>
                </div>
                <div className="md:col-span-2">
                  <Label className="mb-1 block text-xs">封面图 URL</Label>
                  <Input value={card.image} onChange={(e) => patchCard(card.id, { image: e.target.value })} />
                  <div className="mt-2">
                    <MediaPicker items={mediaItems} value={card.image} onChange={(url) => patchCard(card.id, { image: url })} />
                  </div>
                </div>
              </div>
            </div>
            <Button
              size="sm"
              disabled={pending}
              onClick={() =>
                run(
                  () =>
                    saveHubCardAction({
                      id: card.id,
                      title: card.title,
                      subtitle: card.subtitle,
                      summary: card.summary || card.subtitle,
                      image: card.image,
                      status: card.status,
                    }),
                  "卡片已保存"
                )
              }
            >
              保存卡片
            </Button>
          </Card>
        ))}

        <Card className="space-y-3">
          <p className="text-sm font-medium">添加卡片</p>
          <div className="flex flex-wrap gap-2">
            <Input
              className="max-w-xs"
              placeholder="新卡片标题"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
            />
            <Button
              size="sm"
              disabled={pending || !active}
              onClick={() =>
                run(async () => {
                  if (!active) return { ok: false, error: "未选分区" };
                  const result = await createHubCardAction({
                    collection: active.collection,
                    title: newTitle,
                  });
                  if (result.ok) {
                    setNewTitle("");
                    router.refresh();
                  }
                  return result;
                }, "已添加")
              }
            >
              添加
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
