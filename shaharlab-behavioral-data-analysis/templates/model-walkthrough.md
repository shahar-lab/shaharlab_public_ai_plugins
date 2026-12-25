### <Model name in words>

#### 🟦 Objects

```diff
PARAMETERS, population
   mu_<parameter>      1 value                        average <parameter>
   sigma_<parameter>   1 value                        spread of <parameter>

PARAMETERS, individual
   <parameter>         n_subjects                     <up to six words>

LATENTS
   <latent>            n_trials x <number> <things>   <up to six words>

INDEXES
   t                   1 to n_trials                  trial
   <index>             1 to <number>                  <up to six words>
```

#### 🟩 Before the session

```diff
1. Each participant gets their own parameters
   <parameter> = random_normal(mu_<parameter>, sigma_<parameter>)

2. Starting values
   <latent> = <starting value>
```

#### 🟪 On each trial t

```diff
1. <What happens>
   <object> = <where it comes from, in one plain line>

2. <What happens>
   <latent> = <equation>

3. <What happens>
   <latent> = <equation>
```
