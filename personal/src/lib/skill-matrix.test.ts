import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  cellCount,
  filterSkillRows,
  intersectProjects,
  isCrossBoard,
  matrixMaxCell,
  type MatrixFilter,
  type MatrixSkill,
} from "./skill-matrix.ts";

const EMPTY: MatrixFilter = { skill: null, board: null, crossOnly: false };

function skill(partial: Partial<MatrixSkill> & Pick<MatrixSkill, "slug" | "title" | "projects">): MatrixSkill {
  return { summary: "", products: [], ...partial };
}

describe("skill matrix intersection", () => {
  const delivery = skill({
    slug: "delivery",
    title: "交付",
    products: [
      { slug: "sap-crm", title: "SAP CRM" },
      { slug: "writing-agent", title: "写作 Agent" },
    ],
    projects: [
      { slug: "a", title: "经销商 CRM", boards: ["auto", "strategy"] },
      { slug: "a", title: "重复引用", boards: ["auto"] },
      { slug: "b", title: "座舱助手", boards: ["auto", "ai-product"] },
      { slug: "c", title: "订单交货", boards: ["auto"] },
      { slug: "d", title: "私域线索", boards: ["auto", "strategy"] },
      { slug: "e", title: "写作 Agent", boards: ["ai-product"] },
      { slug: "f", title: "技能中台", boards: ["ai-product"] },
      { slug: "g", title: "编码 Agent", boards: ["ai-product"] },
      { slug: "h", title: "GEO 发布", boards: ["ai-product", "foresight"] },
    ],
  });

  const judgment = skill({
    slug: "judgment",
    title: "判断",
    projects: [{ slug: "x", title: "仅战略", boards: ["strategy"] }],
  });

  const orphan = skill({
    slug: "orphan",
    title: "无交集",
    projects: [{ slug: "z", title: "未挂板块", boards: [] }],
  });

  it("dedupes project slugs before counting a skill × board cell", () => {
    assert.equal(cellCount(delivery, "auto"), 4);
    assert.equal(cellCount(delivery, "ai-product"), 5);
    assert.equal(cellCount(delivery, "strategy"), 2);
    assert.equal(cellCount(delivery, "foresight"), 1);
  });

  it("treats multi-board projects as one project in each intersecting cell", () => {
    const slugs = intersectProjects(delivery, "auto").map((p) => p.slug);
    assert.deepEqual(slugs, ["a", "b", "c", "d"]);
    assert.ok(slugs.includes("b"));
    assert.equal(slugs.filter((s) => s === "b").length, 1);
  });

  it("does not count a project that does not intersect the board", () => {
    const slugs = intersectProjects(delivery, "auto").map((p) => p.slug);
    assert.equal(slugs.includes("e"), false);
    assert.equal(cellCount(judgment, "auto"), 0);
    assert.equal(cellCount(orphan, "auto"), 0);
  });

  it("keeps duplicate board tags on one project as a single board", () => {
    const tagged = skill({
      slug: "dup-board",
      title: "重复板块",
      projects: [{ slug: "p1", title: "P1", boards: ["auto", "auto", ""] }],
    });
    assert.equal(cellCount(tagged, "auto"), 1);
    assert.equal(isCrossBoard(tagged), false);
  });

  it("marks cross-board from full coverage even when a board filter is on", () => {
    assert.equal(isCrossBoard(delivery), true);
    const rows = filterSkillRows([delivery], { skill: null, board: "foresight", crossOnly: false });
    assert.equal(rows.length, 1);
    assert.equal(rows[0].crossBoard, true);
    assert.deepEqual(
      rows[0].projects.map((p) => p.slug),
      ["h"],
    );
  });

  it("filters the project list to the skill × board intersection", () => {
    const rows = filterSkillRows([delivery, judgment], { skill: "delivery", board: "auto", crossOnly: false });
    assert.equal(rows.length, 1);
    assert.deepEqual(
      rows[0].projects.map((p) => p.slug),
      ["a", "b", "c", "d"],
    );
  });

  it("board header filter keeps only skills with a non-empty intersection and trims each list", () => {
    const rows = filterSkillRows([delivery, judgment, orphan], {
      skill: null,
      board: "auto",
      crossOnly: false,
    });
    assert.deepEqual(
      rows.map((r) => r.skill.slug),
      ["delivery"],
    );
    assert.equal(rows[0].projects.length, 4);
  });

  it("does not apply board filter to products", () => {
    const rows = filterSkillRows([delivery], { skill: "delivery", board: "auto", crossOnly: false });
    assert.deepEqual(
      rows[0].products.map((p) => p.slug),
      ["sap-crm", "writing-agent"],
    );
  });

  it("cross-only uses full-content coverage, then can combine with a board filter", () => {
    const onlyCross = filterSkillRows([delivery, judgment], { ...EMPTY, crossOnly: true });
    assert.deepEqual(
      onlyCross.map((r) => r.skill.slug),
      ["delivery"],
    );
    const combined = filterSkillRows([delivery, judgment], { skill: null, board: "strategy", crossOnly: true });
    assert.equal(combined.length, 1);
    assert.deepEqual(
      combined[0].projects.map((p) => p.slug),
      ["a", "d"],
    );
  });

  it("switching cells replaces the intersection; clearing restores the full list", () => {
    const autoCell = filterSkillRows([delivery], { skill: "delivery", board: "auto", crossOnly: false });
    const aiCell = filterSkillRows([delivery], { skill: "delivery", board: "ai-product", crossOnly: false });
    const cleared = filterSkillRows([delivery], EMPTY);
    assert.equal(autoCell[0].projects.length, 4);
    assert.equal(aiCell[0].projects.length, 5);
    assert.equal(cleared[0].projects.length, 8);
  });

  it("empty intersections stay at zero for heat and selection", () => {
    assert.equal(cellCount(judgment, "auto"), 0);
    const rows = filterSkillRows([judgment], { skill: "judgment", board: "auto", crossOnly: false });
    assert.equal(rows.length, 0);
    assert.equal(matrixMaxCell([delivery, judgment], [{ slug: "auto" }, { slug: "ai-product" }]), 5);
  });
});
