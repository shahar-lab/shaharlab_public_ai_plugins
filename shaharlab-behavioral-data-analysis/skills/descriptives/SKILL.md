---
name: descriptives
description: Builds the Shahar-Lab descriptives job — participant counts, demographics tables, questionnaire and behavioural measure tables, and distribution figures of the analysed sample, from data/processed/. Use when the researcher asks who took part, for a demographics or sample table, or for the numbers a manuscript's Participants section is written from.
---

# Descriptives

**Read this for its craft and its questions.** How much approval the work needs is decided by
`CLAUDE.md` section 5: a change the researcher has already specified exactly is made directly, a
change to a reserved value is confirmed in a line first, and a new job-folder goes through `malka`.

A descriptives job answers *who took part and what did they look like*, from
`data/processed/` alone. It holds no fitted model, so it is **one job-folder for the whole
coherent set**, however many tables and figures it produces.

This is the analysis-stage description. The `examining_` reports written during preprocessing
are a different thing: they check what survived each conversion and read `data/raw/` too.
A descriptives job reads `data/processed/` and reports the analysed sample as the manuscript
will describe it.

## The per-participant frame comes first

`data/processed/` is one row per observation; almost everything here is per participant. The
first script collapses it once and saves it, so every table and figure reads the same frame
back and none of them can disagree.

```r
# reads: data/processed/data_processed.RDS · writes: artifacts/per_participant.rds

#### PREPARE THE PARTICIPANT FRAME ####

df <- readRDS(file.path(data_path, "data_processed.RDS"))   # ? x ? (one row per observation)

per_participant <- df |>
  group_by(subject_id) |>
  summarise(
    across(all_of(participant_constant_columns), first),
    n_trials = n(),
    rt_mean  = mean(rt, na.rm = TRUE),
    rt_sd    = sd(rt,   na.rm = TRUE),
    pct_left = 100 * mean(choice == "left", na.rm = TRUE)
  )
# per_participant: ? x ? (one row per participant)

saveRDS(per_participant, file.path(artifacts_dir, "per_participant.rds"))
```

`participant_constant_columns` names the columns that repeat unchanged on every row of a
participant — age, gender, group, each questionnaire total. It is set once in `main.R`.
Take `first()` on those and compute the rest; averaging a per-observation column produces a
number that means nothing.

Where a questionnaire is still per-item rows rather than a scored total, the scoring belongs
in `preprocessing/`. This job reads scores that already exist.

## What the job produces

| Output | Goes to | Holds |
|---|---|---|
| participant table | `output/` | one row per group, or one row for a single sample |
| demographics table | `output/` | one row per demographic variable |
| measure table | `output/` | one row per questionnaire score or behavioural measure |
| distribution figures | `output/` | one per measure worth showing as a distribution |
| per-participant frame | `artifacts/` | one row per participant |

### Participant table

```r
participant_table <- per_participant |>
  group_by(group) |>
  summarise(
    n_participants = n(),
    n_observations = sum(n_trials),
    trials_min     = min(n_trials),
    trials_median  = median(n_trials),
    trials_max     = max(n_trials)
  )
# participant_table: ? x 6 (one row per group)
```

Drop the `group_by()` for a single-sample study. With two grouping variables that matter,
group by both, so an unbalanced cell is visible rather than averaged away.

This is the **analysed** sample. The count before exclusions and the cascade between them
belong to preprocessing's exclusion report — name that file in the caption rather than
recomputing its numbers, so one exclusion count exists in the project.

### Demographics table

One row per variable, so a continuous and a categorical variable read side by side. A
continuous variable reports mean and SD; a categorical one reports each label and its count;
**both report how many participants the value is missing for**, even when that is zero — a
reader cannot otherwise tell a complete variable from an unreported one.

```r
age_row <- per_participant |>
  group_by(group) |>
  summarise(variable = "Age",
            summary  = paste0(round(mean(age, na.rm = TRUE), 1),
                              " (", round(sd(age, na.rm = TRUE), 1), ")"),
            missing  = sum(is.na(age)))
# age_row: ? x 4 (one row per group)

gender_row <- per_participant |>
  count(group, gender) |>
  group_by(group) |>
  summarise(variable = "Gender",
            summary  = paste(gender, n, sep = ": ", collapse = ", "),
            missing  = sum(is.na(gender)))
# gender_row: ? x 4 (one row per group)

demographics_table <- bind_rows(age_row, gender_row)   # ? x 4 (2 variables x groups)
```

One named block per variable, bound at the end, so a variable can be added or dropped without
touching the others.

### Measure table

The same shape, one row per scored measure, with `measure_columns` set in `main.R`:

```r
measure_table <- per_participant |>
  select(group, all_of(measure_columns)) |>
  pivot_longer(all_of(measure_columns), names_to = "measure", values_to = "score") |>
  group_by(group, measure) |>
  summarise(n       = sum(!is.na(score)),
            mean    = round(mean(score, na.rm = TRUE), 2),
            sd      = round(sd(score,   na.rm = TRUE), 2),
            min     = round(min(score,  na.rm = TRUE), 2),
            max     = round(max(score,  na.rm = TRUE), 2),
            missing = sum(is.na(score)),
            .groups = "drop")
# measure_table: ? x 8 (one row per group x measure)
```

Report the observed range beside the mean, so a score outside its instrument's possible range
is visible in the table the reader is already looking at.

### Distribution figures

A mean and an SD hide bimodality, a floor effect and a ceiling effect alike. Plot the
distribution of any measure the analysis rests on. Use the **figures** skill — a dot histogram
is usually right for a sample of a few hundred. One script per figure, each reading
`per_participant.rds` back from `artifacts/`.

## Rules for the code

- Render every table with `kable(x, format = "pipe")`.
- Build every table from the participant frame, so each number recomputes when the data change.
- Report what the data hold and leave interpretation out. "The groups differ on age" is a
  claim that needs a model, so it belongs in a job that fits one.
- Where the specification names a measure with no matching column, stop and say which column
  is missing rather than substituting the nearest one.

## Ask before writing

- Which demographic variables to report — age, sex, group, handedness, something else?
- Which measures or questionnaire scores to table?
- Which grouping variable(s) to break everything down by, if any?
- Which measures deserve a distribution figure rather than a mean and SD?
- Are the questionnaire totals already scored in `data/processed/`, or do they still need
  scoring in preprocessing?
