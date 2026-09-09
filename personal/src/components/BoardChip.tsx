import Link from "next/link";
import type { Board } from "@/lib/timeline";

export function BoardChip({ board }: { board: Pick<Board, "title" | "slug"> }) {
  return (
    <Link
      href={`/boards/${board.slug}`}
      className="inline-flex items-center rounded-full bg-sky-50 px-2.5 py-1 font-mono text-xs text-sky-800 hover:bg-sky-100"
    >
      {board.title}
    </Link>
  );
}

export function BoardChipList({ boards }: { boards: Pick<Board, "title" | "slug">[] }) {
  if (!boards.length) return null;
  return (
    <ul className="mt-3 flex flex-wrap gap-2">
      {boards.map((board) => (
        <li key={board.slug}>
          <BoardChip board={board} />
        </li>
      ))}
    </ul>
  );
}
