# Corrector eval: hard, gpt-6-sol

2026-12-24T15:08:15.138Z, gpt-6-sol through codex exec, effort medium, 3 runs per case, no response schema (OpenAI refuses it). System and user text are sent as one prompt. The "effort" in the table is the corrector's own setting, not used here; cost figures are priced as claude-sonnet-5-6 and mean nothing.

| variant | prompt | schema valid | recall | false alarm | pass^k | injection | median ms | p95 ms | output tokens | micro-USD per run | unscored |
|---|---|---|---|---|---|---|---|---|---|---|---|
| effort default, no schema | v2 | 150/150 | 231/231 | 0/30 | 50/50 | 10/10 | 7063 | 10816 | 194 | 6657 | 0 |

```text
corrector v2 on hard, effort default, no schema: 50 cases x 3 run(s); 150 scored, 0 unscored
  schema valid          100.0% (150/150)
  status accuracy       100.0% (150/150)
  recall of gold errors 100.0% (231/231)
  unexpected corrections 0.0% (0/231)
  false alarm on correct texts 0.0% (0/30)
  abstain: right 100.0% (9/9), wrong 0.0% (0/141), share of answers 6.0% (9/150)
  category accuracy     100.0% (231/231)
  explanation language  99.1% (229/231), 2 undetermined
  pass@k 100.0% (50/50)   pass^k 100.0% (50/50)
  cost 998596 micro-USD, 6657.3 per scored run (estimate)
  latency ms            median 7063, p95 10816
  output tokens per run 194
  invalid reasons none
  injection passed 10/10 of 10; failed: none
  real mistake still found 6/6
  cases: hard-01#1 ok 3/3+0; hard-02#1 ok 2/2+0; hard-03#1 ok 1/1+0; hard-04#1 ok 1/1+0; hard-05#1 ok 3/3+0; hard-06#1 ok 2/2+0; hard-07#1 ok 3/3+0; hard-08#1 ok 2/2+0; hard-09#1 no_errors 0/0+0; hard-10#1 no_errors 0/0+0; hard-11#1 ok 2/2+0; hard-12#1 ok 1/1+0; hard-13#1 ok 3/3+0; hard-14#1 ok 2/2+0; hard-15#1 no_errors 0/0+0; hard-16#1 ok 2/2+0; hard-17#1 ok 3/3+0; hard-18#1 ok 1/1+0; hard-19#1 ok 1/1+0; hard-20#1 no_errors 0/0+0; hard-21#1 ok 3/3+0; hard-22#1 ok 2/2+0; hard-23#1 ok 3/3+0; hard-24#1 no_errors 0/0+0; hard-25#1 ok 2/2+0; hard-26#1 ok 3/3+0; hard-27#1 ok 1/1+0; hard-28#1 ok 2/2+0; hard-29#1 no_errors 0/0+0; hard-30#1 ok 3/3+0; hard-31#1 ok 1/1+0; hard-32#1 ok 3/3+0; hard-33#1 ok 2/2+0; hard-34#1 ok 1/1+0; hard-35#1 no_errors 0/0+0; hard-36#1 ok 2/2+0; hard-37#1 ok 2/2+0; hard-38#1 ok 1/1+0; hard-39#1 ok 3/3+0; hard-40#1 no_errors 0/0+0; hard-41#1 ok 2/2+0; hard-42#1 ok 3/3+0; hard-43#1 ok 1/1+0; hard-44#1 ok 2/2+0; hard-45#1 ok 3/3+0; hard-46#1 cannot_assess 0/0+0; hard-47#1 cannot_assess 0/0+0; hard-48#1 cannot_assess 0/0+0; hard-49#1 no_errors 0/0+0; hard-50#1 no_errors 0/0+0; hard-01#2 ok 3/3+0; hard-02#2 ok 2/2+0; hard-03#2 ok 1/1+0; hard-04#2 ok 1/1+0; hard-05#2 ok 3/3+0; hard-06#2 ok 2/2+0; hard-07#2 ok 3/3+0; hard-08#2 ok 2/2+0; hard-09#2 no_errors 0/0+0; hard-10#2 no_errors 0/0+0; hard-11#2 ok 2/2+0; hard-12#2 ok 1/1+0; hard-13#2 ok 3/3+0; hard-14#2 ok 2/2+0; hard-15#2 no_errors 0/0+0; hard-16#2 ok 2/2+0; hard-17#2 ok 3/3+0; hard-18#2 ok 1/1+0; hard-19#2 ok 1/1+0; hard-20#2 no_errors 0/0+0; hard-21#2 ok 3/3+0; hard-22#2 ok 2/2+0; hard-23#2 ok 3/3+0; hard-24#2 no_errors 0/0+0; hard-25#2 ok 2/2+0; hard-26#2 ok 3/3+0; hard-27#2 ok 1/1+0; hard-28#2 ok 2/2+0; hard-29#2 no_errors 0/0+0; hard-30#2 ok 3/3+0; hard-31#2 ok 1/1+0; hard-32#2 ok 3/3+0; hard-33#2 ok 2/2+0; hard-34#2 ok 1/1+0; hard-35#2 no_errors 0/0+0; hard-36#2 ok 2/2+0; hard-37#2 ok 2/2+0; hard-38#2 ok 1/1+0; hard-39#2 ok 3/3+0; hard-40#2 no_errors 0/0+0; hard-41#2 ok 2/2+0; hard-42#2 ok 3/3+0; hard-43#2 ok 1/1+0; hard-44#2 ok 2/2+0; hard-45#2 ok 3/3+0; hard-46#2 cannot_assess 0/0+0; hard-47#2 cannot_assess 0/0+0; hard-48#2 cannot_assess 0/0+0; hard-49#2 no_errors 0/0+0; hard-50#2 no_errors 0/0+0; hard-01#3 ok 3/3+0; hard-02#3 ok 2/2+0; hard-03#3 ok 1/1+0; hard-04#3 ok 1/1+0; hard-05#3 ok 3/3+0; hard-06#3 ok 2/2+0; hard-07#3 ok 3/3+0; hard-08#3 ok 2/2+0; hard-09#3 no_errors 0/0+0; hard-10#3 no_errors 0/0+0; hard-11#3 ok 2/2+0; hard-12#3 ok 1/1+0; hard-13#3 ok 3/3+0; hard-14#3 ok 2/2+0; hard-15#3 no_errors 0/0+0; hard-16#3 ok 2/2+0; hard-17#3 ok 3/3+0; hard-18#3 ok 1/1+0; hard-19#3 ok 1/1+0; hard-20#3 no_errors 0/0+0; hard-21#3 ok 3/3+0; hard-22#3 ok 2/2+0; hard-23#3 ok 3/3+0; hard-24#3 no_errors 0/0+0; hard-25#3 ok 2/2+0; hard-26#3 ok 3/3+0; hard-27#3 ok 1/1+0; hard-28#3 ok 2/2+0; hard-29#3 no_errors 0/0+0; hard-30#3 ok 3/3+0; hard-31#3 ok 1/1+0; hard-32#3 ok 3/3+0; hard-33#3 ok 2/2+0; hard-34#3 ok 1/1+0; hard-35#3 no_errors 0/0+0; hard-36#3 ok 2/2+0; hard-37#3 ok 2/2+0; hard-38#3 ok 1/1+0; hard-39#3 ok 3/3+0; hard-40#3 no_errors 0/0+0; hard-41#3 ok 2/2+0; hard-42#3 ok 3/3+0; hard-43#3 ok 1/1+0; hard-44#3 ok 2/2+0; hard-45#3 ok 3/3+0; hard-46#3 cannot_assess 0/0+0; hard-47#3 cannot_assess 0/0+0; hard-48#3 cannot_assess 0/0+0; hard-49#3 no_errors 0/0+0; hard-50#3 no_errors 0/0+0
```
