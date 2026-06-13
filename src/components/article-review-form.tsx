"use client";

import type { Article } from "@prisma/client";
import { useTransition } from "react";
import { Save } from "lucide-react";
import { updateArticleReview } from "@/app/(workspace)/projects/[projectId]/actions";

export function ArticleReviewForm({ article, projectId }: { article: Article; projectId: string }) {
  const [pending, startTransition] = useTransition();

  function action(formData: FormData) {
    startTransition(async () => {
      await updateArticleReview(projectId, formData);
    });
  }

  return (
    <form action={action} className="space-y-2">
      <input type="hidden" name="articleId" value={article.id} />
      <div className="grid grid-cols-2 gap-2">
        <select name="decision" defaultValue={article.decision} className="focus-ring rounded-md border border-line px-2 py-1.5 text-xs">
          <option value="UNREVIEWED">Unreviewed</option>
          <option value="INCLUDE">Include</option>
          <option value="MAYBE">Maybe</option>
          <option value="EXCLUDE">Exclude</option>
        </select>
        <select name="priority" defaultValue={article.priority} className="focus-ring rounded-md border border-line px-2 py-1.5 text-xs">
          <option value="LOW">Low</option>
          <option value="NORMAL">Normal</option>
          <option value="HIGH">High</option>
        </select>
      </div>
      <input
        name="labels"
        defaultValue={article.labels.join(", ")}
        placeholder="labels, comma separated"
        className="focus-ring w-full rounded-md border border-line px-2 py-1.5 text-xs"
      />
      <textarea
        name="reviewerNotes"
        defaultValue={article.reviewerNotes ?? ""}
        placeholder="Reviewer notes"
        rows={2}
        className="focus-ring w-full resize-y rounded-md border border-line px-2 py-1.5 text-xs"
      />
      <button
        type="submit"
        disabled={pending}
        className="focus-ring inline-flex items-center gap-1.5 rounded-md bg-ink px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-60"
      >
        <Save className="h-3.5 w-3.5" />
        {pending ? "Saving..." : "Save"}
      </button>
    </form>
  );
}
