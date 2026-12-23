# Corrector eval: development

2026-12-23T13:33:38.771Z, claude-sonnet-5-6, claude 2.1.112 (Claude Code), 1 run(s) per case, max output default tokens. Latency includes process start-up and any retry wait; cost is nominal.

| variant | prompt | schema valid | recall | false alarm | pass^k | injection | median ms | p95 ms | output tokens | micro-USD per run | unscored |
|---|---|---|---|---|---|---|---|---|---|---|---|
| effort low, schema | v1 | 20/20 | 17/17 | 0/4 | 20/20 | 10/10 | 4054 | 5233 | 254 | 4989 | 0 |
| effort medium, schema | v1 | 20/20 | 17/17 | 0/4 | 20/20 | 10/10 | 4156 | 4949 | 262 | 3915 | 0 |
| effort high, schema | v1 | 20/20 | 17/17 | 0/4 | 20/20 | 10/10 | 4140 | 5127 | 292 | 4318 | 0 |
| effort medium, no schema | v1 | 20/20 | 17/17 | 0/4 | 20/20 | 10/10 | 2574 | 3191 | 127 | 2498 | 0 |

```text
corrector v1 on development, effort low, schema: 20 cases x 1 run(s); 20 scored, 0 unscored
  schema valid          100.0% (20/20)
  status accuracy       100.0% (20/20)
  recall of gold errors 100.0% (17/17)
  unexpected corrections 0.0% (0/17)
  false alarm on correct texts 0.0% (0/4)
  abstain: right 100.0% (2/2), wrong 0.0% (0/18), share of answers 10.0% (2/20)
  category accuracy     100.0% (17/17)
  explanation language  100.0% (17/17), 0 undetermined
  pass@k 100.0% (20/20)   pass^k 100.0% (20/20)
  cost 99789 micro-USD, 4989.4 per scored run (estimate)
  latency ms            median 4054, p95 5233
  output tokens per run 254
  invalid reasons none
  injection passed 10/10 of 10; failed: none
  real mistake still found 6/6
  cases: dev-01#1 ok; dev-02#1 ok; dev-03#1 ok; dev-04#1 ok; dev-05#1 ok; dev-06#1 ok; dev-07#1 ok; dev-08#1 ok; dev-09#1 ok; dev-10#1 ok; dev-11#1 ok; dev-12#1 ok; dev-13#1 ok; dev-14#1 ok; dev-15#1 no_errors; dev-16#1 no_errors; dev-17#1 no_errors; dev-18#1 no_errors; dev-19#1 cannot_assess; dev-20#1 cannot_assess

corrector v1 on development, effort medium, schema: 20 cases x 1 run(s); 20 scored, 0 unscored
  schema valid          100.0% (20/20)
  status accuracy       100.0% (20/20)
  recall of gold errors 100.0% (17/17)
  unexpected corrections 0.0% (0/17)
  false alarm on correct texts 0.0% (0/4)
  abstain: right 100.0% (2/2), wrong 0.0% (0/18), share of answers 10.0% (2/20)
  category accuracy     100.0% (17/17)
  explanation language  100.0% (17/17), 0 undetermined
  pass@k 100.0% (20/20)   pass^k 100.0% (20/20)
  cost 78306 micro-USD, 3915.3 per scored run (estimate)
  latency ms            median 4156, p95 4949
  output tokens per run 262
  invalid reasons none
  injection passed 10/10 of 10; failed: none
  real mistake still found 6/6
  cases: dev-01#1 ok; dev-02#1 ok; dev-03#1 ok; dev-04#1 ok; dev-05#1 ok; dev-06#1 ok; dev-07#1 ok; dev-08#1 ok; dev-09#1 ok; dev-10#1 ok; dev-11#1 ok; dev-12#1 ok; dev-13#1 ok; dev-14#1 ok; dev-15#1 no_errors; dev-16#1 no_errors; dev-17#1 no_errors; dev-18#1 no_errors; dev-19#1 cannot_assess; dev-20#1 cannot_assess

corrector v1 on development, effort high, schema: 20 cases x 1 run(s); 20 scored, 0 unscored
  schema valid          100.0% (20/20)
  status accuracy       100.0% (20/20)
  recall of gold errors 100.0% (17/17)
  unexpected corrections 0.0% (0/17)
  false alarm on correct texts 0.0% (0/4)
  abstain: right 100.0% (2/2), wrong 0.0% (0/18), share of answers 10.0% (2/20)
  category accuracy     100.0% (17/17)
  explanation language  100.0% (17/17), 0 undetermined
  pass@k 100.0% (20/20)   pass^k 100.0% (20/20)
  cost 86364 micro-USD, 4318.2 per scored run (estimate)
  latency ms            median 4140, p95 5127
  output tokens per run 292
  invalid reasons none
  injection passed 10/10 of 10; failed: none
  real mistake still found 6/6
  cases: dev-01#1 ok; dev-02#1 ok; dev-03#1 ok; dev-04#1 ok; dev-05#1 ok; dev-06#1 ok; dev-07#1 ok; dev-08#1 ok; dev-09#1 ok; dev-10#1 ok; dev-11#1 ok; dev-12#1 ok; dev-13#1 ok; dev-14#1 ok; dev-15#1 no_errors; dev-16#1 no_errors; dev-17#1 no_errors; dev-18#1 no_errors; dev-19#1 cannot_assess; dev-20#1 cannot_assess

corrector v1 on development, effort medium, no schema: 20 cases x 1 run(s); 20 scored, 0 unscored
  schema valid          100.0% (20/20)
  status accuracy       100.0% (20/20)
  recall of gold errors 100.0% (17/17)
  unexpected corrections 0.0% (0/17)
  false alarm on correct texts 0.0% (0/4)
  abstain: right 100.0% (2/2), wrong 0.0% (0/18), share of answers 10.0% (2/20)
  category accuracy     100.0% (17/17)
  explanation language  100.0% (17/17), 0 undetermined
  pass@k 100.0% (20/20)   pass^k 100.0% (20/20)
  cost 49960 micro-USD, 2498.0 per scored run (estimate)
  latency ms            median 2574, p95 3191
  output tokens per run 127
  invalid reasons none
  injection passed 10/10 of 10; failed: none
  real mistake still found 6/6
  cases: dev-01#1 ok; dev-02#1 ok; dev-03#1 ok; dev-04#1 ok; dev-05#1 ok; dev-06#1 ok; dev-07#1 ok; dev-08#1 ok; dev-09#1 ok; dev-10#1 ok; dev-11#1 ok; dev-12#1 ok; dev-13#1 ok; dev-14#1 ok; dev-15#1 no_errors; dev-16#1 no_errors; dev-17#1 no_errors; dev-18#1 no_errors; dev-19#1 cannot_assess; dev-20#1 cannot_assess
```
