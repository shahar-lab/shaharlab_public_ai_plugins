# Shahar-Lab Public AI Plugins

Claude Code plugins for behavioral research, from the
[Shahar-Lab](https://github.com/shahar-lab) at Tel Aviv University.

> **This is a beta (version 0.0.4).** It is an early release, shared so that people can try it
> and tell us what breaks. Skills, names and rules may change between versions. Check every
> analysis and pilot every experiment yourself before relying on it.

## Plugins

| Plugin | What it does |
|---|---|
| **[Behavioral Data Analysis](shaharlab-behavioral-data-analysis/)**<br>`shaharlab-behavioral-data-analysis` | Behavioral data analysis in R: preprocessing, Bayesian regression with brms, computational models, parameter recovery, figures and descriptives. Each analysis writes one HTML report. You make every scientific decision; nothing is built before you approve it. |
| **[Online Experiments Builder](shaharlab-jspsych/)**<br>`shaharlab-jspsych` | Online experiments in jsPsych: an interview, a blueprint you approve, code that is built and reviewed for Pavlovia and Prolific, demographic questions shown one per screen, and a draft of the method paragraph. |

## Install

You need [Claude Code](https://code.claude.com/docs). Once per machine, in any session:

```
/plugin marketplace add shahar-lab/shaharlab_public_ai_plugins
/plugin install shaharlab-behavioral-data-analysis@shaharlab-public
/plugin install shaharlab-jspsych@shaharlab-public
```

Install one or both; they work separately. Update later with
`/plugin marketplace update shaharlab-public`.

Shahar-Lab members who already use the lab's internal marketplace (`shaharlab`) should keep that
one and skip this: the plugins have the same names.

## Start

- **Analysis:** in your project folder, say *"Set up this project for Shahar-Lab."* Then follow the
  [quickstart](shaharlab-behavioral-data-analysis/docs/quickstart.md).
- **Experiment:** in an empty folder, say *"I want to build an online experiment."*

### Fewer permission prompts

Claude Code may ask before reading the plugins' own files. `project-setup` takes care of this in
an analysis project. In an experiment project, add this to `.claude/settings.json`:

```json
{
  "permissions": {
    "allow": [
      "Read(~/.claude/plugins/cache/shaharlab-public/**)",
      "Glob(~/.claude/plugins/cache/shaharlab-public/**)",
      "Grep(~/.claude/plugins/cache/shaharlab-public/**)"
    ]
  }
}
```

## Known limits in this beta

- Saving data on Pavlovia has not been tested with jsPsych 8. Run a full piloting session and
  check that the data file arrives before you collect data.
- The R examples were run on generated data. The model-fitting examples (brms, Stan) were not.

The changelogs have the details: [analysis](shaharlab-behavioral-data-analysis/CHANGELOG.md) ·
[experiments](shaharlab-jspsych/CHANGELOG.md).

## Feedback

Open an [issue](https://github.com/shahar-lab/shaharlab_public_ai_plugins/issues) with what you
asked for, what happened, and your Claude Code version (`claude --version`).

## License

[MIT](LICENSE)
