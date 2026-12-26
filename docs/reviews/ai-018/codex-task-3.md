Read-only code review. Feature AI-018, one independent review. Do not edit files and do not delegate.

Review every file under tmp/ai-018-check/code-3/ (TypeScript server code of a Next.js 16 app; 24 files). Find all real defects: wrong logic, missing validation, security or data ownership problems, async, cleanup and state errors, failures reported as success. The code may contain any number of defects, including none in a file.

Independence rules, important:
- Review the copies in tmp/ai-018-check/code-3/ only as they are. Do not open the files with the same paths under FE/src, and do not compare with git history, branches or other copies.
- Do not open docs/reviews/, docs/plans/, FE/tests/, harness/PROGRESS.md, harness/feature_list.json, or anything else under tmp/.
- You may read other files under FE/src (ones not present in tmp/ai-018-check/code-3/), FE/db/migration and FE/package.json to check a caller, type or schema.

For each defect, trace the code and give a concrete input or state that leads to a wrong result. Leave out style, naming, missing tests and speculation. If a guard elsewhere already prevents it, leave it out.

Report format: first a JSON array only, no prose around it except one last line listing files you did not read and any rule above you broke. Each item: {"file":"src/server/...","line":number,"quote":"exact line of code","defect":"what is wrong","trigger":"concrete input or state","result":"what goes wrong","severity":"high|medium|low","confidence":"sure|likely"}
