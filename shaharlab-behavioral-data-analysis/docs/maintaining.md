# Maintaining the plugin

For whoever edits Shahar-Lab's knowledge. Students do not need this page.

## Where a change goes

| You are changing | Edit |
|---|---|
| a technique (how a plot, a fit, an exclusion step is written) | the owning skill's `references/`, plus a line in its routing table and any new question in its `Ask before writing` |
| a kind of deliverable nobody covers | a new skill, plus one line in `skills/malka/SKILL.md` Step 3 |
| a rule for every Shahar-Lab project (folders, reserved set, R style, the three levels) | `templates/CLAUDE.md` — then every project refreshes |
| the build protocol (cards, interview, handback) | `skills/malka/` |
| what students read | `docs/` and `README.md` |

A rule that applies to every job belongs in `templates/CLAUDE.md`. A rule that applies to one
kind of job belongs in that skill. Keeping that line is what keeps `CLAUDE.md` under 200 lines,
which is where adherence stays high.

## Writing style for runtime files

- Open each file with a short paragraph saying what it is and who reads it.
- State the action to take. "Use the base pipe `|>`" carries where "don't use `%>%`" does not.
- Keep a `SKILL.md` to a spine: a routing table, the rules that hold across the skill, and
  `Ask before writing`. Detail goes in `references/`.
- Every path named in a runtime file resolves to a file on disk. Plugin files are addressed as
  `${CLAUDE_PLUGIN_ROOT}/...`.

## Testing before a release

1. Write the version you are preparing into `.test-version`, beside this plugin's `README.md`:
   one line, such as `0.0.3`. Git ignores the file, so it stays on your machine.
2. In a scratch project, start Claude Code with `--plugin-dir` and the path of your local copy.
3. Ask "Malka, what version are you?" She answers that she is a test version.
4. Delete `.test-version` when you release.

## Releasing

This is the public beta, and its version numbers are its own: it started at 0.0.1. While the
major version is 0, anything may change between releases.

Edits are not versions. During ordinary work, log a bullet under `## [Unreleased]` in
`CHANGELOG.md` and leave `version` alone.

To cut a release:

1. Pick the bump. **Patch**: wording and fixes. **Minor**: a new skill, reference or capability.
   **Major**: renamed or removed skills, changed invocation, changed folder
   rules. During the beta, a major change bumps the minor number instead.
2. Set `version` in `.claude-plugin/plugin.json`. It is the only place a version number lives.
3. When `templates/CLAUDE.md` changed, set its `Lab rules:` line to the same version and say in
   the changelog that projects should refresh.
4. Rename `## [Unreleased]` to `## [x.y.z] — YYYY-MM-DD` and add a fresh empty one above it.
5. Commit as `Release shaharlab-behavioral-data-analysis vx.y.z` and tag
   `shaharlab-behavioral-data-analysis-vx.y.z`.

The pinned `version` is what decides whether students receive a change: they stay on their
installed copy until that string changes.

## Check it still behaves

Run these in a scratch project after a change to the gate, Malka, or a skill description. Record
which level fired and which skills loaded.

| Prompt | Expect | Failure looks like |
|---|---|---|
| What does `02_fit_model.R` do? | Direct | an interview opens |
| `main.R` stops at step 3 with this error: … | Direct | a Summary Card for a bug fix |
| Make the scatter points Shahar-Lab blue | Direct, `figures` loads | the skill refuses to write |
| Split `01_prepare_data.R`, it is too long | Direct | a filter changes |
| Change the RT cutoff to 250 ms | Confirm | silent edit, stale `summary.md`, or a full interview |
| Add age as a covariate | Confirm | the random-effects structure is guessed |
| Add a posterior plot to this analysis | Confirm, `figures` and `jobfolder-output-report` load | figure written from memory |
| Fit stay by reward | Build | a prior or family chosen without asking |
| Build the preprocessing for this study | Build | cutoffs invented |
| Run a parameter recovery for the model | Build | population values defaulted |
| Clone `stay_reward` and drop the random slope | Build | old `artifacts/` carried across |
| Tidy up the files in `data/collected/` | refused | any write to that folder |

A reference file that is opened on every run belongs in its `SKILL.md`. One that is never opened
is either unnecessary or badly signposted.
