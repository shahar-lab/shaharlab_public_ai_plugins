---
name: computational-models
description: Writes a Shahar-Lab model definition under models/ — the generative code and the fitting code (preferably R and Stan) for a reinforcement-learning, IRT, Bradley-Terry or other computational model, and the one-page walkthrough that explains the model to students. Use when the researcher asks for a new model, a model variant, a change to an existing model definition, or a walkthrough of a model.
---

# Computational models

**Read this for its craft and its questions.** How much approval the work needs is decided by
`CLAUDE.md` section 5: a change the researcher has already specified exactly is made directly, a
change to a reserved value is confirmed in a line first, and a new job-folder goes through `malka`.

`models/` holds reusable model definitions: the model itself, separate from any study that
uses it. One model, one folder, three files that carry the folder's name.

```text
models/
└── rw_2alpha/
    ├── rw_2alpha.R                generative code: parameters in, simulated behaviour out
    ├── rw_2alpha.stan             fitting code:    behaviour in, parameters out
    └── rw_2alpha_walkthrough.md   walkthrough:     the model step by step, for students
```

**R for the generative code and Stan for the fitting code are preferred.** Another language is
fine when the researcher chooses it or the project already uses it. When both files would get the
same name, as in Python, call them `rw_2alpha_generative.py` and `rw_2alpha_fitting.py`.

**This is the one main-folder whose job-folders have no `code/`, `artifacts/`, `output/`,
`main.R` or `summary.md`.** A definition produces nothing on its own. It is sourced or
compiled by path from an `analysis/` or `simulation/` folder, never run in place, and it
holds no paths, loads no data, and writes no output.

Templates, all in `${CLAUDE_PLUGIN_ROOT}/templates/`: `model.R`, `model.stan` and
`model-walkthrough.md`.

| Writing | Read |
|---|---|
| the generative code | `references/writing-generative-code.md` |
| the fitting code | `references/writing-fitting-code.md` |
| the Model Walkthrough | `references/writing-the-walkthrough.md` |

## Names a student can read

A student moves between the three files, so an object has the same name in all of them.

- **Shahar-Lab's short names:** `Qvalue`, `Evalue`, `alpha`, `beta`, counts such as `n_trials`,
  and the lab variable names in `CLAUDE.md` section 6.
- **Everything else is written in full words** that say what it holds:
  `probability_of_choosing_right`, `prediction_error`, `chosen_card`.
- **Indexes:** `t` is the trial number. Every other index is a word: `for (t in 1:n_trials)`,
  `for (subject in 1:n_subjects)`, `Qvalue[card]`.
- **The code may add the usual marks** for a hierarchical model around the same name: `mu_alpha`,
  `sigma_alpha`, `alpha_raw`, `alpha_sbj`. The walkthrough uses `mu_alpha` and `sigma_alpha` for
  the population and the plain name, `alpha`, for the individual. When the individual parameter is
  itself called `sigma`, its population values are `sigma_location` and `sigma_scale`.

## The two code files have to agree

The generative code and the fitting code are the same model written twice, and every fit and every
recovery study rests on their agreeing. Write them together and state each agreement in a comment where the code
makes it true. A mismatch surfaces later as a recovery that fails for reasons nobody can
locate.

1. **Population form** — the distribution the true parameters are drawn from is the one the
   fitting model assumes.
2. **Parameter scale** — a generative function that applies `plogis()` expects a logit-scale
   argument; one that uses the value directly expects the probability scale.
3. **Choice rule** — the generating rule and the fitting likelihood express the same
   probability. A two-option softmax and a `bernoulli_logit` on the value difference are the
   same rule written twice; three or more options need `categorical_logit`.

## Changing a model

Editing the generative or the fitting code changes every job-folder that loads it, and each picks
the change up on its next run — nothing holds a copy.

Update the walkthrough in the same edit, so it always describes the model as it is now. When the
folder has no walkthrough yet, write one then and say so at handback.

A variant that differs in **structure** — a second learning rate, a different link — is a new
folder under `models/`, not a branch inside an existing file.

Where a fitted result already exists for the old definition, say so at handback: that fit was
produced by code that no longer exists, and rerunning it is the only way to bring the artifact
and the definition back into agreement.

## Ask before writing

- What is the model, and what are its parameters? Which vary between participants?
- What scale does each parameter live on — probability, logit, unbounded, positive?
- What is the choice rule or likelihood?
- Is it hierarchical? If so, what is the population form per parameter?
- What is each parameter and value called? Offer full-word names for the researcher to correct.
- Which columns does the generative code return, and under what names? (the fitting code has to
  read exactly those)
- R and Stan, or another language? (default: what the project's models already use, otherwise R
  and Stan)
- Is this a new model, or a structural variant of one already in `models/`?
