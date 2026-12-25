// Browser test of the demographic question screens, in the installed Chrome.
// Run it from a folder where `npm install playwright-core` was done:
//   node <plugin>/skills/jspsych-demographic-questions/tests/run.mjs [--only <text>] [--shots <folder>]
// Every test opens ../example in its own window; all tests run at the same time.
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { readFile } from "node:fs/promises";
import http from "node:http";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const { chromium } = createRequire(path.join(process.cwd(), "here.js"))("playwright-core");
const EXAMPLE = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "example");
const flag = (name) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : null);
const only = flag("--only");
const shots = flag("--shots");
if (shots) mkdirSync(shots, { recursive: true });

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };
const server = http.createServer(async (request, response) => {
  const file = path.join(EXAMPLE, request.url === "/" ? "index.html" : request.url.split("?")[0]);
  try {
    const body = await readFile(file);
    response.writeHead(200, { "content-type": TYPES[path.extname(file)] }).end(body);
  } catch { response.writeHead(404).end(); } // the Pavlovia bridge, as in every local run
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const browser = await chromium.launch({ channel: "chrome" });

/* Helpers ------------------------------------------------------------- */
const READING_MS = 600; // longer than the guard against double clicks

async function open({ width = 1366, height = 680, files = {}, ...options } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, ...options });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  page.errors = [];
  page.on("pageerror", (e) => page.errors.push(e.message));
  for (const [file, body] of Object.entries(files)) {
    await page.route(`**/${file}`, (route) => route.fulfill({ contentType: "text/javascript", body }));
  }
  page.csv = page.waitForEvent("download", { timeout: 50000 }).then(async (d) => parseCsv(await readFile(await d.path(), "utf8")));
  page.csv.catch(() => {}); // most tests stop before the end
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  return page;
}
const at = (page, name) => page.locator(`.question-screen[data-name="${name}"]`).waitFor();
const current = (page) => page.locator(".question-screen").getAttribute("data-name");
const choice = (page, label) => page.locator(".question-choice", { hasText: label });
const pressed = (page) => page.locator('.question-choice[aria-pressed="true"]').allInnerTexts();
const button = (page, name) => page.getByRole("button", { name, exact: true });
const read = (page) => page.waitForTimeout(READING_MS);

async function answerAge(page, age = "41") {
  await at(page, "age");
  await page.locator(".question-field").fill(age);
  await page.keyboard.press("Enter");
  await at(page, "education");
  await read(page);
}
async function pick(page, label, next) {
  await choice(page, label).click();
  if (next) { await at(page, next); await read(page); }
}
function parseCsv(text) {
  const rows = [[]];
  for (const [, quoted, plain, end] of text.matchAll(/(?:"((?:[^"]|"")*)"|([^,\r\n]*))(,|\r?\n|$)/g)) {
    rows.at(-1).push(quoted === undefined ? plain : quoted.replaceAll('""', '"'));
    if (end !== ",") rows.push([]);
  }
  const [header, ...body] = rows.filter((r) => r.length > 1);
  return body.map((r) => Object.fromEntries(header.map((h, i) => [h, r[i]])));
}

/* Tests --------------------------------------------------------------- */
const tests = {
  async "click: all answers are in the final data"() {
    const page = await open();
    await at(page, "age");
    await page.locator(".question-field").fill("41");
    await button(page, "OK").click();
    await at(page, "education"); await read(page);
    await pick(page, "Master's degree", "employment");
    await pick(page, "Prefer not to say", "country");
    await pick(page, "Another country");
    await page.locator("select").selectOption("FR");
    await button(page, "OK").click();
    const rows = (await page.csv).filter((r) => r.phase === "demographics");
    assert.equal(rows.length, 1, "one group is one trial");
    const [row] = rows;
    assert.deepEqual([row.age, row.education, row.employment, row.country], ["41", "masters", "prefer_not_to_say", "FR"]);
    assert.deepEqual(JSON.parse(row.response), { age: "41", education: "masters", employment: "prefer_not_to_say", country: "FR" });
    assert.ok(Number(row.rt) > 3 * READING_MS, "rt covers the whole group");
    assert.ok(row.participant_id && row.timestamp, "the template's shared columns are there");
    assert.deepEqual(page.errors, []);
  },

  async "keyboard: letters, Enter, Tab and a visible focus"() {
    const page = await open();
    await at(page, "age");
    await page.keyboard.type("30"); // the field has the focus already
    await page.keyboard.press("Enter");
    await at(page, "education"); await read(page);
    assert.equal(await page.evaluate(() => document.activeElement.id), "question-title");
    await page.keyboard.press("Tab");
    assert.equal(await page.evaluate(() => document.activeElement.dataset.index), "0", "Tab goes to the first option");
    assert.notEqual(await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle), "none");
    if (shots) await page.screenshot({ path: path.join(shots, "focus.png") });
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await at(page, "employment"); await read(page);
    // A Hebrew layout: the C key sends another letter.
    await page.evaluate(() => document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: "ב", code: "KeyC", bubbles: true })));
    await at(page, "country"); await read(page);
    await page.keyboard.press("z"); // no such option
    await page.keyboard.press("Control+a"); // a shortcut is not an answer
    await read(page);
    assert.deepEqual(await pressed(page), []);
    await page.keyboard.press("B");
    const [row] = await page.csv;
    assert.deepEqual([row.age, row.education, row.employment, row.country], ["30", "high_school", "unemployed", "US"]);
    assert.deepEqual(page.errors, []);
  },

  async "Back shows the earlier answers, and a changed answer is the one saved"() {
    const page = await open();
    await at(page, "age");
    assert.ok(!(await page.locator(".question-back").isVisible()), "no Back on the first question");
    await answerAge(page, "52");
    await pick(page, "Doctorate", "employment");
    await pick(page, "Part-time", "country");
    await page.locator(".question-back").click(); await at(page, "employment");
    assert.match((await pressed(page)).join(), /Part-time/);
    await page.locator(".question-back").click(); await at(page, "education");
    assert.match((await pressed(page)).join(), /Doctorate/);
    await page.locator(".question-back").click(); await at(page, "age");
    assert.equal(await page.locator(".question-field").inputValue(), "52");
    await read(page);
    await answerAge(page, "53");
    await pick(page, "High school", "employment");
    await pick(page, "Part-time", "country");
    await pick(page, "United Kingdom");
    const [row] = await page.csv;
    assert.deepEqual([row.age, row.education, row.employment, row.country], ["53", "high_school", "part_time", "GB"]);
  },

  async "invalid age: a message that goes away when the answer is corrected"() {
    const page = await open();
    await at(page, "age");
    assert.equal(await page.locator(".question-field").evaluate((f) => getComputedStyle(f).fontSize), "28px", "our size wins over jsPsych's");
    const error = page.locator(".question-error");
    for (const wrong of ["", "17", "100", "4e1", "18.5", "-20", "abc"]) {
      await page.locator(".question-field").fill(wrong);
      await (wrong === "17" ? button(page, "OK").click() : page.keyboard.press("Enter"));
      assert.match(await error.innerText(), /between 18 and 99/, `"${wrong}" is refused`);
      if (shots && wrong === "17") await page.screenshot({ path: path.join(shots, "error.png") });
      await page.locator(".question-field").fill("4");
      assert.equal(await error.innerText(), "", "the message goes away");
    }
    await page.waitForTimeout(500);
    assert.equal(await current(page), "age");
    assert.equal(await page.locator(".question-choice").count(), 0, "age has no Prefer not to say");
    await answerAge(page, " 041 ");
    assert.equal(await page.locator('[name="age"]').inputValue(), "041");
  },

  async "a double click answers one question only"() {
    const page = await open();
    await answerAge(page);
    // Windows can be set to a slower double click than our own guard: 800 ms.
    for (const gap of [40, 200, 320, 420, 480, 800]) {
      const box = await choice(page, "High school").boundingBox();
      await page.mouse.move(box.x + 30, box.y + 15);
      await page.mouse.down({ clickCount: 1 }); await page.mouse.up({ clickCount: 1 });
      await page.waitForTimeout(gap);
      await page.mouse.down({ clickCount: 2 }); await page.mouse.up({ clickCount: 2 });
      await page.waitForTimeout(700);
      assert.equal(await current(page), "employment", `${gap} ms between the clicks`);
      assert.deepEqual(await pressed(page), []);
      await page.locator(".question-back").click(); await at(page, "education"); await read(page);
    }
  },

  async "a double key press answers one question only"() {
    const page = await open();
    await answerAge(page);
    for (const gap of [40, 200, 320, 420]) {
      await page.keyboard.press("b"); await page.waitForTimeout(gap); await page.keyboard.press("b");
      await page.waitForTimeout(700);
      assert.equal(await current(page), "employment", `${gap} ms between the key presses`);
      await page.locator(".question-back").click(); await at(page, "education"); await read(page);
    }
  },

  async "country list: opens on request, needs a choice, and is remembered"() {
    const page = await open();
    await answerAge(page);
    await pick(page, "Doctorate", "employment");
    await pick(page, "Full-time", "country");
    assert.ok(!(await page.locator("select").isVisible()));
    await page.keyboard.press("c");
    await page.locator("select").waitFor();
    const labels = await page.locator("select option").allInnerTexts();
    assert.ok(labels.length > 190 && labels.includes("Israel"));
    assert.ok(!labels.includes("United Kingdom"), "countries with a button are not repeated");
    assert.deepEqual([labels[0], labels.at(-1)], ["Select a country", "Not in this list"]);
    await button(page, "OK").click();
    assert.match(await page.locator(".question-error").innerText(), /select/i);
    // In an open list, Enter picks the country and does not leave the question. Chrome
    // ensures this by itself; the check in question_screens.js is for other browsers.
    await page.locator("select").selectOption("FR");
    assert.equal(await page.locator(".question-error").innerText(), "");
    await page.locator("select").focus();
    await page.keyboard.press("Alt+ArrowDown");
    if (await page.evaluate(() => document.querySelector("select").matches(":open"))) {
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("Enter");
      await page.waitForTimeout(500);
      assert.equal(await current(page), "country");
    } else console.log("  note: the drop-down did not open in this browser, so Enter in an open list was not tested");
    await page.locator("select").selectOption("DE");
    if (shots) await page.screenshot({ path: path.join(shots, "country_list.png") });
    await page.locator(".question-back").click(); await at(page, "employment"); await read(page);
    await pick(page, "Full-time", "country");
    assert.deepEqual(await pressed(page), [], "an answer without OK is not kept");
    await pick(page, "Another country");
    await page.locator("select").selectOption("DE");
    await page.keyboard.press("Enter"); // the closed list has the focus
    const [row] = await page.csv;
    assert.equal(row.country, "DE");
  },

  async "layout: same place, no scrolling, nothing looks chosen"() {
    const page = await open();
    const places = new Set();
    for (const [name, label] of [["age"], ["education", "Doctorate"], ["employment", "Not in paid work"], ["country", "Another country"]]) {
      await at(page, name); await read(page);
      const look = () => page.locator(".question-choice").evaluateAll((all) => all.map((b) => getComputedStyle(b).backgroundColor));
      assert.ok(new Set(await look()).size <= 1, `${name}: an option looks highlighted under the resting pointer`);
      if (label === "Another country") { await choice(page, label).click(); await page.waitForTimeout(200); }
      for (const width of [900, 1366]) {
        await page.setViewportSize({ width, height: 680 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight && document.documentElement.scrollWidth <= innerWidth), `${name} scrolls at ${width}`);
        const { x, y } = await page.locator(".question-screen h1").boundingBox();
        places.add(`${width}: ${Math.round(x)}, ${Math.round(y)}`);
      }
      if (shots) await page.screenshot({ path: path.join(shots, `${name}.png`) });
      if (name === "age") { await page.locator(".question-field").fill("41"); await page.keyboard.press("Enter"); }
      else if (name !== "country") {
        const box = await choice(page, label).boundingBox();
        await page.mouse.move(box.x + 10, box.y + 10); await page.mouse.move(box.x + 20, box.y + 12);
        await page.waitForTimeout(50);
        assert.equal(new Set(await look()).size, 2, "a moving pointer highlights the option");
        await page.mouse.down(); await page.mouse.up();
      }
    }
    assert.equal(places.size, 2, `one place per width: ${[...places].join(" | ")}`);
  },

  async "counter, progress line and the time a choice stays visible"() {
    const page = await open();
    await answerAge(page);
    assert.equal(await page.locator(".question-count").innerText(), "2 of 4");
    const line = await page.locator(".question-progress div").boundingBox();
    assert.deepEqual([Math.round(line.width), line.y], [683, 0]);
    const ms = await page.evaluate(() => new Promise((resolve) => {
      const screen = document.querySelector(".question-screen");
      const start = performance.now();
      new MutationObserver(() => { if (screen.dataset.name === "employment") resolve(performance.now() - start); }).observe(screen, { attributes: true });
      screen.querySelector(".question-choice").click();
    }));
    assert.ok(ms >= 295 && ms < 450, `moved on after ${Math.round(ms)} ms`);
  },

  async "reduced motion: nothing is animated"() {
    const page = await open({ reducedMotion: "reduce" });
    await answerAge(page);
    assert.equal(await page.evaluate(() => document.getAnimations().length), 0);
    assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector(".question-screen h1")).animationName), "none");
    assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector(".question-progress div")).transitionDuration), "0s");
  },

  async "two groups: one counter, typed text, and an unfinished group leaves no answers"() {
    const page = await open({ files: { "js/demographics.js": `
      const HEALTH = [
        { name: "sleep_hours", type: "number", title: "How many hours did you sleep last night?", min: 0, max: 24 },
        { name: "medication", type: "text", title: "Which medication do you take?" },
      ];
      timeline.push(
        questionGroup({ phase: "demographics", questions: DEMOGRAPHIC_QUESTIONS.slice(0, 2), first_number: 1, total: 4 }),
        questionGroup({ phase: "health", questions: HEALTH, first_number: 3, total: 4 }));` } });
    await answerAge(page);
    await pick(page, "Doctorate", "sleep_hours");
    assert.equal(await page.locator(".question-count").innerText(), "3 of 4");
    assert.ok(!(await page.locator(".question-back").isVisible()), "Back stays inside its group");
    await pick(page, "Prefer not to say", "medication");
    await page.keyboard.press("Enter");
    assert.match(await page.locator(".question-error").innerText(), /type an answer/);
    const saved = JSON.parse(await page.evaluate(() => jsPsych.data.get().json()));
    assert.deepEqual(saved.map((r) => r.phase), ["demographics"], "the unfinished group has no row yet");
    await page.locator(".question-back").click(); await at(page, "sleep_hours"); await read(page);
    assert.match((await pressed(page)).join(), /Prefer not to say/);
    assert.equal(await page.locator(".question-field").inputValue(), "");
    await page.locator(".question-field").fill("0");
    assert.deepEqual(await pressed(page), []);
    await page.keyboard.press("Enter");
    await at(page, "medication"); await read(page);
    const typed = `"none", <b>a</b>`;
    await page.keyboard.type(typed);
    await page.keyboard.press("Enter");
    const rows = await page.csv;
    assert.deepEqual([rows[1].phase, rows[1].sleep_hours, rows[1].medication], ["health", "0", typed]);
    assert.deepEqual(page.errors, []);
  },
};

const results = await Promise.all(Object.entries(tests).filter(([name]) => !only || name.includes(only)).map(async ([name, test]) => {
  try { await test(); return [name, null]; } catch (e) { return [name, e]; }
}));
for (const [name, error] of results) console.log(error ? `FAIL  ${name}\n      ${error.message.split("\n").slice(0, 6).join("\n      ")}` : `ok    ${name}`);
await browser.close();
server.close();
const failed = results.filter(([, error]) => error).length;
console.log(`${results.length - failed} of ${results.length} passed`);
process.exit(failed ? 1 : 0);
