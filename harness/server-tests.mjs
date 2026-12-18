import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { assertIsolatedEnvironment, assertLocalDockerEndpoint } from './server-test-guard.mjs';
import { createRequire } from 'node:module';
const require=createRequire(new URL('../FE/package.json',import.meta.url));

const root=fileURLToPath(new URL('../',import.meta.url));
const postgresImage='postgres:17-alpine@sha256:d3244e8ce3f165ee3c93d9c4a4b1d0fe48b3a89e2287b717fdcbbde92d405065';
const flywayImage='redgate/flyway:12.4.0@sha256:0472749995c526ef293a9d1651bc6af7e485def77fe7b9b23f223203af1cb5ac';
function command(exe,args,options={}) {
  const result=spawnSync(exe,args,{cwd:root,encoding:'utf8',...options});
  if(result.status!==0) throw new Error(`${exe} failed: ${result.stderr || result.error?.message || 'nonzero exit'}`);
  return result.stdout?.trim() ?? '';
}

export async function runServerTests() {
  assertIsolatedEnvironment(process.env);
  const dockerContext=command('docker',['context','show']);
  const contextInfo=JSON.parse(command('docker',['context','inspect',dockerContext]))[0];
  assertLocalDockerEndpoint(contextInfo.Endpoints?.docker?.Host);
  const run=randomBytes(8).toString('hex'), name=`tenglish-arch002-${run}`, database=`test_${run}`, password=randomBytes(24).toString('hex');
  let owned=false;
  const migration=resolve(root,'FE/db/migration'); // moved from BE/ when Spring was retired (ARCH-007); bytes unchanged
  const manifest=JSON.parse(readFileSync(resolve(root,'harness/migration-manifest.json'),'utf8'));
  const actualFiles=readdirSync(migration).filter(file=>file.endsWith('.sql')).sort();
  if(JSON.stringify(actualFiles)!==JSON.stringify(manifest.map(entry=>entry.name).sort()))throw new Error('Migration set differs from approved manifest');
  for(const entry of manifest) {
    const digest=createHash('sha256').update(Buffer.from(readFileSync(resolve(migration,entry.name)).toString('latin1').replace(/\r\n/g,'\n'),'latin1')).digest('hex'); // Windows autocrlf checkouts differ only by line endings; Flyway ignores them too.
    if(digest!==entry.sha256)throw new Error('Migration file differs from approved manifest');
  }
  const env={...process.env};
  try {
    command('docker',['run','-d','--name',name,'--label',`tenglish.test.owner=${run}`,'-p','127.0.0.1::5432','-e',`POSTGRES_DB=${database}`,'-e','POSTGRES_USER=fixture','-e',`POSTGRES_PASSWORD=${password}`,postgresImage]); owned=true;
    const info=JSON.parse(command('docker',['inspect',name]))[0];
    if(info.Config.Labels['tenglish.test.owner']!==run)throw new Error('Container ownership mismatch');
    const port=info.NetworkSettings.Ports['5432/tcp'][0];
    if(port.HostIp!=='127.0.0.1')throw new Error('Non-loopback test binding');
    let ready=false;
    for(let attempt=0;attempt<100;attempt++) {
      const check=spawnSync('docker',['exec',name,'pg_isready','-U','fixture','-d',database],{stdio:'ignore'});
      if(check.status===0){ready=true;break;}
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,100);
    }
    if(!ready)throw new Error('Disposable PostgreSQL did not become ready');
    function flyway(action,target,db=database) {
      const job=command('docker',['create','--platform','linux/amd64','--network',`container:${name}`,'--label',`tenglish.test.owner=${run}`,'-e',`FLYWAY_URL=jdbc:postgresql://localhost:5432/${db}`,'-e','FLYWAY_USER=fixture','-e',`FLYWAY_PASSWORD=${password}`,flywayImage,...(target?[`-target=${target}`]:[]),action]);
      try {
        command('docker',['cp',`${migration}/.`,`${job}:/flyway/sql`]);
        command('docker',['start','-a',job]);
      } finally {command('docker',['rm','-f','-v',job]);}
    }
    flyway('migrate','15'); flyway('validate','15');
    const before=command('docker',['exec',name,'psql','-U','fixture','-d',database,'-Atc','SELECT version || \'|\' || checksum FROM flyway_schema_history ORDER BY installed_rank']);
    // VOCAB-008: stop at V16, add a synthetic owner and note, then upgrade and check the V17 defaults and kept content.
    flyway('migrate','16');
    const psql=sql=>command('docker',['exec',name,'psql','-U','fixture','-d',database,'-v','ON_ERROR_STOP=1','-Atc',sql]);
    psql("INSERT INTO users(id,status) VALUES ('00000000-0000-4000-8000-0000000000a1','active'); INSERT INTO word_notes(id,user_id,normalized_term,term,meaning_en,created_at) VALUES ('00000000-0000-4000-8000-0000000000b1','00000000-0000-4000-8000-0000000000a1','harbor','harbor','a sheltered port','2026-01-01T00:00:00Z'); INSERT INTO learning_activity_days(user_id,learning_date,streak_period_id,effective_timezone,first_qualified_at) VALUES ('00000000-0000-4000-8000-0000000000a1','2026-01-01','00000000-0000-4000-8000-0000000000c1','UTC','2026-01-01T08:00:00Z'); INSERT INTO learning_streaks(user_id,current_streak,longest_streak,last_learning_date,current_period_id,streak_timezone,version) VALUES ('00000000-0000-4000-8000-0000000000a1',1,3,'2026-01-01','00000000-0000-4000-8000-0000000000c1','UTC',4)");
    // ARCH-008: a leftover Spring session (with its attribute row) must be gone after V22.
    psql("INSERT INTO spring_session VALUES ('00000000-0000-4000-8000-0000000000d1','00000000-0000-4000-8000-0000000000d2',0,0,1800,1800000,'old-admin'); INSERT INTO spring_session_attributes VALUES ('00000000-0000-4000-8000-0000000000d1','SPRING_SECURITY_CONTEXT',decode('00','hex'))");
    // CONTENT-010: stop at V23 with learned words in pre-re-level set ids for two owners, then check V24, the inverse
    // recovery script (docs/migrations/0022-content-010-inverse.sql) and a re-run of V24's statements.
    flyway('migrate','23');
    const ownerA='00000000-0000-4000-8000-0000000000a1', ownerB='00000000-0000-4000-8000-0000000000a2';
    psql(`INSERT INTO users(id,status) VALUES ('${ownerB}','active');
      INSERT INTO word_set_learned_words(user_id,set_id,word,learned_at) VALUES
        ('${ownerA}','a1-people-family-2','bear',now()), ('${ownerA}','toeic-hiring-hr-4','absent',now()), ('${ownerA}','a1-pronouns-1','it',now()),
        ('${ownerA}','zz-old-1','bear',now()), ('${ownerB}','a1-people-family-2','bear',now())`);
    const learnedRows=()=>psql("SELECT string_agg(right(user_id::text,2) || ':' || set_id || ':' || word, ',' ORDER BY user_id, set_id, word) FROM word_set_learned_words");
    const oldIds='a1:a1-people-family-2:bear,a1:a1-pronouns-1:it,a1:toeic-hiring-hr-4:absent,a1:zz-old-1:bear,a2:a1-people-family-2:bear';
    const newIds='a1:a1-people-2:bear,a1:a1-pronouns-1:it,a1:toeic-hiring-hr-2:absent,a1:zz-old-1:bear,a2:a1-people-2:bear';
    if(learnedRows()!==oldIds)throw new Error('CONTENT-010 fixture rows not as written: '+learnedRows());
    flyway('migrate'); flyway('validate');
    if(learnedRows()!==newIds)throw new Error('V24 did not move learned words per owner as mapped: '+learnedRows());
    const runSqlFile=(file,single)=>command('docker',['exec','-i',name,'psql','-U','fixture','-d',database,'-v','ON_ERROR_STOP=1','-q',...(single?['-1']:[])],{input:readFileSync(file,'utf8')});
    runSqlFile(resolve(root,'docs/migrations/0022-content-010-inverse.sql'),false);
    if(learnedRows()!==oldIds)throw new Error('The CONTENT-010 inverse script did not restore the old set ids: '+learnedRows());
    runSqlFile(resolve(migration,'V24__content_010_relevel_learned_words.sql'),true);
    if(learnedRows()!==newIds)throw new Error('Re-running V24 after the inverse script did not move the rows again: '+learnedRows());
    psql(`DELETE FROM word_set_learned_words; DELETE FROM users WHERE id='${ownerB}'`);
    console.log('PASS V24 moves learned words per owner to the CEFR re-level set ids, leaves unknown pairs, and the inverse script restores them');
    if(psql("SELECT count(*) FROM information_schema.tables WHERE table_name IN ('spring_session','spring_session_attributes')")!=='0')throw new Error('V22 upgrade did not drop the Spring session tables');
    if(psql('SELECT count(*) FROM users')!=='1')throw new Error('V22 upgrade changed users');
    console.log('PASS V22 upgrade drops the Spring session tables and keeps users');
    // CONTENT-007: V23 drops only exercise_attempts; exercises, learning_progress and the streak tables stay.
    if(psql("SELECT (to_regclass('public.exercise_attempts') IS NULL) || '|' || (SELECT count(*) FROM information_schema.tables WHERE table_schema='public' AND table_name IN ('exercises','exercise_translations','learning_progress','lesson_activity_credits','learning_streaks','learning_activity_days'))")!=='true|6')throw new Error('V23 upgrade did not drop only exercise_attempts');
    console.log('PASS V23 upgrade drops exercise_attempts and keeps progress, exercises and streak tables');
    const upgraded=psql("SELECT count(*) || '|' || term || '|' || meaning_en || '|' || (review_due_on = CURRENT_DATE) || '|' || review_interval_days || '|' || review_repetitions || '|' || review_ease_permille || '|' || review_lapses || '|' || (last_reviewed_at IS NULL) FROM word_notes GROUP BY term,meaning_en,review_due_on,review_interval_days,review_repetitions,review_ease_permille,review_lapses,last_reviewed_at");
    if(upgraded!=='1|harbor|a sheltered port|true|0|0|2500|0|true')throw new Error('V17 upgrade did not keep the note with SM-2 starting values');
    // PROGRESS-005: V18 only adds lesson_activity_credits; the existing streak day and counters stay exactly as they were.
    const streak=psql("SELECT current_streak || '|' || longest_streak || '|' || last_learning_date || '|' || version || '|' || (SELECT count(*) FROM learning_activity_days) || '|' || (SELECT count(*) FROM lesson_activity_credits) FROM learning_streaks");
    if(streak!=='1|3|2026-01-01|4|1|0')throw new Error('V18 upgrade changed existing streak data: '+streak);
    console.log('PASS V18 upgrade keeps existing streak rows and starts with no lesson credits');
    // PROGRESS-006: V19 adds a nullable daily_goal; existing users keep NULL and their other fields.
    const goal=psql("SELECT (daily_goal IS NULL) || '|' || status FROM users WHERE id='00000000-0000-4000-8000-0000000000a1'");
    if(goal!=='true|active')throw new Error('V19 upgrade changed the existing user: '+goal);
    console.log('PASS V19 upgrade leaves existing users without a daily goal');
    // CONTENT-003: V20 only adds nullable document columns to the empty lessons table; nothing is backfilled.
    const lessons=psql("SELECT (SELECT count(*) FROM lessons) || '|' || (SELECT count(*) FROM information_schema.columns WHERE table_name='lessons' AND column_name IN ('section','cefr','format','body_schema_version','body','body_sha256','published_key') AND is_nullable='YES')");
    if(lessons!=='0|7')throw new Error('V20 upgrade did not add the nullable document columns to an empty lessons table: '+lessons);
    console.log('PASS V20 upgrade adds lesson document columns without writing rows');
    // VOCAB-012: V21 only adds the empty word_set_learned_words table, which cascades with its owner.
    psql("INSERT INTO word_set_learned_words(user_id,set_id,word,learned_at) VALUES ('00000000-0000-4000-8000-0000000000a1','a1-pronouns-1','it',now())");
    if(psql('SELECT count(*) FROM word_set_learned_words')!=='1')throw new Error('V21 upgrade did not create word_set_learned_words');
    console.log('PASS V21 upgrade adds word_set_learned_words');
    // REVIEW-001: V25 adds the empty missed_item_reviews table, which holds only opaque keys and cascades with its owner.
    psql("INSERT INTO missed_item_reviews(user_id,item_key,review_due_on,last_missed_at) VALUES ('00000000-0000-4000-8000-0000000000a1','reading:morning-at-the-cafe:route','2026-01-01',now())");
    if(psql('SELECT count(*) FROM missed_item_reviews')!=='1')throw new Error('V25 upgrade did not create missed_item_reviews');
    if(psql("SELECT count(*) FROM information_schema.columns WHERE table_name='missed_item_reviews'")!=='9')throw new Error('V25 missed_item_reviews must hold only the key and the schedule');
    console.log('PASS V25 upgrade adds missed_item_reviews');
    // REVIEW-001 follow-up: V26 widens the key CHECK to a third kind; existing rows stay valid and unknown kinds stay rejected.
    psql("INSERT INTO missed_item_reviews(user_id,item_key,review_due_on,last_missed_at) VALUES ('00000000-0000-4000-8000-0000000000a1','japanese:minna-reading-1:q1','2026-01-01',now())");
    if(psql('SELECT count(*) FROM missed_item_reviews')!=='2')throw new Error('V26 did not accept a japanese key beside the existing row');
    let rejected=false;try{psql("INSERT INTO missed_item_reviews(user_id,item_key,review_due_on,last_missed_at) VALUES ('00000000-0000-4000-8000-0000000000a1','speaking:a:b','2026-01-01',now())");}catch{rejected=true;}
    if(!rejected)throw new Error('V26 must still reject unknown key kinds');
    console.log('PASS V26 upgrade accepts japanese keys and still rejects unknown kinds');
    psql("DELETE FROM users WHERE id='00000000-0000-4000-8000-0000000000a1'");
    if(psql('SELECT count(*) FROM word_notes')!=='0')throw new Error('Deleting the owner did not remove the note and its schedule');
    if(psql('SELECT count(*) FROM word_set_learned_words')!=='0')throw new Error('Deleting the owner did not remove learned words');
    if(psql('SELECT count(*) FROM missed_item_reviews')!=='0')throw new Error('Deleting the owner did not remove missed item reviews');
    console.log('PASS V16 to V17 upgrade keeps notes, sets SM-2 defaults and cascades with the owner');
    const after=command('docker',['exec',name,'psql','-U','fixture','-d',database,'-Atc',"SELECT version || '|' || checksum FROM flyway_schema_history ORDER BY installed_rank"]);
    // V1–V15 history must be unchanged; later versions are appended after it.
    if(!`${after}\n`.startsWith(`${before}\n`))throw new Error('Existing migration history changed');
    if(process.argv.includes('--capture-catalog')) {
      const {Pool}=require('pg');
      const pool=new Pool({host:'127.0.0.1',port:Number(port.HostPort),database,user:'fixture',password});
      try {
        const source=readFileSync(resolve(root,'FE/src/server/schema.ts'),'utf8');
        const sql=source.match(/export const catalogSql = `([\s\S]*?)`;/)[1];
        const rows=(await pool.query(sql)).rows;
        const contents=JSON.stringify(rows,null,2);
        console.log('*** Begin Patch\n*** Add File: '+resolve(root,'FE/src/server/schema-catalog.json')+'\n'+contents.split('\n').map(line=>'+'+line).join('\n')+'\n*** End Patch');
      } finally {await pool.end();}
      return;
    }
    env.ARCH_TEST_DATABASE_URL=`postgresql://fixture:${password}@127.0.0.1:${port.HostPort}/${database}`;
    env.ARCH_TEST_RUN=run;
    command(process.execPath,['node_modules/vitest/vitest.mjs','run','--config','vitest.server.config.mts'],{cwd:resolve(root,'FE'),env,stdio:'inherit'});
    command('docker',['exec',name,'createdb','-U','fixture',`${database}_fresh`]);
    flyway('migrate',undefined,`${database}_fresh`);
    const freshEnv={...env,ARCH_TEST_DATABASE_URL:env.ARCH_TEST_DATABASE_URL.replace(`/${database}`,`/${database}_fresh`),ARCH_TEST_FRESH:'1'};
    command(process.execPath,['node_modules/vitest/vitest.mjs','run','--config','vitest.server.config.mts'],{cwd:resolve(root,'FE'),env:freshEnv,stdio:'inherit'});
    console.log('PASS isolated PostgreSQL history adoption, schema and transaction tests');
    // Logged-in browser flows with APP_BACKEND=next against the same owned database (ARCH-007).
    command(process.execPath,['node_modules/@playwright/test/cli.js','test','--config','playwright.next.config.ts'],{cwd:resolve(root,'FE'),env,stdio:'inherit'});
    console.log('PASS Next-mode logged-in browser flows');
    // Spring was retired by ARCH-007 (last commit with BE/: b71acb4), so there is no Spring compatibility phase.
  } finally {
    if(owned) {
      const check=JSON.parse(command('docker',['inspect',name]))[0];
      if(check.Config.Labels['tenglish.test.owner']===run)command('docker',['rm','-f','-v',name]);
    }
  }
}

if(process.argv[1]===fileURLToPath(import.meta.url)) {
  if(!process.argv.includes('--allow-test-migrations'))throw new Error('Explicit --allow-test-migrations required');
  await runServerTests();
}
