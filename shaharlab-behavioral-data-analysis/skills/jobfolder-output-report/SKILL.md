---
name: jobfolder-output-report
description: Builds the Output Report of a Shahar-Lab job-folder — the one self-contained HTML file in output/, with a page per topic and a Figures and a Tables tab on each. Use for every new job-folder under analysis/ or simulation/, when adding a figure to an existing one, or when a researcher asks to move an older job-folder to the HTML report.
---

# The Output Report

**Read this for its craft and its questions.** How much approval the work needs is decided by
`CLAUDE.md` section 5: a change the researcher has already specified exactly is made directly, a
change to a reserved value is confirmed in a line first, and a new job-folder goes through `malka`.

Every job-folder under `analysis/` and `simulation/` hands its results to the researcher as one
self-contained HTML file. This skill owns how that file is built. The job's craft skill owns which
pages it has, and the **figures** skill owns how each figure is drawn. `preprocessing/` has its own
reports, and `takeaways/` follows the researcher's description.

## What the job-folder holds

These parts are added to the job-folder shape in `CLAUDE.md` section 3.

```text
[job-folder]/
├── code/
│   ├── report_helpers.R
│   ├── report_template.html
│   └── NN_build_report.R
├── artifacts/
│   └── pages/
└── output/
    ├── [job-folder].html
    └── figures/
```

- **`report_helpers.R`**
  Defines `save_figure()` and `save_page()`. `main.R` sources it in `SETUP`.
- **`report_template.html`**
  The layout: the bar, the menu of pages and the two tabs.
- **`NN_build_report.R`**
  The last step of `main.R`. It puts every saved page and its PNG into the template.
- **`pages/`**
  One `.rds` per page, written by `save_page()`.
- **`[job-folder].html`**
  The Output Report.
- **`figures/`**
  The figures, written by `save_figure()`.

The three `code/` files are copied from `${CLAUDE_PLUGIN_ROOT}/templates/output-report/`.
`build_report.R` takes the next free prefix; its content stays as it is.

## Writing a page

One script makes one page: one figure, usually with several panels, and the tables behind it.

```r
save_figure(p, "04_reward_effect", width = 10, height = 8)
save_page(
  "04_reward_effect", "Reward effect",
  sentence = sprintf("%d participants. Median effect of reward on staying: %.2f.", n_participants, median(draws)),
  caption  = "Point and line: posterior median and 90% interval. Dashed line: zero.",
  tables   = list("Fixed effects" = effects_table)
)
```

- **Name** — the same in both calls: the script's prefix, which sets the order of the menu, then
  letters, digits and underscores.
- **Title** — one to three words, because it is also the menu entry.
- **Sentence** — what the page shows, with every number computed in the script. It describes the
  data and leaves interpretation to the researcher.
- **Caption** — what the marks in the figure mean, and the n. It stands under the figure, and the
  build step adds the name of the PDF.
- **Tables** — a named list of data frames, rounded as they should appear; the names are the
  headings. `n_trials` is shown as "N trials". Rename a column that this leaves unclear.

A page with no `tables` shows its Tables tab disabled. A page of tables only skips `save_figure()`
and passes `figure = FALSE`.

After renaming, renumbering or removing a page, delete its old files in `artifacts/pages/` and
`output/figures/`, so the next build leaves them out.

## The bar colour

`bar_colour` in `main.R` tells the reports of a project apart. It carries no meaning, and figures
take their colours from the **figures** skill. Choose it once, when the job-folder is created: read
`bar_colour` in every `main.R` under `analysis/` and `simulation/`, and take the first colour below
that none of them uses. When all eight are used, take the least used.

`#1F3F66` navy · `#7A2E22` brick · `#134A43` teal · `#5B2A5E` plum · `#4A4F1C` olive ·
`#35307A` indigo · `#5C3D1E` brown · `#3B4350` slate

## An older job-folder

A `main.R` with no `pages_dir` was built before the Output Report. Convert the job-folder when the
researcher asks for a new figure in it, or for the conversion itself. Say so in the sentence that
confirms the change.

1. Copy the three `code/` files. From the matching template, `main-analysis.R` or `main-simulation.R`
   in `${CLAUDE_PLUGIN_ROOT}/templates/`, bring `main.R` up to date: the missing `library()`
   calls, `bar_colour`, the paths built from `job_name`, the `unlink()` line, and the `source()`
   lines of the helpers and the build step.
2. Turn the scripts that write to `output/` into the pages the job's craft skill describes, and
   remove the scripts that only assembled an old PDF or Word report. The scripts that prepare data
   and fit models stay as they are, so the saved fit is still valid.
3. Tell the researcher to run `main.R` without the `source()` lines that prepare data and fit
   models, so nothing is refitted. A clone has no saved fit and runs in full.
4. Name the files in `output/` that the Output Report replaces. Delete them once the researcher has
   seen the report and agreed.

## Ask before writing

- Which pages, beyond those the job's craft skill starts from?
