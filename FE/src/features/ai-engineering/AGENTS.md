# AI Engineering guide: content freshness

Read [source-review.md](source-review.md) before editing any version-sensitive technical claim in this feature. Use current published primary documentation and its changelog, not an old revision or draft without labeling it. Update the lesson, examples, question ladder, diagrams, source links and audit metadata consistently if a spec changes.

A factual source review is a separate publish gate from TypeScript/unit/UI tests. If the official source is unavailable or a claim has not been checked, mark it unverified; do not claim the content reflects the latest spec. Preserve legacy examples only with their exact version and migration note. Do not update source-audit.json's audit date unless the source was actually checked.
