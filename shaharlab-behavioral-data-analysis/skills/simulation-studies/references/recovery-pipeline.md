# Building a recovery pipeline

Five stages, named by `main.R`'s headers in this order, so reading `main.R` top to bottom
shows the whole design before any result:

```r
#### SETUP ####
#### SETTING THE ENVIRONMENT ####
#### GENERATING TRUE PARAMETERS ####
#### GENERATING DATA ####
#### RECOVERING PARAMETERS ####
#### VISUALIZATION AND OUTPUT ####
```

## The three agreements

A recovery result is only about the fitting model when these three hold. State each one in a
comment where the code makes it true.

1. **The true parameters are drawn from the population form the fitting model assumes.** A
   model whose subject-level term is `inv_logit(mu + sigma * raw)` recovers a population drawn
   as `plogis(rnorm(n_subjects, mu_alpha, sigma_alpha))`.
2. **Generating and fitting parameters are on the same scale.** Pass each parameter on the
   scale its own generating function reads it on.
3. **The generating choice rule and the fitting likelihood express the same probability.**

When recovery fails, these are the first place to look — see `reading-recovery.md`'s table.

## `main.R`

```r
rm(list = ls())

#### SETUP ####

library(here); library(tidyverse); library(cmdstanr); library(posterior)
library(tidybayes); library(ggplot2); library(ggdist); library(patchwork)
library(knitr); library(officer); library(flextable)

project_root  <- here::here()
code_dir      <- file.path(project_root, "simulation", "<folder_name>", "code")
artifacts_dir <- file.path(project_root, "simulation", "<folder_name>", "artifacts")
output_dir    <- file.path(project_root, "simulation", "<folder_name>", "output")
models_dir    <- file.path(project_root, "models")

generative_model <- "<model_name>"
fitted_model     <- "<model_name>"


#### SETTING THE ENVIRONMENT ####

# The structure every agent faces — a reward schedule, a design matrix, an item bank.
# Its constants are set here, one script generates it, and one plots it, so the
# researcher confirms the environment before a sampler is spent on it.
n_arms   <- NA_integer_
n_blocks <- NA_integer_

source(file.path(code_dir, "01_generate_environment.R"))
source(file.path(code_dir, "02_plot_environment.R"))


#### GENERATING TRUE PARAMETERS ####

# The researcher's values. Draw a unit-interval parameter on the logit scale and apply
# plogis() before the generating function; state that transform here and in the report.
mu_alpha    <- NA_real_
sigma_alpha <- NA_real_
mu_beta     <- NA_real_
sigma_beta  <- NA_real_
n_subjects  <- NA_integer_

source(file.path(code_dir, "03_generate_true_parameters.R"))
source(file.path(code_dir, "04_plot_true_parameters.R"))


#### GENERATING DATA ####

n_trials   <- NA_integer_
n_sessions <- NA_integer_        # 1 when the task has no sessions

source(file.path(code_dir, "05_generate_data.R"))


#### RECOVERING PARAMETERS ####

n_chains <- 4
n_iter   <- 2000
n_warmup <- 1000

source(file.path(code_dir, "06_fit_model.R"))
source(file.path(code_dir, "07_extract_recovered_parameters.R"))


#### VISUALIZATION AND OUTPUT ####

source(file.path(code_dir, "08_plot_population_location.R"))
source(file.path(code_dir, "09_plot_population_scale.R"))
source(file.path(code_dir, "10_plot_individual_recovery.R"))
source(file.path(code_dir, "11_compile_recovery_pdf.R"))
source(file.path(code_dir, "12_write_recovery_docx.R"))
```

## What each stage holds

**Setting the environment.** The constants are set in `main.R`. One script builds the structure
they describe and saves it to `artifacts/`; another plots it. The figure is what lets the
researcher confirm the environment before any sampling, so it is part of the pipeline rather
than an optional extra. Use the **figures** skill.

**Generating true parameters.** The population values are set in `main.R`. One script draws
one row per agent and saves `true_population.rds` and `true_parameters.rds`. Another plots
them as dot histograms, one panel per parameter, with the theoretical density overlaid —
rescaled so both the curve and the dots are visible. Use the **figures** skill.

**Generating data.** Source the generating definition from `models/`, pass the saved true
parameters on the scale that function reads, and write `simulated_data.rds`: long format, one
row per trial, the columns the fitting model reads.

**Recovering parameters.** Fit the estimator the researcher named — the `.stan` file via
cmdstanr, a `brms` fit, or another. A brms study also follows the **bayesian-regression**
skill. Extract agent- and population-level draws with `as_draws_df()` or
`spread_draws()` and save them separately from the fit.

**Visualization and output.** Report convergence before treating any recovery figure as a
result. Then the figures and the report — `reading-recovery.md` and `recovery-report.md`.

## Model simulation and model comparison

The same five stages, with the last one answering a different question. A model-comparison
study sets `fitted_model` to a different name and reports which generating model the fit
recovers. A model-simulation study stops after generating behaviour and plots whether the
qualitative pattern the task is meant to elicit is there.
