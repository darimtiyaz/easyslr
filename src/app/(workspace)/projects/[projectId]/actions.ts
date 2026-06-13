"use server";

import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { assertProjectAccess, canEditProject } from "@/lib/access";
import { prisma } from "@/lib/prisma";

const reviewSchema = z.object({
  articleId: z.string().min(1),
  decision: z.enum(["UNREVIEWED", "INCLUDE", "EXCLUDE", "MAYBE"]),
  priority: z.enum(["LOW", "NORMAL", "HIGH"]),
  labels: z.string().optional(),
  reviewerNotes: z.string().max(2000).optional()
});

export async function updateArticleReview(projectId: string, formData: FormData) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("Authentication required");

  await assertProjectAccess(projectId, session.user.id);
  if (!(await canEditProject(projectId, session.user.id))) throw new Error("Reviewer access required");

  const parsed = reviewSchema.parse({
    articleId: formData.get("articleId"),
    decision: formData.get("decision"),
    priority: formData.get("priority"),
    labels: formData.get("labels")?.toString(),
    reviewerNotes: formData.get("reviewerNotes")?.toString()
  });

  const article = await prisma.article.findFirst({
    where: { id: parsed.articleId, projectId },
    select: { id: true, decision: true }
  });
  if (!article) throw new Error("Article not found");

  const labels = (parsed.labels ?? "")
    .split(",")
    .map((label) => label.trim())
    .filter(Boolean)
    .slice(0, 8);

  await prisma.$transaction([
    prisma.article.update({
      where: { id: article.id },
      data: {
        decision: parsed.decision,
        priority: parsed.priority,
        labels,
        reviewerNotes: parsed.reviewerNotes?.trim() || null
      }
    }),
    ...(article.decision !== parsed.decision
      ? [
          prisma.reviewEvent.create({
            data: {
              articleId: article.id,
              userId: session.user.id,
              from: article.decision,
              to: parsed.decision,
              note: parsed.reviewerNotes?.trim() || null
            }
          })
        ]
      : [])
  ]);

  revalidatePath(`/projects/${projectId}`);
}
