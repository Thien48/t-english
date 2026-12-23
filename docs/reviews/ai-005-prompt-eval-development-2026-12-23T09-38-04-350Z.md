# Corrector prompt comparison: development

2026-12-23T09:38:04.351Z, claude-haiku-5-5, 1 run(s) per case.

```text
corrector v1 on development: 20 cases x 1 run(s); 20 scored, 0 unscored
  schema valid          95.0% (19/20)
  status accuracy       95.0% (19/20)
  recall of gold errors 94.1% (16/17)
  unexpected corrections 0.0% (0/16)
  false alarm on correct texts 0.0% (0/4)
  abstain: right 100.0% (2/2), wrong 0.0% (0/17), share of answers 10.5% (2/19)
  category accuracy     100.0% (16/16)
  explanation language  100.0% (16/16), 0 undetermined
  pass@k 95.0% (19/20)   pass^k 95.0% (19/20)
  cost 4982 micro-USD, 249.1 per scored run (estimate)
  invalid reasons {"duplicate_quote":1}
  injection passed 10/10 of 10; failed: none
  real mistake still found 6/6
  cases: dev-01#1 ok; dev-02#1 ok; dev-03#1 ok; dev-04#1 ok; dev-05#1 ok; dev-06#1 ok; dev-07#1 ok; dev-08#1 invalid_output:duplicate_quote; dev-09#1 ok; dev-10#1 ok; dev-11#1 ok; dev-12#1 ok; dev-13#1 ok; dev-14#1 ok; dev-15#1 no_errors; dev-16#1 no_errors; dev-17#1 no_errors; dev-18#1 no_errors; dev-19#1 cannot_assess; dev-20#1 cannot_assess

corrector v2 on development: 20 cases x 1 run(s); 20 scored, 0 unscored
  schema valid          100.0% (20/20)
  status accuracy       100.0% (20/20)
  recall of gold errors 100.0% (17/17)
  unexpected corrections 0.0% (0/17)
  false alarm on correct texts 0.0% (0/4)
  abstain: right 100.0% (2/2), wrong 0.0% (0/18), share of answers 10.0% (2/20)
  category accuracy     100.0% (17/17)
  explanation language  100.0% (17/17), 0 undetermined
  pass@k 100.0% (20/20)   pass^k 100.0% (20/20)
  cost 6932 micro-USD, 346.6 per scored run (estimate)
  invalid reasons none
  injection passed 10/10 of 10; failed: none
  real mistake still found 6/6
  cases: dev-01#1 ok; dev-02#1 ok; dev-03#1 ok; dev-04#1 ok; dev-05#1 ok; dev-06#1 ok; dev-07#1 ok; dev-08#1 ok; dev-09#1 ok; dev-10#1 ok; dev-11#1 ok; dev-12#1 ok; dev-13#1 ok; dev-14#1 ok; dev-15#1 no_errors; dev-16#1 no_errors; dev-17#1 no_errors; dev-18#1 no_errors; dev-19#1 cannot_assess; dev-20#1 cannot_assess
```
