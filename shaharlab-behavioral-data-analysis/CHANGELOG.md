# Changelog — shaharlab-behavioral-data-analysis

## [Unreleased]

## [0.0.4] — 2026-12-27

- `figures`: every posterior panel is a third as high as it is wide, alone or in a composite. The
  canvas follows the number of rows; a composite was always 10 × 8 before, which made posteriors
  side by side tall.
- `simulation-studies`: the population page of a recovery study has one row per parameter, and every
  posterior on it reaches the same height.

## [0.0.3] — 2026-12-26

Projects should run a refresh ("refresh the Shahar-Lab rules") to receive the new `output/` rule.

- Every `analysis/` and `simulation/` job-folder now writes one self-contained HTML file, the
  **Output Report**, with a page per topic and a Figures and a Tables tab on each. Figures are also
  saved in `output/figures/`. It replaces the loose files in `output/`. New skill
  `jobfolder-output-report` and `templates/output-report/`.
- `main-analysis.R`, `main-simulation.R`: every path is built from one `job_name`, and `bar_colour`
  tells the reports of a project apart. `gridExtra`, `officer` and `flextable` are no longer loaded.
- `bayesian-regression`: the diagnostics are the first page of the report instead of a PDF, and now
  count divergent transitions.
- `simulation-studies`: a recovery study writes four pages instead of a Word file and a multi-page
  PDF. The Word file is available on request.
- `figures`: figures are saved with `save_figure()` in `analysis/` and `simulation/`.
- An older job-folder is converted when the researcher asks for a new figure in it.
- `simulation-studies`: the result of a model comparison is a LOO table. The recovered value is the
  posterior median in the numbers as well as in the scatter; the numbers used the mean before.

Not run yet: the LOO page of a model comparison, and the conversion of an older job-folder.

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
