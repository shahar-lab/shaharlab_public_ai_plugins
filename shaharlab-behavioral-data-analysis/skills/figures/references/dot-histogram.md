# Dot histogram

The distribution of one continuous variable as individual observations, not as bars or a
smoothed density. Built with **ggdist**'s `geom_dots()`, each dot one observation stacked in
its bin. The stacking is what shows the scatter directly.

Use it for sample distributions of a few hundred observations — questionnaire scores,
per-participant summary measures, drawn true parameters in a recovery study.

## The rules

- **Geom** — `geom_dots(layout = "bin", binwidth = NA)`. `binwidth = NA` auto-fits the tallest
  stack; pass a width only when the specification states one.
- **X-axis range** — the variable's **theoretical** range when it has one; otherwise the
  observed range widened 10% each end.

  A dot histogram answers where the data sits within what was *possible*. Ratings clustered
  at 4 and 5 mean one thing on a 1–7 scale and another on a 1–100 one. A theoretical range is
  any bound the variable's definition carries: a scale's endpoints, a proportion's `[0, 1]`,
  a reaction time's floor at 0.

  ```r
  r          <- range(df$x)
  full_range <- c(r[1] - 0.10 * diff(r), r[2] + 0.10 * diff(r))
  coord_cartesian(xlim = full_range, clip = "off")
  ```

- **X ticks** — multiples of 0.05 at the finest, 5 to 10 marks, and include zero whenever it
  falls in range.
- **Y-axis** — counts, drawn by ggdist's own count axis:
  `subguide = subguide_count(title = "Count", label_side = "outside", ...)` inside
  `geom_dots()`. Blank the ordinary y-axis title and text, and widen the left margin to make
  room for it.

  `geom_dots()` decides the dot size when the figure is drawn, so the number of dots a height
  stands for is known only then. The count axis is drawn at the same moment and always matches
  the dots; count labels computed beforehand do not. It needs ggdist 3.3.0 or later.

- **Shape** — x and y roughly the same physical length. The y-axis may be shorter than the
  x-axis; it must never be longer.
- **Colour** — ungrouped: `fill = "gray50"`, `colour = "gray30"`. Grouped: palette colours
  with a light alpha, plus a little jitter so overlapping dots stay distinguishable.
- **Theoretical overlay** — only when the researcher asks. Its density scale is often far
  smaller or larger than the dots' panel scale, so the curve is invisible unless rescaled to
  the dots' y-range. Rescale it.

## Example — one continuous variable on a 1–7 scale

```r
# reads: artifacts/per_participant.rds · writes: output/03_anxiety_distribution.{pdf,png}

#### PLOT ANXIETY SCORE DISTRIBUTION ####

df <- readRDS(file.path(artifacts_dir, "per_participant.rds"))   # ? x ? (one row per participant)

# X-axis: the full plausible range, with 5-10 ticks on a 0.05 grid
full_range <- c(1, 7)
steps      <- c(0.05, 0.10, 0.20, 0.25, 0.50, 1, 2, 5, 10)
n          <- diff(full_range) / steps + 1
hit        <- steps[n >= 5 & n <= 10]
tick_step  <- if (length(hit)) hit[1] else steps[which.min(abs(n - 7))]
from       <- ceiling(full_range[1] / tick_step) * tick_step
to         <- floor(full_range[2]   / tick_step) * tick_step
axis_breaks <- round(seq(from, to, by = tick_step) / 0.05) * 0.05
if (full_range[1] <= 0 && full_range[2] >= 0) {
  axis_breaks <- sort(unique(c(0, axis_breaks)))
}

p <- ggplot(df, aes(x = anxiety)) +
  geom_dots(
    layout = "bin", binwidth = NA, fill = "gray50", colour = "gray30",
    subguide = subguide_count(title = "Count", label_side = "outside",
                              breaks = scales::breaks_pretty(n = 4))
  ) +
  scale_x_continuous(breaks = axis_breaks) +
  coord_cartesian(xlim = full_range, clip = "off") +
  theme_minimal(base_size = 13) +
  theme(
    panel.grid.minor = element_blank(), panel.grid.major.y = element_blank(),
    axis.title.y = element_blank(), axis.text.y = element_blank(),
    plot.margin  = margin(10, 10, 10, 50)
  ) +
  labs(x = "Anxiety score")

plot_name <- "03_anxiety_distribution"
ggsave(file.path(output_dir, paste0(plot_name, ".pdf")), plot = p, width = 10, height = 8, bg = "white")
ggsave(file.path(output_dir, paste0(plot_name, ".png")), plot = p, width = 10, height = 8, dpi = 300, bg = "white")
```

## Ask before writing

- Which column?
- Does the variable have a theoretical range, and what is it?
- Grouped, or the whole sample together?
- Overlay a theoretical distribution? (default: no)
