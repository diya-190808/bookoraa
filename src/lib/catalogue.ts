import fs from "fs";
import path from "path";
import Papa from "papaparse";

export type Book = {
  book_id: string;
  title: string;
  author: string;
  language: string;
  original_language: string;
  first_published: string;
  year_is_approximate: string;
  genre: string;
  audience: string;
  reading_level: string;
};

export function loadCatalogue(): Book[] {
  const file = fs.readFileSync(
    path.join(process.cwd(), "data", "catalogue.csv"),
    "utf8"
  );
  const parsed = Papa.parse<Book>(file, {
    header: true,
    skipEmptyLines: true,
  });
  return parsed.data;
}
