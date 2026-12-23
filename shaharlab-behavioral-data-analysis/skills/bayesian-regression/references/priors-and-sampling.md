# Fitting the model

The fitting script does four things: load the data, declare the approved priors, fit, save.
Nothing else belongs in it.

**Write the `brm()` call once the researcher has stated the formula and the specific
priors.** The researcher runs it. Guessed priors are the one error that produces a result nobody can tell is
wrong.

## Simple or multiple regression

```r
# reads: data/processed/data_processed.RDS · writes: artifacts/fit.rds

#### FIT MODEL ####

df <- readRDS(file.path(data_path, "data_processed.RDS"))   # ? x ? (one row per observation)

# Exactly the priors the researcher approved in the interview.
my_priors <- c(
  prior(normal(0, 10), class = "Intercept"),
  prior(normal(0, 5),  class = "b", coef = "predictor1"),
  prior(cauchy(0, 2),  class = "sigma")
)

fit <- brm(
  formula = outcome ~ 1 + predictor1 + predictor2,
  data    = df,
  family  = gaussian(),
  prior   = my_priors,
  chains  = 4,
  iter    = 2000,
  warmup  = 1000,
  backend = "cmdstanr",
  cores   = 4
)

saveRDS(fit, file.path(artifacts_dir, "fit.rds"))
```

## Hierarchical / mixed effects

The same script with varying effects in the formula and two more prior classes:

```r
my_priors <- c(
  prior(normal(0, 5), class = "Intercept"),
  prior(normal(0, 2), class = "b"),
  prior(cauchy(0, 1), class = "sd"),    # SD of the varying effects
  prior(lkj(2),       class = "cor")    # correlation between them
)

fit <- brm(
  formula = outcome ~ 1 + predictor + (1 + predictor | subject_id),
  data    = df,
  family  = gaussian(),
  prior   = my_priors,
  chains  = 4, iter = 2000, warmup = 1000,
  backend = "cmdstanr", cores = 4
)

saveRDS(fit, file.path(artifacts_dir, "fit.rds"))
```

Add `seed = <n>` only when the researcher asked for a reproducible fit.
