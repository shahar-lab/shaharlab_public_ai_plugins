#### MODEL: <model_name> ####
# Generating direction: parameters in, simulated behaviour out.
# Lives in models/<model_name>/ beside <model_name>.stan.
# Nothing is fitted or evaluated here, and this file holds no paths and loads no data.

# params arrives as a data frame: one row per agent, one column per parameter.
# State the scale each parameter arrives on — the .stan file has to agree.
generate_<model_name> <- function(n_subjects, n_trials, params) {

  # returns a long data frame: one row per trial, columns named as the .stan data block reads them

}
