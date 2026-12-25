---
name: jspsych-demographic-questions
description: Builds demographic and background questions in a Shahar-Lab jsPsych experiment as one large question per screen, in the style of Typeform - age, sex, gender, country, language, education, employment, diagnoses, health history and similar short factual questions. Use whenever an experiment asks participants about themselves, and to convert an existing demographics form with several questions on a page. Rating items of self-report questionnaires (Likert scales such as PHQ-9 or GAD-7) belong to the Likert component of jspsych-coding-style instead.
---

# Demographic questions, one per screen

This skill defines how Shahar-Lab experiments ask participants short factual questions about
themselves: one large question fills the screen, the participant answers with a click or a
key, and the next question appears. It is the default in every new experiment; a form with
several questions on one page is built when the researcher asks for one. `code-architect`
reads it when writing the phase, `code-reviewer` when checking it, and
`lab-online-exp-orchestrator` for the questions to ask first. It works together with
`jspsych-coding-style`, which governs the rest of the experiment.

## Which component a question gets

| The question | Build it with |
|---|---|
| A short fact about the participant: age, sex, country, education, employment, a diagnosis, medication | this skill |
| An item rated on a scale, from a self-report questionnaire | `${CLAUDE_PLUGIN_ROOT}/skills/jspsych-coding-style/references/components/likert.md` |
| Open feedback of several sentences | a text trial, following `${CLAUDE_PLUGIN_ROOT}/skills/jspsych-coding-style/references/components/timeline-blocks.md` |

## The files

`example/` is a complete small experiment with four questions: age, education, employment
and country. Open its `index.html` in a browser to see the screens.

### Structure Legend

These are the files of the example that carry the question screens, under
`${CLAUDE_PLUGIN_ROOT}/skills/jspsych-demographic-questions/example/`.

```
example/
  index.html
  js/config.js
  js/question_screens.js
  js/demographics.js
  css/style.css
```

- **`index.html`**
  The `jspsych-coding-style` template with three added script tags: the
  `plugin-survey-html-form` plugin, `js/question_screens.js` after `js/helpers.js`, and the
  phase script.
- **`js/config.js`**
  Holds two timings and the age limits in `CONFIG`, the shared wording in `QUESTION_TEXT`,
  and the questions themselves in `DEMOGRAPHIC_QUESTIONS`.
- **`js/question_screens.js`**
  The component: `questionGroup()`, the screens, the keyboard and the country list. It is the
  same in every experiment.
- **`js/demographics.js`**
  The phase script. It pushes one `questionGroup()` onto the shared `timeline`.
- **`css/style.css`**
  The styles of the question screens, all under class names that start with `question-`.

## Procedure

1. Settle every point in Ask before writing.
2. Copy `js/question_screens.js` into the experiment unchanged, and append the whole of the
   example's `css/style.css` to the experiment's own.
3. Add the three script tags to `index.html`, in the places shown in the example.
4. Add the timings and age limits to `CONFIG`, and `QUESTION_TEXT` and the approved questions
   beside it. The values in the example are illustrations; take the real ones from the
   blueprint.
5. Write the phase script, and list one data column per question in the blueprint.
6. Check every item in Validation.

## Describing a question

Each question is one object in `config.js`. `options` are pairs of `[saved value, label]`, so
the data stay the same when the wording or the language changes.

| Key | Used by | Meaning |
|---|---|---|
| `name` | every question | the data column; unique in the experiment |
| `type` | every question | `"number"`, `"text"`, `"options"` or `"list"` |
| `title` | every question | the question as shown |
| `min`, `max` | `number` | the lowest and highest accepted whole number |
| `max_length` | `text`, `number` | the longest accepted answer in characters; 100 when left out |
| `options` | `options`, `list` | the buttons |
| `list` | `list` | the drop-down: `"countries"`, or an array of pairs |
| `list_label`, `list_prompt` | `list` | the button that opens the drop-down, and its first line |
| `no_answer: false` | age | removes "Prefer not to say", which every other question gets by itself |

Several groups share one counter through `first_number` and `total`:

```js
timeline.push(
  questionGroup({ phase: "demographics", questions: DEMOGRAPHIC_QUESTIONS, first_number: 1, total: 11 }),
  questionGroup({ phase: "diagnoses", questions: DIAGNOSIS_QUESTIONS, first_number: 5, total: 11 })
);
```

## Rules

**What the researcher's questions look like**
- Word each title as a full question: "How old are you?" rather than "Age".
- Give a question at most eight buttons, counting "Prefer not to say". Eight fit under a
  two-line title at 1366x680; longer sets become a `list`.
- For a long list such as countries, make buttons of the most likely answers and keep the rest
  behind "Another country".
- Offer "Prefer not to say" on every question except age.

**What the component does**
- Options are stacked, each with a letter key, and answer to a click or the key. The letters
  also work on a Hebrew or Arabic keyboard layout.
- A chosen option stays visible for `CONFIG.QUESTION_ADVANCE_MS` (300 ms), then the next
  question appears.
- Typed answers continue with OK or Enter. An invalid answer shows a short message, which goes
  away as soon as the answer is edited.
- Back returns to the previous question of the same group and shows the earlier answer.
- A counter ("3 of 18") and a thin line at the top of the window show progress.
- The question stays in the same place on every screen, and every screen fits the window.
- The second click or key press of a double one is ignored, for
  `CONFIG.QUESTION_REPEAT_GUARD_MS` (500 ms) after each answer. A script that answers the
  screens automatically waits that long between questions.
- An option is highlighted under the pointer only after the pointer moves, so a new question
  opens with nothing that looks chosen.
- Keyboard focus is visible, screen readers read each new question, and participants who prefer
  reduced motion see no animation.
- A page with `lang="he" dir="rtl"` mirrors the layout and lists the countries in Hebrew.
  Translate `QUESTION_TEXT` with the questions.

When the page has a fixed footer, subtract its height from the `min-height` of
`.question-screen`, so the screen still fits the window.

## The data: one group is one trial

Each `questionGroup()` is a single jsPsych trial, which is what makes Back possible. Tell the
researcher what follows from this, and write it in the blueprint:

- The group is saved as **one row when its last question is answered**, with one column per
  question (`age`, `education`, ...) and the same answers together in `response`.
- **A participant who quits in the middle of a group leaves no answers from it.** Split the
  questions into several groups when the early answers matter on their own; Back then stays
  within each group.
- **`rt` is the time for the whole group.** Times of single questions are not recorded.
- "Prefer not to say" is saved as `prefer_not_to_say`, a listed country as its two-letter ISO
  code, and "Not in this list" as `other`.

## Testing

`tests/run.mjs` runs the example in the installed Chrome: clicks, keyboard, Back, invalid ages,
double clicks, the country list, layout, reduced motion and the final CSV. Run it after any
change to `js/question_screens.js` or the styles, from a folder with `playwright-core`
installed:

```
node "${CLAUDE_PLUGIN_ROOT}/skills/jspsych-demographic-questions/tests/run.mjs"
```

## Ask before writing

- Which questions, in which order, and with which exact wording and options?
- What are the lowest and highest ages accepted?
- Which countries are participants recruited from? These become the country buttons.
- Where in the session do the questions appear, and as one group or several?
- Is it acceptable that a participant who quits in the middle of a group leaves no answers
  from it?
- Which language is the page in, and what is the approved wording of the shared texts (OK,
  Back, "Prefer not to say", the error messages)?

## Validation

- [ ] Every question, option and shared text matches the blueprint word for word, and the
      example's own questions, ages and countries are replaced by the study's.
- [ ] Every title is a full question, and every question except age offers "Prefer not to say".
- [ ] `js/question_screens.js` is identical to the plugin's copy.
- [ ] `index.html` loads `plugin-survey-html-form`, then `js/config.js`,
      `js/question_screens.js` and the phase script, in that order.
- [ ] Each `name` is unique and differs from the columns jsPsych and `setup.js` write (`phase`,
      `response`, `rt`, `session`, `timestamp`, ...).
- [ ] The counter runs from 1 to the full number of questions across all groups.
- [ ] Every screen fits a window of 1366x680 and one 900 px wide, with the question in the same
      place.
- [ ] In a browser: a click, a letter key, OK, Enter and Back work; an age outside the limits
      shows the message; a double click answers one question.
- [ ] The CSV of a full local run holds one row per group, with every answer in its column.
- [ ] The blueprint states that a group is saved when it ends.
