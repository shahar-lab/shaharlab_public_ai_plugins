# Raw to processed

Raw data becomes processed data by applying exclusion criteria **one at a time**, each in its
own script, each appending its counts to the exclusion report. Then the calculated columns
are added.

Every step does the same four things:

1. Load the current data — the raw table on the first step, otherwise the table the previous
   step saved.
2. Apply this step's exclusion.
3. Append counts and the criterion text to `output/reports-processed/exclusion.md`.
4. Save the survivors.

The last step writes the final table to `data/processed/` and adds the final counts.

## Rules

- **Criteria and cutoffs come from the researcher.** Implement exactly those. A step whose
  cutoff was never given stops and asks, phrased about the study:

  > No cutoff was given for how many times a participant may leave the study window.

- **One criterion per script.** The comment above its `source()` line in `main.R` is the
  criterion in the researcher's words. That comment list *is* the exclusion plan.
- **Each cutoff is a named variable** set once in `main.R`, used in the filter and in the
  text written to `exclusion.md`.
- **Count before and after.** `n_distinct(subject_id)` for participant steps, `nrow()` for
  trial steps. The first script creates `exclusion.md`; later scripts append; the last adds
  the final N.
- Intermediate tables go to `artifacts/`. Only the last script writes to `data/processed/`,
  holding its table in `df_processed` and saving it as `data_processed.RDS` — the name every
  analysis job reads.
- Order matters and is the researcher's: a trial-level criterion run before a participant-level
  one gives different counts than the reverse.

## `main.R` — the pipeline is the comment list

```r
#### PROCESSED DATA ####

# Exclude participants who did not complete all sessions
source(file.path(code_dir, "05_exclude_participants_incomplete_sessions.R"))

# Exclude participants who left the window more than window_exit_max times
source(file.path(code_dir, "06_exclude_participants_leave_window.R"))

# Exclude trials with no response, or RT under rt_min_ms or over rt_max_ms
source(file.path(code_dir, "07_exclude_trials_rt.R"))

# Exclude participants with more than max_trial_exclusion_pct of trials removed above
source(file.path(code_dir, "08_exclude_participants_few_trials.R"))
```

## One exclusion script

```r
# reads: data/raw/data_raw.RDS
# writes: artifacts/05_after_incomplete_sessions.rds, reports-processed/exclusion.md

#### EXCLUDE PARTICIPANTS: MISSING A SESSION ####

df <- readRDS(file.path(raw_dir, "data_raw.RDS"))   # ? x 9 (one row per task trial)

subjects_all <- unique(as.character(df$subject_id))

subjects_excluded <- df |>
  distinct(subject_id, session) |>
  count(subject_id, name = "n_sessions") |>
  filter(n_sessions < n_sessions_required) |>
  pull(subject_id)

subjects_after <- setdiff(subjects_all, subjects_excluded)

criterion_text <- paste0("Did not complete all ", n_sessions_required, " sessions")

writeLines(
  c("# Exclusion summary", "",
    paste0("1. ", criterion_text, ". Started with ", length(subjects_all),
           " participants, excluded ", length(subjects_excluded),
           ", ", length(subjects_after), " left.")),
  file.path(reports_processed_dir, "exclusion.md")
)

saveRDS(
  list(subjects_all      = subjects_all,
       subjects_after    = subjects_after,
       subjects_excluded = subjects_excluded),
  file.path(artifacts_dir, "05_after_incomplete_sessions.rds")
)
```

Later scripts append to `exclusion.md` rather than rewriting it.

## What `exclusion.md` looks like when the pipeline has run

```text
# Exclusion summary

1. Did not complete all 2 sessions. Started with 11 participants, excluded 1, 10 left.
2. Left the study window more than 1 time. Started with 10 participants, excluded 0, 10 left.
3. Trials with no response, RT under 300 ms or over 3000 ms. Started with 2100 trials,
   excluded 88, 2012 left.
4. More than 20% of trials removed in step 3. Started with 10 participants, excluded 1, 9 left.
```

This file is the source of truth for every count the manuscript reports. The paragraph in
`manuscript-excerpts.md` is written from it, not recomputed from the data.

## Calculated columns

After the exclusions, add the columns the plan names, with their formulae as the researcher
gave them. Report each new column's `NA` count and account for it from upstream missingness —
an `NA` the inputs do not explain means the formula is wrong.
