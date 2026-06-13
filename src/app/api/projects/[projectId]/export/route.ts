import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { assertProjectAccess } from "@/lib/access";
import { prisma } from "@/lib/prisma";

function csvCell(value: unknown) {
  const text = String(value ?? "");
  return `"${text.replace(/"/g, '""')}"`;
}

export async function GET(_request: Request, { params }: { params: { projectId: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

  await assertProjectAccess(params.projectId, session.user.id);

  const articles = await prisma.article.findMany({
    where: { projectId: params.projectId },
    orderBy: [{ decision: "asc" }, { title: "asc" }]
  });

  const header = [
    "PMID",
    "Title",
    "Authors",
    "Journal",
    "Publication Year",
    "DOI",
    "Decision",
    "Priority",
    "Labels",
    "Reviewer Notes"
  ];

  const lines = [
    header.map(csvCell).join(","),
    ...articles.map((article) =>
      [
        article.pmid,
        article.title,
        article.authors,
        article.journal,
        article.publicationYear,
        article.doi,
        article.decision,
        article.priority,
        article.labels.join("; "),
        article.reviewerNotes
      ]
        .map(csvCell)
        .join(",")
    )
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="easyslr-${params.projectId}-articles.csv"`
    }
  });
}
