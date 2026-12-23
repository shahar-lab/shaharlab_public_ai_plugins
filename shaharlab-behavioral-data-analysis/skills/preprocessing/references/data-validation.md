# The data-validation report

One self-contained HTML per tidy table, written to `output/reports-raw/` or
`output/reports-processed/`. Its job is to let a person see, in one screen, whether that table
left the converting script with **the classes and value ranges the specification intended** —
before any analysis touches it.

It is a type and domain sanity check. It is not a statistical summary (`examining.md`), not an
exclusions report (`raw-to-processed.md`), and **not a data dictionary** — see the note at the
end.

`raw/` is where class and values are set, so that is where this report matters most. A
processed table that adds calculated columns can have one too.

## Filename

```text
output/reports-<stage>/NN_data-validation-<name>-<suffix>.html
```

`<stage>` is `raw` or `processed`; `NN` is the prefix of the converting script that writes it;
`<name>` is the table's short name (`trials`, `phq9`, `demographics`); `<suffix>` is `raw` or
`processed`. The same table can legitimately have both. **Never write two tables into one HTML.**

## The rendered page

1. `<h1>Data type validation: <name></h1>`
2. `<h2>Head of data (first 10 rows)</h2>`
3. One horizontally scrollable table containing:
   - the column names as the header row
   - **meta-row 1, class** — `class(x)[1]` per column: `factor`, `numeric`, `character`,
     `ordered`
   - **meta-row 2, possible values** — numeric → `[min to max]`; a column named in
     `freetext_cols` → blank; any other character/factor → its distinct non-NA values sorted
     and comma-joined, or `"<n> distinct values"` when there are more than six
   - then the first 10 data rows

Both meta-rows render as a grey italic band directly under the header, so class and domain sit
visually attached to the column names. Everything is inlined — CSS in a `<style>` block, no
external assets, no JS. The file must open correctly from disk.

## The helper — written once

Do not write HTML-generating code per dataset. The format lives in one file,
`preprocessing/code/converting_data_validation.R`, sourced from `main.R`'s `#### SETUP ####`.
It is functions, not a pipeline step, so it carries no two-digit prefix. Adding a report for a
new table is **one line** at the end of that table's converting script.

Only edit the helper to change the format for *every* dataset at once, and say so when you do.
If the project already defines `write_data_validation_report()`, reuse it.

```r
# reads: nothing · writes: nothing on its own; converting scripts call these after typing

#### DATA-VALIDATION HELPERS ####

html_escape <- function(x) {
  x <- gsub("&", "&amp;", as.character(x), fixed = TRUE)
  x <- gsub("<", "&lt;",  x, fixed = TRUE)
  x <- gsub(">", "&gt;",  x, fixed = TRUE)
  x
}

describe_class_row <- function(df) map_chr(df, ~ class(.x)[1])

describe_values_row <- function(df, freetext_cols = character()) {
  map_chr(names(df), function(col) {
    x <- df[[col]]
    if (col %in% freetext_cols) return("")
    if (is.numeric(x)) return(paste0("[", min(x, na.rm = TRUE), " to ", max(x, na.rm = TRUE), "]"))
    vals <- sort(unique(as.character(x[!is.na(x)])))
    if (length(vals) > 6) return(paste(length(vals), "distinct values"))
    paste(vals, collapse = ", ")
  })
}

validation_report_css <- "
body { font-family: system-ui, sans-serif; margin: 1.5rem; color: #222; }
h1 { font-size: 1.4rem; margin-bottom: 0.4rem; }
h2 { font-size: 1.05rem; margin: 1.2rem 0 0.5rem; font-weight: 600; }
.scroll-x { overflow-x: auto; }
table { border-collapse: collapse; font-size: 0.85rem; }
th, td { border: 1px solid #ccc; padding: 0.35rem 0.6rem; white-space: nowrap; }
thead th { background: #f4f4f4; text-align: left; }
tr.meta-row td { background: #ececec; font-style: italic; color: #444; }
"

write_data_validation_report <- function(df, dictionary, name,
                                         freetext_cols = character(),
                                         suffix = "raw", prefix) {
  class_row  <- html_escape(describe_class_row(df))
  values_row <- html_escape(describe_values_row(df, freetext_cols))

  meta_row <- function(cells) {
    paste0('<tr class="meta-row">', paste0("<td>", cells, "</td>", collapse = ""), "</tr>")
  }

  table_html <- paste(kable(head(df, 10), format = "html"), collapse = "\n")
  table_html <- str_replace(table_html, "<tbody>",
                            paste0("<tbody>\n", meta_row(class_row), "\n", meta_row(values_row)))

  html <- c(
    "<!DOCTYPE html>", '<html lang="en">', "<head>", '<meta charset="utf-8">',
    paste0("<title>Data type validation: ", html_escape(name), "</title>"),
    "<style>", validation_report_css, "</style>", "</head>", "<body>",
    paste0("<h1>Data type validation: ", html_escape(name), "</h1>"),
    "<h2>Head of data (first 10 rows)</h2>",
    '<div class="scroll-x">', table_html, "</div>", "</body>", "</html>"
  )

  filename   <- paste0(prefix, "data-validation-", name, "-", suffix, ".html")
  report_dir <- if (identical(suffix, "processed")) reports_processed_dir else reports_raw_dir
  writeLines(html, file.path(report_dir, filename))
}
```

## Calling it

One line at the end of each converting script, on the **in-memory** frame it just typed — not
a re-read from disk, so the report describes the same object that was saved. The report is a
side effect of running the pipeline; there is no separate render step.

```r
write_data_validation_report(df_raw, trials_dictionary, "trials", prefix = "03_")
```

Pass `suffix = "processed"` for a processed table, with a dictionary that includes every
calculated column. Pass `freetext_cols` for genuinely open-ended prose columns, so the values
row leaves them blank instead of printing a distinct-count.

## The report's real subject is the coercion above it

The report only has value if the typing block above it was deliberate. In particular:
**an ordered categorical scale must be declared ordered, with explicit levels in substantive
order.** The class meta-row exists precisely to catch an ordinal scale that fell through as
plain character.

```r
factor(x,
       levels  = c("Not at all", "Several days",
                   "More than half the days", "Nearly every day"),
       ordered = TRUE)
```

`class(x)[1]` on that column must read `ordered`.

## About the dictionary argument

`dictionary` is accepted and currently ignored — but keep building and passing it. It is the
human-readable record of what each column means and which factor level is the reference, one
row per column as `~column, ~class, ~meaning`, with repeated families collapsed
(`"phq9_1...phq9_9"`).

Describe the report as what it is: a type-and-domain check with the dictionary carried in the
meta-row. Rendering a dictionary as a table of its own changes the helper for every dataset at
once, so raise that with the researcher rather than doing it quietly.

`assets/example-data-validation.html` beside this file is the rendered result, grey meta-row
band and all.
