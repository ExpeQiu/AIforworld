"use client";

import { useRef, useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  deleteDocumentsAction,
  saveDocumentAction,
  setDocumentsStatusAction,
} from "@/lib/actions/documents";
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
import { MarkdownHtmlView } from "@/components/admin/MarkdownHtmlView";
import { BodyMediaInsert } from "@/components/admin/BodyMediaInsert";
import { buildPortalFrontmatter } from "@/lib/portal-frontmatter";
import { portalCollectionLabel } from "@/lib/portal-labels";
import { buildResumeFrontmatter, resumeExtraYaml } from "@/lib/resume-frontmatter";
import { resumeCollectionLabel } from "@/lib/resume-labels";

type BodyMode = "edit" | "preview" | "html";

type Options = {
  types: string[];
  domains: string[];
  collections: string[];
  schemaTypes: string[];
};

const RESUME_EXTRA_HINT: Record<string, string> = {
  profile: "一般无需附属 YAML",
  stages: "一般无需附属 YAML",
  boards: "domains 数组写在此（key / name / tags）",
  skills: "一般无需附属 YAML",
  products: "wiki 外链数组写在此",
  projects: "deliverables / evidence / wiki 写在此",
};

type Props = {
  siteId: SiteId;
  kind: SiteKind;
  options: Options;
  slugOptions?: SlugOption[];
  mediaItems?: MediaItem[];
  seriesOptions?: SlugOption[];
  techIpOptions?: SlugOption[];
  skillOptions?: SlugOption[];
  boardOptions?: SlugOption[];
  productOptions?: SlugOption[];
  stageOptions?: SlugOption[];
  defaultCollection?: string;
  /** 右侧栏附加（版本历史等） */
  aside?: ReactNode;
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
  seriesOptions = [],
  techIpOptions = [],
  skillOptions = [],
  boardOptions = [],
  productOptions = [],
  stageOptions = [],
  defaultCollection,
  aside,
}: Props) {
  const catalogKind = kind === "resume" || kind === "product";
  const router = useRouter();
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [okMsg, setOkMsg] = useState("");
  const [bodyMode, setBodyMode] = useState<BodyMode>("edit");
  const fm = initial?.frontmatter ?? {};

  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [body, setBody] = useState(initial?.body ?? "");

  function insertIntoBody(snippet: string) {
    const el = bodyRef.current;
    const startPos = el?.selectionStart ?? body.length;
    const endPos = el?.selectionEnd ?? body.length;
    const before = body.slice(0, startPos);
    const after = body.slice(endPos);
    const needsPadBefore = before.length > 0 && !before.endsWith("\n");
    const needsPadAfter = after.length > 0 && !after.startsWith("\n");
    const chunk = `${needsPadBefore ? "\n\n" : ""}${snippet}${needsPadAfter ? "\n\n" : ""}`;
    const next = `${before}${chunk}${after}`;
    setBody(next);
    setBodyMode("edit");
    requestAnimationFrame(() => {
      const node = bodyRef.current;
      if (!node) return;
      node.focus();
      const cursor = before.length + chunk.length;
      node.setSelectionRange(cursor, cursor);
    });
  }
  const [status, setStatus] = useState<DocumentStatus>(initial?.status ?? "DRAFT");
  const [collection, setCollection] = useState(
    String(
      fm.collection ??
        defaultCollection ??
        (catalogKind ? (kind === "product" ? "products" : "projects") : options.collections[0] ?? "hub")
    )
  );
  const [frontmatterYaml, setFrontmatterYaml] = useState(
    catalogKind ? resumeExtraYaml(fm, String(fm.collection ?? defaultCollection ?? (kind === "product" ? "products" : "projects"))) : ""
  );
  const [headline, setHeadline] = useState(String(fm.headline ?? ""));
  const [focus, setFocus] = useState(String(fm.focus ?? ""));
  const [periodStart, setPeriodStart] = useState(String(fm.period_start ?? ""));
  const [periodEnd, setPeriodEnd] = useState(String(fm.period_end ?? ""));
  const [org, setOrg] = useState(String(fm.org ?? ""));
  const [resumeRole, setResumeRole] = useState(String(fm.role ?? ""));
  const [short, setShort] = useState(String(fm.short ?? ""));
  const [line, setLine] = useState(String(fm.line ?? "self"));
  const [vendor, setVendor] = useState(String(fm.vendor ?? ""));
  const [stance, setStance] = useState(String(fm.stance ?? "owned"));
  const [period, setPeriod] = useState(String(fm.period ?? ""));
  const [audience, setAudience] = useState(String(fm.audience ?? ""));
  const [modules, setModules] = useState(listToCsv(fm.modules));
  const [boundary, setBoundary] = useState(String(fm.boundary ?? ""));
  const [contribution, setContribution] = useState(String(fm.contribution ?? ""));
  const [productRelated, setProductRelated] = useState<string[]>(
    Array.isArray(fm.related) ? fm.related.map(String) : csvToList(listToCsv(fm.related))
  );
  const [resumeSkills, setResumeSkills] = useState<string[]>(
    Array.isArray(fm.skills) ? fm.skills.map(String) : csvToList(listToCsv(fm.skills))
  );
  const [resumeBoards, setResumeBoards] = useState<string[]>(
    Array.isArray(fm.boards) ? fm.boards.map(String) : csvToList(listToCsv(fm.boards))
  );
  const [resumeProducts, setResumeProducts] = useState<string[]>(
    Array.isArray(fm.products) ? fm.products.map(String) : csvToList(listToCsv(fm.products))
  );
  const [stage, setStage] = useState(String(fm.stage ?? ""));
  const [highlight, setHighlight] = useState(fm.highlight === true);
  const [outcome, setOutcome] = useState(String(fm.outcome ?? ""));
  const [featuredOrder, setFeaturedOrder] = useState(
    fm.featured_order === undefined || fm.featured_order === null ? "" : String(fm.featured_order)
  );
  const [summary, setSummary] = useState(String(fm.summary ?? ""));
  const [subtitle, setSubtitle] = useState(String(fm.subtitle ?? ""));
  const [image, setImage] = useState(String(fm.image ?? ""));
  const [group, setGroup] = useState(
    String(fm.group ?? (String(fm.collection) === "techIP" ? "tech-ip" : "hub"))
  );
  const [order, setOrder] = useState(String(fm.order ?? 0));
  const [series, setSeries] = useState(String(fm.series ?? seriesOptions[0]?.slug ?? ""));
  const [part, setPart] = useState(String(fm.part ?? ""));
  const [publishedAt, setPublishedAt] = useState(
    String(fm.published_at ?? new Date().toISOString().slice(0, 10))
  );
  const [techIps, setTechIps] = useState<string[]>(
    Array.isArray(fm.tech_ips) ? fm.tech_ips.map(String) : csvToList(listToCsv(fm.tech_ips))
  );
  const [type, setType] = useState(String(fm.type ?? options.types[0] ?? "concept"));
  const [domain, setDomain] = useState(String(fm.domain ?? options.domains[0] ?? ""));
  const [coreTakeaway, setCoreTakeaway] = useState(String(fm.core_takeaway ?? ""));
  const [lastUpdated, setLastUpdated] = useState(
    String(fm.last_updated ?? fm.updated_at ?? new Date().toISOString().slice(0, 10))
  );
  const [geoPublish, setGeoPublish] = useState(fm.geo_publish !== false);
  const [schemaType, setSchemaType] = useState(
    String(fm.schema_type ?? options.schemaTypes[0] ?? "TechArticle")
  );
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

  function switchResumeCollection(next: string) {
    setCollection(next);
    if (next === "profile") setSlug("profile");
    setFrontmatterYaml(resumeExtraYaml(fm, next));
  }

  function buildFrontmatter(): Record<string, unknown> | null {
    if (catalogKind) {
      let extra: unknown = {};
      if (frontmatterYaml.trim()) {
        try {
          extra = yaml.load(frontmatterYaml);
        } catch (err) {
          setError(err instanceof Error ? err.message : "附属 YAML 无法解析");
          return null;
        }
      }
      if (frontmatterYaml.trim() && (!extra || typeof extra !== "object" || Array.isArray(extra))) {
        setError("附属 YAML 应为对象");
        return null;
      }
      return buildResumeFrontmatter({
        title,
        slug,
        collection,
        headline,
        focus,
        period_start: periodStart,
        period_end: periodEnd,
        org,
        role: resumeRole,
        order: Number(order) || 0,
        summary,
        short,
        line,
        vendor,
        stance,
        period,
        audience,
        modules: csvToList(modules),
        boundary,
        contribution,
        related: productRelated,
        skills: resumeSkills,
        stage,
        highlight,
        domain,
        boards: resumeBoards,
        products: resumeProducts,
        outcome,
        updated_at: lastUpdated || undefined,
        featured_order: featuredOrder === "" ? undefined : Number(featuredOrder),
        extra: (extra as Record<string, unknown>) || {},
      });
    }
    if (kind === "portal") {
      if (collection === "articles" && !series.trim()) {
        setError("长文必须选择所属系列");
        return null;
      }
      return buildPortalFrontmatter({
        title,
        slug,
        collection,
        summary,
        subtitle: subtitle || undefined,
        image: image || undefined,
        group,
        order: Number(order) || 0,
        tech_ips: techIps,
        series: series.trim() || undefined,
        part: part === "" ? undefined : Number(part),
        published_at: publishedAt || undefined,
      });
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

  const showGroup = collection === "hub" || collection === "techIP";
  const showSeriesFields = collection === "articleSeries" || collection === "articles";
  const showArticleMeta = collection === "articles";

  const resumeFields = (
    <>
      {collection === "profile" ? (
        <>
          <Field label="headline">
            <Input value={headline} onChange={(e) => setHeadline(e.target.value)} required />
          </Field>
          <Field label="focus">
            <Input value={focus} onChange={(e) => setFocus(e.target.value)} required />
          </Field>
        </>
      ) : null}

      {collection === "stages" ? (
        <>
          <Field label="period_start">
            <Input value={periodStart} onChange={(e) => setPeriodStart(e.target.value)} placeholder="YYYY-MM" required />
          </Field>
          <Field label="period_end（空=至今）">
            <Input value={periodEnd} onChange={(e) => setPeriodEnd(e.target.value)} placeholder="YYYY-MM 或空" />
          </Field>
          <Field label="org">
            <Input value={org} onChange={(e) => setOrg(e.target.value)} required />
          </Field>
          <Field label="role">
            <Input value={resumeRole} onChange={(e) => setResumeRole(e.target.value)} required />
          </Field>
          <Field label="order">
            <Input type="number" value={order} onChange={(e) => setOrder(e.target.value)} />
          </Field>
        </>
      ) : null}

      {collection === "boards" ? (
        <>
          <Field label="summary">
            <Textarea className="min-h-[72px]" value={summary} onChange={(e) => setSummary(e.target.value)} required />
          </Field>
          <Field label="short">
            <Input value={short} onChange={(e) => setShort(e.target.value)} required />
          </Field>
          <Field label="order">
            <Input type="number" value={order} onChange={(e) => setOrder(e.target.value)} />
          </Field>
        </>
      ) : null}

      {collection === "skills" ? (
        <>
          <Field label="summary">
            <Textarea className="min-h-[72px]" value={summary} onChange={(e) => setSummary(e.target.value)} required />
          </Field>
          <Field label="order">
            <Input type="number" value={order} onChange={(e) => setOrder(e.target.value)} />
          </Field>
        </>
      ) : null}

      {collection === "products" ? (
        <>
          <Field label="line">
            <Select value={line} onChange={(e) => setLine(e.target.value)}>
              <option value="self">self · 自研</option>
              <option value="sap">sap</option>
              <option value="scrm">scrm</option>
            </Select>
          </Field>
          <Field label="stance">
            <Select value={stance} onChange={(e) => setStance(e.target.value)}>
              <option value="owned">owned</option>
              <option value="contributed">contributed</option>
            </Select>
          </Field>
          <Field label="vendor">
            <Input value={vendor} onChange={(e) => setVendor(e.target.value)} required />
          </Field>
          <Field label="order">
            <Input type="number" value={order} onChange={(e) => setOrder(e.target.value)} />
          </Field>
          <Field label="period">
            <Input value={period} onChange={(e) => setPeriod(e.target.value)} required />
          </Field>
          <Field label="role">
            <Input value={resumeRole} onChange={(e) => setResumeRole(e.target.value)} required />
          </Field>
          <Field label="audience">
            <Input value={audience} onChange={(e) => setAudience(e.target.value)} required />
          </Field>
          <Field label="summary">
            <Textarea className="min-h-[72px]" value={summary} onChange={(e) => setSummary(e.target.value)} required />
          </Field>
          <Field label="modules（逗号或换行）">
            <Textarea className="min-h-[72px]" value={modules} onChange={(e) => setModules(e.target.value)} required />
          </Field>
          <Field label="boundary">
            <Textarea className="min-h-[64px]" value={boundary} onChange={(e) => setBoundary(e.target.value)} required />
          </Field>
          <Field label="contribution">
            <Textarea className="min-h-[64px]" value={contribution} onChange={(e) => setContribution(e.target.value)} required />
          </Field>
          <Field label="skills（挂接技能）">
            <RelatedPicker options={skillOptions} value={resumeSkills} onChange={setResumeSkills} />
          </Field>
          <Field label="related（其它产品）">
            <RelatedPicker
              options={productOptions}
              value={productRelated}
              onChange={setProductRelated}
              excludeSlug={slug}
            />
          </Field>
        </>
      ) : null}

      {collection === "projects" ? (
        <>
          <Field label="stage（时间轴阶段）">
            <Select value={stage} onChange={(e) => setStage(e.target.value)} required>
              <option value="">选择阶段</option>
              {stageOptions.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.title} ({s.slug})
                </option>
              ))}
            </Select>
          </Field>
          <Field label="period">
            <Input value={period} onChange={(e) => setPeriod(e.target.value)} required />
          </Field>
          <Field label="highlight">
            <Select
              value={highlight ? "true" : "false"}
              onChange={(e) => setHighlight(e.target.value === "true")}
            >
              <option value="false">否</option>
              <option value="true">是</option>
            </Select>
          </Field>
          {highlight ? (
            <Field label="featured_order">
              <Input type="number" value={featuredOrder} onChange={(e) => setFeaturedOrder(e.target.value)} />
            </Field>
          ) : null}
          <Field label="domain">
            <Input value={domain} onChange={(e) => setDomain(e.target.value)} required />
          </Field>
          <Field label="summary">
            <Textarea className="min-h-[72px]" value={summary} onChange={(e) => setSummary(e.target.value)} required />
          </Field>
          <Field label="role（可选）">
            <Input value={resumeRole} onChange={(e) => setResumeRole(e.target.value)} />
          </Field>
          <Field label="outcome（可选）">
            <Textarea className="min-h-[64px]" value={outcome} onChange={(e) => setOutcome(e.target.value)} />
          </Field>
          <Field label="updated_at">
            <Input value={lastUpdated} onChange={(e) => setLastUpdated(e.target.value)} placeholder="YYYY-MM-DD" />
          </Field>
          <Field label="boards（所属板块）">
            <RelatedPicker options={boardOptions} value={resumeBoards} onChange={setResumeBoards} />
          </Field>
          <Field label="skills">
            <RelatedPicker options={skillOptions} value={resumeSkills} onChange={setResumeSkills} />
          </Field>
          <Field label="products">
            <RelatedPicker options={productOptions} value={resumeProducts} onChange={setResumeProducts} />
          </Field>
        </>
      ) : null}

      <Field label="附属 YAML（复杂数组）">
        <p className="mb-2 text-xs text-[var(--muted)]">
          {RESUME_EXTRA_HINT[collection] || "可选"}
        </p>
        <Textarea
          className="min-h-[120px] font-mono text-xs"
          value={frontmatterYaml}
          onChange={(e) => setFrontmatterYaml(e.target.value)}
          placeholder="留空亦可"
        />
      </Field>
    </>
  );

  const metaFields = (
    <div className="space-y-4">
      <Field label={catalogKind && collection === "profile" ? "姓名" : "标题"}>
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
          <option value="ARCHIVED">已归档</option>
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
              if (catalogKind) {
                switchResumeCollection(next);
                return;
              }
              setCollection(next);
              if (next === "profile") setSlug("profile");
              if (next === "techIP") setGroup("tech-ip");
              if (next === "hub") setGroup("hub");
            }}
          >
            {options.collections.map((c) => (
              <option key={c} value={c}>
                {kind === "portal"
                  ? portalCollectionLabel(c)
                  : catalogKind
                    ? resumeCollectionLabel(c)
                    : c}
              </option>
            ))}
          </Select>
        </Field>
      )}

      {catalogKind ? (
        resumeFields
      ) : kind === "portal" ? (
        <>
          <Field label="摘要">
            <Input value={summary} onChange={(e) => setSummary(e.target.value)} />
          </Field>
          {(collection === "hub" ||
            collection === "techIP" ||
            collection === "media" ||
            collection === "articles" ||
            collection === "articleSeries") && (
            <Field label={collection === "articles" || collection === "articleSeries" ? "副标题" : "副标题（catalog）"}>
              <Input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} />
            </Field>
          )}
          {(collection === "hub" ||
            collection === "techIP" ||
            collection === "media" ||
            collection === "articles" ||
            collection === "articleSeries") && (
            <Field label="封面图 URL">
              <Input value={image} onChange={(e) => setImage(e.target.value)} />
              <div className="mt-2">
                <MediaPicker items={mediaItems} value={image} onChange={setImage} />
              </div>
            </Field>
          )}
          {showGroup ? (
            <Field label="分组">
              <Select value={group} onChange={(e) => setGroup(e.target.value)}>
                <option value="hub">hub</option>
                <option value="tech-ip">tech-ip</option>
              </Select>
            </Field>
          ) : null}
          <Field label="排序">
            <Input type="number" value={order} onChange={(e) => setOrder(e.target.value)} />
          </Field>
          {showArticleMeta ? (
            <>
              <Field label="所属系列">
                <Select value={series} onChange={(e) => setSeries(e.target.value)} required>
                  <option value="">选择系列</option>
                  {seriesOptions.map((s) => (
                    <option key={s.slug} value={s.slug}>
                      {s.title} ({s.slug})
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="篇序 part">
                <Input type="number" value={part} onChange={(e) => setPart(e.target.value)} />
              </Field>
              <Field label="发布日 published_at">
                <Input value={publishedAt} onChange={(e) => setPublishedAt(e.target.value)} placeholder="YYYY-MM-DD" />
              </Field>
            </>
          ) : null}
          {showSeriesFields ? (
            <Field label="挂接能力 IP（tech_ips）">
              <RelatedPicker options={techIpOptions} value={techIps} onChange={setTechIps} />
            </Field>
          ) : null}
        </>
      ) : (
        <>
          <Field label="核心结论">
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
          <Field label="related（本站互链）">
            <RelatedPicker options={slugOptions} value={related} onChange={setRelated} excludeSlug={slug} />
          </Field>
          <Field label="tags">
            <Input value={tags} onChange={(e) => setTags(e.target.value)} />
          </Field>
          <Field label="confidence">
            <Input value={confidence} onChange={(e) => setConfidence(e.target.value)} />
          </Field>
          <Field label="sources">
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
        </>
      )}

      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      {okMsg ? <p className="text-sm text-emerald-700">{okMsg}</p> : null}
      <div className="flex flex-wrap items-center gap-3 border-t border-[var(--border)] pt-4">
        <Button type="submit" disabled={pending}>
          {pending ? "保存中…" : "保存"}
        </Button>
        {initial?.id ? (
          <>
            <Button
              type="button"
              variant="danger"
              disabled={pending}
              onClick={() => {
                if (!confirm(`确认删除「${title || slug}」？仅删库，不删前台仓文件。此操作不可恢复。`)) {
                  return;
                }
                setError("");
                setOkMsg("");
                start(async () => {
                  const result = await deleteDocumentsAction([initial.id]);
                  if (!result.ok) {
                    setError("删除失败");
                    return;
                  }
                  console.info("[cmsai] doc_delete_from_form", { id: initial.id, slug });
                  router.push("/docs");
                  router.refresh();
                });
              }}
            >
              删除
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={pending || status === "ARCHIVED"}
              onClick={() => {
                setError("");
                setOkMsg("");
                start(async () => {
                  const result = await setDocumentsStatusAction([initial.id], "ARCHIVED");
                  if (!result.ok) {
                    setError("归档失败");
                    return;
                  }
                  setStatus("ARCHIVED");
                  setOkMsg("已归档");
                  console.info("[cmsai] doc_archive_from_form", { id: initial.id, slug });
                  router.refresh();
                });
              }}
            >
              {status === "ARCHIVED" ? "已归档" : "归档"}
            </Button>
          </>
        ) : null}
        {kind === "portal" && slug ? (
          <PreviewLinks collection={collection} slug={slug} status={status} series={series || undefined} />
        ) : null}
      </div>
      {aside ? <div className="border-t border-[var(--border)] pt-4">{aside}</div> : null}
    </div>
  );

  return (
    <form
      className="grid gap-6 lg:h-[calc(100dvh-7.5rem)] lg:grid-cols-[2fr_1fr] lg:items-stretch"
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
      <div className="flex min-h-[24rem] min-w-0 flex-col rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 lg:min-h-0">
        <div className="mb-2 flex shrink-0 flex-wrap items-center justify-between gap-3">
          <Label>正文 Markdown</Label>
          <div className="inline-flex rounded-md border border-[var(--border)] bg-white p-0.5 text-xs">
            {(
              [
                { id: "edit", label: "编辑" },
                { id: "preview", label: "预览" },
                { id: "html", label: "HTML" },
              ] as const
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                className={`rounded px-2.5 py-1 transition-colors ${
                  bodyMode === mode.id
                    ? "bg-[var(--primary)] text-[var(--primary-fg)]"
                    : "text-[var(--muted)] hover:text-[var(--foreground)]"
                }`}
                onClick={() => setBodyMode(mode.id)}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>
        {bodyMode === "edit" ? (
          <div className="mb-2 shrink-0">
            <BodyMediaInsert items={mediaItems} onInsert={insertIntoBody} />
          </div>
        ) : null}
        <div className="relative min-h-0 flex-1">
          {bodyMode === "preview" ? (
            <div className="absolute inset-0">
              <MarkdownPreview source={body} />
            </div>
          ) : bodyMode === "html" ? (
            <div className="absolute inset-0">
              <MarkdownHtmlView source={body} />
            </div>
          ) : (
            <Textarea
              ref={bodyRef}
              className="absolute inset-0 h-full min-h-0 resize-none font-mono text-sm leading-6"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="在此编写 Markdown… 可用上方按钮插入图片 / 视频链接"
              spellCheck={false}
            />
          )}
        </div>
      </div>
      <div className="min-h-0 min-w-0 overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
        {metaFields}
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
