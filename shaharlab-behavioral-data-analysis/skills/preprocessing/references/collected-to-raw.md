# Collected to raw

`collected-data` is what the testing machine wrote, as it wrote it. `raw-data` is a tidy
version of the same thing: every real observation kept, only housekeeping rows and empty
columns removed, every column deliberately typed, missing data coded as `NA`.

`raw-data` is what Shahar-Lab shares publicly when the time comes, so it is usually CSV, usually
one file per measure.

Read `r-traps.md` alongside this file. Every failure here is silent.

## What this script decides

**How many raw files.** The researcher says which collected files merge into which raw
tables. Usually all participants' files aggregate into one table per measure — task,
each questionnaire, demographics.

**Which columns survive, and as what.** Collected data carries columns with no values, columns
with one value throughout, columns typed as strings that should be factors, and arbitrary
numeric coding. Keep only columns that carry information, and type each one deliberately:

| Class | When |
|---|---|
| `factor` | the column holds labels used in analysis. Always prefer text labels over numeric codes. **Give explicit `levels`**, and `ordered = TRUE` for an ordinal scale |
| time | `hh:mm:ss` — except `rt`, which is always milliseconds |
| `logical` | make it official rather than leaving `"TRUE"`/`"yes"` as text |
| `integer` | prefer it to numeric where the values are whole |
| `numeric`, `character` | everything else |

Give `as.Date()` an explicit `format`. An inferred level order and an assumed date format are
the two ways this stage fails without an error.

**What counts as missing.** Only the researcher knows. Convert values that merely *look* like
data — `"NA"`, `"NULL"`, `"N/A"`, `"None"`, `"."`, `""`, `999` — to real `NA` **before**
coercing the column, so the coercion cannot empty it silently.

## Rules for the code

- Read from `collected_dir`; write the tidy table to `raw_dir`. Leave `data/collected/`
  untouched.
- Use a `for` loop where several participant files aggregate into one table.
- Name the surviving table `df_raw`, and **leave `df_collected` in the environment**, so the
  examining script after it can account for the rows the conversion dropped.
- End with `saveRDS()` (CSV too, where useful) and then one call to
  `write_data_validation_report()` on the in-memory frame — see `data-validation.md`.
- Keep to 50–80 lines. A restructuring step long enough to break that is a second
  `converting_` script named for what it does.

## Example

```r
# reads: data/collected/data_collected.RDS · writes: data/raw/data_raw.RDS,
#        output/reports-raw/03_data-validation-trials-raw.html

#### CONVERT COLLECTED DATA TO RAW ####

df_collected <- readRDS(file.path(collected_dir, "data_collected.RDS"))
# df_collected: ? x ? (one row per logged trial, every trial type)

# One row per trial, real columns only
df <- df_collected |>
  filter(trial_type == "task") |>
  select(subject_id, session, condition, block, trial_number,
         choice, rt, reward, accuracy)
# df: ? x 9 (one row per task trial)

# Every column leaves this script as the class it should be
df <- df |>
  mutate(
    subject_id = as.character(subject_id),
    condition  = factor(condition, levels = c("control", "treatment")),
    choice     = factor(choice,    levels = c("left", "right")),
    rt         = as.numeric(rt),
    reward     = as.numeric(reward)
  )

df_raw <- df   # ? x 9 (one row per task trial)
saveRDS(df_raw, file.path(raw_dir, "data_raw.RDS"))

trials_dictionary <- tribble(
  ~column,      ~class,      ~meaning,
  "subject_id", "character", "Participant identifier.",
  "condition",  "factor",    "Levels: control (reference), treatment.",
  "choice",     "factor",    "Levels: left (reference), right.",
  "rt",         "numeric",   "Response time in milliseconds.",
  "reward",     "numeric",   "Trial reward."
)
# trials_dictionary: 5 x 3 (one row per described column)

write_data_validation_report(df_raw, trials_dictionary, "trials", prefix = "03_")
```

A script whose specification is silent on a column's class stops and asks about that column.
Do not invent a coercion scheme.
