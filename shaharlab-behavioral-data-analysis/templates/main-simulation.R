rm(list = ls())

#### SETUP ####

library(here)
library(tidyverse)
library(cmdstanr)
library(posterior)
library(bayesplot)
library(tidybayes)
library(ggplot2)
library(ggdist)
library(patchwork)
library(knitr)

project_root  <- here::here()
job_name      <- "simulation/<folder_name>"   # also the name in the bar of the Output Report
bar_colour    <- "<bar_colour>"   # tells this report from the others in the project
code_dir      <- file.path(project_root, job_name, "code")
artifacts_dir <- file.path(project_root, job_name, "artifacts")
output_dir    <- file.path(project_root, job_name, "output")
pages_dir     <- file.path(artifacts_dir, "pages")
figures_dir   <- file.path(output_dir, "figures")
models_dir    <- file.path(project_root, "models")

# Equal names make this a recovery study; several fitted models in c() make it a comparison.
generative_model <- "<model_name>"
fitted_model     <- "<model_name>"

source(file.path(code_dir, "report_helpers.R"))   # save_figure() and save_page(), no prefix


#### SETTING THE ENVIRONMENT ####

# The structure every agent faces - a reward schedule, a design matrix, an item bank. Its
# constants are set here.
n_arms     <- NA_integer_
n_blocks   <- NA_integer_
n_trials   <- NA_integer_
n_sessions <- NA_integer_        # 1 when the task has no sessions

# A full run starts with an empty report. Skip this line to rerun single steps.
unlink(c(pages_dir, figures_dir), recursive = TRUE)

# source(file.path(code_dir, "01_generate_environment.R"))


#### GENERATING TRUE PARAMETERS ####

# The researcher's values: population location and scale per parameter, and how many agents.
# Draw a unit-interval parameter on the logit scale and apply plogis() before the generating
# function; state that transform here and in the report.
mu_alpha    <- NA_real_
sigma_alpha <- NA_real_
mu_beta     <- NA_real_
sigma_beta  <- NA_real_
n_subjects  <- NA_integer_

# source(file.path(code_dir, "02_generate_true_parameters.R"))
# source(file.path(code_dir, "03_plot_design.R"))   # look at this figure before the sampler runs


#### GENERATING DATA ####

# Nothing here is read from data/. The input is generated inside this job-folder.
# source(file.path(code_dir, "04_generate_data.R"))


#### RECOVERING PARAMETERS ####

n_chains <- 4
n_iter   <- 2000
n_warmup <- 1000

# source(file.path(code_dir, "05_fit_model.R"))
# source(file.path(code_dir, "06_check_diagnostics.R"))
# source(file.path(code_dir, "07_extract_recovered_parameters.R"))


#### VISUALIZATION AND OUTPUT ####

# The scripts of a recovery study. A comparison has a LOO page in place of 07 to 09, and a
# model simulation plots the qualitative pattern right after the generated behaviour. Every
# study ends with the build step.

# source(file.path(code_dir, "08_plot_population_recovery.R"))
# source(file.path(code_dir, "09_plot_individual_recovery.R"))
# source(file.path(code_dir, "10_build_report.R"))
