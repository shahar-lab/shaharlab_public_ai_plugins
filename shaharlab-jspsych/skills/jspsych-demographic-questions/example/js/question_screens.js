// Short factual questions, one per screen. Copied unchanged into every experiment.
// Settings (CONFIG), wording (QUESTION_TEXT) and the questions live in config.js.
const NO_ANSWER = "prefer_not_to_say"; // saved for "Prefer not to say" in every language
const OPEN_LIST = "open_list"; // the button that opens the drop-down; never saved

/* =====================================================================
   1. ONE GROUP OF QUESTIONS = ONE TRIAL
   One trial holds the whole group, so "Back" works. The answers wait in hidden
   fields, which the plugin collects, and are copied to one data column each.
   ===================================================================== */
function questionGroup({ phase, questions, first_number = 1, total = questions.length }) {
  return {
    type: jsPsychSurveyHtmlForm,
    html: `
      <div class="question-progress" aria-hidden="true"><div></div></div>
      <div class="question-screen"></div>
      ${questions.map((q) => `<input type="hidden" name="${q.name}">`).join("")}`,
    data: { phase },
    on_load: () => runQuestions(questions, first_number, total),
    on_finish: (data) => {
      questions.forEach((q) => {
        const answer = data.response[q.name];
        data[q.name] = q.type === "number" && answer !== NO_ANSWER ? Number(answer) : answer;
      });
    },
  };
}

/* =====================================================================
   2. ANSWERS OFFERED
   ===================================================================== */
const asPair = (option) => (Array.isArray(option) ? option : [option, option]); // [saved value, label]

function questionButtons(q) {
  const buttons = (q.options || []).map(asPair);
  if (q.type === "list") buttons.push([OPEN_LIST, q.list_label]);
  if (q.no_answer !== false) buttons.push([NO_ANSWER, QUESTION_TEXT.no_answer]);
  return buttons;
}

// The drop-down holds what the buttons do not.
function questionList(q) {
  if (q.type !== "list") return [];
  const onButtons = (q.options || []).map((o) => asPair(o)[0]);
  const all = q.list === "countries" ? countryList() : q.list.map(asPair);
  return [...all.filter(([value]) => !onButtons.includes(value)), ["other", QUESTION_TEXT.not_in_list]];
}

// ISO 3166 codes with names in the language of the page.
function countryList() {
  const codes = "AF AL DZ AD AO AG AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI KH CM CA CV CF TD CL CN CO KM CG CD CR CI HR CU CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HK HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KI KW KG LA LV LB LS LR LY LI LT LU MO MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM NA NR NP NL NZ NI NE NG KP MK NO OM PK PW PS PA PG PY PE PH PL PT PR QA RO RU RW KN LC VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA KR SS ES LK SD SR SE CH SY TW TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE GB US UY UZ VU VA VE VN YE ZM ZW".split(" ");
  const language = document.documentElement.lang || "en";
  const names = new Intl.DisplayNames([language], { type: "region" });
  return codes.map((code) => [code, names.of(code)]).sort((a, b) => a[1].localeCompare(b[1], language));
}

/* =====================================================================
   3. ONE QUESTION AT A TIME
   ===================================================================== */
function runQuestions(questions, firstNumber, total) {
  const form = document.getElementById("jspsych-survey-html-form");
  const screen = form.querySelector(".question-screen");
  const bar = form.querySelector(".question-progress div");
  let index = 0;
  let movingOn = false; // an answer was given and the next question is on its way
  let lastAnswerTime = -Infinity;

  const find = (selector) => screen.querySelector(selector);
  const isTyped = (q) => q.type === "number" || q.type === "text";

  function show(newIndex) {
    index = newIndex;
    movingOn = false;
    const q = questions[index];
    const saved = form.elements[q.name].value;
    const buttons = questionButtons(q);
    const list = questionList(q);
    const savedInList = list.some(([value]) => value === saved);
    const chosen = savedInList ? OPEN_LIST : saved;
    const number = firstNumber + index;

    bar.style.width = `${(number / total) * 100}%`;
    screen.dataset.name = q.name;
    screen.innerHTML = `
      <div class="question-count">${QUESTION_TEXT.count(number, total)}</div>
      <h1 id="question-title" tabindex="-1">${q.title}</h1>
      ${isTyped(q) ? `<input class="question-field" type="text" ${q.type === "number" ? 'inputmode="numeric"' : ""} maxlength="${q.max_length || 100}" autocomplete="off" aria-labelledby="question-title" aria-describedby="question-error">` : ""}
      <div class="question-choices">
        ${buttons.map(([value, label], i) => `
          <button type="button" class="question-choice" data-index="${i}" aria-pressed="${value === chosen}">
            ${isTyped(q) ? "" : `<span class="question-key" aria-hidden="true">${String.fromCharCode(65 + i)}</span>`}<span>${label}</span>
          </button>`).join("")}
      </div>
      ${list.length ? `
        <select class="question-field" aria-labelledby="question-title" aria-describedby="question-error" ${savedInList ? "" : "hidden"}>
          <option value="">${q.list_prompt}</option>
          ${list.map(([value, label]) => `<option value="${value}">${label}</option>`).join("")}
        </select>` : ""}
      <p class="question-error" id="question-error" role="alert" ${isTyped(q) || list.length ? "" : "hidden"}></p>
      <div class="question-nav">
        <button type="button" class="question-ok" ${isTyped(q) || savedInList ? "" : "hidden"}>${QUESTION_TEXT.ok}</button>
        <button type="button" class="question-back" ${index ? "" : "hidden"}>${QUESTION_TEXT.back}</button>
      </div>`;
    const field = find(".question-field");
    if (field && saved !== NO_ANSWER) field.value = isTyped(q) || savedInList ? saved : "";

    // Restarts the entrance animation.
    screen.classList.remove("question-enter", "question-pointer-moved");
    void screen.offsetWidth;
    screen.classList.add("question-enter");
    // Focus on the title makes a screen reader read the new question.
    (field && !field.hidden ? field : find("h1")).focus({ preventScroll: true });
  }

  // The second click or key press of a pair can arrive when the next question is
  // already on the screen, so it is ignored for a while after each answer.
  const isRepeat = () => movingOn || performance.now() - lastAnswerTime < CONFIG.QUESTION_REPEAT_GUARD_MS;

  function answer(value) {
    movingOn = true;
    lastAnswerTime = performance.now();
    form.elements[questions[index].name].value = value;
    // Long enough to see the choice.
    jsPsych.pluginAPI.setTimeout(() => {
      if (index + 1 < questions.length) show(index + 1);
      else form.requestSubmit();
    }, CONFIG.QUESTION_ADVANCE_MS);
  }

  function choose(button) {
    if (isRepeat()) return;
    screen.querySelectorAll(".question-choice").forEach((b) => b.setAttribute("aria-pressed", b === button));
    clearError();
    const [value] = questionButtons(questions[index])[button.dataset.index];
    if (value !== OPEN_LIST) return answer(value);
    find("select").hidden = false;
    find(".question-ok").hidden = false;
    find("select").focus();
  }

  function submitField() {
    if (isRepeat()) return;
    const q = questions[index];
    const value = find(".question-field").value.trim();
    let error = "";
    if (q.type === "number") {
      const valid = /^\d+$/.test(value) && Number(value) >= q.min && Number(value) <= q.max;
      if (!valid) error = QUESTION_TEXT.number_error(q.min, q.max);
    } else if (value === "") {
      error = q.type === "list" ? QUESTION_TEXT.list_error : QUESTION_TEXT.text_error;
    }
    if (!error) return answer(value);
    find(".question-error").textContent = error;
    find(".question-field").setAttribute("aria-invalid", "true");
    find(".question-field").focus();
  }

  function clearError() {
    find(".question-error").textContent = "";
    find(".question-field")?.removeAttribute("aria-invalid");
  }

  screen.addEventListener("click", (e) => {
    const button = e.target.closest("button");
    if (!button) return;
    if (button.matches(".question-back")) { if (!movingOn) show(index - 1); return; }
    // detail counts the clicks of a double click, also when Windows is set to a slow one.
    if (e.detail > 1) return;
    if (button.matches(".question-choice")) choose(button);
    else submitField();
  });

  screen.addEventListener("input", () => {
    clearError();
    if (isTyped(questions[index])) screen.querySelectorAll(".question-choice").forEach((b) => b.setAttribute("aria-pressed", false));
  });

  // The pointer rests on the last choice. Options react to it only after it really
  // moves, so nothing on the next question looks chosen already.
  screen.addEventListener("mousemove", (e) => {
    if (e.movementX || e.movementY) screen.classList.add("question-pointer-moved");
  });

  function onKey(e) {
    if (!form.isConnected) return document.removeEventListener("keydown", onKey);
    if (e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
    const field = find(".question-field");
    if (field && e.target === field) {
      if (e.key !== "Enter") return;
      // Enter in an open drop-down picks a country. It continues only when closed.
      if (field.matches("select") && (!CSS.supports("selector(:open)") || field.matches(":open"))) return;
      e.preventDefault();
      return submitField();
    }
    // A Hebrew or Arabic layout sends its own letters, so the key's position is used there.
    const letter = /^[a-z]$/i.test(e.key) ? e.key : /^Key[A-Z]$/.test(e.code) ? e.code[3] : "";
    const button = letter && !isTyped(questions[index]) && screen.querySelectorAll(".question-choice")[letter.toUpperCase().charCodeAt(0) - 65];
    if (button) { e.preventDefault(); choose(button); }
  }
  document.addEventListener("keydown", onKey);
  bar.style.width = `${((firstNumber - 1) / total) * 100}%`;
  void bar.offsetWidth; // so the line grows from the previous question
  show(0);
}
