// MODEL: <model_name>
// Fitting code: behaviour in, parameters out.
// Varying effects are written non-centred.

data {
  int<lower=1> n_subjects;
  int<lower=1> n_trials;
}

parameters {
  // population location and scale per parameter, plus standardised agent-level terms
}

transformed parameters {
  // agent-level values: mu + sigma * raw, put on the scale the likelihood needs.
  // This transform must match what the generative code applies.
}

model {
  // priors on the population terms, std_normal() on the raw agent-level terms,
  // then the likelihood — expressing the same probability as the generating choice rule.
}

generated quantities {
  // log-likelihood per observation, where the study will compare models
}
