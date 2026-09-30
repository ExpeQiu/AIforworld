"use client";

import { useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { saveDocumentAction } from "@/lib/actions/documents";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import yaml from "js-yaml";
import { csvToList, listToCsv } from "@/lib/utils";
import type { DocumentStatus } from "@/lib/utils";
import type { SiteId, SiteKind } from "@/lib/sites-config";
import { MarkdownPreview } from "@/components/admin/MarkdownPreview";
import { RelatedPicker, type SlugOption } from "@/components/admin/RelatedPicker";
import { MediaPicker } from "@/components/admin/MediaPicker";
import type { MediaItem } from "@/components/admin/MediaLibrary";
import { PreviewLinks } from "@/components/admin/PreviewLinks";

type Options = {
  types: string[];
  domains: string[];
  collections: string[];
  schemaTypes: string[];
};

const RESUME_HINT: Record<string, string> = {
  profile: "headline、focus。姓名写在标题。",
  stages: "period_start、period_end、org、role、order",
  boards: "summary、short、order、domains",
  skills: "summary、order",
  products: "line、vendor、order、stance、period、role、audience、summary、modules、boundary、contribution、related、skills",
  projects: "stage、period、highlight、summary、domain、boards、skills、products",
};

function resumeExtraYaml(fm: Record<string, unknown>) {
  const rest = { ...fm };
  delete rest.title;
  delete rest.slug;
  delete rest.collection;
  delete rest.name;
  if (Object.keys(rest).length === 0) return "";
  return yaml.dump(rest, { lineWidth: 100, noRefs: true }).trimEnd();
}

type Props = {
  siteId: SiteId;
  kind: SiteKind;
  options: Options;
  slugOptions?: SlugOption[];
  mediaItems?: MediaItem[];
  initial?: {
    id: string;
    slug: string;
    title: string;
    body: string;
    status: DocumentStatus;
    frontmatter: Record<string, unknown>;
  };
};

export function DocumentForm({
  siteId,
  kind,
  options,
  initial,
  slugOptions = [],
  mediaItems = [],
}: Props) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [okMsg, setOkMsg] = useState("");
  const [preview, setPreview] = useState(false);
  const fm = initial?.frontmatter ?? {};

  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [body, setBody] = useState(initial?.body ?? "");
  const [status, setStatus] = useState<DocumentStatus>(initial?.status ?? "DRAFT");
  const [collection, setCollection] = useState(
    String(fm.collection ?? (kind === "resume" ? "projects" : options.collections[0] ?? "hub"))
  );
  const [frontmatterYaml, setFrontmatterYaml] = useState(kind === "resume" ? resumeExtraYaml(fm) : "");
  const [summary, setSummary] = useState(String(fm.summary ?? ""));
  const [subtitle, setSubtitle] = useState(String(fm.subtitle ?? ""));
  const [image, setImage] = useState(String(fm.image ?? ""));
  const [group, setGroup] = useState(String(fm.group ?? "hub"));
  const [order, setOrder] = useState(String(fm.order ?? 0));
  const [type, setType] = useState(String(fm.type ?? options.types[0] ?? "concept"));
  const [domain, setDomain] = useState(String(fm.domain ?? options.domains[0] ?? ""));
  const [coreTakeaway, setCoreTakeaway] = useState(String(fm.core_takeaway ?? ""));
  const [lastUpdated, setLastUpdated] = useState(String(fm.last_updated ?? new Date().toISOString().slice(0, 10)));
  const [geoPublish, setGeoPublish] = useState(fm.geo_publish !== false);
  const [schemaType, setSchemaType] = useState(String(fm.schema_type ?? options.schemaTypes[0] ?? "TechArticle"));
  const [related, setRelated] = useState<string[]>(csvToList(listToCsv(fm.related)));
  const [tags, setTags] = useState(listToCsv(fm.tags));
  const [confidence, setConfidence] = useState(String(fm.confidence ?? ""));
  const [sources, setSources] = useState(listToCsv(fm.sources));
  const [applicableSeries, setApplicableSeries] = useState(listToCsv(fm.applicable_series));
  const [productKind, setProductKind] = useState(String(fm.product_kind ?? ""));
  const [techTags, setTechTags] = useState(listToCsv(fm.tech_tags));
  const [brandSlug, setBrandSlug] = useState(String(fm.brand_slug ?? ""));
  const [salesRank, setSalesRank] = useState(String(fm.sales_rank_snapshot ?? ""));
  const [assetKind, setAssetKind] = useState(String(fm.asset_kind ?? ""));
  const [assetTags, setAssetTags] = useState(listToCsv(fm.asset_tags));
  const [region, setRegion] = useState(String(fm.region ?? ""));
  const [benchmark, setBenchmark] = useState(String(fm.benchmark ?? ""));

  function buildFrontmatter(): Record<string, unknown> | null {
    if (kind === "resume") {
      let extra: unknown = {};
      if (frontmatterYaml.trim()) {
        try {
          extra = yaml.load(frontmatterYaml);
        } catch (err) {
          setError(err instanceof Error ? err.message : "frontmatter YAML 无法解析");
          return null;
        }
      }
      if (!extra || typeof extra !== "object" || Array.isArray(extra)) {
        setError("frontmatter 应为对象");
        return null;
      }
      const data: Record<string, unknown> = {
        ...(extra as Record<string, unknown>),
        title,
        slug: collection === "profile" ? "profile" : slug,
        collection,
      };
      if (collection === "profile") data.name = title;
      return data;
    }
    if (kind === "portal") {
      return {
        title,
        slug,
        collection,
        summary,
        subtitle: subtitle || undefined,
        image: image || undefined,
        group: collection === "hub" || collection === "techIP" ? group : undefined,
        order: Number(order) || 0,
      };
    }
    const data: Record<string, unknown> = {
      title,
      slug,
      type,
      domain,
      core_takeaway: coreTakeaway,
      last_updated: lastUpdated,
      geo_publish: geoPublish,
      schema_type: schemaType,
      related,
      tags: csvToList(tags),
      confidence: confidence || undefined,
      sources: csvToList(sources),
    };
    if (siteId === "ai-wiki" || siteId === "autocar-wiki") {
      data.applicable_series = csvToList(applicableSeries);
    }
    if (siteId === "autocar-wiki") {
      data.product_kind = productKind || undefined;
      data.tech_tags = csvToList(techTags);
      data.brand_slug = brandSlug || undefined;
      data.sales_rank_snapshot = salesRank || undefined;
    }
    if (siteId === "fanc-wiki") {
      data.asset_kind = assetKind || undefined;
      data.asset_tags = csvToList(assetTags);
      data.region = region || undefined;
      data.benchmark = benchmark || undefined;
    }
    return data;
  }

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        setError("");
        setOkMsg("");
        start(async () => {
          const frontmatter = buildFrontmatter();
          if (!frontmatter) return;
          const result = await saveDocumentAction({
            id: initial?.id,
            slug: collection === "profile" ? "profile" : slug,
            title,
            body,
            status,
            frontmatter,
          });
          if (!result.ok) {
            setError(result.error);
            return;
          }
          setOkMsg("已保存");
          if (!initial?.id) {
            router.push(`/docs/${result.id}`);
          }
          router.refresh();
        });
      }}
    >
      <div className="grid gap-4 md:grid-cols-2">
        <Field label={kind === "resume" && collection === "profile" ? "姓名" : "标题"}>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} required />
        </Field>
        <Field label="Slug">
          <Input
            value={collection === "profile" ? "profile" : slug}
            onChange={(e) => setSlug(e.target.value)}
            required
            disabled={Boolean(initial) || collection === "profile"}
          />
        </Field>
        <Field label="状态">
          <Select value={status} onChange={(e) => setStatus(e.target.value as DocumentStatus)}>
            <option value="DRAFT">草稿</option>
            <option value="PUBLISHED">已发布</option>
          </Select>
        </Field>
        {kind === "wiki" ? (
          <>
            <Field label="类型">
              <Select value={type} onChange={(e) => setType(e.target.value)}>
                {options.types.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="领域">
              <Select value={domain} onChange={(e) => setDomain(e.target.value)}>
                {options.domains.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="schema_type">
              <Select value={schemaType} onChange={(e) => setSchemaType(e.target.value)}>
                {options.schemaTypes.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </Select>
            </Field>
          </>
        ) : (
          <Field label="集合">
            <Select
              value={collection}
              disabled={Boolean(initial)}
              onChange={(e) => {
                const next = e.target.value;
                setCollection(next);
                if (next === "profile") setSlug("profile");
              }}
            >
              {options.collections.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </Field>
        )}
      </div>

      {kind === "resume" ? (
        <Field label="Frontmatter YAML">
          <p className="mb-2 text-xs text-zinc-500">{RESUME_HINT[collection] || "按集合填写字段"}</p>
          <Textarea
            className="min-h-[220px] font-mono"
            value={frontmatterYaml}
            onChange={(e) => setFrontmatterYaml(e.target.value)}
          />
        </Field>
      ) : kind === "portal" ? (
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="摘要">
            <Input value={summary} onChange={(e) => setSummary(e.target.value)} />
          </Field>
          <Field label="副标题（catalog）">
            <Input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} />
          </Field>
          <Field label="封面图 URL">
            <Input value={image} onChange={(e) => setImage(e.target.value)} />
            <div className="mt-2">
              <MediaPicker items={mediaItems} value={image} onChange={setImage} />
            </div>
          </Field>
          <Field label="分组">
            <Select value={group} onChange={(e) => setGroup(e.target.value)}>
              <option value="hub">hub</option>
              <option value="tech-ip">tech-ip</option>
            </Select>
          </Field>
          <Field label="排序">
            <Input type="number" value={order} onChange={(e) => setOrder(e.target.value)} />
          </Field>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="核心结论" className="md:col-span-2">
            <Input value={coreTakeaway} onChange={(e) => setCoreTakeaway(e.target.value)} required />
          </Field>
          <Field label="last_updated">
            <Input value={lastUpdated} onChange={(e) => setLastUpdated(e.target.value)} />
          </Field>
          <Field label="GEO 发布">
            <Select value={geoPublish ? "true" : "false"} onChange={(e) => setGeoPublish(e.target.value === "true")}>
              <option value="true">是</option>
              <option value="false">否</option>
            </Select>
          </Field>
          <Field label="related（本站互链）" className="md:col-span-2">
            <RelatedPicker
              options={slugOptions}
              value={related}
              onChange={setRelated}
              excludeSlug={slug}
            />
          </Field>
          <Field label="tags">
            <Input value={tags} onChange={(e) => setTags(e.target.value)} />
          </Field>
          <Field label="confidence">
            <Input value={confidence} onChange={(e) => setConfidence(e.target.value)} />
          </Field>
          <Field label="sources" className="md:col-span-2">
            <Input value={sources} onChange={(e) => setSources(e.target.value)} />
          </Field>
          {(siteId === "ai-wiki" || siteId === "autocar-wiki") && (
            <Field label="applicable_series">
              <Input value={applicableSeries} onChange={(e) => setApplicableSeries(e.target.value)} />
            </Field>
          )}
          {siteId === "autocar-wiki" && (
            <>
              <Field label="product_kind">
                <Select value={productKind} onChange={(e) => setProductKind(e.target.value)}>
                  <option value="">（空）</option>
                  <option value="brand">brand</option>
                  <option value="model">model</option>
                  <option value="tech">tech</option>
                </Select>
              </Field>
              <Field label="brand_slug">
                <Input value={brandSlug} onChange={(e) => setBrandSlug(e.target.value)} />
              </Field>
              <Field label="tech_tags">
                <Input value={techTags} onChange={(e) => setTechTags(e.target.value)} />
              </Field>
              <Field label="sales_rank_snapshot">
                <Input value={salesRank} onChange={(e) => setSalesRank(e.target.value)} />
              </Field>
            </>
          )}
          {siteId === "fanc-wiki" && (
            <>
              <Field label="asset_kind">
                <Select value={assetKind} onChange={(e) => setAssetKind(e.target.value)}>
                  <option value="">（空）</option>
                  <option value="asset_class">asset_class</option>
                  <option value="index">index</option>
                  <option value="strategy">strategy</option>
                </Select>
              </Field>
              <Field label="region">
                <Select value={region} onChange={(e) => setRegion(e.target.value)}>
                  <option value="">（空）</option>
                  <option value="cn">cn</option>
                  <option value="us">us</option>
                  <option value="global">global</option>
                </Select>
              </Field>
              <Field label="asset_tags">
                <Input value={assetTags} onChange={(e) => setAssetTags(e.target.value)} />
              </Field>
              <Field label="benchmark">
                <Input value={benchmark} onChange={(e) => setBenchmark(e.target.value)} />
              </Field>
            </>
          )}
        </div>
      )}

      <div>
        <div className="mb-2 flex items-center justify-between">
          <Label>正文 Markdown</Label>
          <button type="button" className="text-xs text-sky-700" onClick={() => setPreview((v) => !v)}>
            {preview ? "编辑" : "预览"}
          </button>
        </div>
        {preview ? (
          <MarkdownPreview source={body} />
        ) : (
          <Textarea className="min-h-[320px] font-mono" value={body} onChange={(e) => setBody(e.target.value)} />
        )}
      </div>

      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      {okMsg ? <p className="text-sm text-emerald-700">{okMsg}</p> : null}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "保存中…" : "保存"}
        </Button>
        {kind === "portal" && slug ? (
          <PreviewLinks collection={collection} slug={slug} status={status} />
        ) : null}
      </div>
    </form>
  );
}

function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <Label className="mb-1 block">{label}</Label>
      {children}
    </div>
  );
}
