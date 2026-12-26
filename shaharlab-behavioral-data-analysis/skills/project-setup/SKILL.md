---
name: project-setup
description: Sets up a Shahar-Lab project — installs the Shahar-Lab rules as CLAUDE.md and its permissions as .claude/settings.json, creates the six main folders, scaffolds a new job-folder with its main.R and summary.md, or clones an existing job-folder safely. Use when starting a new project, adding a new analysis or simulation folder, copying an analysis, or refreshing a project's lab rules.
---

# Project setup

**Read this for its craft and its questions.** How much approval the work needs is decided by
`CLAUDE.md` section 5: a change the researcher has already specified exactly is made directly, a
change to a reserved value is confirmed in a line first, and a new job-folder goes through `malka`.

Three jobs live here: starting a project, adding a job-folder, and cloning one.

Templates are in `${CLAUDE_PLUGIN_ROOT}/templates/`. Copy them; retyping them loses detail.

---

## A new project

The Shahar-Lab rules live **in the repository**, as `CLAUDE.md` at the project root. That is what makes
them apply to every session, with or without a skill loading, and what lets a project state its
own specifics without changing the plugin.

1. Copy `${CLAUDE_PLUGIN_ROOT}/templates/CLAUDE.md` to the project root as `CLAUDE.md`.
2. Fill in the **This project** section of `CLAUDE.md` from what the researcher tells you: the
   study, the task, the key variables, anything unusual about the data. Ask when you do not know.
3. Create the six main folders:

   ```text
   data/collected/  data/raw/  data/processed/
   preprocessing/  models/  analysis/  simulation/  takeaways/
   ```

4. Create `project.Rproj` if there is none — `here::here()` anchors to it, and every path in the
   project depends on that.
5. Install `.claude/settings.json` as the next section says. It comes last, because once it is in
   place Claude's file tools can no longer write to `.claude/`.
6. Tell the researcher that `CLAUDE.md` is theirs to edit, and that **This project** is where
   their project's own rules go.

## The project's `.claude/settings.json`

`${CLAUDE_PLUGIN_ROOT}/templates/settings.json` is what the project's `.claude/settings.json` must
contain. It keeps `data/collected/` read-only by permission rather than by good intentions, keeps
Claude's file edits inside the working directories, lets the plugin read its own files without a
prompt each time, and records the plugin as the project's.

Its `blockWritesOutsideWorkingDirectories` setting also refuses Claude's edits to every file in
`.claude/`. The block is already on when the project's `.claude/settings.json` or
`.claude/settings.local.json` sets it to `true`, or when a write to `.claude/` is refused.

1. Add the line `.claude/settings.local.json` to `.gitignore` when it is missing, creating
   `.gitignore` if needed. `settings.local.json` itself is the researcher's: leave it as it is.
2. When `.claude/settings.json` is absent, the new file is the template. When it exists, merge the
   template into it: keep every existing entry as it is, and add each template entry it lacks — a
   list item at the end of its list, a key at the end of its object. Where an existing value
   contradicts the template's, such as the block set to `false`, keep it and name it for the
   researcher to decide. When the merge adds nothing, say so and stop here. A file that fails to
   parse as JSON is shown to the researcher and left as it is.
3. When a file already existed, show the researcher the diff and write after their yes. With the
   block already on, give the researcher the whole merged file to paste into
   `.claude/settings.json` themselves.
4. Once the file is in place, read it back and check that it parses as strict JSON.
5. Tell the researcher that the block needs Claude Code 2.1.314 or later; `claude --version` shows
   theirs.

## Refreshing the Shahar-Lab rules

The project's copy of the rules carries a version line near the top:
`**Lab rules: X.Y.Z**`. Compare it with the same line in
`${CLAUDE_PLUGIN_ROOT}/templates/CLAUDE.md`.

1. When the versions match, say so and go to step 5.
2. When they differ, show the researcher what changed between the two files above
   **This project**.
3. Replace everything above **This project** with the template's version, and leave **This
   project** exactly as it is. That section is the researcher's.
4. Say in one line what changed, and create any main folder from section 2 that the project lacks.
5. Check `.claude/settings.json` as the section above says. It carries no version line, so this
   step runs on every refresh.

## A new job-folder

1. Create `code/`, `artifacts/`, `output/` inside the job-folder.
   For `preprocessing/`, `output/` also gets `reports-collected/`, `reports-raw/`,
   `reports-processed/`.
2. Copy the matching `main.R` template and replace `<folder_name>`:

   | Main-folder | Template |
   |---|---|
   | `analysis/` | `templates/main-analysis.R` |
   | `simulation/` | `templates/main-simulation.R` |
   | `preprocessing/` | `templates/main-preprocessing.R` |
   | `models/` | no `main.R` — see the computational-models skill |

3. Copy the matching `summary.md` template — `summary-analysis.md` for a job-folder that fits a
   model, `summary-descriptives.md` for tables and figures of the sample,
   `summary-preprocessing.md`, or `summary-recovery.md` — and fill it from the approved
   specification. Leave Findings empty.
4. For `analysis/` and `simulation/`, add the three report files and choose `bar_colour`, as the
   `jobfolder-output-report` skill says.
5. Put the researcher's approved cutoffs into `main.R`'s `#### SETUP ####` as named variables,
   one per criterion.

## Cloning a job-folder

Cloning an analysis to change one thing is normal and safe when three things are done. Each one
is a way the clone silently reports the old result.

1. **Copy `code/` and `main.R` only**, into the same main-folder as the source unless the
   researcher says otherwise. `summary.md` is written fresh from the new specification.
2. **Leave `artifacts/` and `output/` empty.** An old `.rds` fit carried across reads as a result
   of the new model. This is the one failure a clone invites.
3. **Re-point the cloned `main.R`.** `job_name` carries the old folder name, and every path is built
   from it. In an older `main.R` each path carries the name itself. A clone that keeps the old name
   writes into the folder it came from.

Give the clone a new `bar_colour`. When the source has no Output Report, convert the clone and leave
the source as it is. The `jobfolder-output-report` skill covers both. Then set the new model name and formula in the headers, from the approved specification.

---

## Ask before writing

**New project**

- What is the study about, and what is the task? (goes into `CLAUDE.md`'s **This project**)
- Is there an existing `CLAUDE.md` whose **This project** section should be kept?

**New job-folder**

- Which main-folder does this belong in — `analysis/`, `simulation/`, `preprocessing/` or
  `models/`?
- What should the folder be called?

**Clone**

- Which folder is being cloned, and what is changing in the copy?
