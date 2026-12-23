---
name: preprocessing
description: Builds the Shahar-Lab preprocessing pipeline in R — turning collected data into tidy raw data, applying exclusion criteria one at a time to produce processed data, and writing the validation, examination and exclusion reports the researcher checks. Use for cleaning, reshaping, typing, excluding participants or trials, data validation, or a manuscript data-treatment paragraph.
---

# Preprocessing

**Read this for its craft and its questions.** How much approval the work needs is decided by
`CLAUDE.md` section 5: a change the researcher has already specified exactly is made directly, a
change to a reserved value is confirmed in a line first, and a new job-folder goes through `malka`.

One job-folder, `preprocessing/`, carrying the whole path from what the machine recorded to
what the analyses read.

```text
data/collected/  →  data/raw/  →  data/processed/
   as recorded      tidy, typed,    exclusions applied,
   READ-ONLY        shareable       calculated columns added
```

Everything here is a numbered script sourced by `main.R` in order. Start from
`${CLAUDE_PLUGIN_ROOT}/templates/main-preprocessing.R`, which defines every path and holds
the cutoffs.

## Which reference to read

| You are writing | Read |
|---|---|
| a `converting_` script from collected to raw | `references/collected-to-raw.md` |
| an exclusion step, or the final processed table | `references/raw-to-processed.md` |
| an `examining_` statistical report of a data stage | `references/examining.md` |
| the type-and-domain validation HTML for a tidy table | `references/data-validation.md` |
| **any** script that converts or filters | `references/r-traps.md` — alongside the above |
| exits from the browser window in an online study | `references/leaving-window.md` |
| the data-treatment paragraph for a manuscript | `references/manuscript-excerpts.md` |

## The rules that hold across the pipeline

- **`data/collected/` is read-only.** Never write to it, rename it, move it or tidy it.
- **One criterion, one script, one `source()` line** in `main.R`, with the criterion written
  as the comment above that line, in the researcher's own words.
- **Every cutoff is a named variable set once** in `main.R`'s `#### SETUP ####`, and that same
  variable is used both in the filter and in the text that reports it. A literal repeated in
  two places is how a pipeline comes to filter at one number and report another.
- **Count before and after every filter** — `n_distinct(subject_id)` for participant steps,
  `nrow()` for trial steps — and append both to the exclusion report. A filter whose effect is
  never printed is one nobody can check.
- Save survivors after every step, to `artifacts/`. Only the last step writes to
  `data/processed/`.
- Keep each script to 50–80 lines.

### The one exception to the "read your inputs from disk" rule

Elsewhere in the project, every script reads its inputs back from `artifacts/` so it runs on its
own, and preprocessing keeps that rule: each step loads the table the step before it saved, and
each `examining_` script reads its stage from disk by path.

Two counts are the exception, because they exist only while the pipeline runs: the
`data/collected/` row count, which the `converting_` script leaves in the environment as
`df_collected`, and each filter's before-and-after counts, which the exclusion step reports as it
makes them. A count recomputed later from a saved file is a second measurement and can disagree
with the first. Those scripts therefore run in `main.R`'s order rather than individually.

## Ask before writing

This is the longest interview in the plugin, because nearly every answer is in the reserved
set. Work through it in pipeline order.

**Collected to raw**

- Which files under `data/collected/` go into which raw tables? (one table per measure is
  usual: task, each questionnaire, demographics)
- Which columns to keep, and which to drop?
- What class and labels should each kept column have? Any arbitrary coding to replace —
  `1`/`2` for sex, say?
- What counts as missing data in this dataset — `999`, `""`, `"N/A"`, something else?

**Raw to processed**

- **Participant-level exclusion criteria and their cutoffs** — in order.
- **Trial-level exclusion criteria and their cutoffs** — in order.
- Which calculated columns to add, and their formulae.
- Is the study online? (if so, see `leaving-window.md` and ask for `window_exit_max`)

**Reports**

- Validation HTML for the raw table, the processed table, or both?
- Does the researcher want the data-treatment paragraph now? (the participants paragraph is the
  **descriptives** skill's)

A cutoff the researcher has not given is a decision nobody has made. Stop and ask for it,
phrased about the study. Do not pick a plausible number.
