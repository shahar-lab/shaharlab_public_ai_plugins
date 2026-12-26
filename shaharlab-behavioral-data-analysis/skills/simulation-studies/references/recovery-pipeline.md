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

`main.R` is `${CLAUDE_PLUGIN_ROOT}/templates/main-simulation.R`, which lists the scripts of each stage.

## What each stage holds

**Setting the environment.** The constants are set in `main.R`. One script builds the structure
they describe and saves it to `artifacts/`.

**Generating true parameters.** The population values are set in `main.R`. One script draws
one row per agent and saves `true_population.rds` and `true_parameters.rds`. Another writes the
Design page: the environment, then the true parameters as dot histograms, one panel per parameter,
with the theoretical density overlaid — rescaled so both the curve and the dots are visible. The
figure is what lets the researcher confirm the design before any sampling, so it is part of the
pipeline rather than an optional extra. Use the **figures** skill.

**Generating data.** Source the generating definition from `models/`, pass the saved true
parameters on the scale that function reads, and write `simulated_data.rds`: long format, one
row per trial, the columns the fitting model reads.

**Recovering parameters.** Fit the estimator the researcher named — the `.stan` file via
cmdstanr, a `brms` fit, or another. A brms study also follows the **bayesian-regression**
skill. Extract agent- and population-level draws with `as_draws_df()` or
`spread_draws()` and save them separately from the fit.

**Visualization and output.** The recovery pages, after Diagnostics — `reading-recovery.md` and `recovery-report.md`.

## Model simulation and model comparison

The same five stages, with the last one answering a different question. A model-comparison
study fits every model named in `fitted_model` and reports which one the data favour. A model-simulation study stops after generating behaviour and plots whether the
qualitative pattern the task is meant to elicit is there.

The result of a comparison is a Model Comparison page with the LOO table. Compute LOO for each
model, with `fit$loo()` for a cmdstanr fit and `loo(fit)` for a brms fit, on the same observations in
the same order, and pass the results to `loo_compare()` as a list named by model.
`as_tibble(rownames = "model")` turns its `elpd_diff` and `se_diff` into the data frame a page needs.
Name the generating model in the sentence, and give the number of high Pareto k values per model in
the table. `main.R` loads `loo`. A `.stan` file needs `log_lik` in its `generated quantities`; add it
with the **computational-models** skill where it is missing. Posterior predictive checks are a page of
their own, where the researcher asked for them.
