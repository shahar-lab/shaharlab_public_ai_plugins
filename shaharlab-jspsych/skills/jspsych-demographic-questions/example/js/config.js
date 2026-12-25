// Illustration only: the ages, wording, options and countries of a real study come from
// its blueprint.
const CONFIG = {
  AGE_MIN: 18,
  AGE_MAX: 99,
  QUESTION_ADVANCE_MS: 300, // from the choice to the next question
  QUESTION_REPEAT_GUARD_MS: 500, // the second click or key press of a pair is ignored
};

// Wording shared by all question screens
const QUESTION_TEXT = {
  no_answer: "Prefer not to say",
  ok: "OK",
  back: "&larr; Back",
  count: (number, total) => `${number} of ${total}`,
  number_error: (min, max) => `Please enter a whole number between ${min} and ${max}.`,
  text_error: "Please type an answer.",
  list_error: "Please select an answer from the list.",
  not_in_list: "Not in this list",
};

// `name` is the data column. Options are [saved value, label].
const DEMOGRAPHIC_QUESTIONS = [
  { name: "age", type: "number", title: "How old are you?", min: CONFIG.AGE_MIN, max: CONFIG.AGE_MAX, no_answer: false },
  {
    name: "education",
    type: "options",
    title: "What is the highest level of education you have completed?",
    options: [
      ["none", "No formal qualifications"],
      ["high_school", "High school"],
      ["vocational", "Vocational or community college"],
      ["undergraduate", "Undergraduate degree"],
      ["masters", "Master's degree"],
      ["doctorate", "Doctorate"],
    ],
  },
  {
    name: "employment",
    type: "options",
    title: "What is your employment status?",
    options: [
      ["full_time", "Full-time"],
      ["part_time", "Part-time"],
      ["unemployed", "Unemployed and looking for work"],
      ["not_in_paid_work", "Not in paid work (e.g. homemaker, retired, disabled)"],
      ["other", "Other"],
    ],
  },
  {
    name: "country",
    type: "list",
    title: "In which country do you live now?",
    options: [["GB", "United Kingdom"], ["US", "United States"]], // the most likely answers
    list: "countries",
    list_label: "Another country",
    list_prompt: "Select a country",
  },
];

const PROLIFIC_COMPLETION_CODE = "REPLACE_WITH_STUDY_CODE";
