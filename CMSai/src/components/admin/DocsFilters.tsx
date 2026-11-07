import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { portalCollectionLabel } from "@/lib/portal-labels";
import { resumeCollectionLabel } from "@/lib/resume-labels";

export function DocsFilters({
  q,
  status,
  collection,
  collections,
  action = "/docs",
  labelCollections = false,
  labelKind = "portal",
}: {
  q: string;
  status: string;
  collection: string;
  collections: string[];
  action?: string;
  labelCollections?: boolean;
  labelKind?: "portal" | "resume";
}) {
  const labelFn = labelKind === "resume" ? resumeCollectionLabel : portalCollectionLabel;
  return (
    <form className="flex flex-wrap items-end gap-3" action={action} method="get">
      <div>
        <p className="mb-1 text-xs text-[var(--muted)]">搜索</p>
        <Input name="q" defaultValue={q} placeholder="标题 / slug / 正文" className="w-56" />
      </div>
      <div>
        <p className="mb-1 text-xs text-[var(--muted)]">状态</p>
        <Select name="status" defaultValue={status} className="w-36">
          <option value="">全部</option>
          <option value="PUBLISHED">已发布</option>
          <option value="DRAFT">草稿</option>
          <option value="ARCHIVED">已归档</option>
        </Select>
      </div>
      <div>
        <p className="mb-1 text-xs text-[var(--muted)]">集合</p>
        <Select name="collection" defaultValue={collection} className="w-40">
          <option value="">全部</option>
          {collections.map((c) => (
            <option key={c} value={c}>
              {labelCollections ? labelFn(c) : c}
            </option>
          ))}
        </Select>
      </div>
      <Button type="submit" size="sm">
        筛选
      </Button>
    </form>
  );
}
