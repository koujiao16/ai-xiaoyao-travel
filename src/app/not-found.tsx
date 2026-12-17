import Link from "next/link";

export default function NotFound() {
  return <main className="mx-auto max-w-3xl px-6 py-20 text-center text-[#183c43]">
    <p className="text-sm font-medium text-[#087d70]">404</p>
    <h1 className="mt-3 text-4xl">页面未找到 <span lang="en" className="mt-2 block">Page not found</span></h1>
    <div className="mt-8 flex justify-center gap-3">
      <Link href="/zh" className="brand-primary px-5 py-3">中文首页</Link>
      <Link href="/" lang="en" className="rounded-full border border-[#b6cdcf] px-5 py-3">English home</Link>
    </div>
  </main>;
}
