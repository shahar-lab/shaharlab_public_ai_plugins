# The three cards

The shapes of the cards Malka writes: one for herself, one the researcher approves, and one that hands
the work back. Read this file before writing any of them.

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

What the researcher reads and approves: numbered steps in the order they run, one decision per
line, and what they get at the end of each step.

```text
Reply "yes" to build this, or tell me what to change.

REGRESSION, in analysis/stay_reward/ (new)

1. FIT THE MODEL
   Data                  data/processed/data_processed.RDS
   Reward affects stay   stay_ch ~ reward_oneback
   Varies by person      (reward_oneback | subject_id)
   Stay or switch        family = bernoulli()
   Prior on effects      normal(0, 1), defaults elsewhere
   Sampling              chains = 4, iter = 2000, warmup = 1000
   YOU GET               the saved fit

2. CHECK THE FIT
   Did chains agree?     summarise_draws(draws, ess_bulk, ess_tail, rhat)
   YOU GET               report page 1, Diagnostics

3. PLOT, 3 panels in one row
   A                     posterior of the reward effect, line at zero
   B                     probability of staying, after reward and no reward
   C                     each participant's effect, sorted by size
   YOU GET               report page 2, Reward effect
```

### Which details go on the card

This is the hardest part of the card. The researcher needs every decision that is theirs, and
loses those decisions among details that are not.

**Test each detail with one question: would a different choice change the result, or what the
researcher concludes from it?** Yes puts it on the card. No leaves it to the code.

| Job | On the card |
|---|---|
| preprocessing | the files read, what counts as missing, each exclusion with its cutoff, in order, calculated columns, reports |
| regression | the data and any filtering, the formula, the family, priors, sampling, what each panel shows |
| model definition | what happens on a trial, each parameter with its scale, the choice rule, what varies between participants |
| simulation | the generating and the fitted model, `n_subjects` and `n_trials`, the true value or population of each parameter, the task's constants, sampling, the recovery criterion |
| descriptives | whose data, the variables, the groups, what each table and figure shows |

- **Every value from `CLAUDE.md` section 4 is on the card**, with its number.
- **Defaults share one phrase**, `defaults elsewhere`, on the line they belong to.
- **A decision the researcher has not stated is marked** `← my suggestion` at the end of its line, as
  in `Age   centred at its mean ← my suggestion`. A suggestion is a definition or a way of doing
  something. **Every cutoff, threshold and criterion comes from the researcher**, `rhat` limits
  included: ask for it before the card, or report the number without a limit.
- **Left to the code:** names of scripts and objects, packages, colours, figure sizes, saving and
  loading, how a step is carried out, and what a lab report or diagnostic always contains. `YOU GET`
  names the report, or the page of the Output Report, and that is enough.
- **Keep a step to about six lines and a job to about four steps.** When a card grows past that, put
  each line through the test again and merge the steps that hold one line.

### How the card is written

- **Left, a few plain words** that say what the decision means in this study: `Stay or switch`,
  `Varies by person`. **Right, the value**, as the bit of code the researcher will meet in the
  script, or as a short phrase when no code says it better.
- **One decision per line, on one line of up to about 80 characters.** Split a formula into its
  parts and priors into their classes, one line each.
- **Name each step for what it does**, and end it with `YOU GET`. A regression usually has three
  steps and a small job has one.
- **Align everything.** Step titles sit at the left edge, their lines are indented three spaces, and
  values start in one column through the whole card. An empty line separates the steps.
- **Several job-folders** go on one card, in the order they run. Each has its own title line and
  its own steps, numbered from 1. Write `after preprocessing/` on the title line of a job that
  waits for another.
- **A last line starting with `WARNING`** appears when the job overwrites something other folders
  read. It names the folders to rerun.
- **The card is the whole message**, in one code block. Its first line asks for the yes.

When the researcher asks for a change: a wrong value goes back to Clarify, wrong jobs or folders
mean rebuilding the Job Cards, and wrong wording is just an edit. Show the whole card again either
way.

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
- analysis/stay_reward/code/03_check_diagnostics.R — the Diagnostics page
- analysis/stay_reward/code/04_plot_posterior.R — the Reward effect page
- analysis/stay_reward/code/05_build_report.R — writes output/stay_reward.html
- analysis/stay_reward/summary.md — the approved specification

RUN      analysis/stay_reward/main.R. The code is written but has not been run.

CHECK
Open output/stay_reward.html
- Diagnostics, first — rhat, ESS and the number of divergent transitions, before
  reading the posterior as a result
- Reward effect — the effect against zero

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
