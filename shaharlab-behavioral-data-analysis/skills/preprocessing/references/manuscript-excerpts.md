# Manuscript excerpts

Two scripts, each writing one publication-ready paragraph as a Markdown file into
`output/reports-processed/`. Neither saves data.

Both are dense narrative paragraphs — no headings, tables or bullets — in past tense,
first person plural, matching the examples below.

---

## The data-treatment paragraph

**Read `output/reports-processed/exclusion.md` before writing anything.** That file is the
source of truth for the pipeline and every count.

- Use every criterion, in the order it appears. Do not add one, drop one, or reorder.
- **Every number in the paragraph is a number from `exclusion.md`.** Do not recompute from
  the data and do not round to a different value.
- Name each cutoff as the report names it — the researcher's wording.
- Start the paragraph with `Data treatment.`
- If `exclusion.md` is missing a count the paragraph would need, stop and ask. Do not guess.

> *Data treatment. During data preprocessing, we first examined the quality of the behavioral
> data. Poor quality was defined by having either (a) more than 20% excluded trials due to no
> response, implausibly fast or implausibly slow reaction times (RTs < 0.2 sec or > 4 sec), or
> (b) selecting the same response key in over 90% of trials within a block. Due to this
> examination, two participants from the ADHD group and one from the control group were
> excluded. Furthermore, due to a technical error, the data of one participant in the ADHD
> group was not submitted and the participant was therefore excluded. From the remaining
> behavioral observations we omitted trials with no response (<1% of all trials), and trials
> with implausibly quick reaction times (< 0.2 sec) or exceptionally slow reaction times
> (> 4 sec; <1% of all trials). This resulted in 8,717 trials for the ADHD group (198.11 mean
> trials per participant) and 8,661 trials for the control group (196.84 mean trials per
> participant).*

---

## The participants paragraph

The **descriptives** skill owns that one: it describes the analysed sample from
`data/processed/`, which is what the Participants section reports. This file's job ends with the
data treatment — what was excluded, by which criterion, and how many remained.
