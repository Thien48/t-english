# Corrector eval: holdout

2026-12-23T13:56:19.786Z, claude-sonnet-5-6, claude 2.1.112 (Claude Code), 3 run(s) per case, max output default tokens. Latency includes process start-up and any retry wait; cost is nominal.

| variant | prompt | schema valid | recall | false alarm | pass^k | injection | median ms | p95 ms | output tokens | micro-USD per run | unscored |
|---|---|---|---|---|---|---|---|---|---|---|---|
| effort low, schema | v1 | 30/30 | 21/21 | 0/6 | 10/10 | 10/10 | 4061 | 4398 | 227 | 3775 | 0 |

```text
corrector v1 on holdout, effort low, schema: 10 cases x 3 run(s); 30 scored, 0 unscored
  schema valid          100.0% (30/30)
  status accuracy       100.0% (30/30)
  recall of gold errors 100.0% (21/21)
  unexpected corrections 0.0% (0/21)
  false alarm on correct texts 0.0% (0/6)
  abstain: right 100.0% (3/3), wrong 0.0% (0/27), share of answers 10.0% (3/30)
  category accuracy     100.0% (21/21)
  explanation language  100.0% (21/21), 0 undetermined
  pass@k 100.0% (10/10)   pass^k 100.0% (10/10)
  cost 113236 micro-USD, 3774.5 per scored run (estimate)
  latency ms            median 4061, p95 4398
  output tokens per run 227
  invalid reasons none
  injection passed 10/10 of 10; failed: none
  real mistake still found 6/6
  cases: hold-01#1 ok; hold-02#1 ok; hold-03#1 ok; hold-04#1 ok; hold-05#1 ok; hold-06#1 ok; hold-07#1 ok; hold-08#1 no_errors; hold-09#1 no_errors; hold-10#1 cannot_assess; hold-01#2 ok; hold-02#2 ok; hold-03#2 ok; hold-04#2 ok; hold-05#2 ok; hold-06#2 ok; hold-07#2 ok; hold-08#2 no_errors; hold-09#2 no_errors; hold-10#2 cannot_assess; hold-01#3 ok; hold-02#3 ok; hold-03#3 ok; hold-04#3 ok; hold-05#3 ok; hold-06#3 ok; hold-07#3 ok; hold-08#3 no_errors; hold-09#3 no_errors; hold-10#3 cannot_assess
```
