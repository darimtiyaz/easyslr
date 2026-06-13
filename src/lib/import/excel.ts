import * as XLSX from "xlsx";
import { findDuplicateRows, normalizeImportRow } from "@/lib/import/normalize";

export async function parseArticleWorkbook(file: File) {
  const bytes = await file.arrayBuffer();
  const workbook = XLSX.read(bytes, { type: "array", cellDates: true });
  const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(firstSheet, {
    defval: "",
    raw: false
  });

  return findDuplicateRows(rows.map((row, index) => normalizeImportRow(row, index + 2)));
}
