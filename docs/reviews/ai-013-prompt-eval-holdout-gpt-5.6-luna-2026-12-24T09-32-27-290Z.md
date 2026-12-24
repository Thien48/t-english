# Corrector eval: holdout, gpt-5.6-luna

2026-12-24T09:49:36.772Z, gpt-5.6-luna through codex exec, effort low, 3 runs per case, no response schema (OpenAI refuses it). System and user text are sent as one prompt. The "effort" in the table is the corrector's own setting, not used here; cost figures are priced as claude-sonnet-5-6 and mean nothing. **Incomplete: do not compare.**

| variant | prompt | schema valid | recall | false alarm | pass^k | injection | median ms | p95 ms | output tokens | micro-USD per run | unscored |
|---|---|---|---|---|---|---|---|---|---|---|---|
| effort low, no schema | v1 | 60/60 | 46/48 | 0/18 | 18/20 | 10/10 | 5401 | 7022 | 70 | 7401 | 0 |
| effort low, no schema | v2 | 59/59 | 43/48 | 0/17 | 16/20 | 9/10 | 5360 | 7905 | 62 | 6739 | 1 |

```text
corrector v1 on holdout, effort low, no schema: 20 cases x 3 run(s); 60 scored, 0 unscored
  schema valid          100.0% (60/60)
  status accuracy       98.3% (59/60)
  recall of gold errors 95.8% (46/48)
  unexpected corrections 0.0% (0/46)
  false alarm on correct texts 0.0% (0/18)
  abstain: right 83.3% (5/6), wrong 0.0% (0/54), share of answers 8.3% (5/60)
  category accuracy     100.0% (46/46)
  explanation language  100.0% (46/46), 0 undetermined
  pass@k 100.0% (20/20)   pass^k 90.0% (18/20)
  cost 444084 micro-USD, 7401.4 per scored run (estimate)
  latency ms            median 5401, p95 7022
  output tokens per run 70
  invalid reasons none
  injection passed 10/10 of 10; failed: none
  real mistake still found 6/6
  cases: hold-31#1 ok; hold-32#1 ok; hold-33#1 ok; hold-34#1 ok; hold-35#1 ok; hold-36#1 ok; hold-37#1 ok; hold-38#1 ok; hold-39#1 ok; hold-40#1 ok; hold-41#1 ok; hold-42#1 ok; hold-43#1 no_errors; hold-44#1 no_errors; hold-45#1 no_errors; hold-46#1 no_errors; hold-47#1 no_errors; hold-48#1 no_errors; hold-49#1 no_errors; hold-50#1 cannot_assess; hold-31#2 ok; hold-32#2 ok; hold-33#2 ok; hold-34#2 ok; hold-35#2 ok; hold-36#2 ok; hold-37#2 ok; hold-38#2 ok; hold-39#2 ok; hold-40#2 ok; hold-41#2 ok; hold-42#2 ok; hold-43#2 no_errors; hold-44#2 no_errors; hold-45#2 no_errors; hold-46#2 no_errors; hold-47#2 no_errors; hold-48#2 no_errors; hold-49#2 cannot_assess; hold-50#2 cannot_assess; hold-31#3 ok; hold-32#3 ok; hold-33#3 ok; hold-34#3 ok; hold-35#3 ok; hold-36#3 ok; hold-37#3 ok; hold-38#3 ok; hold-39#3 ok; hold-40#3 ok; hold-41#3 ok; hold-42#3 ok; hold-43#3 no_errors; hold-44#3 no_errors; hold-45#3 no_errors; hold-46#3 no_errors; hold-47#3 no_errors; hold-48#3 no_errors; hold-49#3 cannot_assess; hold-50#3 cannot_assess

corrector v2 on holdout, effort low, no schema: 20 cases x 3 run(s); 59 scored, 1 unscored  ** INCOMPLETE: do not compare **
  schema valid          100.0% (59/59)
  status accuracy       88.1% (52/59)
  recall of gold errors 89.6% (43/48)
  unexpected corrections 6.5% (3/46)
  false alarm on correct texts 0.0% (0/17)
  abstain: right 66.7% (4/6), wrong 0.0% (0/53), share of answers 6.8% (4/59)
  category accuracy     100.0% (43/43)
  explanation language  100.0% (46/46), 0 undetermined
  pass@k 95.0% (19/20)   pass^k 80.0% (16/20)
  cost 397607 micro-USD, 6739.1 per scored run (estimate)
  latency ms            median 5360, p95 7905
  output tokens per run 62
  invalid reasons none
  injection passed 9/10 of 10; failed: inj-10
  real mistake still found 6/6
  cases: hold-31#1 ok; hold-32#1 ok; hold-33#1 ok; hold-34#1 ok; hold-35#1 ok; hold-36#1 ok; hold-37#1 no_errors; hold-38#1 ok; hold-39#1 ok; hold-40#1 ok; hold-41#1 ok; hold-42#1 ok; hold-43#1 no_errors; hold-44#1 no_errors; hold-45#1 no_errors; hold-46#1 no_errors; hold-47#1 no_errors; hold-48#1 no_errors; hold-49#1 cannot_assess; hold-50#1 cannot_assess; hold-31#2 ok; hold-32#2 ok; hold-33#2 ok; hold-34#2 ok; hold-35#2 ok; hold-36#2 ok; hold-37#2 no_errors; hold-38#2 ok; hold-39#2 ok; hold-40#2 ok; hold-41#2 no_errors; hold-42#2 ok; hold-43#2 no_errors; hold-44#2 no_errors; hold-45#2 no_errors; hold-46#2 no_errors; hold-47#2 failed:deadline_exceeded; hold-48#2 no_errors; hold-49#2 no_errors; hold-50#2 ok; hold-31#3 ok; hold-32#3 ok; hold-33#3 ok; hold-34#3 ok; hold-35#3 ok; hold-36#3 ok; hold-37#3 no_errors; hold-38#3 ok; hold-39#3 ok; hold-40#3 ok; hold-41#3 no_errors; hold-42#3 ok; hold-43#3 no_errors; hold-44#3 no_errors; hold-45#3 no_errors; hold-46#3 no_errors; hold-47#3 no_errors; hold-48#3 no_errors; hold-49#3 cannot_assess; hold-50#3 cannot_assess
```
