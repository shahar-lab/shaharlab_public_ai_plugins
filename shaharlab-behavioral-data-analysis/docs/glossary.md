# Glossary

Every term Shahar-Lab uses in one place. Alphabetical.

| Term | Meaning |
|---|---|
| `artifacts/` | Machine-readable files inside a job-folder: fits, prepared data frames. You never open them. |
| `ASSUMED[...]` | A comment the agent leaves in the code wherever it chose something you had not specified. |
| **Build** | The level for a request that creates a job-folder. Malka runs it. |
| **collected-data** | The data exactly as the testing machine produced it. Read-only, forever. |
| `code/` | The numbered R scripts of a job-folder, one step each, 50–80 lines. |
| **Confirm** | The level for a change to a reserved value in a folder that exists: one sentence, one yes. |
| **craft skill** | A skill that knows how to make one deliverable: `preprocessing`, `figures`, `bayesian-regression`, `descriptives`, `computational-models`, `simulation-studies`, `jobfolder-output-report`. `project-setup` and `code-walkthrough` sit beside them as utilities, and `malka` is the protocol. |
| **Direct** | The level for everything else: questions, fixes, renames, labels. Just done. |
| **fitting code** | The file in a `models/` folder that estimates parameters from behaviour. Preferably Stan. |
| **generative code** | The file in a `models/` folder that simulates behaviour from parameters. Preferably R. |
| **Handback Card** | What you get when a build finishes: files, what to run, what to look at. |
| **job** | One unit of work. |
| **job-folder** | The one directory a job writes into. `code/`, `artifacts/`, `output/`, `main.R`, `summary.md`. |
| **Job Card** | Malka's internal note for one job-folder. You never see it. |
| **Shahar-Lab rules** | The numbered sections of the project's `CLAUDE.md`. They come from the plugin and are refreshed by `project-setup`. |
| **latent** | A value a model calculates and nobody observes: a Q value, a utility, a prediction error, a probability. |
| **main-folder** | One of the six top-level folders: `data/`, `preprocessing/`, `models/`, `analysis/`, `simulation/`, `takeaways/`. |
| `main.R` | A job-folder's orchestrator: setup, paths, then one `source()` per step. You run this. |
| **Malka** | The build protocol: interview, one approval, write, hand back. |
| **Model Walkthrough** | The page in each `models/` folder, `<model_name>_walkthrough.md`, that explains the model step by step: its objects, its starting values, and its equations on each trial. |
| **Output Report** | The one HTML file in the `output/` of an `analysis/` or `simulation/` job-folder. It has a menu of pages, and a Figures and a Tables tab on each. |
| **processed-data** | Raw data after exclusions and calculated columns. What analyses read. |
| **raw-data** | Collected data tidied: real columns only, correct classes, proper `NA`. Shareable. |
| **researcher** | You. |
| **reserved set** | The decisions only you make: formula, family, priors, sampling, exclusion criteria and cutoffs, plot type, thresholds, recovery criteria. |
| **reserved value** | One item of the reserved set. |
| **Size Comment** | The comment after each line that creates a data frame, tibble, matrix or array: its size and what makes up its rows, as in `# 5550 x 8 (185 people x 2 sessions x 15 items)`. A `?` stands for a number filled in once you have run `main.R`. |
| **Summary Card** | The approval at the end of a Malka interview: the steps, your decisions and what you get. Nothing is written until you accept it. |
| `summary.md` | A job-folder's notebook: the approved specification, and findings once you have run it. |
| `takeaways/` | The big picture of the project: documents and figures for people to read and share. Used only when you ask. |
| `.test-version` | A file that exists only in a copy of the plugin being tested. Malka reads it when you ask which version she is. |
| **This project** | The section of your `CLAUDE.md` that is yours. A rules refresh never touches it. |
