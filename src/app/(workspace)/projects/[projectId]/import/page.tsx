import Link from "next/link";
import { notFound } from "next/navigation";
import { Upload } from "lucide-react";
import { requireUser } from "@/lib/session";
import { getProjectForUser } from "@/lib/access";
import { ImportForm } from "@/components/import-form";

export default async function ImportPage({ params }: { params: { projectId: string } }) {
  const user = await requireUser();
  const project = await getProjectForUser(params.projectId, user.id);
  if (!project) notFound();

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Link href={`/projects/${project.id}`} className="text-sm font-medium text-teal hover:underline">
        Back to article table
      </Link>
      <div className="mt-4 rounded-lg border border-line bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-start gap-3">
          <div className="rounded-md bg-teal/10 p-2 text-teal">
            <Upload className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-ink">Import articles into {project.name}</h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Upload an Excel workbook with PubMed-style columns. Valid rows will be inserted; invalid and duplicate rows are reported before anything is saved.
            </p>
          </div>
        </div>
        <ImportForm projectId={project.id} />
      </div>
    </main>
  );
}
