---
name: computational-models
description: Writes a Shahar-Lab model definition under models/ — the generating .R and fitting .stan pair for a reinforcement-learning, IRT, Bradley-Terry or other computational model. Use when the researcher asks for a new model, a model variant, or a change to an existing model definition.
---

# Computational models

**Read this for its craft and its questions.** How much approval the work needs is decided by
`CLAUDE.md` section 5: a change the researcher has already specified exactly is made directly, a
change to a reserved value is confirmed in a line first, and a new job-folder goes through `malka`.

`models/` holds reusable model definitions: the model itself, separate from any study that
uses it. One model, one folder, two files whose names match the folder exactly.

```text
models/
└── rw_2alpha/
    ├── rw_2alpha.R      generating: parameters in, simulated behaviour out
    └── rw_2alpha.stan   fitting:    behaviour in, parameters out
```

**This is the one main-folder whose job-folders have no `code/`, `artifacts/`, `output/`,
`main.R` or `summary.md`.** A definition produces nothing on its own. It is sourced or
compiled by path from an `analysis/` or `simulation/` folder, never run in place, and it
holds no paths, loads no data, and writes no output.

Templates: `${CLAUDE_PLUGIN_ROOT}/templates/model.R` and `model.stan`.
How to write what goes inside them: `references/writing-the-pair.md`.

## The pair has to agree

The two files are the same model written twice, and every fit and every recovery study rests
on their agreeing. Write them together and state each agreement in a comment where the code
makes it true. A mismatch surfaces later as a recovery that fails for reasons nobody can
locate.

1. **Population form** — the distribution the true parameters are drawn from is the one the
   fitting model assumes.
2. **Parameter scale** — a generating function that applies `plogis()` expects a logit-scale
   argument; one that uses the value directly expects the probability scale.
3. **Choice rule** — the generating rule and the fitting likelihood express the same
   probability. A two-option softmax and a `bernoulli_logit` on the value difference are the
   same rule written twice; three or more options need `categorical_logit`.

## Changing a model

Editing these two files changes every job-folder that loads them, and each picks the change
up on its next run — nothing holds a copy.

A variant that differs in **structure** — a second learning rate, a different link — is a new
folder under `models/`, not a branch inside an existing file.

Where a fitted result already exists for the old definition, say so at handback: that fit was
produced by code that no longer exists, and rerunning it is the only way to bring the artifact
and the definition back into agreement.

## Ask before writing

- What is the model, and what are its parameters?
- What scale does each parameter live on — probability, logit, unbounded, positive?
- What is the choice rule or likelihood?
- Is it hierarchical? If so, what is the population form per parameter?
- Which columns does the generating function return, and under what names? (the `.stan` data
  block has to read exactly those)
- Is this a new model, or a structural variant of one already in `models/`?
