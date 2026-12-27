# The recovery report

The pages of a recovery study's Output Report. Each is built from the saved artifacts, with
ggplot2 / tidybayes / ggdist, and written as the `jobfolder-output-report` skill says. Wrappers such
as `bayesplot::mcmc_recover_*`, `plot(fit)` or `pp_check()` are optional extras, never the
deliverable. The checks named here are the six in `reading-recovery.md`.

| Page | Figures tab | Tables tab |
|---|---|---|
| Design | the environment, and the true parameters of the agents | `n_subjects`, `n_trials`, `n_sessions`; each parameter's generating distribution and transform |
| Diagnostics | trank and pairs plots of the population parameters | check 1. Its worst values also go in the sentence |
| Population recovery | one panel per population **location** (`mu_*`) and **scale** (`sigma_*`): posterior density with median and credible interval, mathematical strip labels (`mu[alpha]` via `label_parsed`), and a vertical dotted blue line at the true value — the figures skill's posterior reference | check 5 |
| Individual recovery | one panel per parameter: true vs recovered (posterior median unless the specification says otherwise), with an OLS line and Pearson *r* — the figures skill's scatter reference, same-scale case | checks 2, 3, 4 and 6 |

For the population page, start from long draws plus a `true_value` column. Lay the panels out with
one row per model parameter, its location on the left and its scale on the right. `label` is a factor
whose levels run in that order: `mu[alpha]`, `sigma[alpha]`, `mu[beta]`, `sigma[beta]`.

```r
stat_slab(fill = "gray80", normalize = "panels") +   # every panel reaches the same height
geom_vline(aes(xintercept = true_value), linetype = "dotted",
           colour = "blue", linewidth = 0.8) +
facet_wrap(~ label, ncol = 2, scales = "free_x", labeller = label_parsed) +
theme(aspect.ratio = 1/3)

save_figure(p, "08_population_recovery", width = 10, height = 2.5 * n_parameters)   # one row each
```

## A Word document, on request

Where the researcher asks for one, write it to `output/` with `officer`, and `flextable` for a
table. It holds the design, the transforms, the quantitative recovery and the figures, each followed
by an APA caption — `Figure N.` in italics, then what is plotted and what each line marks.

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
