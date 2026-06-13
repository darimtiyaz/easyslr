import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { Prisma } from "@prisma/client";
import { authOptions } from "@/lib/auth";
import { assertProjectAccess, canEditProject } from "@/lib/access";
import { prisma } from "@/lib/prisma";
import { parseArticleWorkbook } from "@/lib/import/excel";

export async function POST(request: Request, { params }: { params: { projectId: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

  await assertProjectAccess(params.projectId, session.user.id);
  if (!(await canEditProject(params.projectId, session.user.id))) {
    return NextResponse.json({ error: "Reviewer access required" }, { status: 403 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Excel file is required" }, { status: 400 });

  const rows = await parseArticleWorkbook(file);
  const summary = {
    total: rows.length,
    valid: rows.filter((row) => row.errors.length === 0).length,
    invalid: rows.filter((row) => row.errors.length > 0).length
  };

  const url = new URL(request.url);
  if (url.searchParams.get("mode") !== "commit") {
    return NextResponse.json({
      rows: rows.map((row) => ({
        rowNumber: row.rowNumber,
        title: row.normalized?.title,
        errors: row.errors,
        warnings: row.warnings
      })),
      summary
    });
  }

  let inserted = 0;
  let skipped = 0;

  for (const row of rows) {
    if (!row.normalized || row.errors.length > 0) continue;
    try {
      await prisma.article.create({
        data: {
          projectId: params.projectId,
          pmid: row.normalized.pmid,
          title: row.normalized.title,
          authors: row.normalized.authors,
          citation: row.normalized.citation,
          firstAuthor: row.normalized.firstAuthor,
          journal: row.normalized.journal,
          publicationYear: row.normalized.publicationYear,
          createDate: row.normalized.createDate,
          pmcid: row.normalized.pmcid,
          nihmsId: row.normalized.nihmsId,
          doi: row.normalized.doi
        }
      });
      inserted += 1;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        skipped += 1;
      } else {
        throw error;
      }
    }
  }

  await prisma.importBatch.create({
    data: {
      projectId: params.projectId,
      fileName: file.name,
      totalRows: summary.total,
      validRows: summary.valid,
      invalidRows: summary.invalid,
      skippedRows: skipped
    }
  });

  return NextResponse.json({ inserted, skipped, invalid: summary.invalid });
}
