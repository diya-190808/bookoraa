# Books: our catalogue + a real library's checkouts

(1) A curated catalogue of 220 real books in Tamil, English and Hindi. (2) Real monthly checkouts of the 2,800 most-borrowed children's and teen titles (books, e-books and audiobooks) at Seattle Public Library, Jan 2024 to Aug 2026. Indian libraries do not publish loan records, so this is the closest real borrowing data.

## Source and licence

**Real.** Catalogue: titles, authors, languages, first-publication years and genres curated by The Fable Club (CC BY 4.0); years are for the first publication in the original language, and 'retold' marks modern retellings; `audience` and `reading_level` are our suggestions. The seattle_checkouts_* columns are the real Seattle totals for the same title (exact title + author match, English titles only; 0 = no match found, which can also mean a differently titled edition). Checkouts: City of Seattle Open Data, [Checkouts by Title](https://data.seattle.gov/Community-and-Culture/Checkouts-by-Title/tmmm-ytt6), published by Seattle Public Library as open data. Only titles with 'Juvenile' or 'Young Adult' in their subjects; editions with the same title, author and format are added together. Seattle is in the USA, so popularity reflects American readers.

## Files

### `catalogue.csv` (220 rows, 24 KB)

One row per book in our catalogue.

| Column | Meaning | Values in this file | Missing |
|---|---|---|---|
| `book_id` | Book id | 220 distinct, e.g. BK0001 |  |
| `title` | Title | 220 distinct, e.g. Ponniyin Selvan |  |
| `author` | Author | 132 distinct, e.g. Kalki Krishnamurthy |  |
| `language` | Language of the edition | English, Hindi, Tamil |  |
| `original_language` | Language the work was first written in | 16 distinct, e.g. Tamil |  |
| `first_published` | Year of first publication in the original language (negative = BCE; blank for oral traditions) | -550 to 2021 | 2% |
| `year_is_approximate` | True where the year is an estimate or sources disagree | True / False |  |
| `genre` | Genre | 22 distinct, e.g. Historical fiction |  |
| `audience` | Children, Young adult, Adult or All ages (our suggestion) | Adult, All ages, Children, Young adult |  |
| `reading_level` | Suggested reader age band (our suggestion) | 10-12, 13-17, 18+, 4-6, 7-9 |  |
| `seattle_checkouts_book_2024_2026` | Seattle checkouts of the printed book, Jan 2024-Aug 2026 (blank = not an English title) | 0 to 1348 | 28% |
| `seattle_checkouts_ebook_2024_2026` | Same, e-book | 0 to 4707 | 28% |
| `seattle_checkouts_audiobook_2024_2026` | Same, audiobook | 0 to 11691 | 28% |

### `seattle_titles.csv` (2,838 rows, 777 KB)

One row per Seattle title and format.

| Column | Meaning | Values in this file | Missing |
|---|---|---|---|
| `title_id` | Title id | 2,838 distinct, e.g. SPL0002 |  |
| `title` | Title | 2,621 distinct, e.g. A Court of Thorns and Roses |  |
| `author` | Author | 1,037 distinct, e.g. Sarah J. Maas | 3% |
| `format` | Book, eBook or Audiobook | Audiobook, Book, eBook |  |
| `audience` | Children or Teen (from the subjects) | Children, Teen |  |
| `subjects` | Library subject headings | 1,966 distinct, e.g. Fantasy, Romance, Young Adult Fiction |  |
| `publisher` | Publisher | 436 distinct, e.g. Recorded Books, LLC | <1% |
| `publication_year` | Year of this edition | 1941 to 2026 |  |
| `isbn` | ISBN (first listed) | 2,808 distinct, e.g. 9781490640747 |  |
| `total_checkouts` | Checkouts Jan 2024-Aug 2026 | 209 to 9101 |  |
| `months_listed` | Months with at least one checkout | 4 to 32 |  |

### `seattle_checkouts_monthly.csv` (80,806 rows, 1.5 MB)

Checkouts per title per month.

| Column | Meaning | Values in this file | Missing |
|---|---|---|---|
| `month` | Month, YYYY-MM | 32 distinct, e.g. 2024-01 |  |
| `title_id` | Title id (joins to seattle_titles.csv) | 2,838 distinct, e.g. SPL0001 |  |
| `checkouts` | Times borrowed that month | 1 to 1580 |  |

## Notes

- Like real data, it may have gaps, duplicate rows and outliers. Check before you trust a number.
- Months are calendar months in Seattle (US Pacific time).
- Files are UTF-8 CSV with a header row. Open them in Python/pandas, R, Excel or Google Sheets (large files may be too big for Sheets).
