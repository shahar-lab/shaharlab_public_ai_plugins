# How a job runs

Two questions decide everything. Does the request change a **reserved value**? Does it create a
new **job-folder**?

| Level | The request | What happens |
|---|---|---|
| **Direct** | neither | It is done. |
| **Confirm** | changes a reserved value in a folder that exists | One sentence, one yes, then the edit and `summary.md` together. |
| **Build** | creates a job-folder or a project | **Malka**: interview, one approval, handback. |

## Direct

Questions, explanations, bug fixes, renames, splits, a label, a colour. Most work in a project
that is already set up is Direct. The craft skills still load — a figure changed directly
is still built to Shahar-Lab's figure standards.

## Confirm

A new cutoff. A changed formula. A different prior. A new covariate. A new figure of a fit that
exists.

You get one or two sentences: what changes, and what it makes stale. A new cutoff in
`preprocessing/` rewrites `data/processed/`, so every analysis reading it needs rerunning — you
are told which. Say yes and the code and `summary.md` change together, with a dated line saying
what changed.

## Build

A new preprocessing pipeline, a new regression, a new recovery study, a clone, a new project.

1. **Specify** — one job per job-folder.
2. **Clarify** — Malka asks what the craft skills raise, in groups, with defaults offered. She
   never defaults a reserved value.
3. **Confirm** — one **Summary Card**: the steps in order, every decision that is yours, and what you
   get from each step. Nothing is written until you say yes.
4. **Execute** — in the main conversation, where you watch. Open choices are marked
   `ASSUMED[...]` in the file.
5. **Hand back** — what was built, what to run, and **what to look at**.

Ask for Malka by name any time with `/shaharlab-behavioral-data-analysis:malka`.

**Already written your science down?** Hand Malka a filled `summary.md`, a protocol or a
preregistration. She fills the specification from it, asks only about gaps, and goes straight to
the Summary Card.

## What you check, not what you read

The handback names the output and what in it decides whether the result can be trusted:
convergence before any posterior; the exclusion cascade before the N; correlation, bias and
precision for a recovery study.

## Who decides what

| | Decided by |
|---|---|
| Formula, family, priors, sampling, cutoffs, plot type, thresholds, recovery criteria | You, always |
| Script splits, object names, panel order, file names | The agent, marked `ASSUMED[...]` |
| How a Shahar-Lab figure or script is written | The skills |
| Folder permissions, job-folder shape, the three levels | `CLAUDE.md` |
