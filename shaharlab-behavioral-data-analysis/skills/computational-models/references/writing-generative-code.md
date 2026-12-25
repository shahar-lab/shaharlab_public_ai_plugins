# Writing the generative code

The generative code takes parameters in and gives simulated behaviour out. Read this file when
writing or changing it. Names follow **Names a student can read** in the skill, and the three
points it shares with the fitting code are in **The two code files have to agree** there.

R is preferred: start from `${CLAUDE_PLUGIN_ROOT}/templates/model.R`. In another language the
rules below stay the same.

One function, named for the model:

```r
generate_<model_name> <- function(n_subjects, n_trials, params) {
  # params: one row per agent, one column per parameter
  # returns: long data frame, one row per trial, columns the fitting code reads
}
```

- **Take the parameters as an argument.** The population is the simulation study's to draw. A
  definition that samples its own parameters cannot be used for recovery.
- **Return the columns the fitting code reads, under the names it reads them by.** The two files
  are written against one column vocabulary.
- **Name the scale each parameter arrives on** in a comment, and apply any transform inside
  the function. Where the function expects a learning rate on the probability scale, the
  caller passes a probability; where it expects a logit, the function applies `plogis()`
  itself.
- **Leave the random seed to the calling study.** Reproducibility is its decision.
