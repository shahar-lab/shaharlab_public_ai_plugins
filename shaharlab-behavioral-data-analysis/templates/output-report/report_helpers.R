# save_figure() and save_page(), which the page scripts of the Output Report call

# Saves a figure to output/figures/ as PDF and PNG
save_figure <- function(plot, name, width, height) {
  dir.create(figures_dir, recursive = TRUE, showWarnings = FALSE)
  pdf_device <- if (capabilities("cairo")) cairo_pdf else "pdf"   # cairo_pdf keeps Greek letters
  ggsave(file.path(figures_dir, paste0(name, ".pdf")), plot, width = width, height = height, bg = "white", device = pdf_device)
  ggsave(file.path(figures_dir, paste0(name, ".png")), plot, width = width, height = height, bg = "white", dpi = 300)
}

# Saves one page to artifacts/pages/. name: the name given to save_figure().
# tables: a named list of data frames; the names are the headings. figure = FALSE for a page of tables only.
save_page <- function(name, title, sentence, caption = "", tables = list(), figure = TRUE) {
  dir.create(pages_dir, recursive = TRUE, showWarnings = FALSE)
  page <- list(name = name, title = title, sentence = sentence, caption = caption, tables = tables, figure = figure)
  saveRDS(page, file.path(pages_dir, paste0(name, ".rds")))
}
