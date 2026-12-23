# Quickstart

Five minutes, from nothing to your first analysis. Terms in **bold** are in the
[glossary](glossary.md).

## 1. Install, once per machine

In any Claude Code session:

```
/plugin marketplace add shahar-lab/shaharlab_public_ai_plugins
/plugin install shaharlab-behavioral-data-analysis@shaharlab-public
```

You install the plugin once. You do not install it again for each project.

## 2. Set up the project, once per project

Open Claude Code in your project folder and say:

> Set up this project for Shahar-Lab.

You get `CLAUDE.md` (Shahar-Lab's rules, plus a **This project** section you fill in), the five
**main-folders**, and `.claude/settings.json` (which blocks edits to `data/collected/`).

`CLAUDE.md` is now in context on every request in this project. That is what keeps the rules on
when you are not using **Malka**.

## 3. Put your data in

Copy the files from the testing machine into `data/collected/`. Nothing else touches that folder
again, ever.

## 4. Build something

> Build the preprocessing for this study.

**Malka** opens: she asks what she needs, shows you one **Summary Card** in plain English, and
waits. Read it. Everything that will appear in the code is on it — every cutoff, every formula.

Say yes, and she writes the code. She does not run it.

## 5. Run it yourself

Open `preprocessing/main.R` in RStudio and run it, one `source()` at a time. This is the point:
you look at the result.

Bring back whatever happens — an error, a count that looks wrong, a figure. That is a normal
message, not a new interview.

## 6. What you can just ask for

- "What does `02_fit_model.R` do?"
- "`main.R` stops at step 3 with this error: …"
- "Split that script, it is too long."
- "Make the points Shahar-Lab blue."
- "Walk me through this script, one statement at a time."

## 7. What always gets a question first

Anything in the **reserved set**: formula, family, priors, sampling, exclusion cutoffs, plot
type, thresholds, recovery criteria. Changing one of these in a folder that exists costs you one
sentence and one yes — and your `summary.md` is updated in the same breath.

## Next

- [How a job runs](how-a-job-runs.md) — the three levels
- [Project layout](project-layout.md) — where everything goes
