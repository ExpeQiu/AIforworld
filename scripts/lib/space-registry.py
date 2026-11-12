#!/usr/bin/env python3
"""解析 architecture/knowledge-space.yml，无第三方依赖。"""
from __future__ import annotations

import argparse
import json
import os
import re
import sys
from datetime import datetime, timezone
from typing import Any

REQUIRED_SITE_IDS = [
    "cmsai",
    "aiforworld",
    "ai-wiki",
    "autocar-wiki",
    "fanc-wiki",
    "resume",
    "products",
]
REQUIRED_LAYER_IDS = ["ops", "portal", "wiki", "person"]
DEFAULT_START_LAYERS = ["ops", "portal"]


def eprint(msg: str) -> None:
    sys.stderr.write(msg.rstrip() + "\n")


def parse_inline_obj(raw: str) -> dict[str, Any]:
    text = raw.strip()
    if text.startswith("{") and text.endswith("}"):
        text = text[1:-1].strip()
    obj: dict[str, Any] = {}
    if not text:
        return obj
    for part in split_top(text, ","):
        if ":" not in part:
            continue
        key, val = part.split(":", 1)
        obj[key.strip()] = parse_scalar(val.strip())
    return obj


def split_top(text: str, sep: str) -> list[str]:
    parts: list[str] = []
    buf: list[str] = []
    depth = 0
    for ch in text:
        if ch in "{[":
            depth += 1
        elif ch in "}]":
            depth -= 1
        if ch == sep and depth == 0:
            parts.append("".join(buf))
            buf = []
        else:
            buf.append(ch)
    if buf:
        parts.append("".join(buf))
    return parts


def parse_scalar(raw: str) -> Any:
    val = raw.strip()
    if val == "":
        return ""
    if (val.startswith('"') and val.endswith('"')) or (val.startswith("'") and val.endswith("'")):
        return val[1:-1]
    if val.startswith("[") and val.endswith("]"):
        inner = val[1:-1].strip()
        if not inner:
            return []
        items = [x.strip() for x in split_top(inner, ",") if x.strip()]
        parsed: list[Any] = []
        for item in items:
            if item.startswith("{"):
                parsed.append(parse_inline_obj(item))
            else:
                parsed.append(parse_scalar(item))
        return parsed
    if val.startswith("{") and val.endswith("}"):
        return parse_inline_obj(val)
    if re.fullmatch(r"-?\d+", val):
        return int(val)
    return val


def extract_section(text: str, name: str) -> str:
    pattern = re.compile(rf"^{re.escape(name)}:\s*$", re.M)
    match = pattern.search(text)
    if not match:
        return ""
    rest = text[match.end() :]
    next_top = re.search(r"^[a-zA-Z_][a-zA-Z0-9_]*:\s*$", rest, re.M)
    return rest[: next_top.start()] if next_top else rest


def parse_map_list(section: str) -> list[dict[str, Any]]:
    blocks = re.split(r"\n(?=  - )", section.strip("\n"))
    items: list[dict[str, Any]] = []
    pending_key: str | None = None
    pending_list: list[Any] = []
    for block in blocks:
        if not block.strip():
            continue
        item: dict[str, Any] = {}
        pending_key = None
        pending_list = []
        for line in block.splitlines():
            dash_inline = re.match(r"^      - (.+)$", line)
            if dash_inline and pending_key:
                pending_list.append(parse_scalar(dash_inline.group(1).strip()))
                continue
            field = re.match(r"^    ([A-Za-z0-9_]+):\s*(.*)$", line)
            if field:
                if pending_key is not None:
                    item[pending_key] = pending_list
                    pending_key = None
                    pending_list = []
                key, raw = field.group(1), field.group(2)
                if raw == "":
                    pending_key = key
                    pending_list = []
                else:
                    item[key] = parse_scalar(raw)
                continue
            top = re.match(r"^  - ([A-Za-z0-9_]+):\s*(.*)$", line)
            if top:
                if pending_key is not None:
                    item[pending_key] = pending_list
                    pending_key = None
                    pending_list = []
                item[top.group(1)] = parse_scalar(top.group(2))
        if pending_key is not None:
            item[pending_key] = pending_list
        if item:
            items.append(item)
    return items


def parse_top_scalars(text: str) -> dict[str, Any]:
    data: dict[str, Any] = {}
    for line in text.splitlines():
        if re.match(r"^[a-zA-Z_][a-zA-Z0-9_]*:\s*$", line):
            break
        m = re.match(r"^([a-zA-Z_][a-zA-Z0-9_]*):\s*(.+)$", line)
        if m:
            data[m.group(1)] = parse_scalar(m.group(2))
    return data


def load_space(path: str) -> dict[str, Any]:
    if not os.path.isfile(path):
        raise ValueError(f"知识空间登记表不存在: {path}")
    text = open(path, encoding="utf-8").read()
    space = parse_top_scalars(text)
    space["layers"] = parse_map_list(extract_section(text, "layers"))
    space["sites"] = parse_map_list(extract_section(text, "sites"))
    space["bridges"] = parse_map_list(extract_section(text, "bridges"))
    validate_space(space, path)
    return space


def validate_space(space: dict[str, Any], path: str) -> None:
    for key in ("id", "name", "layers", "sites", "bridges"):
        if key not in space:
            raise ValueError(f"登记表缺少 {key}: {path}")
    site_ids = [s.get("id") for s in space["sites"]]
    missing = [sid for sid in REQUIRED_SITE_IDS if sid not in site_ids]
    if missing:
        raise ValueError(f"登记表缺少站点: {', '.join(missing)}")
    layer_ids = [layer.get("id") for layer in space["layers"]]
    missing_layers = [lid for lid in REQUIRED_LAYER_IDS if lid not in layer_ids]
    if missing_layers:
        raise ValueError(f"登记表缺少分层: {', '.join(missing_layers)}")
    for site in space["sites"]:
        for field in ("id", "name", "kind", "dir", "port", "start", "stop", "verify"):
            if site.get(field) in (None, ""):
                raise ValueError(f"站点 {site.get('id', '?')} 缺少 {field}")


def layer_of(space: dict[str, Any], site_id: str) -> str | None:
    for layer in space["layers"]:
        if site_id in (layer.get("site_ids") or []):
            return str(layer["id"])
    return None


def enrich_site(space: dict[str, Any], site: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": site["id"],
        "name": site.get("name"),
        "kind": site.get("kind"),
        "dir": site.get("dir"),
        "port": site.get("port"),
        "local_url": site.get("local_url") or f"http://127.0.0.1:{site.get('port')}",
        "public_url": site.get("public_url"),
        "role": site.get("role"),
        "start": site.get("start"),
        "stop": site.get("stop"),
        "verify": site.get("verify"),
        "layer": layer_of(space, site["id"]),
    }


def describe_space(space: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": space.get("id"),
        "name": space.get("name"),
        "slogan": space.get("slogan"),
        "version": space.get("version"),
        "updated": space.get("updated"),
        "truth": space.get("truth"),
        "layers": [
            {
                "id": layer.get("id"),
                "name": layer.get("name"),
                "role": layer.get("role"),
                "sites": layer.get("site_ids") or [],
            }
            for layer in space["layers"]
        ],
        "sites": [
            {
                "id": site.get("id"),
                "name": site.get("name"),
                "kind": site.get("kind"),
                "role": site.get("role"),
                "dir": site.get("dir"),
                "port": site.get("port"),
                "local_url": site.get("local_url"),
                "layer": layer_of(space, site["id"]),
            }
            for site in space["sites"]
        ],
        "bridges": len(space.get("bridges") or []),
        "space": space,
    }


def resolve_sites(
    space: dict[str, Any],
    *,
    site_ids: list[str],
    layer_ids: list[str],
    all_sites: bool,
    default_layers: list[str] | None,
    resume: bool,
    wikis: bool,
) -> list[dict[str, Any]]:
    by_id = {site["id"]: site for site in space["sites"]}
    layer_map = {layer["id"]: list(layer.get("site_ids") or []) for layer in space["layers"]}
    selected: list[str] = []
    if all_sites:
        selected = [site["id"] for site in space["sites"]]
    else:
        if default_layers:
            for lid in default_layers:
                selected.extend(layer_map.get(lid) or [])
        selected.extend(site_ids)
        for lid in layer_ids:
            if lid not in layer_map:
                raise KeyError(f"未知分层 {lid}")
            selected.extend(layer_map[lid])
        if resume:
            selected.append("resume")
        if wikis:
            selected.extend(layer_map.get("wiki") or [])
    unknown_sites = [sid for sid in selected if sid not in by_id]
    if unknown_sites:
        raise LookupError(f"未知站点 {', '.join(dict.fromkeys(unknown_sites))}")
    order = [site["id"] for site in space["sites"]]
    uniq = [sid for sid in order if sid in set(selected)]
    return [enrich_site(space, by_id[sid]) for sid in uniq]


def emit_ok(command: str, data: Any, fmt: str) -> int:
    if fmt == "table":
        sys.stdout.write(render_table(data) + "\n")
        return 0
    sys.stdout.write(json.dumps({"ok": True, "command": command, "data": data}, ensure_ascii=False) + "\n")
    return 0


def emit_fail(command: str, error: str, code: str, data: Any | None = None) -> int:
    payload: dict[str, Any] = {"ok": False, "command": command, "error": error, "code": code}
    if data is not None:
        payload["data"] = data
    sys.stdout.write(json.dumps(payload, ensure_ascii=False) + "\n")
    return {"validation": 2, "not_found": 3, "verify": 5}.get(code, 1)


def render_table(data: Any) -> str:
    if data is None:
        return ""
    if isinstance(data, list):
        if not data:
            return "(empty)"
        if all(isinstance(row, dict) for row in data):
            keys = list(data[0].keys())
            lines = ["\t".join(keys)]
            for row in data:
                lines.append("\t".join(stringify(row.get(k)) for k in keys))
            return "\n".join(lines)
        return "\n".join(stringify(x) for x in data)
    if isinstance(data, dict):
        if "sites" in data and isinstance(data["sites"], list) and data["sites"] and isinstance(data["sites"][0], dict):
            return render_table(data["sites"])
        return "\n".join(f"{k}\t{stringify(v)}" for k, v in data.items() if k != "space")
    return stringify(data)


def stringify(value: Any) -> str:
    if value is None:
        return ""
    if isinstance(value, (dict, list)):
        return json.dumps(value, ensure_ascii=False)
    return str(value)


def log_files(root: str, site: dict[str, Any]) -> list[dict[str, Any]]:
    home = os.path.expanduser("~")
    extra = {
        "cmsai": [
            os.path.join(home, "Library/cmsai/logs/stdout.log"),
            os.path.join(home, "Library/cmsai/logs/stderr.log"),
        ],
        "aiforworld": [
            os.path.join(home, "Library/Application Support/aiforworld/logs/stdout.log"),
            os.path.join(home, "Library/Application Support/aiforworld/logs/stderr.log"),
        ],
    }
    dirs = [
        os.path.join(root, site["dir"], "logs"),
        os.path.join(root, site["dir"], "scripts", "logs"),
        os.path.join(root, "logs"),
    ]
    paths: list[str] = []
    for folder in dirs:
        if os.path.isdir(folder):
            for name in sorted(os.listdir(folder)):
                full = os.path.join(folder, name)
                if os.path.isfile(full):
                    paths.append(full)
    paths.extend(extra.get(site["id"], []))
    seen: set[str] = set()
    files: list[dict[str, Any]] = []
    for path in paths:
        if path in seen or not os.path.isfile(path):
            continue
        seen.add(path)
        stat = os.stat(path)
        files.append(
            {
                "path": path,
                "bytes": stat.st_size,
                "mtime": datetime.fromtimestamp(stat.st_mtime, tz=timezone.utc).isoformat(),
            }
        )
    files.sort(key=lambda row: row["mtime"], reverse=True)
    return files


def tail_file(path: str, lines: int) -> str:
    with open(path, encoding="utf-8", errors="replace") as handle:
        content = handle.readlines()
    return "".join(content[-lines:])


def parse_json_arg(raw: str) -> Any:
    if raw == "":
        return None
    return json.loads(raw)


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(prog="space-registry")
    parser.add_argument("--yml", required=True)
    parser.add_argument("--root", default="")
    sub = parser.add_subparsers(dest="cmd", required=True)

    sub.add_parser("dump")
    sub.add_parser("describe")
    sub.add_parser("sites")
    sub.add_parser("ids")

    resolve = sub.add_parser("resolve")
    resolve.add_argument("--command", default="resolve")
    resolve.add_argument("--site", action="append", default=[])
    resolve.add_argument("--layer", action="append", default=[])
    resolve.add_argument("--all", action="store_true")
    resolve.add_argument("--default-start", action="store_true")
    resolve.add_argument("--default-status", action="store_true")
    resolve.add_argument("--all-if-empty", action="store_true")
    resolve.add_argument("--resume", action="store_true")
    resolve.add_argument("--wikis", action="store_true")

    logs = sub.add_parser("logs")
    logs.add_argument("--site", required=True)
    logs.add_argument("--tail", type=int, default=0)

    ok = sub.add_parser("emit-ok")
    ok.add_argument("--command", required=True)
    ok.add_argument("--data", default="{}")
    ok.add_argument("--format", default="json")

    fail = sub.add_parser("emit-fail")
    fail.add_argument("--command", required=True)
    fail.add_argument("--error", required=True)
    fail.add_argument("--code", default="unknown")
    fail.add_argument("--data")
    return parser


def main(argv: list[str]) -> int:
    args = build_parser().parse_args(argv)
    try:
        space = load_space(args.yml)
    except ValueError as err:
        command = getattr(args, "command", None) or args.cmd
        return emit_fail(command, str(err), "validation")

    if args.cmd == "dump":
        sys.stdout.write(json.dumps(space, ensure_ascii=False) + "\n")
        return 0
    if args.cmd == "describe":
        sys.stdout.write(json.dumps(describe_space(space), ensure_ascii=False) + "\n")
        return 0
    if args.cmd == "sites":
        sys.stdout.write(json.dumps([enrich_site(space, site) for site in space["sites"]], ensure_ascii=False) + "\n")
        return 0
    if args.cmd == "ids":
        sys.stdout.write(json.dumps([site["id"] for site in space["sites"]], ensure_ascii=False) + "\n")
        return 0
    if args.cmd == "resolve":
        default_layers = None
        has_explicit = bool(args.site or args.layer)
        selected_empty = not has_explicit and not args.all and not args.resume and not args.wikis
        if args.all_if_empty and selected_empty:
            args.all = True
        elif (args.default_start or args.default_status) and not args.all and not has_explicit:
            default_layers = DEFAULT_START_LAYERS
        try:
            sites = resolve_sites(
                space,
                site_ids=args.site,
                layer_ids=args.layer,
                all_sites=args.all,
                default_layers=default_layers,
                resume=args.resume,
                wikis=args.wikis,
            )
        except KeyError as err:
            return emit_fail(args.command, str(err), "validation")
        except LookupError as err:
            return emit_fail(args.command, str(err), "not_found")
        sys.stdout.write(json.dumps(sites, ensure_ascii=False) + "\n")
        return 0
    if args.cmd == "logs":
        by_id = {site["id"]: site for site in space["sites"]}
        if args.site not in by_id:
            return emit_fail("logs", f"未知站点 {args.site}", "not_found")
        site = enrich_site(space, by_id[args.site])
        files = log_files(args.root, site)
        data: dict[str, Any] = {"site": args.site, "files": files}
        if args.tail and files:
            newest = files[0]["path"]
            data["tail"] = {"path": newest, "lines": tail_file(newest, args.tail)}
        sys.stdout.write(json.dumps(data, ensure_ascii=False) + "\n")
        return 0
    if args.cmd == "emit-ok":
        return emit_ok(args.command, parse_json_arg(args.data), args.format)
    if args.cmd == "emit-fail":
        extra = parse_json_arg(args.data) if args.data else None
        return emit_fail(args.command, args.error, args.code, extra)
    return emit_fail(args.cmd, f"未知子命令 {args.cmd}", "validation")


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
