rm(list = ls())

#### SETUP ####

library(here)
library(tidyverse)
library(brms)
library(posterior)
library(bayesplot)
library(ggdist)
library(patchwork)
library(gridExtra)
library(knitr)

# here::here() anchors to the .Rproj root, so paths resolve on any machine.
project_root  <- here::here()
code_dir      <- file.path(project_root, "analysis", "<folder_name>", "code")
artifacts_dir <- file.path(project_root, "analysis", "<folder_name>", "artifacts")
output_dir    <- file.path(project_root, "analysis", "<folder_name>", "output")
# Read clean data through data_path; this folder keeps a copy of nothing. Point it at
# another stage (e.g. data/raw/) only where the researcher asked for pre-exclusion data.
data_path     <- file.path(project_root, "data", "processed")

# Every cutoff and threshold the researcher approved, one named variable each.


#### EXECUTE PIPELINE ####

# Each script's two-digit prefix is its position in this list, and every file it
# writes to output/ carries that same prefix.

# source(file.path(code_dir, "01_prepare_data.R"))
# source(file.path(code_dir, "02_fit_model.R"))
# source(file.path(code_dir, "03_check_diagnostics.R"))
# source(file.path(code_dir, "04_plot_posteriors.R"))
# source(file.path(code_dir, "05_check_ppc.R"))   # where the researcher asked for posterior predictive checks
