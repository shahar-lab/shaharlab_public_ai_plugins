# Convergence diagnostics

One script, one PDF, three pages, in this order. The researcher reads it **before** treating
any posterior as a result.

1. **Summary table** — `ess_bulk`, `ess_tail` and `rhat` per parameter
2. **Trank plot** — rank-based trace plot per parameter
3. **Pairs plot** — pairwise posterior draws

All three run on the **population-level** parameters. For a hierarchical model, drop the
group-level `r_<group>[...]` draws — the per-subject varying effects — before computing
anything; keep `b_`, `sd_`, `cor_` and the distributional parameters, since those describe
the population rather than one participant. A non-hierarchical model has no `r_` parameters,
so the same filter leaves everything in place.

Print the numbers. Do not flag convergence problems or interpret them — that is the
researcher's call.

```r
# reads: artifacts/fit.rds · writes: output/03_diagnostic.pdf

#### CHECK CONVERGENCE ####

fit        <- readRDS(file.path(artifacts_dir, "fit.rds"))
draws_full <- as_draws_array(fit)   # 1000 x 4 x ? (post-warmup draw x chain x variable)

population_vars <- variables(draws_full)[!grepl("^r_", variables(draws_full))]
draws           <- subset_draws(draws_full, variable = population_vars)
# draws: 1000 x 4 x ? (post-warmup draw x chain x population-level variable)

summary_table      <- summarise_draws(draws, ess_bulk, ess_tail, rhat)
# summary_table: ? x 4 (one row per population-level variable)
summary_table[-1]  <- round(summary_table[-1], 2)

trank_plot <- mcmc_rank_overlay(draws)
pairs_plot <- mcmc_pairs(draws)

pdf(file.path(output_dir, "03_diagnostic.pdf"), width = 8, height = 6)
grid.arrange(tableGrob(summary_table))
print(trank_plot)
print(pairs_plot)
dev.off()
```

`main.R` loads `brms`, `bayesplot`, `posterior` and `gridExtra`.
