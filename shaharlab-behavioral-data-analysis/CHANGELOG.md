# Changelog — shaharlab-behavioral-data-analysis

## [Unreleased]

## [0.0.2] — 2026-12-25

Projects should run a refresh ("refresh the Shahar-Lab rules") to receive the new folder rules.

- A sixth main folder, `takeaways/`: the big picture of the project, holding presentations,
  manuscript-ready figures, results brought together across job-folders and documents about the
  whole process. Malka works there only when the researcher asks. A rules refresh creates the folder.
- `malka`: a new Summary Card. Steps are numbered, each line is one decision beside its bit of
  code, and each step ends with what the researcher gets. A rule says which details belong on it.
- `malka` answers "what version are you?". `docs/maintaining.md` describes testing a local copy.
- `computational-models`: every model folder gets a **Model Walkthrough**, one page for students
  with the model's objects and their sizes, the starting values and the equations on each trial.
- `computational-models`: separate references for the generative code and the fitting code. R and
  Stan are preferred, and another language is allowed.
- `computational-models`: a naming rule for all three model files. `Qvalue`, `Evalue`, `alpha` and
  `beta` are the short names, `t` is the trial number, and everything else is in full words.

## [0.0.1] — 2026-12-23

First public beta. Nine skills: `malka`, `project-setup`, `preprocessing`,
`bayesian-regression`, `figures`, `descriptives`, `computational-models`,
`simulation-studies` and `code-walkthrough`, with the project templates and the docs.

Known limits:

- The R examples for figures, preprocessing, descriptives and convergence diagnostics were run
  on generated data with ggplot2 4.0 and ggdist 3.3. The `brm()` and Stan examples were not run.
- The written rules assume a project laid out the way `project-setup` creates it.
