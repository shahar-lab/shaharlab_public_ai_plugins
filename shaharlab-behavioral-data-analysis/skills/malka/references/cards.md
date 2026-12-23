# The three cards

## Job Card

Internal. The researcher never sees it. One per job-folder.

```text
Job Card
JOB
Fit a stay-by-reward regression and plot the posterior means
FOLDER
analysis/stay_reward/ (new)
SPECIFICATION
- Formula: stay_ch ~ reward_oneback + (reward_oneback | subject_id)
- Data: data/processed/data_processed.RDS
- Family: bernoulli
- Priors: normal(0, 1) on effects, defaults elsewhere
- Sampling: 4 chains, 2000 iterations, 1000 warmup
- Figure: posterior of the fixed effects
```

A job that depends on another job's output says so in `SPECIFICATION`.

## Summary Card

What the researcher sees and approves. Plain English, no machinery — no file paths used as
slot names, no reference filenames, no internal tags. Folder names in backticks are fine:
they need to know where the work lands.

```text
Summary Card

Summary: Preprocessing, then stay-by-reward

Two jobs. `preprocessing/` drops participants with fewer than 50 valid trials, then drops
trials with RT under 200 ms or over 3000 ms, writes data/processed/, and reports the
exclusion counts at every step.

Then `analysis/stay_reward/` fits stay_ch ~ reward_oneback + (reward_oneback | subject_id),
bernoulli family, normal(0, 1) priors on the effects and package defaults elsewhere, over
4 chains of 2000 iterations with half warmup. It produces the fit, the convergence
diagnostics, and a posterior plot of the fixed effects.

This rewrites data/processed/, so `analysis/go_nogo_rt/` will need rerunning against the
new file. The regression waits for preprocessing to finish.

- [ ] Confirm & Execute
- [ ] Revise
```

Include every folder, formula, cutoff, family, prior, sampling setting, plot type and
criterion that will appear in the code. Say when a job overwrites something other folders
read. Say when one job waits for another.

On **Revise**: a wrong value goes back to Clarify; wrong jobs or folders mean rebuilding the
Job Cards; wrong wording is just an edit. Re-present the card either way.

## Handback Card

One per job, after the work is done.

```text
Handback Card

JOB      Fit a stay-by-reward regression and plot the posterior means
STATUS   READY

FILES
- analysis/stay_reward/main.R — the pipeline, run this
- analysis/stay_reward/code/01_prepare_data.R — reads processed data, builds the stay column
- analysis/stay_reward/code/02_fit_model.R — fits the model, saves artifacts/fit.rds
- analysis/stay_reward/code/03_check_diagnostics.R — writes output/03_diagnostic.pdf
- analysis/stay_reward/code/04_plot_posterior.R — writes output/04_posterior_effect.{pdf,png}
- analysis/stay_reward/summary.md — the approved specification

RUN      analysis/stay_reward/main.R. The code is written but has not been run.

CHECK
- output/03_diagnostic.pdf — rhat near 1 and no divergent transitions, before
  reading the posterior as a result
- output/04_posterior_effect.pdf — the effect against zero

TAGS
- ASSUMED[no panel order given]: posterior panels are in formula order, in 04_plot_posterior.R
```

`STATUS` is `READY`, or `BLOCKED` when a reserved value is still missing.

`CHECK` is the part that matters. Name the output and what in it decides whether the result
can be trusted — validation and exclusion counts for preprocessing, convergence before any
posterior, and convergence plus correlation, bias and precision for a recovery study.

Tags:

- `ASSUMED[<what was open>]: <what you chose, and in which file>`
- `BLOCKED[<missing decision>]: <the question, in analysis terms>`

Close by offering a code walkthrough.
