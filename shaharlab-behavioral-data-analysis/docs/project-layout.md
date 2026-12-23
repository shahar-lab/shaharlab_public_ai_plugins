# Project layout

## Five main-folders, no others

```text
project_root/
├── data/
│   ├── collected/     as the machine produced it
│   ├── raw/           tidy: real columns, correct classes, proper NA
│   └── processed/     raw minus exclusions, plus calculated columns
├── preprocessing/     collected → raw → processed
├── models/            model definitions only (.R + .stan)
├── analysis/          empirical analyses, reads data/processed/
└── simulation/        generated data only, reads nothing from data/
```

## Who may touch what

| Folder | Read | Write |
|---|---|---|
| `data/collected/` | `preprocessing/` | nobody |
| `data/raw/` | `preprocessing/` | `preprocessing/` |
| `data/processed/` | anyone | `preprocessing/` |
| `models/` | `analysis/`, `simulation/` | you, or an approved job |

`data/collected/` is also protected by a permission rule in `.claude/settings.json`, so the agent
cannot edit it with its file tools even if asked, and `CLAUDE.md` section 5 refuses any request to
write there.

## The job-folder

Every job writes into exactly one.

```text
[job-folder]/
├── code/        numbered scripts, one step each, 50–80 lines
├── artifacts/   machine-readable intermediates — you never open these
├── output/      figures, tables, reports — you do open these
├── main.R       setup, paths, then one source() per step
└── summary.md   what was decided; findings once you have run it
```

A `code/` script's two-digit prefix is its position in `main.R`, and every `output/` file it
writes carries the same prefix. `preprocessing/output/` is the only one with subfolders:
`reports-collected/`, `reports-raw/`, `reports-processed/`.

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
