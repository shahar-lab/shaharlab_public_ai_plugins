rm(list = ls())

#### SETUP ####

library(here)
library(tidyverse)
library(brms)
library(posterior)
library(bayesplot)
library(ggdist)
library(patchwork)
library(knitr)

# here::here() anchors to the .Rproj root, so paths resolve on any machine.
project_root  <- here::here()
job_name      <- "analysis/<folder_name>"   # also the name in the bar of the Output Report
bar_colour    <- "<bar_colour>"   # tells this report from the others in the project
code_dir      <- file.path(project_root, job_name, "code")
artifacts_dir <- file.path(project_root, job_name, "artifacts")
output_dir    <- file.path(project_root, job_name, "output")
pages_dir     <- file.path(artifacts_dir, "pages")
figures_dir   <- file.path(output_dir, "figures")
# Read clean data through data_path; this folder keeps a copy of nothing. Point it at
# another stage (e.g. data/raw/) only where the researcher asked for pre-exclusion data.
data_path     <- file.path(project_root, "data", "processed")

# Every cutoff and threshold the researcher approved, one named variable each.

source(file.path(code_dir, "report_helpers.R"))   # save_figure() and save_page(), no prefix


#### EXECUTE PIPELINE ####

# A full run starts with an empty report. Skip this line to rerun single steps.
unlink(c(pages_dir, figures_dir), recursive = TRUE)

# Each script's two-digit prefix is its position in this list, and the page and figure
# it writes carry that same prefix.

# source(file.path(code_dir, "01_prepare_data.R"))
# source(file.path(code_dir, "02_fit_model.R"))
# source(file.path(code_dir, "03_check_diagnostics.R"))
# source(file.path(code_dir, "04_plot_posteriors.R"))
# source(file.path(code_dir, "05_check_ppc.R"))   # where the researcher asked for posterior predictive checks
# source(file.path(code_dir, "06_build_report.R"))
