import Link from "next/link";
import { notFound } from "next/navigation";
import { Download, FileUp, Search } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { getProjectForUser } from "@/lib/access";
import { buildArticleOrderBy, buildArticleWhere, type ArticleSort } from "@/lib/articles";
import { ArticleReviewForm } from "@/components/article-review-form";

type Props = {
  params: { projectId: string };
  searchParams: Record<string, string | string[] | undefined>;
};

function asSearchParams(searchParams: Props["searchParams"]) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) {
    if (Array.isArray(value)) value.forEach((item) => params.append(key, item));
    else if (value) params.set(key, value);
  }
  return params;
}

export default async function ProjectPage({ params, searchParams }: Props) {
  const user = await requireUser();
  const project = await getProjectForUser(params.projectId, user.id);
  if (!project) notFound();

  const urlParams = asSearchParams(searchParams);
  const sort = (urlParams.get("sort") ?? "importedAt") as ArticleSort;
  const where = buildArticleWhere(project.id, urlParams);
  const [articles, counts, labels] = await Promise.all([
    prisma.article.findMany({
      where,
      orderBy: buildArticleOrderBy(sort),
      take: 100
    }),
    prisma.article.groupBy({
      by: ["decision"],
      where: { projectId: project.id },
      _count: true
    }),
    prisma.article.findMany({
      where: { projectId: project.id },
      select: { labels: true }
    })
  ]);

  const labelOptions = Array.from(new Set(labels.flatMap((item) => item.labels))).sort();
  const countByDecision = Object.fromEntries(counts.map((item) => [item.decision, item._count]));

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <Link href="/" className="text-sm font-medium text-teal hover:underline">
            Back to projects
          </Link>
          <h1 className="mt-3 text-2xl font-semibold text-ink">{project.name}</h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
            {project.description ?? "Review imported articles and maintain screening decisions."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/projects/${project.id}/import`}
            className="focus-ring inline-flex items-center gap-2 rounded-md bg-teal px-4 py-2 text-sm font-semibold text-white"
          >
            <FileUp className="h-4 w-4" />
            Import Excel
          </Link>
          <Link
            href={`/api/projects/${project.id}/export`}
            className="focus-ring inline-flex items-center gap-2 rounded-md border border-line bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-mist"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </Link>
        </div>
      </div>

      <section className="mb-5 grid gap-3 sm:grid-cols-4">
        {["UNREVIEWED", "INCLUDE", "MAYBE", "EXCLUDE"].map((decision) => (
          <div key={decision} className="rounded-lg border border-line bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{decision}</p>
            <p className="mt-2 text-2xl font-semibold text-ink">{countByDecision[decision] ?? 0}</p>
          </div>
        ))}
      </section>

      <form className="mb-4 grid gap-3 rounded-lg border border-line bg-white p-4 md:grid-cols-[1fr_160px_160px_160px_auto]">
        <label className="relative block">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input
            name="q"
            defaultValue={urlParams.get("q") ?? ""}
            placeholder="Search title, author, journal, DOI, PMID"
            className="focus-ring w-full rounded-md border border-line py-2 pl-9 pr-3 text-sm"
          />
        </label>
        <select name="decision" defaultValue={urlParams.get("decision") ?? "ALL"} className="focus-ring rounded-md border border-line px-3 py-2 text-sm">
          <option value="ALL">All decisions</option>
          <option value="UNREVIEWED">Unreviewed</option>
          <option value="INCLUDE">Include</option>
          <option value="MAYBE">Maybe</option>
          <option value="EXCLUDE">Exclude</option>
        </select>
        <select name="priority" defaultValue={urlParams.get("priority") ?? "ALL"} className="focus-ring rounded-md border border-line px-3 py-2 text-sm">
          <option value="ALL">All priorities</option>
          <option value="HIGH">High</option>
          <option value="NORMAL">Normal</option>
          <option value="LOW">Low</option>
        </select>
        <select name="sort" defaultValue={sort} className="focus-ring rounded-md border border-line px-3 py-2 text-sm">
          <option value="importedAt">Newest import</option>
          <option value="title">Title</option>
          <option value="year">Publication year</option>
          <option value="decision">Decision</option>
          <option value="priority">Priority</option>
        </select>
        <button className="focus-ring rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white">Apply</button>
        {labelOptions.length > 0 ? (
          <div className="md:col-span-5 flex flex-wrap gap-2">
            {labelOptions.map((label) => (
              <Link
                key={label}
                href={`/projects/${project.id}?label=${encodeURIComponent(label)}`}
                className="rounded-full border border-line px-3 py-1 text-xs font-medium text-slate-600 hover:border-teal hover:text-teal"
              >
                {label}
              </Link>
            ))}
          </div>
        ) : null}
      </form>

      <section className="overflow-hidden rounded-lg border border-line bg-white">
        {articles.length === 0 ? (
          <div className="p-10 text-center">
            <h2 className="text-lg font-semibold text-ink">No articles match this view</h2>
            <p className="mt-2 text-sm text-slate-600">Import an Excel file or adjust the filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-line text-sm">
              <thead className="bg-[#eef3f8] text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                <tr>
                  <th className="px-4 py-3">Article</th>
                  <th className="px-4 py-3">Source</th>
                  <th className="px-4 py-3">Identifiers</th>
                  <th className="px-4 py-3">Review</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {articles.map((article) => (
                  <tr key={article.id} className="align-top">
                    <td className="max-w-xl px-4 py-4">
                      <h3 className="font-semibold text-ink">{article.title}</h3>
                      <p className="mt-1 line-clamp-2 text-slate-600">{article.authors ?? "No authors supplied"}</p>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {article.labels.map((label) => (
                          <span key={label} className="rounded-full bg-mist px-2 py-0.5 text-xs text-slate-600">
                            {label}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-4 text-slate-700">
                      <p>{article.journal ?? "Unknown journal"}</p>
                      <p className="mt-1 text-xs text-slate-500">{article.publicationYear ?? "No year"}</p>
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-600">
                      <p>PMID: {article.pmid ?? "-"}</p>
                      <p className="mt-1">DOI: {article.doi ?? "-"}</p>
                    </td>
                    <td className="w-[330px] px-4 py-4">
                      <ArticleReviewForm article={article} projectId={project.id} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
