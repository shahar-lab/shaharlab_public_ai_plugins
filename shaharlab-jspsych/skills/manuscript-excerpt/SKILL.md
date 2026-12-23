---
name: manuscript-excerpt
description: Generates a publication-ready method paragraph (dense narrative prose, not sections/tables) from a completed jsPsych experiment. Executed by code-architect via lab-online-exp-orchestrator. Use when the experiment is finalized and the researcher is ready to write up.
---

# Skill: Shahar-Lab Online Experiment Manuscript Excerpt

## When to use
Invoke via `lab-online-exp-orchestrator` when the researcher wants the task procedure written up for a manuscript; it dispatches `code-architect` to execute this skill.

## The output is a paragraph, not a report

The deliverable is **one dense narrative paragraph** (or a short run of paragraphs if the design has multiple conditions/experiments — see Example 2) describing exactly how the task worked, in the style a method section actually reads in print. No headers, no bullet lists, no tables, no Participants/Design/Stimuli/Data-Recording subsections. Everything — cover story, trial structure, response keys, timing, feedback, what was randomized vs. fixed, counterbalancing, and how understanding was verified — gets woven into flowing prose, third-person, past tense (or future tense if the experiment hasn't run yet — see Example 2).

### Example 1 (single condition)
> Participants played a "Casino Card Game" in which they were asked to select cards to maximize their monetary rewards. They were informed that on each trial, a Casino machine would randomly present a pair of cards from a deck of three pairs (i.e., six cards), with the limitation that the same pair could not be offered in two subsequent trials. Participants were asked to choose one of the two offered cards by pressing a response key that corresponded to the card's location on the screen ('S' response key for the left card and 'K' for the right card; up to 6 seconds). After selection, both cards disappeared, and a fixation appeared for 500 ms (choice feedback), followed by a 1000 ms outcome display at the center of the screen, in which participants were provided with feedback on whether they won (golden coin) or lost (red coin) money in the current trial. Critically, only the cards determined the winning chances, while the cards' locations and associated response keys were assigned each trial at random by the computer and were completely irrelevant to outcome prediction. Importantly, this fact was clearly conveyed to participants using instructions and a dedicated quiz (see below).

### Example 2 (multiple conditions, written before data collection)

The study in this example is invented, to show the register and the level of detail.

> Across two experiments, participants will play a "Lighthouse Game" in which they decide which of two harbors to send a ship to in order to collect as much cargo as possible. In each experiment, the task will include two between-subject conditions, differing in which feature of the display predicts the outcome. In the color condition, participants will be presented with two lighthouses, one yellow and one blue, positioned at random on the left and right sides of the screen on each trial. Participants will choose a lighthouse using the 'S' (left) or 'K' (right) key, within a 4-second response window. Once a response is made, the unchosen lighthouse will disappear for 500 ms (choice feedback), followed by an outcome display of 1000 ms showing either a full crate (+1) or an empty crate (0). Importantly, participants will be instructed that the computer places the lighthouses at random on every trial. Placement will indeed be random, ensuring that the outcome depends only on the color of the chosen lighthouse, and not on its side or on the response key.
>
> In the side condition, participants will see the same trial sequence, yet only the side of the chosen lighthouse will determine the outcome, while its color will be assigned at random on every trial and will carry no information about the outcome. Thus, the two conditions will be identical in their displays, timing, and responses, and will differ only in how the instructions and the reward probabilities are framed.
>
> The probability of a full crate will drift slowly across trials according to a random walk, independently for each of the two options. The same two sets of random walks will be used in both conditions, with the sets counterbalanced between participants. Each participant will complete 160 trials of one condition, in four blocks of 40 trials separated by self-paced breaks, and will receive a monetary bonus based on the number of crates collected. Participants' understanding of the instructions will be verified with a short quiz, which they will have to answer with 100% accuracy before the task begins.

## Process

1. **Read the project.** Read the plan (`ai_artifacts/plan/EXPERIMENT_BLUEPRINT.md`, `ai_artifacts/plan/artifacts/SPECIFICATION.md`), instructions, and task code — enough to know the cover story, trial sequence, timing constants, response device, what's randomized/counterbalanced, and how comprehension is checked. See `${CLAUDE_PLUGIN_ROOT}/agents/code-architect.md`'s `manuscript-excerpt` stage for the full read list.
2. **Write the paragraph(s).** Only from what's actually in the code/spec — no invented numbers, no invented cover story details. Match the register and density of the examples above: specific numbers inline, mechanism explained (what's randomized, what predicts outcome, what's irrelevant and why the participant is told so), no meta-commentary.
3. **Flag gaps inline**, don't guess: `[CONFIRM WITH RESEARCHER: fixation duration is 500ms in one file and 1000ms in another — which is current?]`
4. **Save the output** to `ai_artifacts/manuscript-excerpt/method_excerpt.md`. Create the folder if missing. Never modify any other project file.
5. **Report** to the researcher: where the file is, and a one-line pointer to any `[CONFIRM WITH RESEARCHER: ...]` markers that need their input.
