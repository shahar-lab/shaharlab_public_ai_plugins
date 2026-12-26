---
name: bayesian-regression
description: Writes Shahar-Lab Bayesian regression jobs in R with brms — approved priors, sampling, the saved fit, and the convergence diagnostics that have to be read before any posterior is treated as a result. Use for any regression, mixed-effects model, or brms fit on behavioural data.
---

# Bayesian regression

**Read this for its craft and its questions.** How much approval the work needs is decided by
`CLAUDE.md` section 5: a change the researcher has already specified exactly is made directly, a
change to a reserved value is confirmed in a line first, and a new job-folder goes through `malka`.

A regression job fits one model in one `analysis/` job-folder and leaves the posterior to be
read by the researcher. It starts with three scripts:

| Script | Produces |
|---|---|
| `01_prepare_data.R` | the modelling frame, saved to `artifacts/` |
| `02_fit_model.R` | the `brm()` fit, saved to `artifacts/` — `references/priors-and-sampling.md` |
| `03_check_diagnostics.R` | the first page of the Output Report, Diagnostics — `references/diagnostics.md` |

The effects are the next page, a posterior figure built with the **figures** skill. Where the
researcher asked for posterior predictive checks, `pp_check()` on the saved fit is a page of its
own. The `jobfolder-output-report` skill says how a page is written and how the report is built.

## The rules

- **One fitted model per job-folder.** One formula on three subsets is three fits, so three
  job-folders. If the specification holds more than one fit, stop and say how many you counted.
- **Never fit with a guessed prior or formula.** Both are in the reserved set. Code that
  compiles a `brm()` is not written until the researcher has approved them.
- Read the data by path from `data_path`. The job-folder keeps a copy of nothing.
- Save the fit as `.rds` to `artifacts_dir`. It is large and the diagnostics script reads it
  back from there.
- Report the diagnostics; do not interpret them. Whether an `rhat` of 1.02 is acceptable is
  the researcher's call, and so is what the posterior means.

## Lab defaults, offered not assumed

Offer these in the interview with the reason, and use the researcher's answer:

| Setting | Default to offer |
|---|---|
| sampling | 4 chains, 2000 iterations, 1000 warmup |
| priors on effects | weakly informative, e.g. `normal(0, 1)` |
| backend | `cmdstanr` where available |

## Ask before writing

- **Formula and random-effects structure** — exactly, including which slopes vary by subject.
- **Family** — gaussian, bernoulli, poisson, something else?
- **Priors** — family and parameters per class. Offer weakly informative and say what they
  do; take the answer.
- **Sampling** — chains, iterations, warmup. Offer 4 / 2000 / 1000.
- **Which data file** under `data/processed/`, and any filtering before the fit.
- **Which posteriors to plot**, if any — then the figures skill asks the rest.

None of these may be defaulted silently. They are all in the reserved set.
