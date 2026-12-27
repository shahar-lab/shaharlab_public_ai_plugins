---
name: figures
description: Builds any figure to Shahar-Lab standards — scatter plots, posterior plots, dot histograms — with Shahar-Lab's colour palettes, export rules and panel tagging. Use whenever a job produces a plot, whatever kind of job it is: regression, descriptives, parameter recovery, preprocessing or simulation.
---

# Figures

**Read this for its craft and its questions.** How much approval the work needs is decided by
`CLAUDE.md` section 5: a change the researcher has already specified exactly is made directly, a
change to a reserved value is confirmed in a line first, and a new job-folder goes through `malka`.

This skill owns **how a Shahar-Lab figure is made**. The job that needs the figure owns **what is
on it**. That split is why one figure skill serves regression, descriptives and recovery
alike: a recovery scatter and a correlation scatter are the same craft with different
content, so they are two cases in one file rather than two skills.

Read the shared rules below, then the one reference for the geometry you are drawing.

| You are drawing | Read |
|---|---|
| two measures against each other — observed vs predicted, true vs recovered, test vs retest, any correlation | `references/scatter.md` |
| where a fitted parameter's credible values lie — a posterior, a credible interval, an effect estimate | `references/posterior.md` |
| the distribution of one variable, every observation visible | `references/dot-histogram.md` |
| something else | build it from the shared rules below and say so at handback |

Colour values are in `references/palettes.md`. Read it before writing any colour.

---

## The shared rules

Every Shahar-Lab figure follows these, whatever the geometry.

**Theme.** `theme_minimal(base_size = 13)`, with `panel.grid.minor = element_blank()`.
A posterior plot removes gridlines entirely.

**Colour.** Use it only where it carries meaning, and only from Shahar-Lab palettes.

| Figure | Colour |
|---|---|
| single posterior | no — `fill = "gray80"`, unless the researcher asks |
| several posteriors | yes — one palette colour each, `alpha = 0.50` |
| scatter | yes — one point colour, one line colour, from one pair |
| dot histogram, ungrouped | no — `fill = "gray50"`, `colour = "gray30"` |
| dot histogram, grouped | yes — palette, with alpha and slight jitter for overlap |
| multi-panel composite | inherited from the panels |

**Export.** Every figure saves as **both PDF and PNG**, same basename, 300 dpi on the PNG, white
background. The default size is 10 × 8 inches. The basename carries the two-digit prefix of the
script that writes it.

In `analysis/` and `simulation/`, `save_figure()` does this and the figure goes on a page of the
Output Report: load the `jobfolder-output-report` skill, which also covers an older job-folder that
has no report yet. The examples in `references/` end at `save_figure()`; add the page's
`save_page()` call after it.

```r
save_figure(p, "04_posterior_effect", width = 10, height = 4)
```

In `preprocessing/`, call `ggsave()` once for each format and save to `output_dir`. In `takeaways/`, save where the researcher asked.

Change width or height only when the researcher asks, or when a geometry states its own
canvas. A posterior does: each of its panels is a third as high as it is wide, because height there
carries no information, and `references/posterior.md` gives the canvas for any number of panels.

After exporting, open the PDF: it is a vector file, so it zooms without artefacts, and every
label on it is readable at manuscript size (10–12 pt).

**Panels.** Two or more panels are assembled with `patchwork` and tagged A, B, C. One panel
is never tagged.

```r
p_final <- (p1 | p2) / p3 +
  plot_annotation(tag_levels = "A") &
  theme(plot.tag = element_text(face = "bold", size = 14))
```

A plain `facet_wrap()` figure needs no tags unless it is combined with other plots.

**Labels.** `labs(x = ..., y = ...)`. Add a title, subtitle or caption only on request.

**Preconditions.** `main.R` loads `ggplot2` and whatever the
geometry needs. The plotting script reads its data back from `artifacts_dir` at the top.
Keep it to 50–80 lines, one figure per script.

---

## Ask before writing

Every figure:

- Which variables or parameters go on it?
- One figure, or panels of one composite?
- Is there a grouping variable, and should it be coloured?

Then add the geometry's own questions, from its reference file.

If the job needs a figure and no geometry here fits, say which one you built it closest to
and flag it at handback.
