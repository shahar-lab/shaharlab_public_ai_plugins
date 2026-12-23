# Architecture

Why the plugin is shaped this way. Useful if you maintain it, or are adapting it for another lab.

## Three layers, three homes

| Layer | Must be | Lives in |
|---|---|---|
| **Policy** — folder permissions, the reserved set, the job-folder, the 50–80 line budget | in context always | `CLAUDE.md` in the project repository |
| **Craft** — how to write a brms fit, a posterior plot, an exclusion step | loaded when needed | the plugin's skills |
| **Protocol** — the interview, the one approval, the handback | one object, always the same | the `malka` skill |

The placement rule behind it:

> Put an instruction where it will be in context at the moment it is needed. Needed on every
> request → the project's `CLAUDE.md`. Needed only after some condition → a skill, with the
> condition stated in `CLAUDE.md`.

Nothing executes a skill. A skill is text the model reads, so the only question is whether that
text is present when the decision is made. This is why the gate lives in `CLAUDE.md` section 5
and not in Malka: content that decides whether to summon a skill cannot itself be loaded by that
skill.

It is also why the plugin alone is not enough. A `CLAUDE.md` inside a plugin is not loaded as
context, so the rules are copied into each project — which is right anyway, since the repository
should say which rules it was built under.

## Safety rests on the reserved set, not on Malka

The reserved set is in `CLAUDE.md`, so it applies in every session. Malka is one way of
satisfying it, not the only door. If she fails to load, the worst case is an untidier
conversation — not a prior chosen by an agent.

Rules kept behind Malka would leave a student who skipped the interview with no rules at all.
That is the failure this layout removes.

## Skills are organized by deliverable

A scatter plot is needed by a regression job, a descriptives job and a recovery study. Name the
skills `regression` and `descriptives` and the scatter cross-cuts them, so it is duplicated and
the copies drift. Name one skill `figures` and nothing cross-cuts: the job supplies what goes on
the plot, the skill owns how it is made.

Where a deliverable varies by use, that is named cases in one file rather than separate skills.
`figures/references/scatter.md` has two: same-scale (recovery, observed vs predicted — shared
axes, identity line) and different-scale (a correlation — free axes, no line).

Each skill ends with `Ask before writing`. Those sections **are** the interview: Malka collects
what the skills in play raise, drops what the researcher already said, and asks the rest. The
only index is the table in Malka's Step 3, which gains one line when a skill is added.

## No subagents

Dispatching jobs to parallel writers buys speed. Shahar-Lab needs the student to see what happened.
A subagent's work is invisible in the main conversation, which is the wrong trade for teaching.
Everything runs in the main thread.

## Designed around the comprehension problem

Students increasingly do not read generated code, and the strongest predictor of over-reliance is
how much code is accepted at once. Scientists verify through outputs they can see rather than
through source. Six things follow:

1. **The 50–80 line budget** on every script, stated in `CLAUDE.md` as the most important rule in
   the file. A longer step is two steps with two names.
2. **`summary.md` is a deliverable**, not a byproduct — the approved specification in plain terms,
   with findings left empty until a person has run the thing.
3. **The handback names what to look at**, not what was built — the diagnostic before the
   posterior, the exclusion cascade before the N.
4. **`code-walkthrough` is a first-class skill**, one statement at a time.
5. **`ASSUMED[...]` tags** mark every place the agent decided something, so open questions sit in
   the code rather than in a lost transcript.
6. **Size Comments** follow every line that creates a data frame, tibble, matrix or array, so a
   student reading the code sees what each step produces without running it.

## Adapting this for another lab

- **Take `malka` and `code-walkthrough` as they are.** Nothing in them is specific to behavioral
  data. Rename Malka, and rename her in `templates/CLAUDE.md` section 5 too — that line routes to her.
- **Rewrite `templates/CLAUDE.md`.** Your folders, your terms, your reserved set. An afternoon,
  and most of what makes the plugin yours.
- **Keep, drop or replace the craft skills.** `figures` and `preprocessing` port with small edits;
  `computational-models` and `simulation-studies` suit labs that fit generative models.
- **Keep the shape**: `SKILL.md` as a short spine with a routing table and an
  `Ask before writing` section; detail in `references/`.
