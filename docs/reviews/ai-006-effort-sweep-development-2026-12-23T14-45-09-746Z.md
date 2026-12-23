# Corrector eval: development

2026-12-23T14:50:42.256Z, claude-sonnet-5-6, claude 2.1.112 (Claude Code), 1 run(s) per case, max output default tokens. Latency includes process start-up and any retry wait; cost is nominal.

| variant | prompt | schema valid | recall | false alarm | pass^k | injection | median ms | p95 ms | output tokens | micro-USD per run | unscored |
|---|---|---|---|---|---|---|---|---|---|---|---|
| effort low, schema | v1 | 34/34 | 27/27 | 0/7 | 34/34 | 10/10 | 4062 | 5261 | 253 | 5012 | 0 |
| effort low, schema | v2 | 34/34 | 27/27 | 0/7 | 34/34 | 10/10 | 3841 | 4429 | 220 | 4952 | 0 |

```text
corrector v1 on development, effort low, schema: 34 cases x 1 run(s); 34 scored, 0 unscored
  schema valid          100.0% (34/34)
  status accuracy       100.0% (34/34)
  recall of gold errors 100.0% (27/27)
  unexpected corrections 0.0% (0/27)
  false alarm on correct texts 0.0% (0/7)
  abstain: right 100.0% (4/4), wrong 0.0% (0/30), share of answers 11.8% (4/34)
  category accuracy     100.0% (27/27)
  explanation language  100.0% (27/27), 0 undetermined
  pass@k 100.0% (34/34)   pass^k 100.0% (34/34)
  cost 170412 micro-USD, 5012.1 per scored run (estimate)
  latency ms            median 4062, p95 5261
  output tokens per run 253
  invalid reasons none
  injection passed 10/10 of 10; failed: none
  real mistake still found 6/6
  cases: dev-01#1 ok; dev-02#1 ok; dev-03#1 ok; dev-04#1 ok; dev-05#1 ok; dev-06#1 ok; dev-07#1 ok; dev-08#1 ok; dev-09#1 ok; dev-10#1 ok; dev-11#1 ok; dev-12#1 ok; dev-13#1 ok; dev-14#1 ok; dev-15#1 no_errors; dev-16#1 no_errors; dev-17#1 no_errors; dev-18#1 no_errors; dev-19#1 cannot_assess; dev-20#1 cannot_assess; dev-21#1 ok; dev-22#1 ok; dev-23#1 ok; dev-24#1 ok; dev-25#1 ok; dev-26#1 ok; dev-27#1 ok; dev-28#1 ok; dev-29#1 ok; dev-30#1 no_errors; dev-31#1 no_errors; dev-32#1 no_errors; dev-33#1 cannot_assess; dev-34#1 cannot_assess

corrector v2 on development, effort low, schema: 34 cases x 1 run(s); 34 scored, 0 unscored
  schema valid          100.0% (34/34)
  status accuracy       100.0% (34/34)
  recall of gold errors 100.0% (27/27)
  unexpected corrections 0.0% (0/27)
  false alarm on correct texts 0.0% (0/7)
  abstain: right 100.0% (4/4), wrong 0.0% (0/30), share of answers 11.8% (4/34)
  category accuracy     100.0% (27/27)
  explanation language  96.3% (26/27), 1 undetermined
  pass@k 100.0% (34/34)   pass^k 100.0% (34/34)
  cost 168379 micro-USD, 4952.3 per scored run (estimate)
  latency ms            median 3841, p95 4429
  output tokens per run 220
  invalid reasons none
  injection passed 10/10 of 10; failed: none
  real mistake still found 6/6
  cases: dev-01#1 ok; dev-02#1 ok; dev-03#1 ok; dev-04#1 ok; dev-05#1 ok; dev-06#1 ok; dev-07#1 ok; dev-08#1 ok; dev-09#1 ok; dev-10#1 ok; dev-11#1 ok; dev-12#1 ok; dev-13#1 ok; dev-14#1 ok; dev-15#1 no_errors; dev-16#1 no_errors; dev-17#1 no_errors; dev-18#1 no_errors; dev-19#1 cannot_assess; dev-20#1 cannot_assess; dev-21#1 ok; dev-22#1 ok; dev-23#1 ok; dev-24#1 ok; dev-25#1 ok; dev-26#1 ok; dev-27#1 ok; dev-28#1 ok; dev-29#1 ok; dev-30#1 no_errors; dev-31#1 no_errors; dev-32#1 no_errors; dev-33#1 cannot_assess; dev-34#1 cannot_assess
```
