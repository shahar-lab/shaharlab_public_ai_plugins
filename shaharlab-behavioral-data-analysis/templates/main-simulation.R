rm(list = ls())

#### SETUP ####

library(here)
library(tidyverse)
library(cmdstanr)
library(posterior)
library(tidybayes)
library(ggplot2)
library(ggdist)
library(patchwork)
library(knitr)
library(officer)      # the .docx report
library(flextable)    # its tables

project_root  <- here::here()
code_dir      <- file.path(project_root, "simulation", "<folder_name>", "code")
artifacts_dir <- file.path(project_root, "simulation", "<folder_name>", "artifacts")
output_dir    <- file.path(project_root, "simulation", "<folder_name>", "output")
models_dir    <- file.path(project_root, "models")

# Equal names make this a recovery study; different names make it a model comparison.
generative_model <- "<model_name>"
fitted_model     <- "<model_name>"


#### SETTING THE ENVIRONMENT ####

# The structure every agent faces - a reward schedule, a design matrix, an item bank. Its
# constants are set here; one script builds it and one plots it, so the researcher confirms
# the environment before a sampler is spent on it.
n_arms   <- NA_integer_
n_blocks <- NA_integer_

# source(file.path(code_dir, "01_generate_environment.R"))
# source(file.path(code_dir, "02_plot_environment.R"))


#### GENERATING TRUE PARAMETERS ####

# The researcher's values: population location and scale per parameter, and how many agents.
# Draw a unit-interval parameter on the logit scale and apply plogis() before the generating
# function; state that transform here and in the report.
mu_alpha    <- NA_real_
sigma_alpha <- NA_real_
mu_beta     <- NA_real_
sigma_beta  <- NA_real_
n_subjects  <- NA_integer_

# source(file.path(code_dir, "03_generate_true_parameters.R"))
# source(file.path(code_dir, "04_plot_true_parameters.R"))


#### GENERATING DATA ####

# Nothing here is read from data/. The input is generated inside this job-folder.
n_trials   <- NA_integer_
n_sessions <- NA_integer_        # 1 when the task has no sessions

# source(file.path(code_dir, "05_generate_data.R"))


#### RECOVERING PARAMETERS ####

n_chains <- 4
n_iter   <- 2000
n_warmup <- 1000

# source(file.path(code_dir, "06_fit_model.R"))
# source(file.path(code_dir, "07_extract_recovered_parameters.R"))


#### VISUALIZATION AND OUTPUT ####

# A model-simulation study stops after the generated behaviour and plots the qualitative
# pattern instead; a recovery or comparison study runs the figures and the report.

# source(file.path(code_dir, "08_plot_population_location.R"))
# source(file.path(code_dir, "09_plot_population_scale.R"))
# source(file.path(code_dir, "10_plot_individual_recovery.R"))
# source(file.path(code_dir, "11_compile_recovery_pdf.R"))
# source(file.path(code_dir, "12_write_recovery_docx.R"))
