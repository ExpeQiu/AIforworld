import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

const PUBLIC_SITE = "https://qiubin.aiforworld.cn";
const LOCAL_SITE = "http://127.0.0.1:3011";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function isLoopbackUrl(url: string) {
  return /localhost|127\.0\.0\.1/.test(url);
}

export function getSiteUrl() {
  const configured = String(process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/$/, "");
  if (process.env.NODE_ENV === "production") {
    if (!configured || isLoopbackUrl(configured)) return PUBLIC_SITE;
    return configured;
  }
  return configured || LOCAL_SITE;
}
