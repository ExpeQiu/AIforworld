"use client";

import { useState, useTransition } from "react";
import { saveSiteSettingsAction } from "@/lib/actions/settings";
import type { HeroCta, PortalSettings, WikiLink } from "@/lib/portal-defaults";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function SiteSettingsForm({ initial }: { initial: PortalSettings }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  const [name, setName] = useState(initial.name);
  const [slogan, setSlogan] = useState(initial.slogan);
  const [description, setDescription] = useState(initial.description);
  const [keywords, setKeywords] = useState(initial.keywords.join(", "));
  const [heroCtas, setHeroCtas] = useState<HeroCta[]>(initial.heroCtas);
  const [wikiLinks, setWikiLinks] = useState<WikiLink[]>(initial.wikiLinks);

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        setError("");
        setOk("");
        start(async () => {
          const result = await saveSiteSettingsAction({
            name,
            slogan,
            description,
            keywords: keywords.split(/[,，]/).map((s) => s.trim()).filter(Boolean),
            heroCtas,
            wikiLinks,
            hubSections: initial.hubSections,
          });
          if (!result.ok) {
            setError(result.error);
            return;
          }
          setOk("已保存，门户将在下次请求读取");
        });
      }}
    >
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <Label className="mb-1 block">站点名</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div>
          <Label className="mb-1 block">口号</Label>
          <Input value={slogan} onChange={(e) => setSlogan(e.target.value)} />
        </div>
        <div className="md:col-span-2">
          <Label className="mb-1 block">描述</Label>
          <Textarea value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div className="md:col-span-2">
          <Label className="mb-1 block">关键词（逗号分隔）</Label>
          <Input value={keywords} onChange={(e) => setKeywords(e.target.value)} />
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-medium">首页 CTA</p>
        <div className="space-y-2">
          {heroCtas.map((cta, i) => (
            <div key={i} className="grid gap-2 md:grid-cols-2">
              <Input
                value={cta.label}
                placeholder="文案"
                onChange={(e) =>
                  setHeroCtas((list) => list.map((x, idx) => (idx === i ? { ...x, label: e.target.value } : x)))
                }
              />
              <Input
                value={cta.href}
                placeholder="/hub"
                onChange={(e) =>
                  setHeroCtas((list) => list.map((x, idx) => (idx === i ? { ...x, href: e.target.value } : x)))
                }
              />
            </div>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-medium">Wiki 外链（href 可被门户环境变量覆盖）</p>
        <div className="space-y-3">
          {wikiLinks.map((wiki, i) => (
            <div key={wiki.key || i} className="grid gap-2 md:grid-cols-2">
              <Input
                value={wiki.label}
                placeholder="名称"
                onChange={(e) =>
                  setWikiLinks((list) => list.map((x, idx) => (idx === i ? { ...x, label: e.target.value } : x)))
                }
              />
              <Input
                value={wiki.href}
                placeholder="https://"
                onChange={(e) =>
                  setWikiLinks((list) => list.map((x, idx) => (idx === i ? { ...x, href: e.target.value } : x)))
                }
              />
              <Input
                className="md:col-span-2"
                value={wiki.summary}
                placeholder="摘要"
                onChange={(e) =>
                  setWikiLinks((list) => list.map((x, idx) => (idx === i ? { ...x, summary: e.target.value } : x)))
                }
              />
            </div>
          ))}
        </div>
      </div>

      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      {ok ? <p className="text-sm text-emerald-700">{ok}</p> : null}
      <Button type="submit" disabled={pending}>
        {pending ? "保存中…" : "保存门户设置"}
      </Button>
    </form>
  );
}
