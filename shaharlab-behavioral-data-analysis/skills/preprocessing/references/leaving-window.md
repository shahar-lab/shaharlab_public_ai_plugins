# Leaving the window

In an online study the participant can walk away at any moment — switch tabs, click another
window, drop out of fullscreen — and the task keeps running. How often that happened is a
data-quality measure Shahar-Lab counts for every participant, and one of the participant-level
criteria the exclusion plan can act on.

**The count informs; the researcher decides.** The cutoff is their number, given in the
interview. This file never supplies one.

**Read this when:** the study ran in a browser (Pavlovia, Prolific, MTurk); `data/collected/`
carries a `window_status` or `window_left_ms` column, or rows marked
`event_type == "attention_event"`; or the researcher mentions tab switching, losing focus,
fullscreen exits or being away from the screen.

## What the collected data carries

The task stamps two columns on **every trial row**:

| Column | Values | Meaning |
|---|---|---|
| `window_status` | `ok` / `left` | `left` when the participant was away at any point during that trial |
| `window_left_ms` | integer ≥ 0 | milliseconds away during that trial; `0` when `ok` |

Keep both through the converting script and type them there — `window_status` as a factor with
levels `c("ok", "left")`, `window_left_ms` as numeric.

Studies that export the event-level audit trail also carry rows marked
`event_type == "attention_event"`, one per fullscreen exit, tab hide or blur. Those are events
rather than trials, so the converting script drops them from the trial table unless the plan
asks for them as a second table.

## One exit is one sequence, not one trial

A participant who leaves for half a minute comes back to find three trials marked `left`. That
is **one** exit, not three. Count the *starts*: a trial begins a new exit when it is marked
`left` and the trial before it, for the same participant, was `ok`.

| trial | `window_status` | starts a new exit? |
|---|---|---|
| 1 | `ok` | |
| 2 | `left` | ✓ exit 1 |
| 3 | `left` | — same exit |
| 4 | `left` | — same exit |
| 5 | `ok` | |
| 6 | `left` | ✓ exit 2 |

This participant has `trials_left = 4` and `n_window_exits = 2`. Both are worth reporting and
they answer different questions: `trials_left` is how much data was affected,
`n_window_exits` is how many times attention went elsewhere. A criterion on "how many times
did they leave" is a criterion on `n_window_exits`.

## Counting it

```r
window_exits_per_subject <- df |>
  arrange(subject_id, trial_number) |>
  group_by(subject_id) |>
  mutate(left_window = window_status == "left",
         exit_starts = left_window & !lag(left_window, default = FALSE)) |>
  summarise(n_window_exits = sum(exit_starts),
            trials_left    = sum(left_window),
            time_away_s    = round(sum(window_left_ms) / 1000, 1)) |>
  arrange(desc(n_window_exits))
# window_exits_per_subject: ? x 4 (one row per participant)
```

Three things make this correct, and each is where it silently goes wrong when skipped:

- **`arrange(subject_id, trial_number)`** — "the trial before it" only means anything in trial
  order.
- **`group_by(subject_id)`** — keeps `lag()` inside one participant, so participant B's first
  trial is compared against `FALSE` rather than against participant A's last.
- **`lag(..., default = FALSE)`** — treats the first trial as preceded by `ok`, so a
  participant already away on trial 1 gets that exit counted.

## The cutoff

It lives in `main.R` beside the other cutoffs, `NA_integer_` until the researcher gives the
number:

```r
window_exit_max <- NA_integer_   # most window exits a participant may have and still be included
```

A pipeline reaching the filter with `NA` excludes nobody, which shows up immediately in
`exclusion.md` as a criterion that removed zero participants — the safe direction, and a
visible one. Still, a cutoff nobody gave is a decision nobody made: stop and ask.

## Excluding on it

Leaving the window removes a whole participant, so it is a **participant-level** criterion
filtering the survivors of the step before it:

```r
window_exit_subjects <- window_exits_per_subject |>
  filter(n_window_exits > window_exit_max) |>
  pull(subject_id)

after_window_exits <- after_incomplete |>
  filter(!subject_id %in% window_exit_subjects)
# after_window_exits: ? x ? (one row per trial of a participant kept)
```

The exclusion report quotes the cutoff from the same variable:

```r
criterion   <- paste0("Left the study window more than ", window_exit_max, " times")
n_omitted   <- length(window_exit_subjects)
n_remaining <- n_distinct(after_window_exits$subject_id)
```

## Where each piece lands

| Script | What it does with the window columns |
|---|---|
| the converting script | keeps and types both columns; drops the `attention_event` audit rows |
| `examining_data_raw.R` | adds `n_window_exits`, `trials_left`, `time_away_s` to its per-participant table, so the researcher sees the distribution **before** choosing a cutoff |
| the exclusion script | counts the exits, then excludes on `window_exit_max` |
| the manuscript excerpt | states the criterion and how many participants it removed |

The counting block appears in both the examining script and the exclusion script. That
repetition is deliberate: each script reads end to end on its own, and the number the report
shows is the number the filter used.

## When the data has no window column

Studies run before window monitoring, and studies not run in a browser, have no
`window_status`. Then there is nothing to count: leave the criterion out and say so in the
interview. Do not derive a stand-in from RT or trial timing — a related measure computed from
something else is a different measure, and the manuscript would name it wrongly.

## Comparing against a window-monitoring report

`shaharlab-jspsych` can produce a standalone window-monitoring report whose `leaving_times`
counts exits from the **audit rows**, grouping events within one second into one exit.
`n_window_exits` counts them from the **per-trial** column. The two usually agree and can
legitimately differ: a fullscreen exit that leaves the window visible and focused writes an
audit row while marking no trial `left`. State which definition the pipeline used wherever the
number is reported.
