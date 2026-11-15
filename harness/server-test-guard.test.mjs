import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assertIsolatedEnvironment, assertLocalDockerEndpoint } from './server-test-guard.mjs';
import { parseOptions } from './verify.mjs';
test('rejects inherited database and remote Docker targets before execution',()=>{
  for(const key of ['DATABASE_URL','PGHOST','DB_PASSWORD','TEST_DB_URL','SPRING_DATASOURCE_URL','DOCKER_HOST','DOCKER_CONTEXT','FLYWAY_URL']) assert.throws(()=>assertIsolatedEnvironment({[key]:'external'}),/Refusing inherited/);
  assert.doesNotThrow(()=>assertIsolatedEnvironment({PATH:'/bin'}));
});
test('server migrations require an explicit opt-in',()=>{
  assert.throws(()=>parseOptions(['--server-integration']),/allow-test-migrations/);
  assert.equal(parseOptions(['--server-integration','--allow-test-migrations']).serverIntegration,true);
});
test('rejects active remote Docker contexts even without DOCKER_HOST',()=>{
  for(const endpoint of ['ssh://remote','tcp://remote:2376','npipe:////remote/pipe/docker_engine','npipe:////./pipe/../x',undefined]) assert.throws(()=>assertLocalDockerEndpoint(endpoint),/local Docker socket/);
  assert.doesNotThrow(()=>assertLocalDockerEndpoint('unix:///var/run/docker.sock'));
  assert.doesNotThrow(()=>assertLocalDockerEndpoint('npipe:////./pipe/dockerDesktopLinuxEngine'));
});
