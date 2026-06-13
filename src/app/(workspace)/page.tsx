import Link from "next/link";
import { BookOpen, Building2, ChevronRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export default async function DashboardPage() {
  const user = await requireUser();
  const projects = await prisma.project.findMany({
    where: { members: { some: { userId: user.id } } },
    include: {
      organization: true,
      _count: { select: { articles: true, members: true } }
    },
    orderBy: { createdAt: "desc" }
  });

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-2">
        <h1 className="text-2xl font-semibold text-ink">Projects</h1>
        <p className="max-w-3xl text-sm leading-6 text-slate-600">
          Pick a project to import records, screen articles, and track review decisions.
        </p>
      </div>

      {projects.length === 0 ? (
        <section className="rounded-lg border border-dashed border-line bg-white p-8 text-center">
          <BookOpen className="mx-auto h-10 w-10 text-slate-400" />
          <h2 className="mt-4 text-lg font-semibold text-ink">No accessible projects</h2>
          <p className="mt-2 text-sm text-slate-600">Ask an organization owner to add you to a project.</p>
        </section>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {projects.map((project) => (
            <Link
              key={project.id}
              href={`/projects/${project.id}`}
              className="focus-ring group rounded-lg border border-line bg-white p-5 shadow-sm transition hover:border-teal hover:shadow-soft"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Building2 className="h-4 w-4" />
                    {project.organization.name}
                  </div>
                  <h2 className="mt-3 text-lg font-semibold text-ink">{project.name}</h2>
                  <p className="mt-2 min-h-10 text-sm leading-5 text-slate-600">
                    {project.description ?? "No description provided."}
                  </p>
                </div>
                <ChevronRight className="mt-1 h-5 w-5 text-slate-400 transition group-hover:translate-x-1 group-hover:text-teal" />
              </div>
              <div className="mt-5 flex gap-4 text-sm text-slate-600">
                <span>{project._count.articles} articles</span>
                <span>{project._count.members} members</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
