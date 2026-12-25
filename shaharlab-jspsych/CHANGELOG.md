# Changelog — shaharlab-jspsych

## [Unreleased]

## [0.0.2] — 2026-12-25

- New skill `jspsych-demographic-questions`: demographic, background and health-history
  questions appear one per screen, in the style of Typeform, answered by click or keyboard,
  with Back, a counter and a progress line. It ships a component to copy
  (`js/question_screens.js` and its styles), a runnable example with four questions, and a
  browser test.
- One question per screen is the default for such questions in every new experiment. The
  interview, the blueprint, `code-architect` and `code-reviewer` all point to the new skill.
  Likert items keep the Likert component.
- Each group of demographic questions is one trial, saved when the group ends: `rt` covers the
  whole group, and a participant who quits in the middle leaves no answers from it.

Known limit: the question screens were tested locally in Chrome with jsPsych 8.2.2. As with the
rest of the plugin, saving on Pavlovia has not been tested.

## [0.0.1] — 2026-12-23

First public beta. Three skills (`lab-online-exp-orchestrator`, `jspsych-coding-style`,
`manuscript-excerpt`) and two agents (`code-architect`, `code-reviewer`).

Known limits:

- The page template, session setup, Likert scale and window monitoring were run locally in
  Chrome with jsPsych 8.2.2. Saving on Pavlovia has not been tested with jsPsych 8: the bridge
  file Pavlovia provides was written for jsPsych 7. Run a full piloting session and check that
  the CSV arrives before collecting data.
