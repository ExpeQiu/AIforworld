"use client";

import { useState, useTransition } from "react";
import {
  deleteMapDomainAction,
  deleteMapTechniqueAction,
  saveMapDomainAction,
  saveMapTechniqueAction,
} from "@/lib/actions/map";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export type MapEditorDomain = {
  id: string;
  domainKey: string;
  name: string;
  order: number;
  backgroundImage: string;
  techniques: {
    id: string;
    techniqueKey: string;
    name: string;
    description: string;
    keyInnovation: string;
    coverImage: string;
    order: number;
    parentId: string;
  }[];
};

export function MapEditor({ domains }: { domains: MapEditorDomain[] }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  function run(fn: () => Promise<{ ok: boolean; error?: string }>) {
    setError("");
    setOk("");
    start(async () => {
      const result = await fn();
      if (!result.ok) setError(result.error || "失败");
      else setOk("已保存");
    });
  }

  return (
    <div className="space-y-6">
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      {ok ? <p className="text-sm text-emerald-700">{ok}</p> : null}

      {domains.map((domain) => (
        <Card key={domain.id} className="space-y-4">
          <form
            className="grid gap-3 md:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              run(() =>
                saveMapDomainAction({
                  id: domain.id,
                  domainKey: String(fd.get("domainKey") || ""),
                  name: String(fd.get("name") || ""),
                  order: Number(fd.get("order") || 0),
                  backgroundImage: String(fd.get("backgroundImage") || ""),
                })
              );
            }}
          >
            <Field label="领域 key">
              <Input name="domainKey" defaultValue={domain.domainKey} required />
            </Field>
            <Field label="名称">
              <Input name="name" defaultValue={domain.name} required />
            </Field>
            <Field label="排序">
              <Input name="order" type="number" defaultValue={domain.order} />
            </Field>
            <Field label="背景图 URL">
              <Input name="backgroundImage" defaultValue={domain.backgroundImage} />
            </Field>
            <div className="flex gap-2 md:col-span-2">
              <Button type="submit" size="sm" disabled={pending}>
                保存领域
              </Button>
              <Button
                type="button"
                size="sm"
                variant="danger"
                disabled={pending}
                onClick={() => run(() => deleteMapDomainAction(domain.id))}
              >
                删除领域
              </Button>
            </div>
          </form>

          <div className="space-y-3 border-t border-zinc-100 pt-4">
            {domain.techniques.map((tech) => (
              <form
                key={tech.id}
                className="grid gap-2 rounded-md border border-zinc-100 p-3 md:grid-cols-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  const fd = new FormData(e.currentTarget);
                  run(() =>
                    saveMapTechniqueAction({
                      id: tech.id,
                      domainId: domain.id,
                      techniqueKey: String(fd.get("techniqueKey") || ""),
                      name: String(fd.get("name") || ""),
                      description: String(fd.get("description") || ""),
                      keyInnovation: String(fd.get("keyInnovation") || ""),
                      coverImage: String(fd.get("coverImage") || ""),
                      order: Number(fd.get("order") || 0),
                      parentId: String(fd.get("parentId") || "") || null,
                    })
                  );
                }}
              >
                <Input name="techniqueKey" defaultValue={tech.techniqueKey} required />
                <Input name="name" defaultValue={tech.name} required />
                <Textarea name="description" className="md:col-span-2" defaultValue={tech.description} />
                <Input name="keyInnovation" placeholder="关键创新" defaultValue={tech.keyInnovation} />
                <Input name="coverImage" placeholder="封面 URL" defaultValue={tech.coverImage} />
                <Input name="order" type="number" defaultValue={tech.order} />
                <Input name="parentId" placeholder="parentId（可空）" defaultValue={tech.parentId} />
                <div className="flex gap-2 md:col-span-2">
                  <Button type="submit" size="sm" disabled={pending}>
                    保存节点
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    disabled={pending}
                    onClick={() => run(() => deleteMapTechniqueAction(tech.id))}
                  >
                    删除
                  </Button>
                </div>
              </form>
            ))}

            <form
              className="grid gap-2 rounded-md bg-zinc-50 p-3 md:grid-cols-2"
              onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                run(async () => {
                  const result = await saveMapTechniqueAction({
                    domainId: domain.id,
                    techniqueKey: String(fd.get("techniqueKey") || ""),
                    name: String(fd.get("name") || ""),
                    description: String(fd.get("description") || ""),
                    order: Number(fd.get("order") || domain.techniques.length + 1),
                  });
                  if (result.ok) e.currentTarget.reset();
                  return result;
                });
              }}
            >
              <Input name="techniqueKey" placeholder="新节点 key" required />
              <Input name="name" placeholder="名称" required />
              <Input name="description" className="md:col-span-2" placeholder="描述" />
              <Input name="order" type="number" placeholder="排序" />
              <Button type="submit" size="sm" disabled={pending}>
                新增节点
              </Button>
            </form>
          </div>
        </Card>
      ))}

      <Card>
        <form
          className="grid gap-3 md:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            run(async () => {
              const result = await saveMapDomainAction({
                domainKey: String(fd.get("domainKey") || ""),
                name: String(fd.get("name") || ""),
                order: Number(fd.get("order") || domains.length + 1),
                backgroundImage: String(fd.get("backgroundImage") || ""),
              });
              if (result.ok) e.currentTarget.reset();
              return result;
            });
          }}
        >
          <p className="md:col-span-2 text-sm font-medium">新增领域</p>
          <Input name="domainKey" placeholder="domain-key" required />
          <Input name="name" placeholder="名称" required />
          <Input name="order" type="number" placeholder="排序" />
          <Input name="backgroundImage" placeholder="背景图 URL" />
          <Button type="submit" size="sm" disabled={pending}>
            新增领域
          </Button>
        </form>
      </Card>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="mb-1 block">{label}</Label>
      {children}
    </div>
  );
}
