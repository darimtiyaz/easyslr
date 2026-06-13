import { describe, expect, it } from "vitest";
import { findDuplicateRows, normalizeImportRow } from "@/lib/import/normalize";

describe("article import normalization", () => {
  it("accepts valid PubMed-style rows and normalizes DOI casing", () => {
    const result = normalizeImportRow(
      {
        PMID: "38910001",
        Title: "Digital adherence tools",
        DOI: "DOI:10.1000/JDH.2024.001",
        "Publication Year": "2024"
      },
      2
    );

    expect(result.errors).toEqual([]);
    expect(result.normalized?.doi).toBe("10.1000/jdh.2024.001");
    expect(result.normalized?.publicationYear).toBe(2024);
  });

  it("rejects rows without titles and invalid publication years", () => {
    const result = normalizeImportRow({ PMID: "1", Title: "", "Publication Year": "Twenty twenty" }, 7);

    expect(result.errors).toContain("Title is required.");
    expect(result.errors).toContain("Publication year must be a four digit number.");
  });

  it("marks duplicate identifiers inside the same file", () => {
    const rows = findDuplicateRows([
      normalizeImportRow({ PMID: "1", Title: "A" }, 2),
      normalizeImportRow({ PMID: "1", Title: "B" }, 3)
    ]);

    expect(rows[1].errors[0]).toContain("Duplicate of row 2");
  });
});
