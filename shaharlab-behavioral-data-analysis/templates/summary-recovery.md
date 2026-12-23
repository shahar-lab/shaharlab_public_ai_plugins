# Recovery study: [model / study name]

**Generative model:** `models/[name]/`
**Fitted model:** `models/[name]/` (or brms formula)
**Created:** [date]

## 1. Design (set in `main.R`)

- **n_subjects / n_trials / n_sessions:**
- **Population location (`mu_*`):**
- **Population scale (`sigma_*`):**
- **Unit-interval transforms:** [e.g. `alpha = plogis(logit_alpha)`, or none]
- **Sampler:** chains / warmup / iterations

## 2. Recovery criteria the researcher set

- [correlation / bias / precision / rhat threshold]

## 3. Artifacts

`environment.rds`, `true_population.rds`, `true_parameters.rds`, `simulated_data.rds`,
`[fit].rds`, `draws_pop.rds`, `draws_sbj.rds`, `recovered_parameters.rds`

## 4. Findings

[Left empty until the researcher has run the pipeline and read the report.]

## 5. Manuscript excerpt — the design

[Left empty until the pipeline has run. Then a short publication-ready paragraph describing the
recovery design: sample size, generative population distributions, and any transform onto the
unit interval.]

## 6. Manuscript excerpt — the result

[Left empty until the pipeline has run. Then a short publication-ready paragraph reporting the
result: population-parameter coverage and agent-level Pearson *r*, bias and precision.]
