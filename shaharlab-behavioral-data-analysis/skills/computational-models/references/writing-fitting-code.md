# Writing the fitting code

The fitting code takes behaviour in and gives estimated parameters out. Read this file when
writing or changing it. Names follow **Names a student can read** in the skill, and the three
points it shares with the generative code are in **The two code files have to agree** there.

Stan is preferred: start from `${CLAUDE_PLUGIN_ROOT}/templates/model.stan`.

## In any language

- **Read the columns the generative code returns, under the same names.**
- **Check the data as it is loaded**, so a malformed input fails at once rather than during the
  fit.
- **Build each participant's value from the population values** in one visible place, on the scale
  the likelihood needs.
- **Keep the priors together**, apart from the likelihood.
- **Return the log-likelihood per observation** where the study will compare models.

## In Stan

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
