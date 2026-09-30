import Link from "next/link";
import { ProductNav } from "@/components/ProductNav";
import { getProfile } from "@/lib/timeline";

export default function ProductsLayout({ children }: { children: React.ReactNode }) {
  const profile = getProfile();

  return (
    <div className="flex min-h-screen flex-col bg-[#f3efe6] text-stone-900">
      <ProductNav name={profile.name} />
      <main className="flex-1">{children}</main>
      <footer className="border-t border-stone-200">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-6 text-sm text-stone-500 sm:px-8">
          <Link href="/" className="font-medium text-stone-800 hover:underline">
            {profile.name}
          </Link>
          <nav className="flex gap-4" aria-label="产品页页脚">
            <Link href="/products" className="hover:text-stone-900 hover:underline">
              产品目录
            </Link>
            <Link href="/" className="hover:text-stone-900 hover:underline">
              个人主页
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
