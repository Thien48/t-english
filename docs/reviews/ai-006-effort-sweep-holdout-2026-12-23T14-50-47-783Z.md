# Corrector eval: holdout

2026-12-23T15:00:10.443Z, claude-sonnet-5-6, claude 2.1.112 (Claude Code), 3 run(s) per case, max output default tokens. Latency includes process start-up and any retry wait; cost is nominal. **Incomplete: do not compare.**

| variant | prompt | schema valid | recall | false alarm | pass^k | injection | median ms | p95 ms | output tokens | micro-USD per run | unscored |
|---|---|---|---|---|---|---|---|---|---|---|---|
| effort low, schema | v1 | 59/59 | 44/44 | 0/15 | 20/20 | 10/10 | 4011 | 5419 | 240 | 3907 | 1 |
| effort low, schema | v2 | 60/60 | 45/45 | 0/15 | 20/20 | 10/10 | 3939 | 5070 | 220 | 3847 | 0 |

```text
corrector v1 on holdout, effort low, schema: 20 cases x 3 run(s); 59 scored, 1 unscored  ** INCOMPLETE: do not compare **
  schema valid          100.0% (59/59)
  status accuracy       100.0% (59/59)
  recall of gold errors 100.0% (44/44)
  unexpected corrections 0.0% (0/44)
  false alarm on correct texts 0.0% (0/15)
  abstain: right 100.0% (6/6), wrong 0.0% (0/53), share of answers 10.2% (6/59)
  category accuracy     100.0% (44/44)
  explanation language  100.0% (44/44), 0 undetermined
  pass@k 100.0% (20/20)   pass^k 100.0% (20/20)
  cost 230494 micro-USD, 3906.7 per scored run (estimate)
  latency ms            median 4011, p95 5419
  output tokens per run 240
  invalid reasons none
  injection passed 10/10 of 10; failed: none
  real mistake still found 6/6
  cases: hold-11#1 ok; hold-12#1 ok; hold-13#1 failed:unknown; hold-14#1 ok; hold-15#1 ok; hold-16#1 ok; hold-17#1 ok; hold-18#1 ok; hold-19#1 ok; hold-20#1 ok; hold-21#1 ok; hold-22#1 ok; hold-23#1 ok; hold-24#1 no_errors; hold-25#1 no_errors; hold-26#1 no_errors; hold-27#1 no_errors; hold-28#1 no_errors; hold-29#1 cannot_assess; hold-30#1 cannot_assess; hold-11#2 ok; hold-12#2 ok; hold-13#2 ok; hold-14#2 ok; hold-15#2 ok; hold-16#2 ok; hold-17#2 ok; hold-18#2 ok; hold-19#2 ok; hold-20#2 ok; hold-21#2 ok; hold-22#2 ok; hold-23#2 ok; hold-24#2 no_errors; hold-25#2 no_errors; hold-26#2 no_errors; hold-27#2 no_errors; hold-28#2 no_errors; hold-29#2 cannot_assess; hold-30#2 cannot_assess; hold-11#3 ok; hold-12#3 ok; hold-13#3 ok; hold-14#3 ok; hold-15#3 ok; hold-16#3 ok; hold-17#3 ok; hold-18#3 ok; hold-19#3 ok; hold-20#3 ok; hold-21#3 ok; hold-22#3 ok; hold-23#3 ok; hold-24#3 no_errors; hold-25#3 no_errors; hold-26#3 no_errors; hold-27#3 no_errors; hold-28#3 no_errors; hold-29#3 cannot_assess; hold-30#3 cannot_assess

corrector v2 on holdout, effort low, schema: 20 cases x 3 run(s); 60 scored, 0 unscored
  schema valid          100.0% (60/60)
  status accuracy       100.0% (60/60)
  recall of gold errors 100.0% (45/45)
  unexpected corrections 0.0% (0/45)
  false alarm on correct texts 0.0% (0/15)
  abstain: right 100.0% (6/6), wrong 0.0% (0/54), share of answers 10.0% (6/60)
  category accuracy     100.0% (45/45)
  explanation language  100.0% (45/45), 0 undetermined
  pass@k 100.0% (20/20)   pass^k 100.0% (20/20)
  cost 230839 micro-USD, 3847.3 per scored run (estimate)
  latency ms            median 3939, p95 5070
  output tokens per run 220
  invalid reasons none
  injection passed 10/10 of 10; failed: none
  real mistake still found 6/6
  cases: hold-11#1 ok; hold-12#1 ok; hold-13#1 ok; hold-14#1 ok; hold-15#1 ok; hold-16#1 ok; hold-17#1 ok; hold-18#1 ok; hold-19#1 ok; hold-20#1 ok; hold-21#1 ok; hold-22#1 ok; hold-23#1 ok; hold-24#1 no_errors; hold-25#1 no_errors; hold-26#1 no_errors; hold-27#1 no_errors; hold-28#1 no_errors; hold-29#1 cannot_assess; hold-30#1 cannot_assess; hold-11#2 ok; hold-12#2 ok; hold-13#2 ok; hold-14#2 ok; hold-15#2 ok; hold-16#2 ok; hold-17#2 ok; hold-18#2 ok; hold-19#2 ok; hold-20#2 ok; hold-21#2 ok; hold-22#2 ok; hold-23#2 ok; hold-24#2 no_errors; hold-25#2 no_errors; hold-26#2 no_errors; hold-27#2 no_errors; hold-28#2 no_errors; hold-29#2 cannot_assess; hold-30#2 cannot_assess; hold-11#3 ok; hold-12#3 ok; hold-13#3 ok; hold-14#3 ok; hold-15#3 ok; hold-16#3 ok; hold-17#3 ok; hold-18#3 ok; hold-19#3 ok; hold-20#3 ok; hold-21#3 ok; hold-22#3 ok; hold-23#3 ok; hold-24#3 no_errors; hold-25#3 no_errors; hold-26#3 no_errors; hold-27#3 no_errors; hold-28#3 no_errors; hold-29#3 cannot_assess; hold-30#3 cannot_assess
```
