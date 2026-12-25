# Writing the Model Walkthrough

The Model Walkthrough is the third file in a model's folder, `<model_name>_walkthrough.md`. A
student reads it to understand how the model works, usually before opening the code. Read this
file when writing or updating one, and start from
`${CLAUDE_PLUGIN_ROOT}/templates/model-walkthrough.md`.

It is one page: the objects, the starting values, and the equations in the order they happen.

## The three sections

```text
Objects
Before the session
On each trial t
```

- **Objects**
  Every name the equations use, sorted into the types below. One line each: name, size, meaning.
- **Before the session**
  How each participant gets their own parameters from the population, then the starting value of
  every latent that carries over from trial to trial.
- **On each trial t**
  Numbered steps in the order the model performs them: a short title, then its equations
  underneath. When the model repeats over something else, name that instead: *For each item*,
  *For each pair*.

The page describes the behaviour the model generates. Priors, sampling and everything else about
fitting stay in the fitting code.

## The types of object

```text
PARAMETERS, population
PARAMETERS, individual
LATENTS
INDEXES
```

- **PARAMETERS, population**
  Free parameters that describe the whole sample: the average (`mu_alpha`) and the spread
  (`sigma_alpha`) of each individual parameter. Use the names in the code: some models write them
  `sigma_location` and `sigma_scale`. Leave this group out when the model has no population level.
- **PARAMETERS, individual**
  Free parameters with one value per participant: `alpha`, `beta`. The meaning says what a higher
  value does. A model with parameters for something else gets a group named for it:
  *PARAMETERS, item*.
- **LATENTS**
  Everything the model calculates and nobody observes: Q values, utilities, prediction errors,
  probabilities.
- **INDEXES**
  What says *which one*: which trial, which card. `t` is the trial number; every other index is a
  word, such as `card`, `subject` or `item`.

An observed value, such as `reward`, is explained in the step where it happens.

## Size and meaning

**Size** says how many values the object holds, with a word for what they are. It is the first thing
a student needs in order to picture the object.

| The object holds | Write |
|---|---|
| one number | `1 value` |
| one number per participant, or per trial | `n_subjects`, `n_trials` |
| several per participant, or per trial | `n_subjects x 6 utilities`, `n_trials x 4 cards` |
| a set of its own | `5 stimuli` |
| an index | its range, `1 to 4`; an index chosen on each trial, `n_trials` |

- Write participants and trials as `n_subjects` and `n_trials`. Write everything else as a number
  and a word, `6 utilities`, `5 stimuli`, even where the code holds the number in a variable such
  as `n_items`. Find the number in the code, its comments or the study that uses the model, and ask
  the researcher when it is in none of them.
- Count individual parameters over participants. Count latents within one participant.
- Write the index in the name when the object has one: `Qvalue[card]`, `probability[option]`.

**Meaning** is a phrase of up to about six words: `learned value`, `reward minus Qvalue`. The group
name and the size already say the rest.

## The format

- **One code block per section.** All the trial's steps sit together in a single block, with an
  empty line between steps.
- **Align everything.** Group names sit at the left edge and their objects are indented three
  spaces. Sizes start in one column and meanings in another. Within a step, the `=` signs line
  up, and a long sum puts one term on each line. Keep lines under 90 characters.
- **Small headings.** The model's name takes `###` and the sections take `####`. Larger headings
  are drawn with a line underneath.
- **One color per section**, as a square in its heading: 🟦 Objects, 🟩 Before the session,
  🟪 On each trial.
- **Open every block with** ` ```diff `. VS Code draws a block labelled `text`, or with no label, in
  red, which reads as an error; `diff` comes out black. Start each line with a letter, a step number
  or a space, because `diff` colors a line that begins with `+` or `-`.
- **The blocks carry the whole page.** Headings and blocks are all it needs.
- **Equations use the object names**, so a student can find each one in the code.
- **Write an index where it tells two values apart**, as in `Qvalue[chosen_card]` or
  `chosen_card[t-1]`. The page describes one participant on trial `t`, so plain names mean that
  participant on that trial.
- **Two states** go in the same step as `IF ENGAGED` and `IF LAPSING`, each with its equations
  indented below it.

## How much detail

A student should be able to say where every value comes from, and read each step in one look.

- **Every step says how its value comes about.** A name alone is too little: `reward` leaves the
  student guessing. One plain line is enough: what is drawn, from what, with which probability.
- **Say it in words when the code is longer than the idea.** The code that picks two cards may
  take five lines; the walkthrough needs `two different cards, drawn at random from the 4`.
- **Keep a line when removing it would change the behaviour the model produces.** Array sizes,
  data checks, loops over agents and numerical safeguards belong to the code.
- **Write only what happens and what the choice depends on.** Values the code keeps for comparison
  or output belong to the code, and a model with nothing to start has no starting-values step.
- **Let the equations speak.** Words beside an equation are one short phrase at most.
- **Write a random draw as one line**, `beta = random_normal(mu_beta, sigma_beta)`. The helper
  values that sampling needs, such as `beta_raw` or `beta_z`, belong to the code.

| Too little | Right | Too much |
|---|---|---|
| `reward` | `reward = 1 with the reward probability of chosen_card (set by the task), otherwise 0` | the random walk's code, its bounds and its seed |

## Accuracy

Write the trial steps and starting values from the finished generative code, and the step from
population to individual from the fitting code (in Stan, `transformed parameters`). Then check the
page against both, line by line: every equation, every starting value, the same order. A student
will trust this page over the code.

## Example

### Q-learning with perseveration

#### 🟦 Objects

```diff
PARAMETERS, population
   mu_alpha                        1 value              average alpha, before sigmoid
   sigma_alpha                     1 value              spread of alpha, before sigmoid
   mu_beta                         1 value              average beta
   sigma_beta                      1 value              spread of beta
   mu_perseveration                1 value              average perseveration
   sigma_perseveration             1 value              spread of perseveration

PARAMETERS, individual
   alpha                           n_subjects           learning rate
   beta                            n_subjects           how strongly choices follow Qvalue
   perseveration                   n_subjects           tendency to repeat the last card

LATENTS
   Qvalue[card]                    n_trials x 4 cards   learned value
   Evalue[card]                    n_trials x 4 cards   1 = chosen last, 0 = not
   evidence_for_right              n_trials             above 0 favours right
   probability_of_choosing_right   n_trials             from 0 to 1
   prediction_error                n_trials             reward minus Qvalue

INDEXES
   t                               1 to n_trials        trial
   card                            1 to 4               card
   left_card, right_card           n_trials x 2 cards   cards offered
   chosen_card                     n_trials             card chosen
```

#### 🟩 Before the session

```diff
1. Each participant gets their own parameters
   alpha         = sigmoid(random_normal(mu_alpha, sigma_alpha))
   beta          = random_normal(mu_beta, sigma_beta)
   perseveration = random_normal(mu_perseveration, sigma_perseveration)

2. Starting values
   Qvalue[all cards] = 0.5
   Evalue[all cards] = 0
```

#### 🟪 On each trial t

```diff
1. Two cards appear
   left_card, right_card = two different cards, drawn at random from the 4

2. Choice
   evidence_for_right = beta          * (Qvalue[right_card] - Qvalue[left_card])
                      + perseveration * (Evalue[right_card] - Evalue[left_card])

   probability_of_choosing_right = sigmoid(evidence_for_right)

   chosen_card = right_card with probability_of_choosing_right, otherwise left_card

3. Reward
   reward = 1 with the reward probability of chosen_card (set by the task), otherwise 0

4. Learning
   prediction_error    = reward - Qvalue[chosen_card]
   Qvalue[chosen_card] = Qvalue[chosen_card] + alpha * prediction_error

   Evalue[chosen_card] = 1
   Evalue[other cards] = 0
```
