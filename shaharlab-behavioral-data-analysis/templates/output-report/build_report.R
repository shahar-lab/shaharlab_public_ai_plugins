# reads: artifacts/pages/*.rds, output/figures/*.png, code/report_template.html · writes: output/<job-folder>.html

#### BUILD THE OUTPUT REPORT ####

pages <- map(list.files(pages_dir, full.names = TRUE), readRDS)   # one list per page, in the order of the scripts
options(knitr.kable.NA = "")

# Text is escaped, so "p < .05" shows as written
escape <- function(x) str_replace_all(x, c("&" = "&amp;", "<" = "&lt;", ">" = "&gt;", "\"" = "&quot;"))

# Column names a person can read: "n_trials" becomes "N trials", "pct" becomes "%", and "r" stays "r"
readable <- function(x) {
  str_replace_all(x, "_", " ") |> str_replace("\\bpct\\b", "%") |> str_replace("\\bsd\\b", "SD") |>
    str_replace("^[a-z](?=.)", toupper)
}

table_html <- function(table, heading) {
  paste0("<h2>", escape(heading), "</h2><div class=\"table\">",
         kable(rename_with(table, readable), format = "html", table.attr = ""), "</div>")
}

# The PNG is stored inside the file, so the report still works when it is moved or sent
figure_html <- function(page) {
  image <- xfun::base64_uri(file.path(figures_dir, paste0(page$name, ".png")))
  paste0("<img src=\"", image, "\" alt=\"", escape(page$title), "\">",
         "<p class=\"caption\">", escape(page$caption), " File: figures/", page$name, ".pdf</p>")
}

# The sentence stands above the figure, or above the tables of a page with no figure
page_html <- map_chr(pages, \(page) {
  sentence <- paste0("<p class=\"sentence\">", escape(page$sentence), "</p>")
  tables   <- paste(imap_chr(page$tables, table_html), collapse = "")
  paste0("<section id=\"", page$name, "\"><h1>", escape(page$title), "</h1>",
         "<div class=\"figures\">", if (page$figure) paste0(sentence, figure_html(page)), "</div>",
         "<div class=\"tables\">", if (!page$figure) sentence, tables, "</div></section>")
})
menu_html <- map_chr(pages, \(page) paste0("<a href=\"#", page$name, "\">", escape(page$title), "</a>"))

# A function as the replacement, because backslashes in a plain replacement string are interpreted
report <- paste(readLines(file.path(code_dir, "report_template.html"), encoding = "UTF-8"), collapse = "\n") |>
  str_replace_all(fixed("{{job}}"),    escape(job_name)) |>
  str_replace(fixed("{{bar_colour}}"), \(x) bar_colour) |>
  str_replace(fixed("{{menu}}"),       \(x) paste(menu_html, collapse = "\n")) |>
  str_replace(fixed("{{pages}}"),      \(x) paste(page_html, collapse = "\n"))
writeLines(report, file.path(output_dir, paste0(basename(job_name), ".html")), useBytes = TRUE)
