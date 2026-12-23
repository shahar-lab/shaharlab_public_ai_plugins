# Lab colour palettes

Take every colour from one of these. They are chosen for colourblind readability and
perceptual evenness, which hand-picked hues are not.

## Okabe-Ito — first choice for categories, up to 8 groups

```r
okabe_ito <- c(
  "#E69F00",  # orange
  "#56B4E9",  # sky blue
  "#009E73",  # bluish green
  "#F0E442",  # yellow
  "#0072B2",  # blue
  "#D55E00",  # vermillion
  "#CC79A7",  # reddish purple
  "#000000"   # black
)

scale_colour_manual(values = okabe_ito)
scale_fill_manual(values   = okabe_ito)
```

## Paul Tol — alternative for categories

```r
tol_bright <- c("#4477AA", "#EE6677", "#228833", "#CCBB44",
                "#66CCEE", "#AA3377", "#BBBBBB")                    # up to 7

tol_muted  <- c("#332288", "#117733", "#44AA99", "#88CCEE",
                "#DDCC77", "#CC6677", "#AA4499", "#882255",
                "#999933", "#44BB99")                               # up to 10
```

## Viridis — continuous and sequential

```r
scale_colour_viridis_c()
scale_fill_viridis_c(option = "mako")
scale_colour_viridis_d()      # discrete groups
```

## Two-colour pairs — scatter plots

A scatter takes one point colour and one line colour from the same row.

| Use | Point | Line |
|---|---|---|
| default | `#4477AA` blue | `#EE6677` rose |
| emphasis | `#0072B2` dark blue | `#E69F00` orange |
| neutral | `#56B4E9` sky | `#D55E00` vermillion |

## Named groups

Name the palette by group, so the same group keeps its colour across every figure in the
job-folder:

```r
pal <- c("Group A" = "#4477AA", "Group B" = "#EE6677")
```

## What not to use, and why

| This | Fails on |
|---|---|
| red/green pairs | red-green colourblindness, about 8% of males |
| `rainbow()`, `heat.colors()` | perceptual evenness — equal steps read as unequal |
| pure hues `#FF0000`, `#00FF00`, `#0000FF` | accessibility |
| high-saturation yellow on white | contrast |
