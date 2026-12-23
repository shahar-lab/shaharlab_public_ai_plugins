# What goes inside the two files

## `[model_name].R` — the generating direction

One function, named for the model:

```r
generate_<model_name> <- function(n_subjects, n_trials, params) {
  # params: one row per agent, one column per parameter
  # returns: long data frame, one row per trial, columns the .stan data block reads
}
```

- **Take parameters as an argument; draw nothing inside.** The population is the simulation
  study's to draw. A definition that samples its own parameters cannot be used for recovery.
- **Return the columns the `.stan` data block reads, under the names it reads them by.** The
  two files are written against one column vocabulary.
- **Name the scale each parameter arrives on** in a comment, and apply any transform inside
  the function. Where the function expects a learning rate on the probability scale, the
  caller passes a probability; where it expects a logit, the function applies `plogis()`
  itself.
- **No `set.seed()`.** Reproducibility is the calling study's decision.

## `[model_name].stan` — the fitting direction

The blocks in order, with varying structure written non-centred:

| Block | Holds |
|---|---|
| `data` | the observed columns and the sizes. Declare bounds where the data has them (`int<lower=1> n_subjects`), so a malformed input fails at load rather than during sampling |
| `parameters` | the population location and scale per parameter, plus the standardised agent-level terms |
| `transformed parameters` | the agent-level values built from those: `mu + sigma * raw`, on the scale the likelihood needs. **Agreement 2 lives here** |
| `model` | priors on the population terms, `std_normal()` on the raw agent-level terms, then the likelihood. **Agreement 3 lives here** |
| `generated quantities` | the log-likelihood per observation, where the study will compare models |

**Write the varying effects non-centred.** Declaring `raw` terms with a `std_normal()` prior
and building the agent-level value in `transformed parameters` samples where the directly
parameterised form divides. That is the usual cause of divergent transitions in a hierarchical
model this size.

**Bound a parameter in its declaration where the model bounds it** — `real<lower=0> sigma`.
A learning rate is declared on the unconstrained scale and transformed, rather than declared
`real<lower=0, upper=1>` with a prior fighting the boundary.
