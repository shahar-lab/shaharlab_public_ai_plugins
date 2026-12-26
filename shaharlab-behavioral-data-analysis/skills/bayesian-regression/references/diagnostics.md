# Convergence diagnostics

One script writes the Diagnostics page, the first page of the Output Report. The researcher reads
it **before** treating any posterior as a result.

- **Sentence** — the largest `rhat`, the smallest `ess_bulk` and `ess_tail`, and the number of
  divergent transitions, so a reader who stays on the Figures tab sees them.
- **Figures tab** — the trank plot (rank-based trace per parameter) above the pairs plot (pairwise
  posterior draws). Where many parameters make the pairs panels too small to read, give the pairs
  plot a page of its own. A model with one parameter has no pairs plot.
- **Tables tab** — `rhat`, `ess_bulk` and `ess_tail` per parameter.

All of it runs on the **population-level** parameters. For a hierarchical model, drop the
group-level `r_<group>[...]` draws — the per-subject varying effects — before computing
anything; keep `b_`, `sd_`, `cor_` and the distributional parameters, since those describe
the population rather than one participant. A non-hierarchical model has no `r_` parameters,
so the same filter leaves everything in place.

Print the numbers. Do not flag convergence problems or interpret them — that is the
researcher's call.

```r
# reads: artifacts/fit.rds · writes: output/figures/03_diagnostics.{pdf,png}, one page of the report

#### CHECK CONVERGENCE ####

fit        <- readRDS(file.path(artifacts_dir, "fit.rds"))
draws_full <- as_draws_array(fit)   # 1000 x 4 x ? (post-warmup draw x chain x variable)

population_vars <- variables(draws_full)[!grepl("^r_", variables(draws_full))]
draws           <- subset_draws(draws_full, variable = population_vars)
# draws: 1000 x 4 x ? (post-warmup draw x chain x population-level variable)

summary_table <- summarise_draws(draws, rhat, ess_bulk, ess_tail)
# summary_table: ? x 4 (one row per population-level variable)
n_divergent   <- sum(subset(nuts_params(fit), Parameter == "divergent__")$Value)
convergence   <- transmute(summary_table, parameter = variable, `R-hat` = round(rhat, 3),
                           `Bulk ESS` = round(ess_bulk), `Tail ESS` = round(ess_tail))
# convergence: ? x 4 (the same rows, as the report shows them)

# In the table only: the centred intercepts brms adds, which repeat b_Intercept, and the log densities
plot_vars  <- population_vars[!grepl("^(Intercept|lprior|lp__)", population_vars)]
plot_draws <- subset_draws(draws, variable = plot_vars)
# plot_draws: 1000 x 4 x ? (post-warmup draw x chain x plotted parameter)

# Small text, for the long names of brms
bayesplot_theme_set(theme_default(base_size = 9) + theme(plot.subtitle = element_text(size = 7)))
p <- mcmc_rank_overlay(plot_draws)
if (length(plot_vars) > 1) {
  pairs_plot <- mcmc_pairs(plot_draws, off_diag_args = list(size = 0.3, alpha = 0.3))
  p <- wrap_elements(full = p) / wrap_elements(full = pairs_plot) +
    plot_layout(heights = c(1, 2)) + plot_annotation(tag_levels = "A")
}

save_figure(p, "03_diagnostics", width = 10, height = 12)
bayesplot_theme_set()   # back to the default for the scripts that follow
save_page(
  "03_diagnostics", "Diagnostics",
  sentence = sprintf("Largest R-hat %.3f. Smallest ESS: %.0f bulk, %.0f tail. Divergent transitions: %d.",
                     max(summary_table$rhat), min(summary_table$ess_bulk), min(summary_table$ess_tail), n_divergent),
  caption  = paste0("Rank plot of the draws, one line per chain.",
                    if (length(plot_vars) > 1) " B: pairwise posterior draws."),
  tables   = list("Convergence, per parameter" = convergence)
)
```

`main.R` loads `brms`, `bayesplot`, `posterior` and `patchwork`.
