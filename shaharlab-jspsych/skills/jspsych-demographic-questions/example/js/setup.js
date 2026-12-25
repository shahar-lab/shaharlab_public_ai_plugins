// initJsPsych options -- index.html keeps the CALL, this file keeps the config.
const JSPSYCH_INIT_OPTIONS = {
  on_trial_finish: function (data) {
    data.timestamp = new Date().toISOString();
  },
};

// Called once, right after initJsPsych(). Returns the per-run identifiers.
function setupExperimentEnvironment(jsPsych) {
  const participantId = jsPsych.randomization.randomID(8);
  const sessionId = jsPsych.randomization.randomID(8);

  const urlParams = new URLSearchParams(window.location.search);
  const sharedProperties = {
    participant_id: participantId,
    session: sessionId,
    prolific_pid: urlParams.get("PROLIFIC_PID") || "",
    screen_w: window.screen.width,
    screen_h: window.screen.height,
  };
  jsPsych.data.addProperties(sharedProperties);

  return { participantId, sessionId };
}

// Defines the environment nodes; index.html decides which to push.
function buildEnvironmentNodes(jsPsych, participantId, localDev) {
  let pavloviaInit = null;
  let pavloviaFinish = null;

  if (!localDev) {
    // jsPsychPavlovia exists only after Pavlovia injects its bridge --
    // never construct these nodes under localDev.
    pavloviaInit = { type: jsPsychPavlovia, command: "init" };
    pavloviaFinish = {
      type: jsPsychPavlovia,
      command: "finish",
      participantId: participantId,
      on_finish: function () {
        window.location =
          "https://app.prolific.com/submissions/complete?cc=" + PROLIFIC_COMPLETION_CODE;
      },
    };
  }

  const localSaveTrial = {
    type: jsPsychHtmlKeyboardResponse,
    choices: "NO_KEYS",
    trial_duration: 3000,
    stimulus: "<p>Local test complete. Check your Downloads folder for the CSV.</p>",
    on_load: function () {
      jsPsych.data.get().localSave("csv", "experiment_local.csv");
    },
  };

  return { pavloviaInit, pavloviaFinish, localSaveTrial };
}
