#!/usr/bin/env python3
"""sync-os-content 的 related 过滤辅助：把 OS 源的 related 裁剪到本站已有的 slug。

为什么需要：OS-Wiki 有 27 篇，Fanc 站只带其中 13 篇。OS 稿的 related 会引用
OS-Wiki 独有、但 Fanc 站没有的 slug（如 one-person-bu-capability-node-org-os）。
CMSai docs-validate 要求 related 指向的 slug 必须存在于**该站**，
所以直接复制 OS 源会导致 validate-fail（本次实测就是因此）。

做法：复制后用本站 slug 集合过滤 related，剔除悬空引用。
注意 frontmatter 里 related 可能是两种写法：
  行内数组  related: [a, b, c]
  块状列表  related:\n  - a\n  - b
两种都要处理。
"""
import pathlib, re, sys

def parse_related_block(fm_text):
    """返回 (start_idx, end_idx, items) —— 行内数组返回 None 形态。"""
    lines = fm_text.splitlines()
    for i, line in enumerate(lines):
        m = re.match(r"^related:\s*\[(.*)\]\s*$", line)
        if m:
            items = [x.strip().strip('"').strip("'") for x in m.group(1).split(",") if x.strip()]
            return "inline", i, items
        if re.match(r"^related:\s*$", line):
            items = []
            j = i + 1
            while j < len(lines) and re.match(r"^\s+-\s+", lines[j]):
                items.append(re.sub(r"^\s+-\s+", "", lines[j]).strip().strip('"').strip("'"))
                j += 1
            return "block", i, items
    return None, None, []

def render_related(kind, items):
    if kind == "inline":
        return "related: [" + ", ".join(items) + "]"
    return "related:\n" + "".join("  - %s\n" % x for x in items)

def filter_file(path, valid_slugs):
    text = path.read_text(encoding="utf-8", errors="ignore")
    m = re.match(r"^(---\n)(.*?)(\n---\n?)(.*)$", text, re.S)
    if not m:
        return None
    head, fm_text, tail, body = m.group(1), m.group(2), m.group(3), m.group(4)
    kind, idx, items = parse_related_block(fm_text)
    if kind is None:
        return None
    kept = [x for x in items if x in valid_slugs]
    dropped = [x for x in items if x not in valid_slugs]
    if not dropped:
        return None
    fm_lines = fm_text.splitlines()
    if kind == "inline":
        fm_lines[idx] = render_related("inline", kept)
    else:
        end = idx + 1 + len(items)
        fm_lines[idx:end] = render_related("block", kept).splitlines()
    new_fm = "\n".join(fm_lines)
    path.write_text(head + new_fm + tail + body, encoding="utf-8")
    return dropped

if __name__ == "__main__":
    content_dir = pathlib.Path(sys.argv[1])
    valid = {f.stem for f in content_dir.rglob("*.md")}
    total = 0
    for f in sorted(content_dir.rglob("*.md")):
        d = filter_file(f, valid)
        if d:
            total += 1
            print("  %s: 剔除 related %s" % (f.relative_to(content_dir).as_posix(), d))
    print("过滤完成：%d 个文件" % total)
