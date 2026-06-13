import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-mist px-4">
      <section className="rounded-lg border border-line bg-white p-8 text-center shadow-sm">
        <h1 className="text-xl font-semibold text-ink">Page not found</h1>
        <p className="mt-2 text-sm text-slate-600">The page may not exist, or you may not have access.</p>
        <Link href="/" className="mt-5 inline-flex rounded-md bg-teal px-4 py-2 text-sm font-semibold text-white">
          Go to projects
        </Link>
      </section>
    </main>
  );
}
