import type { Prisma } from "@prisma/client";

export type ArticleSort = "importedAt" | "title" | "year" | "decision" | "priority";

export function buildArticleWhere(projectId: string, params: URLSearchParams): Prisma.ArticleWhereInput {
  const query = params.get("q")?.trim();
  const decision = params.get("decision");
  const priority = params.get("priority");
  const label = params.get("label")?.trim();

  return {
    projectId,
    ...(decision && decision !== "ALL" ? { decision: decision as Prisma.EnumReviewDecisionFilter["equals"] } : {}),
    ...(priority && priority !== "ALL" ? { priority: priority as Prisma.EnumPriorityFilter["equals"] } : {}),
    ...(label ? { labels: { has: label } } : {}),
    ...(query
      ? {
          OR: [
            { title: { contains: query, mode: "insensitive" } },
            { authors: { contains: query, mode: "insensitive" } },
            { journal: { contains: query, mode: "insensitive" } },
            { doi: { contains: query, mode: "insensitive" } },
            { pmid: { contains: query, mode: "insensitive" } }
          ]
        }
      : {})
  };
}

export function buildArticleOrderBy(sort: ArticleSort): Prisma.ArticleOrderByWithRelationInput {
  switch (sort) {
    case "title":
      return { title: "asc" };
    case "year":
      return { publicationYear: "desc" };
    case "decision":
      return { decision: "asc" };
    case "priority":
      return { priority: "desc" };
    case "importedAt":
    default:
      return { importedAt: "desc" };
  }
}
