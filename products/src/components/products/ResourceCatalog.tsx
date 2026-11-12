"use client";

import Link from "next/link";
import { useState } from "react";
import type { ResourceBoard } from "@/lib/resource-boards";

export function ResourceCatalog({ board }: { board: ResourceBoard }) {
  const [query, setQuery] = useState("");
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const results = board.items.filter(({ name, text }) => {
    const searchableText = `${name} ${text}`.toLowerCase();
    return terms.every((term) => searchableText.includes(term));
  });

  return (
    <section className="resource-catalog" aria-label={board.title}>
      {board.items.length > 1 && (
        <>
          <div className="resource-controls">
            <label>搜索{board.title}
              <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
            </label>
          </div>
          <p role="status">{results.length} 项资源</p>
        </>
      )}
      {results.length ? (
        <ul className="resource-results">
          {results.map(({ name, text, href, action }) => (
            <li key={href}>
              <div><h2>{name}</h2><p>{text}</p></div>
              <Link href={href} aria-label={`${action}：${name}`}>{action} <span aria-hidden="true">↗</span></Link>
            </li>
          ))}
        </ul>
      ) : <p>没有匹配的资源。试试其他关键词。</p>}
    </section>
  );
}
