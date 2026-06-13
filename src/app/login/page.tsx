import { Suspense } from "react";
import { LoginForm } from "@/components/login-form";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-mist px-4 py-10">
      <section className="w-full max-w-md rounded-lg border border-line bg-white p-8 shadow-soft">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wide text-teal">EasySLR</p>
          <h1 className="mt-2 text-2xl font-semibold text-ink">Article Review Workspace</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Sign in to review imported articles by project.
          </p>
        </div>
        <Suspense>
          <LoginForm />
        </Suspense>
        <div className="mt-6 rounded-md bg-mist p-3 text-sm text-slate-700">
          Demo: <span className="font-medium">demo@easyslr.local</span> /{" "}
          <span className="font-medium">password123</span>
        </div>
      </section>
    </main>
  );
}
