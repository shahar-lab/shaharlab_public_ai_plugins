# Shahar-Lab Behavioral Data Analysis

> **Beta, version 0.0.3.** An early release for people who want to try it and tell us what
> breaks. Skills, names and rules may change between versions. Check every analysis yourself.
> [Report a problem](https://github.com/shahar-lab/shaharlab_public_ai_plugins/issues).

Plugin name: `shaharlab-behavioral-data-analysis`.

Behavioral data analysis in R for Shahar-Lab, Tel Aviv University. The plugin carries Shahar-Lab's
craft as skills; Shahar-Lab's rules install into each project as `CLAUDE.md`; Malka runs the
interview and the one approval when a new job-folder is built.

## Install

Once per machine, in any Claude Code session:

```
/plugin marketplace add shahar-lab/shaharlab_public_ai_plugins
/plugin install shaharlab-behavioral-data-analysis@shaharlab-public
```

Update later with `/plugin marketplace update shaharlab-public`.

You also need R, with `tidyverse`, `here`, `knitr`, `patchwork` and `ggdist` (3.3.0 or later).
Regression adds `brms`, `cmdstanr`, `posterior` and `bayesplot`; recovery studies add `cmdstanr`,
`posterior`, `bayesplot` and `tidybayes`, model comparisons add `loo`, and a Word report on request
adds `officer` and `flextable`.

## Quick start

In your project folder:

1. **Set it up** — say *"Set up this project for Shahar-Lab."* You get the six main folders,
   `CLAUDE.md` and `.claude/settings.json`.
2. **Put your data in** — copy the files from the testing machine into `data/collected/`.
3. **Ask for the work** — *"Build the preprocessing for this study."* Read the Summary Card, say
   yes, then run `main.R` yourself.

Full walkthrough: **[docs/quickstart.md](docs/quickstart.md)** — five minutes, start to first
analysis.

## Docs

| Page | What it covers |
|---|---|
| [quickstart](docs/quickstart.md) | a new student's first day, step by step |
| [how a job runs](docs/how-a-job-runs.md) | the three levels: just done, one yes, one card |
| [project layout](docs/project-layout.md) | the five folders, who writes where, the job-folder |
| [glossary](docs/glossary.md) | every term in one place |
| [architecture](docs/architecture.md) | why it is built this way; adapting it for another lab |
| [maintaining](docs/maintaining.md) | adding craft, cutting a release, checking behaviour |

## The skills

| Skill | Use it when you… |
|---|---|
| `malka` | build a new job-folder: a pipeline, a regression, a recovery study, a clone |
| `project-setup` | start a project, add a job-folder, clone one, refresh the Shahar-Lab rules |
| `preprocessing` | clean, reshape, type or exclude — collected → raw → processed |
| `bayesian-regression` | fit a brms model and check its convergence |
| `figures` | make any plot — scatter, posterior, dot histogram |
| `descriptives` | report who took part and what they looked like |
| `jobfolder-output-report` | get the results of an analysis or a simulation as one HTML report |
| `computational-models` | write or change a model definition under `models/`, with a one-page walkthrough for students |
| `simulation-studies` | run a parameter recovery, model simulation or model comparison |
| `code-walkthrough` | have R code explained one statement at a time |

Describe the task and the right ones load. `/shaharlab-behavioral-data-analysis:malka` asks for
the full interview by name.

## Technical

- **What installs into a project.** `project-setup` copies `templates/CLAUDE.md` to the project
  root and `templates/settings.json` to `.claude/settings.json`. The first carries the folder
  permissions, the job-folder shape, the reserved set and the R rules; the second keeps
  `data/collected/` read-only by permission rather than by good intentions.
- **How a request is handled.** `CLAUDE.md` section 5 decides: a question or a fix is **just
  done**; a change to a reserved value takes **one sentence and one yes**; a new job-folder goes
  through **Malka's card**. See [how a job runs](docs/how-a-job-runs.md).
- **Adding craft.** A new technique is a file in a skill's `references/` plus a line in its
  routing table. A new kind of deliverable is a new skill, plus one line in Malka's Step 3 table.
  See [maintaining](docs/maintaining.md).
- **Version.** The current version is in
  [`.claude-plugin/plugin.json`](.claude-plugin/plugin.json); what changed and when is in
  [`CHANGELOG.md`](CHANGELOG.md). Students stay on their installed copy until that version
  changes, so a rules change ships with a release and a note to refresh.

## Licence

MIT — see [`LICENSE`](LICENSE).
