import Link from "next/link";

function QbinMark() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="currentColor" />
      <path
        d="M14.2 7.4a6.3 6.3 0 1 0 4.7 10.6"
        fill="none"
        stroke="#f5f4ef"
        strokeWidth="2.35"
        strokeLinecap="round"
      />
      <path d="M16.1 15.6 23.2 24" stroke="#c56a3c" strokeWidth="2.45" strokeLinecap="round" />
    </svg>
  );
}

export function SiteWordmark({ className }: { className: string }) {
  return (
    <Link href="/" className={className} aria-label="Qbin主页">
      <QbinMark />
      <span className="wordmark-name">qiubin</span>
    </Link>
  );
}
