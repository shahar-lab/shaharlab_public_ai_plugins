# Project layout

## Six main-folders, no others

```text
project_root/
├── data/
│   ├── collected/     as the machine produced it
│   ├── raw/           tidy: real columns, correct classes, proper NA
│   └── processed/     raw minus exclusions, plus calculated columns
├── preprocessing/     collected → raw → processed
├── models/            model definitions only (generative code, fitting code, walkthrough)
├── analysis/          empirical analyses, reads data/processed/
├── simulation/        generated data only, reads nothing from data/
└── takeaways/         the big picture: documents and figures to share
```

## Who may touch what

| Folder | Read | Write |
|---|---|---|
| `data/collected/` | `preprocessing/` | nobody |
| `data/raw/` | `preprocessing/` | `preprocessing/` |
| `data/processed/` | anyone | `preprocessing/` |
| `models/` | `analysis/`, `simulation/` | you, or an approved job |
| `takeaways/` | anyone | you, or the agent when you ask |

`data/collected/` is also protected by a permission rule in `.claude/settings.json`, so the agent
cannot edit it with its file tools even if asked, and `CLAUDE.md` section 5 refuses any request to
write there.

## Takeaways

The overview of the project, for people: presentations, manuscript-ready figures, results brought
together across job-folders, and documents that record the whole process. Nothing goes there on the
agent's own initiative. You say what to make and how, and no fixed shape or skill applies.

## The job-folder

Every job writes into exactly one.

```text
[job-folder]/
├── code/        numbered scripts, one step each, 50–80 lines
├── artifacts/   machine-readable intermediates — you never open these
├── output/      the report and its figures — you do open these
├── main.R       setup, paths, then one source() per step
└── summary.md   what was decided; findings once you have run it
```

A `code/` script's two-digit prefix is its position in `main.R`, and every figure and preprocessing
report it writes carries the same prefix.

In `analysis/` and `simulation/`, `output/` holds the **Output Report**: one HTML file named after the
job-folder. Open it in a browser. The menu on the left lists the pages, and each page has a Figures
tab and a Tables tab. The file works on its own, so you can send it to someone. Each figure is also
in `output/figures/`, as PDF and PNG.

`preprocessing/output/` holds `reports-collected/`, `reports-raw/` and `reports-processed/`.

## How many job-folders?

| Produces | Count |
|---|---|
| a fitted model object | one folder per fit |
| plots, tables, descriptives, checks | one folder for the coherent set |

One formula on three subsets is three fits, so three folders. A simulation study is one folder
however many fits it runs.

## Two files worth knowing

- **`main.R`** — read it top to bottom and you have the whole analysis. Cutoffs live here as
  named variables, set once.
- **`summary.md`** — the approved specification in plain terms. It is what makes a folder safe to
  change later, by you or by anyone else.
