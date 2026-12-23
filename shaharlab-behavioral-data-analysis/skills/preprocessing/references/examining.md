# The `examining_` reports

An `examining_` script reads one data stage and writes one Markdown report of what is in it.
Every inspection that belongs in the pipeline is one of these, so it reruns on every build
rather than being done once by hand.

A standard pipeline has two — `examining_data_raw.R` and `examining_data_processed.R` — and
both run the same five blocks, so the two reports line up column for column and the surviving
sample reads side by side against the full one.

This is the **statistical** examination. The type-and-domain check that sits under the column
names is a different output: `data-validation.md`, one HTML per tidy table.

| Script | Reads | Writes |
|---|---|---|
| `examining_data_raw.R` | `data/raw/` from disk, plus `df_collected` from the environment | `output/reports-raw/NN_examining_data_raw.md` |
| `examining_data_processed.R` | `data/processed/` from disk | `output/reports-processed/NN_examining_data_processed.md` |

Read the stage from disk by path, so the report is a statement about what is actually saved.
The one exception is the collected row count: `data/collected/` arrives in whatever shape it
came in and the `converting_` script is what knows how to read it, so take that count from the
`df_collected` it left in the environment.

Render every table with `kable(x, format = "pipe")`. `main.R` sets
`options(knitr.kable.NA = "")` once, so an empty cell comes out blank.

## The five blocks

They adapt to whatever columns exist, so the same code serves a two-choice bandit, a Likert
study, or a multi-condition design.

**Numeric columns** — one row per numeric column, whatever they are:

```r
numeric_columns <- df |>
  select(where(is.numeric)) |>
  pivot_longer(everything(), names_to = "column", values_to = "value") |>
  group_by(column) |>
  summarise(n_missing = sum(is.na(value)),
            min  = round(min(value,  na.rm = TRUE), 3),
            mean = round(mean(value, na.rm = TRUE), 3),
            max  = round(max(value,  na.rm = TRUE), 3))
# numeric_columns: ? x 5 (one row per numeric column of df)
```

**Categorical columns** — one row per character/factor column, with its labels:

```r
categorical_columns <- df |>
  select(where(is.character) | where(is.factor)) |>
  mutate(across(everything(), as.character)) |>
  pivot_longer(everything(), names_to = "column", values_to = "value") |>
  group_by(column) |>
  summarise(n_missing = sum(is.na(value)),
            n_levels  = n_distinct(value, na.rm = TRUE),
            labels    = paste(head(sort(unique(value)), 6), collapse = ", "))
# categorical_columns: ? x 4 (one row per character or factor column of df)
```

**Sample overview** — the headline numbers, one row per metric:

```r
trials_per_subject <- df |> count(subject_id, name = "n_trials")
# trials_per_subject: ? x 2 (one row per participant)

sample_overview <- tibble(
  metric = c("Observations", "Participants",
             "Trials per participant (min / median / max)",
             "RT mean (SD)", "RT range"),
  value  = c(format(nrow(df), big.mark = ","),
             format(n_distinct(df$subject_id)),
             paste(min(trials_per_subject$n_trials),
                   median(trials_per_subject$n_trials),
                   max(trials_per_subject$n_trials), sep = " / "),
             paste0(round(mean(df$rt, na.rm = TRUE), 3),
                    " (", round(sd(df$rt, na.rm = TRUE), 3), ")"),
             paste(round(range(df$rt, na.rm = TRUE), 3), collapse = " to "))
)
# sample_overview: 5 x 2 (one row per metric)
```

**Per participant** — one row per subject, **worst first**, so outlier subjects surface
immediately and exclusion candidates are visible before any criterion runs:

```r
per_subject <- df |>
  group_by(subject_id) |>
  summarise(n_trials    = n(),
            pct_no_resp = round(100 * mean(is.na(choice)), 1),
            pct_fast_rt = round(100 * mean(rt < rt_min_ms, na.rm = TRUE), 1),
            rt_mean     = round(mean(rt, na.rm = TRUE), 1),
            rt_min      = round(min(rt,  na.rm = TRUE), 1),
            rt_max      = round(max(rt,  na.rm = TRUE), 1)) |>
  arrange(desc(pct_no_resp), desc(pct_fast_rt))
# per_subject: ? x 7 (one row per participant)
```

**Per design cell** — one block per design factor the study has (condition, block, group), so
a collapsed cell or an unbalanced design shows up straight away:

```r
per_condition <- df |>
  group_by(condition) |>
  summarise(
    n_obs      = n(),
    n_subjects = n_distinct(subject_id),
    rt_mean    = round(mean(rt, na.rm = TRUE), 3),
    pct_left   = round(100 * mean(choice == "left", na.rm = TRUE), 1)
  )
# per_condition: ? x 5 (one row per condition)
```

Name the columns this dataset actually uses. The first two blocks need no adjustment at all —
they read whatever is present. In the last three, put this study's outcome variable wherever
`rt` appears and its grouping variable wherever `condition` appears; a study measuring only
choices keeps the trial counts and choice percentages and drops the RT lines.

For an online study, the per-participant block also carries the window-exit counts, so the
researcher sees that distribution **before** choosing a cutoff — see `leaving-window.md`.

## Assembling the report

```r
# reads: data/raw/data_raw.RDS · writes: output/reports-raw/04_examining_data_raw.md

#### EXAMINE RAW DATA ####

df <- readRDS(file.path(raw_dir, "data_raw.RDS"))   # ? x 9 (one row per task trial)

# df_collected comes from the converting script sourced before this one
row_summary <- tibble(
  metric = c("Rows kept", "Rows dropped as housekeeping", "Participants"),
  value  = c(nrow(df), nrow(df_collected) - nrow(df), n_distinct(df$subject_id))
)
# row_summary: 3 x 2 (one row per metric)

# … the five blocks on df …

report_lines <- c(
  "# Examining the raw data", "",
  "Built by `preprocessing/code/04_examine_raw_data.R` on `data/raw/`.", "",
  "## Rows",               "", kable(row_summary,        format = "pipe"), "",
  "## Numeric columns",    "", kable(numeric_columns,    format = "pipe"), "",
  "## Categorical columns","", kable(categorical_columns,format = "pipe"), "",
  "## Sample overview",    "", kable(sample_overview,    format = "pipe"), "",
  "## Per condition",      "", kable(per_condition,      format = "pipe"), "",
  "## Per participant",    "", kable(per_subject,        format = "pipe")
)
writeLines(report_lines, file.path(reports_raw_dir, "04_examining_data_raw.md"))
```

Write raw reports to `reports_raw_dir` and processed reports to `reports_processed_dir`. A
script that saves data to `data/` is a `converting_` script, not an `examining_` one.

`examining_data_processed.R` is the same file with the processed paths, the row table dropped,
and its own name in the heading. The exclusion accounting for that stage belongs to
`exclusion.md`, not here.

`assets/example-examining-report.md` beside this file is a rendered report with every table
filled, for comparison once the script runs.

Run the same blocks in both scripts, naming the objects identically. Repeating them keeps each
script readable end to end and makes the two reports comparable line by line.
