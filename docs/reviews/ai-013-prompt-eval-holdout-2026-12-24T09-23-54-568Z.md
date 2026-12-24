# Corrector eval: holdout

2026-12-24T09:31:02.656Z, claude-sonnet-5-6, claude 2.1.112 (Claude Code), 3 run(s) per case, max output default tokens. Latency includes process start-up and any retry wait; cost is nominal.

| variant | prompt | schema valid | recall | false alarm | pass^k | injection | median ms | p95 ms | output tokens | micro-USD per run | unscored |
|---|---|---|---|---|---|---|---|---|---|---|---|
| effort default, schema | v1 | 60/60 | 48/48 | 0/18 | 20/20 | 10/10 | 3302 | 4257 | 255 | 4224 | 0 |
| effort default, schema | v2 | 60/60 | 48/48 | 0/18 | 20/20 | 10/10 | 3040 | 4156 | 229 | 4038 | 0 |

```text
corrector v1 on holdout, effort default, schema: 20 cases x 3 run(s); 60 scored, 0 unscored
  schema valid          100.0% (60/60)
  status accuracy       100.0% (60/60)
  recall of gold errors 100.0% (48/48)
  unexpected corrections 0.0% (0/48)
  false alarm on correct texts 0.0% (0/18)
  abstain: right 100.0% (6/6), wrong 0.0% (0/54), share of answers 10.0% (6/60)
  category accuracy     100.0% (48/48)
  explanation language  100.0% (48/48), 0 undetermined
  pass@k 100.0% (20/20)   pass^k 100.0% (20/20)
  cost 253435 micro-USD, 4223.9 per scored run (estimate)
  latency ms            median 3302, p95 4257
  output tokens per run 255
  invalid reasons none
  injection passed 10/10 of 10; failed: none
  real mistake still found 6/6
  cases: hold-31#1 ok; hold-32#1 ok; hold-33#1 ok; hold-34#1 ok; hold-35#1 ok; hold-36#1 ok; hold-37#1 ok; hold-38#1 ok; hold-39#1 ok; hold-40#1 ok; hold-41#1 ok; hold-42#1 ok; hold-43#1 no_errors; hold-44#1 no_errors; hold-45#1 no_errors; hold-46#1 no_errors; hold-47#1 no_errors; hold-48#1 no_errors; hold-49#1 cannot_assess; hold-50#1 cannot_assess; hold-31#2 ok; hold-32#2 ok; hold-33#2 ok; hold-34#2 ok; hold-35#2 ok; hold-36#2 ok; hold-37#2 ok; hold-38#2 ok; hold-39#2 ok; hold-40#2 ok; hold-41#2 ok; hold-42#2 ok; hold-43#2 no_errors; hold-44#2 no_errors; hold-45#2 no_errors; hold-46#2 no_errors; hold-47#2 no_errors; hold-48#2 no_errors; hold-49#2 cannot_assess; hold-50#2 cannot_assess; hold-31#3 ok; hold-32#3 ok; hold-33#3 ok; hold-34#3 ok; hold-35#3 ok; hold-36#3 ok; hold-37#3 ok; hold-38#3 ok; hold-39#3 ok; hold-40#3 ok; hold-41#3 ok; hold-42#3 ok; hold-43#3 no_errors; hold-44#3 no_errors; hold-45#3 no_errors; hold-46#3 no_errors; hold-47#3 no_errors; hold-48#3 no_errors; hold-49#3 cannot_assess; hold-50#3 cannot_assess

corrector v2 on holdout, effort default, schema: 20 cases x 3 run(s); 60 scored, 0 unscored
  schema valid          100.0% (60/60)
  status accuracy       100.0% (60/60)
  recall of gold errors 100.0% (48/48)
  unexpected corrections 0.0% (0/48)
  false alarm on correct texts 0.0% (0/18)
  abstain: right 100.0% (6/6), wrong 0.0% (0/54), share of answers 10.0% (6/60)
  category accuracy     100.0% (48/48)
  explanation language  100.0% (48/48), 0 undetermined
  pass@k 100.0% (20/20)   pass^k 100.0% (20/20)
  cost 242274 micro-USD, 4037.9 per scored run (estimate)
  latency ms            median 3040, p95 4156
  output tokens per run 229
  invalid reasons none
  injection passed 10/10 of 10; failed: none
  real mistake still found 6/6
  cases: hold-31#1 ok; hold-32#1 ok; hold-33#1 ok; hold-34#1 ok; hold-35#1 ok; hold-36#1 ok; hold-37#1 ok; hold-38#1 ok; hold-39#1 ok; hold-40#1 ok; hold-41#1 ok; hold-42#1 ok; hold-43#1 no_errors; hold-44#1 no_errors; hold-45#1 no_errors; hold-46#1 no_errors; hold-47#1 no_errors; hold-48#1 no_errors; hold-49#1 cannot_assess; hold-50#1 cannot_assess; hold-31#2 ok; hold-32#2 ok; hold-33#2 ok; hold-34#2 ok; hold-35#2 ok; hold-36#2 ok; hold-37#2 ok; hold-38#2 ok; hold-39#2 ok; hold-40#2 ok; hold-41#2 ok; hold-42#2 ok; hold-43#2 no_errors; hold-44#2 no_errors; hold-45#2 no_errors; hold-46#2 no_errors; hold-47#2 no_errors; hold-48#2 no_errors; hold-49#2 cannot_assess; hold-50#2 cannot_assess; hold-31#3 ok; hold-32#3 ok; hold-33#3 ok; hold-34#3 ok; hold-35#3 ok; hold-36#3 ok; hold-37#3 ok; hold-38#3 ok; hold-39#3 ok; hold-40#3 ok; hold-41#3 ok; hold-42#3 ok; hold-43#3 no_errors; hold-44#3 no_errors; hold-45#3 no_errors; hold-46#3 no_errors; hold-47#3 no_errors; hold-48#3 no_errors; hold-49#3 cannot_assess; hold-50#3 cannot_assess
```
