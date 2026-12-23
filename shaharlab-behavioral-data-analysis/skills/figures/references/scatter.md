# Scatter plot

Two measures against each other. The same geometry serves parameter recovery, observed vs
predicted, test vs retest, and a plain correlation — **one rule decides which case you are
in: are the two variables on the same scale?**

## The two cases

|  | Same scale (recovery, observed vs predicted, test–retest) | Different scales (RT vs accuracy, score vs age) |
|---|---|---|
| panel shape | `coord_equal()` | `theme(aspect.ratio = 1)` |
| axis limits | one range from both variables, on both axes | each axis its own range |
| ticks | the same values on both axes | each axis its own |
| identity line | yes, dashed grey | no |

`coord_equal()` fixes one *data unit* on x to one data unit on y — which is what makes a
recovery panel honest. On a differently-scaled pair it would map one accuracy point onto one
millisecond and render a sliver, so there the square comes from the aspect ratio instead.

The identity line is the whole content of a same-scale figure: a point above it means y
exceeded x. On different scales it compares two units with no shared meaning and usually
falls outside the panel entirely.

## The rules

- **Geom** — `geom_point(alpha = 0.75, size = 2)`, one point per observation.
- **Input** — one data frame with an x column and a y column, filtered to complete cases on
  both. Build the pair as two columns of one frame so the pairing holds by construction.
  Two loose vectors of unequal length are *recycled* by R rather than rejected, which yields
  a plausible-looking wrong figure instead of an error. Join on the observation id first.
- **Ticks** — 3 to 5 per axis, 4 by default, one at each end. Whole integers where the range
  allows, otherwise `round(seq(lo, hi, length.out = 4), 2)`.
- **Trend line** — `geom_smooth(method = "lm", formula = y ~ x, se = FALSE, linewidth = 0.8)`.
  `se = TRUE` only when the researcher asks for the band.
- **Correlation label** — Pearson's r top-right as `[Pearson r = 0.87]`, anchored at
  `x = Inf, y = Inf` with `hjust = 1.05, vjust = 1.4` — just over 1, which is what pulls it
  back inside the panel. Computed on the complete-case data.
- **Colour** — required. One point colour and one line colour from one pair in
  `palettes.md`.

## Example — same scale (parameter recovery)

```r
# reads: artifacts/recovery.rds · writes: output/08_parameter_recovery.{pdf,png}

#### PLOT PARAMETER RECOVERY ####

df <- df[complete.cases(df$true_val, df$recovered_val), ]
# df: ? x ? (one row per agent with both values)

shared_limits <- range(c(df$true_val, df$recovered_val))
axis_breaks   <- round(seq(shared_limits[1], shared_limits[2], length.out = 4), 2)
pearson_r     <- cor(df$true_val, df$recovered_val, method = "pearson")

p <- ggplot(df, aes(x = true_val, y = recovered_val)) +
  geom_point(colour = "#4477AA", alpha = 0.75, size = 2) +
  geom_smooth(method = "lm", formula = y ~ x, se = FALSE, colour = "#EE6677", linewidth = 0.8) +
  geom_abline(slope = 1, intercept = 0, linetype = "dashed", colour = "grey60", linewidth = 0.6) +
  annotate("text", x = Inf, y = Inf, label = sprintf("[Pearson r = %.2f]", pearson_r),
           hjust = 1.05, vjust = 1.4, size = 3.5, colour = "grey30") +
  scale_x_continuous(breaks = axis_breaks) +
  scale_y_continuous(breaks = axis_breaks) +
  coord_equal(xlim = shared_limits, ylim = shared_limits, clip = "off") +
  theme_minimal(base_size = 13) +
  theme(panel.grid.minor = element_blank()) +
  labs(x = "True parameter value", y = "Recovered parameter value")

plot_name <- "08_parameter_recovery"
ggsave(file.path(output_dir, paste0(plot_name, ".pdf")), plot = p, width = 10, height = 8, bg = "white")
ggsave(file.path(output_dir, paste0(plot_name, ".png")), plot = p, width = 10, height = 8, dpi = 300, bg = "white")
```

## Example — different scales (RT against accuracy)

Same figure, three differences: no `coord_equal()`, no identity line, separate breaks.

```r
# reads: artifacts/df_subject.rds · writes: output/05_rt_by_accuracy.{pdf,png}

#### PLOT RT AGAINST ACCURACY ####

df <- df[complete.cases(df$mean_rt, df$accuracy), ]
# df: ? x ? (one row per participant with both values)

x_breaks  <- round(seq(min(df$mean_rt),   max(df$mean_rt),   length.out = 4), 2)
y_breaks  <- round(seq(min(df$accuracy),  max(df$accuracy),  length.out = 4), 2)
pearson_r <- cor(df$mean_rt, df$accuracy, method = "pearson")

p <- ggplot(df, aes(x = mean_rt, y = accuracy)) +
  geom_point(colour = "#4477AA", alpha = 0.75, size = 2) +
  geom_smooth(method = "lm", formula = y ~ x, se = FALSE, colour = "#EE6677", linewidth = 0.8) +
  annotate("text", x = Inf, y = Inf, label = sprintf("[Pearson r = %.2f]", pearson_r),
           hjust = 1.05, vjust = 1.4, size = 3.5, colour = "grey30") +
  scale_x_continuous(breaks = x_breaks) +
  scale_y_continuous(breaks = y_breaks) +
  theme_minimal(base_size = 13) +
  theme(aspect.ratio = 1, panel.grid.minor = element_blank()) +
  labs(x = "Mean RT (ms)", y = "Accuracy")

plot_name <- "05_rt_by_accuracy"
ggsave(file.path(output_dir, paste0(plot_name, ".pdf")), plot = p, width = 10, height = 8, bg = "white")
ggsave(file.path(output_dir, paste0(plot_name, ".png")), plot = p, width = 10, height = 8, dpi = 300, bg = "white")
```

## Ask before writing

- Which column on x, which on y?
- Are they on the same scale? (decides the identity line and the shared axes)
- Colour by a grouping variable, or one colour?
- Trend line alone, or with the uncertainty band?
