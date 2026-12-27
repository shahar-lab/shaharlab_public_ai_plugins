# Posterior plot

Where a fitted parameter's credible values lie. Built with **ggdist**: `stat_slab()` for the
shape, `stat_pointinterval()` for the interval and median, as two separate layers.

Keeping them separate is what lets the interval vary while the slab's fill stays uniform. A
single `stat_halfeye()` couples them, and the credible interval then reads as a fill gradient
rather than as a line.

The x-axis is the whole figure: it carries the parameter's values. The y-axis carries nothing.

## The three x-axis cases

The reader judges a parameter against what it could have been, so the range is chosen before
looking at where the posterior happens to sit.

| The parameter is | X range |
|---|---|
| an **effect** — a difference, contrast, slope or interaction, where the question is "different from zero?" | symmetric about zero: `max_abs <- max(abs(range(draws)))`, `xlim = c(-max_abs, max_abs)` |
| **bounded** — a probability, a proportion, a learning rate in `[0, 1]` | the full bound |
| anything else | the draws' range widened 20% each end |

A symmetric range keeps zero visually centred, so the axis itself cannot exaggerate the
effect's direction. A bounded parameter shown across its whole bound says how much of the
possible space the posterior occupies.

## The rules

- **Panel shape** — every posterior panel is a third as high as it is wide, alone or in a
  composite: `theme(aspect.ratio = 1/3)`. Height here is an arbitrary scale; width is where the
  values are read.
- **Canvas** — 10 inches wide, overriding the 10 × 8 default. Stack the panels in one column at
  4 inches per row, so a single posterior is 10 × 4. From four panels on, use two columns at 2.5
  inches per row, with the annotation at `size = 2.6`.
- **Zero line** — on an effect posterior only:
  `geom_vline(xintercept = 0, linetype = "dashed", colour = "grey40", linewidth = 0.7)`.
- **Credible interval** — one interval at `.width = 0.90`.
- **Median** — the point from `stat_pointinterval()`, plus a thinner, lighter dashed line:
  `geom_vline(xintercept = median(draws), linetype = "dashed", colour = "grey65", linewidth = 0.4)`.
- **Annotation** — an effect posterior is labelled `[median = X.XX, pd = XX.XX%]`; anything
  else is labelled `[median = X.XX]`. Just inside the top of the panel, nudged right of the
  median line.
  *pd — the probability of direction — is the share of the posterior on the same side of zero
  as the median. It only means something when zero is a meaningful reference, so it stays off
  a condition mean or a raw parameter.*
- **Y-axis** — nothing: no line, ticks, text or title. The height is a normalised density on
  an arbitrary scale, and labelling it invites a comparison that carries no information.
- **Y limits** — `coord_cartesian(ylim = c(0, 1.3), clip = "off")`. `stat_slab()` normalises
  the slab to a height of 1; the remaining 0.3 is headroom for the annotation.
- **Baseline** — every distribution is drawn at `y = 0`, including when several are shown, so
  they share one axis rather than stacking into rows.
- **Slab fill** — one: `fill = "gray80"`. Several: palette colours at `alpha = 0.50`. The fill
  is uniform within a distribution and never varies by interval width.
- **Theme** — `theme_minimal(base_size = 13)` with `panel.grid = element_blank()` — no
  gridlines — and `axis.line.x = element_line(colour = "grey30")`.
- **Legend** — whenever several distributions are drawn, inside the panel's top right.

## Example — one effect posterior

```r
# reads: artifacts/draws_effect.rds · writes: output/figures/04_posterior_effect.{pdf,png}

#### PLOT POSTERIOR EFFECT ####

df      <- data.frame(theta = draws)   # ? x 1 (one row per posterior draw)
med_val <- median(draws)
pd_val  <- max(mean(draws > 0), mean(draws < 0)) * 100
max_abs <- max(abs(range(draws)))

p <- ggplot(df, aes(x = theta, y = 0)) +
  stat_slab(fill = "gray80") +
  stat_pointinterval(.width = 0.90, point_size = 3) +
  geom_vline(xintercept = 0,       linetype = "dashed", colour = "grey40", linewidth = 0.7) +
  geom_vline(xintercept = med_val, linetype = "dashed", colour = "grey65", linewidth = 0.4) +
  annotate("text", x = med_val, y = Inf,
           label = sprintf("[median = %.2f, pd = %.2f%%]", med_val, pd_val),
           hjust = -0.05, vjust = 1.4, size = 3.2, colour = "grey40") +
  theme_minimal(base_size = 13) +
  theme(
    aspect.ratio = 1/3,
    panel.grid   = element_blank(),
    axis.title.y = element_blank(), axis.text.y  = element_blank(),
    axis.ticks.y = element_blank(), axis.line.y  = element_blank(),
    axis.line.x  = element_line(colour = "grey30")
  ) +
  labs(x = "Effect size") +
  coord_cartesian(xlim = c(-max_abs, max_abs), ylim = c(0, 1.3), clip = "off")

save_figure(p, "04_posterior_effect", width = 10, height = 4)
```

## Example — several posteriors on one axis

The differences from Example 1: `fill`/`colour` mapped to the group, `alpha = 0.50`, a named
palette, per-group medians and labels computed in a summary frame, and a legend.

```r
# df carries one row per draw, with columns theta and group

pal <- c("Group A" = "#4477AA", "Group B" = "#EE6677")

group_stats <- df |>
  group_by(group) |>
  summarise(med = median(theta),
            pd  = max(mean(theta > 0), mean(theta < 0)) * 100,
            .groups = "drop") |>
  mutate(label = sprintf("%s: [median = %.2f, pd = %.2f%%]", group, med, pd))
# group_stats: 2 x 4 (one row per group)

max_abs <- max(abs(range(df$theta)))

p <- ggplot(df, aes(x = theta, y = 0, fill = group, colour = group)) +
  stat_slab(alpha = 0.50) +
  stat_pointinterval(.width = 0.90, point_size = 3) +
  geom_vline(xintercept = 0, linetype = "dashed", colour = "grey40", linewidth = 0.7) +
  geom_vline(data = group_stats, aes(xintercept = med, colour = group),
             linetype = "dashed", linewidth = 0.4, show.legend = FALSE) +
  geom_text(data = group_stats, aes(x = med, y = Inf, label = label, colour = group),
            hjust = -0.05, vjust = seq(1.4, by = 1.4, length.out = nrow(group_stats)),
            size = 3.2, show.legend = FALSE) +
  scale_fill_manual(values = pal, guide = guide_legend(override.aes = list(alpha = 0.7))) +
  scale_colour_manual(values = pal, guide = "none") +
  theme_minimal(base_size = 13) +
  theme(
    aspect.ratio = 1/3,
    panel.grid   = element_blank(),
    axis.title.y = element_blank(), axis.text.y  = element_blank(),
    axis.ticks.y = element_blank(), axis.line.y  = element_blank(),
    axis.line.x  = element_line(colour = "grey30"),
    legend.position = "inside", legend.position.inside = c(1, 0.95),
    legend.justification = c("right", "top"),
    legend.background = element_blank(), legend.key = element_blank()
  ) +
  labs(x = "Estimate", fill = NULL) +
  coord_cartesian(xlim = c(-max_abs, max_abs), ylim = c(0, 1.3), clip = "off")
```

A composite of condition means (non-effect: no zero line, median only) above their difference
(effect: symmetric, zero line, pd) is the common two-panel figure. Assemble it with patchwork and
tag it per the figures skill; its two rows make it 10 × 8. `plot-posterior.png` beside this file is
a rendered example of it, drawn from invented data.

## Ask before writing

- Which parameters or effects go on the figure?
- Is each one an **effect** (question is "different from zero?"), a **bounded** parameter, or
  something else? — this sets the x-axis and whether pd is reported.
- One figure, or panels of a composite?
