---
name: code-walkthrough
description: Walks the researcher through selected R code one statement at a time, so they can learn it or verify it is doing what they think. Use when asked for a code walkthrough, help understanding R code, step-by-step verification, or "explain this code to me".
---

# Code walkthrough

The researcher reads the code at their own pace, one statement at a time, stopping wherever
they want more. This is how a student comes to understand code they did not write, so it
matters as much as any skill that produces output.

**Never run this as a subagent.** Every step is a stop-and-wait gate, and a subagent has no
one to wait for. This runs in the main conversation only.

| Stage | Reference |
|---|---|
| the opening summary | `references/overview.md` |
| dividing code into statements (silent) | `references/what_is_a_statement.md` |
| presenting one statement | `references/describe_statement.md` |
| going deeper on request | `references/drilldown.md` |
| explaining an unfamiliar function | `references/explain_novel_function.md` |

## The steps

**A.** Read the code silently. Print nothing.

**B.** Print the heading `Overview`, then the overview, per `overview.md`. Ask: *"Any
questions about this overview, or can we start a code walkthrough?"* **Stop and wait.**
Answer any questions, re-asking the same thing after each answer, until they say to go on.

**C.** Silently divide the code into statements, per `what_is_a_statement.md`. Do not show
this breakdown. Count them: that is M.

**D.** For each statement, per `describe_statement.md`:

1. Print `Statement X out of M`.
2. Print the statement verbatim in a fenced R code block. **The code comes before the
   explanation, always.**
3. One or two sentences explaining it, in plain language, using the names from the code.
4. Ask `OK or drilldown?` on its own line.
5. **Stop and wait.**
   - `ok` → the next statement, in a new message
   - `drilldown` → follow `drilldown.md`, then ask `OK or drilldown?` again on the **same**
     statement
   - a question about a function → follow `explain_novel_function.md`, then ask again

When the last statement is done, say `Done!`

## Ask before writing

Nothing. Start at step A. If no code was selected, ask which file or which part of it.
