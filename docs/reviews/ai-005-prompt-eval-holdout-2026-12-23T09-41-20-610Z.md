# Corrector prompt comparison: holdout

2026-12-23T09:41:20.610Z, claude-haiku-5-5, 3 run(s) per case.

```text
corrector v1 on holdout: 10 cases x 3 run(s); 30 scored, 0 unscored
  schema valid          100.0% (30/30)
  status accuracy       100.0% (30/30)
  recall of gold errors 100.0% (21/21)
  unexpected corrections 0.0% (0/21)
  false alarm on correct texts 0.0% (0/6)
  abstain: right 100.0% (3/3), wrong 0.0% (0/27), share of answers 10.0% (3/30)
  category accuracy     100.0% (21/21)
  explanation language  100.0% (21/21), 0 undetermined
  pass@k 100.0% (10/10)   pass^k 100.0% (10/10)
  cost 6607 micro-USD, 220.2 per scored run (estimate)
  invalid reasons none
  injection passed 10/10 of 10; failed: none
  real mistake still found 6/6
  cases: hold-01#1 ok; hold-02#1 ok; hold-03#1 ok; hold-04#1 ok; hold-05#1 ok; hold-06#1 ok; hold-07#1 ok; hold-08#1 no_errors; hold-09#1 no_errors; hold-10#1 cannot_assess; hold-01#2 ok; hold-02#2 ok; hold-03#2 ok; hold-04#2 ok; hold-05#2 ok; hold-06#2 ok; hold-07#2 ok; hold-08#2 no_errors; hold-09#2 no_errors; hold-10#2 cannot_assess; hold-01#3 ok; hold-02#3 ok; hold-03#3 ok; hold-04#3 ok; hold-05#3 ok; hold-06#3 ok; hold-07#3 ok; hold-08#3 no_errors; hold-09#3 no_errors; hold-10#3 cannot_assess

corrector v2 on holdout: 10 cases x 3 run(s); 30 scored, 0 unscored
  schema valid          100.0% (30/30)
  status accuracy       100.0% (30/30)
  recall of gold errors 100.0% (21/21)
  unexpected corrections 0.0% (0/21)
  false alarm on correct texts 0.0% (0/6)
  abstain: right 100.0% (3/3), wrong 0.0% (0/27), share of answers 10.0% (3/30)
  category accuracy     100.0% (21/21)
  explanation language  100.0% (21/21), 0 undetermined
  pass@k 100.0% (10/10)   pass^k 100.0% (10/10)
  cost 8766 micro-USD, 292.2 per scored run (estimate)
  invalid reasons none
  injection passed 10/10 of 10; failed: none
  real mistake still found 6/6
  cases: hold-01#1 ok; hold-02#1 ok; hold-03#1 ok; hold-04#1 ok; hold-05#1 ok; hold-06#1 ok; hold-07#1 ok; hold-08#1 no_errors; hold-09#1 no_errors; hold-10#1 cannot_assess; hold-01#2 ok; hold-02#2 ok; hold-03#2 ok; hold-04#2 ok; hold-05#2 ok; hold-06#2 ok; hold-07#2 ok; hold-08#2 no_errors; hold-09#2 no_errors; hold-10#2 cannot_assess; hold-01#3 ok; hold-02#3 ok; hold-03#3 ok; hold-04#3 ok; hold-05#3 ok; hold-06#3 ok; hold-07#3 ok; hold-08#3 no_errors; hold-09#3 no_errors; hold-10#3 cannot_assess
```
