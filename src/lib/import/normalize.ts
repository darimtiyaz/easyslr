export type ArticleImportInput = {
  pmid?: string;
  title: string;
  authors?: string;
  citation?: string;
  firstAuthor?: string;
  journal?: string;
  publicationYear?: number;
  createDate?: Date;
  pmcid?: string;
  nihmsId?: string;
  doi?: string;
};

export type ImportRowResult = {
  rowNumber: number;
  normalized?: ArticleImportInput;
  errors: string[];
  warnings: string[];
  duplicateKey?: string;
};

const headerMap: Record<string, keyof ArticleImportInput> = {
  pmid: "pmid",
  title: "title",
  authors: "authors",
  citation: "citation",
  "first author": "firstAuthor",
  "journal/book": "journal",
  journal: "journal",
  "publication year": "publicationYear",
  "create date": "createDate",
  pmcid: "pmcid",
  "nihms id": "nihmsId",
  doi: "doi"
};

export function canonicalHeader(value: unknown) {
  return String(value ?? "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

function cleanText(value: unknown) {
  const text = String(value ?? "").trim().replace(/\s+/g, " ");
  return text.length > 0 ? text : undefined;
}

function normalizeDoi(value: unknown) {
  const text = cleanText(value);
  if (!text) return undefined;
  return text.replace(/^doi:\s*/i, "").toLowerCase();
}

function parseYear(value: unknown) {
  const text = cleanText(value);
  if (!text) return undefined;
  const numeric = Number(text);
  if (!Number.isInteger(numeric)) return null;
  return numeric;
}

function parseDate(value: unknown) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value;
  const text = cleanText(value);
  if (!text) return undefined;
  const normalized = text.replace(/\//g, "-");
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return null;
  return date;
}

export function normalizeImportRow(rawRow: Record<string, unknown>, rowNumber: number): ImportRowResult {
  const mapped: Record<string, unknown> = {};
  for (const [header, value] of Object.entries(rawRow)) {
    const key = headerMap[canonicalHeader(header)];
    if (key) mapped[key] = value;
  }

  const errors: string[] = [];
  const warnings: string[] = [];
  const title = cleanText(mapped.title);
  const pmid = cleanText(mapped.pmid);
  const doi = normalizeDoi(mapped.doi);
  const year = parseYear(mapped.publicationYear);
  const createDate = parseDate(mapped.createDate);

  if (!title) errors.push("Title is required.");
  if (!pmid && !doi) warnings.push("No PMID or DOI supplied; duplicate detection will use the title.");
  if (year === null) errors.push("Publication year must be a four digit number.");
  if (typeof year === "number" && (year < 1800 || year > new Date().getFullYear() + 1)) {
    errors.push("Publication year is outside the accepted range.");
  }
  if (createDate === null) errors.push("Create Date must be a valid date.");

  const normalized: ArticleImportInput | undefined = title
    ? {
        pmid,
        title,
        authors: cleanText(mapped.authors),
        citation: cleanText(mapped.citation),
        firstAuthor: cleanText(mapped.firstAuthor),
        journal: cleanText(mapped.journal),
        publicationYear: typeof year === "number" ? year : undefined,
        createDate: createDate instanceof Date ? createDate : undefined,
        pmcid: cleanText(mapped.pmcid),
        nihmsId: cleanText(mapped.nihmsId),
        doi
      }
    : undefined;

  const duplicateKey = doi ? `doi:${doi}` : pmid ? `pmid:${pmid}` : title ? `title:${title.toLowerCase()}` : undefined;

  return { rowNumber, normalized, errors, warnings, duplicateKey };
}

export function findDuplicateRows(rows: ImportRowResult[]) {
  const seen = new Map<string, number>();
  return rows.map((row) => {
    if (!row.duplicateKey) return row;
    const firstRow = seen.get(row.duplicateKey);
    if (!firstRow) {
      seen.set(row.duplicateKey, row.rowNumber);
      return row;
    }

    return {
      ...row,
      errors: [...row.errors, `Duplicate of row ${firstRow} in this file.`]
    };
  });
}
