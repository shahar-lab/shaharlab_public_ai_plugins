# Reading a recovery result

Compute these six checks in this order. Each one qualifies the next, and the first qualifies
them all. Report the numbers as they came out; the verdict is the researcher's, judged against
the criteria they gave, held in named variables at the top of the script.

## 1 · Sampler convergence, before anything else

`rhat`, `ess_bulk` and the divergent-transition count, for the population parameters and the
agent-level vector. A recovery figure drawn from a fit that has not converged describes the
sampler, not the model. This table prints first.

## 2 · Correlation between true and recovered, per parameter

Posterior median per agent against that agent's true value, as a Pearson *r* per parameter.
This is the headline number and it goes on the recovery scatter as an annotation.

```r
recovered <- draws_sbj |>
  pivot_longer(starts_with(c("alpha_sbj", "beta_sbj")),
               names_to = "var_name", values_to = "value") |>
  mutate(subject = as.numeric(str_extract(var_name, "\\d+"))) |>
  group_by(var_name, subject) |>
  summarise(recovered_val = median(value), posterior_sd = sd(value), .groups = "drop")
# recovered: (2 * n_subjects) x 4 (2 parameters x n_subjects agents)
```

## 3 · Bias — where the cloud sits relative to the diagonal

*r* measures whether the **ordering** survived; bias measures whether the **values** did.
Report the mean signed error (`recovered - true`) and the slope of the fitted line, per
parameter. A tight cloud sitting off the identity line is a systematically over- or
under-estimated parameter, and only these two numbers show it.

## 4 · Precision and shrinkage

Median posterior SD per parameter, and the recovered range against the true range. A
hierarchical fit pulls agent estimates toward the group mean, which compresses the recovered
spread. That is expected and worth quantifying — heavy compression looks the same as a
parameter the data barely constrain.

## 5 · Population-level parameters against their true values

For each `mu_*` and `sigma_*`, the posterior median and whether the generating value falls
inside the interval. Agent-level recovery can be middling while the population level is
recovered well, and a study whose conclusion is about the group is answered here.

## 6 · Trade-offs between parameters

Correlate the recovery **errors** of each parameter pair. A strong correlation here is what a
non-identifiable pair looks like: two parameters compensating for each other, so the fit finds
the likelihood ridge rather than the point on it.

## What a shortfall points at

| The numbers show | Points at |
|---|---|
| errors of two parameters strongly correlated (6) | the pair is not identifiable in this design |
| wide posterior SDs, heavy shrinkage, low *r* on every parameter (2, 4) | each agent contributes too few observations |
| high *r* with a slope well off 1, or a population parameter outside its interval (3, 5) | the generating and fitting specifications disagree — recheck the three agreements |

Report the numbers and the cause they point at. The researcher decides what the study
concludes.

## Ask before writing

- What counts as acceptable recovery here — a minimum *r*, a bias bound, a precision bound?
- What `rhat` ceiling, and are divergent transitions disqualifying?
- Which summary of the posterior is "the recovered value" — median (default) or mean? It serves
  the scatter and checks 2, 3, 4 and 6.
