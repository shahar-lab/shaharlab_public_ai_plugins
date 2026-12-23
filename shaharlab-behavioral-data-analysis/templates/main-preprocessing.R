rm(list = ls())

#### SETUP ####

library(here)
library(tidyverse)
library(knitr)

project_root          <- here::here()
preprocessing_dir     <- file.path(project_root, "preprocessing")
code_dir              <- file.path(preprocessing_dir, "code")
artifacts_dir         <- file.path(preprocessing_dir, "artifacts")
output_dir            <- file.path(preprocessing_dir, "output")
reports_collected_dir <- file.path(output_dir, "reports-collected")
reports_raw_dir       <- file.path(output_dir, "reports-raw")
reports_processed_dir <- file.path(output_dir, "reports-processed")
collected_dir         <- file.path(project_root, "data", "collected")   # READ-ONLY
raw_dir               <- file.path(project_root, "data", "raw")
processed_dir         <- file.path(project_root, "data", "processed")

# Exclusion cutoffs the researcher approved. Each is used both in its filter and in
# the text that reports it. NA until the researcher gives the number.
n_sessions_required     <- NA_integer_
window_exit_max         <- NA_integer_
rt_min_ms               <- NA_real_
rt_max_ms               <- NA_real_
max_trial_exclusion_pct <- NA_real_

dir.create(artifacts_dir,         recursive = TRUE, showWarnings = FALSE)
dir.create(reports_collected_dir, recursive = TRUE, showWarnings = FALSE)
dir.create(reports_raw_dir,       recursive = TRUE, showWarnings = FALSE)
dir.create(reports_processed_dir, recursive = TRUE, showWarnings = FALSE)
dir.create(raw_dir,               recursive = TRUE, showWarnings = FALSE)
dir.create(processed_dir,         recursive = TRUE, showWarnings = FALSE)

options(knitr.kable.NA = "")

source(file.path(code_dir, "converting_data_validation.R"))   # helper functions, no prefix


#### COLLECTED DATA ####

source(file.path(code_dir, "01_read_collected.R"))
source(file.path(code_dir, "02_describe_collected.R"))


#### RAW DATA ####

source(file.path(code_dir, "03_create_raw_data.R"))
source(file.path(code_dir, "04_examine_raw_data.R"))


#### PROCESSED DATA ####

# One source() per exclusion criterion. The comment is the criterion in the
# researcher's own words.

# Exclude participants who did not complete all sessions
# source(file.path(code_dir, "05_exclude_participants_incomplete_sessions.R"))

# Exclude participants who left the browser window more than window_exit_max times
# source(file.path(code_dir, "06_exclude_participants_leave_window.R"))

# Exclude trials with NA, or RT outside [rt_min_ms, rt_max_ms]
# source(file.path(code_dir, "07_exclude_trials_rt.R"))
