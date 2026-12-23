# The recovery report

Two deliverables in `output/`, each carrying its writing script's two-digit prefix: a Word
`.docx` and a multi-page vector PDF. Both are built from the saved artifacts, with ggplot2 /
tidybayes / ggdist. Wrappers such as `bayesplot::mcmc_recover_*`, `plot(fit)` or `pp_check()`
are optional extras, never the deliverable.

## The three figures

| Figure | Is | Built with |
|---|---|---|
| 1 | faceted posterior density of each population **location** (`mu_*`), with median, credible interval, mathematical strip labels (`mu[alpha]` via `label_parsed`), and a vertical dotted blue line at the true value | the figures skill's posterior reference |
| 2 | the same for each population **scale** (`sigma_*`) | same |
| 3 | faceted scatter of true vs recovered (posterior median unless the specification says otherwise), with an OLS line and Pearson *r* on each panel | the figures skill's scatter reference, same-scale case |

For Figures 1–2, start from long draws plus a `true_value` column:

```r
geom_vline(aes(xintercept = true_value), linetype = "dotted",
           colour = "blue", linewidth = 0.8)
```

Keep each figure's own PDF + PNG pair as well, per the figures skill.

## The multi-page PDF

Figures 1–3 compiled into one vector PDF, one figure per page:

```r
pdf(file.path(output_dir, "11_recovery_figures.pdf"), width = 10, height = 8, onefile = TRUE)
print(fig1); print(fig2); print(fig3)
dev.off()
```

## The Word document

Written with `officer` (and `flextable` for a table). It is the narrative:

- sample size — `n_subjects`, `n_trials`, `n_sessions`
- the generative prior distributions as named in `main.R`
- any logistic transform onto the unit interval
- quantitative recovery: posterior median vs true and interval coverage at the population
  level; Pearson *r*, bias and precision at the agent level
- Figures 1–3 embedded, each followed by an APA caption — `Figure N.` in italics, then what
  is plotted, what the blue dotted line marks, and for Figure 3 that the line is the OLS fit
  and *r* is Pearson's.

## Manuscript style

The paragraph and caption below are Shahar-Lab's tone. Every number in a delivered version is
computed from the artifacts.

> **Parameter recovery.** We assessed whether the model parameters can be reliably recovered
> from the simulated dataset. We simulated data from 200 agents, each assigned a distinct set
> of parameters drawn from broad distributions [α ~ N(0, 1.5); β ~ N(4, 1.5); λ ~ N(0, 1.5)].
> Parameters α and λ were logistically transformed to constrain their values between 0 and 1.

The excerpt below numbers its figures as the manuscript would, not as this job-folder's
`output/` does: its Figure 2 carries the population panel and the individual panel together.

> We observed strong recovery at both the population and individual levels. Estimated
> parameters closely matched the true generating values across agents, resulting in high
> correlations between true and recovered parameters (see Figure 2). These findings indicate
> that the model is well-identified and suitable for application to empirical data.

> *Figure 2.* Parameter recovery. We simulated data from 200 agents with parameters drawn
> from broad distributions. (A) For each parameter, we compared the true population mean
> (dotted blue line) to the corresponding posterior estimate, demonstrating accurate recovery
> at the population level. (B) To assess recovery at the individual level, we plotted the true
> simulated parameter values (x-axis) against the recovered posterior estimates (y-axis).
> Recovered estimates closely tracked the generating values, yielding high correlations across
> all parameters.
