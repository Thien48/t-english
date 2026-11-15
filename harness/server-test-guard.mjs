export function assertIsolatedEnvironment(env) {
  for (const [key,value] of Object.entries(env)) {
    if (value && /^(?:PG|DATABASE_|DB_|TEST_DB_|SPRING_|FLYWAY_|DOCKER_HOST$|DOCKER_CONTEXT$|JAVA_TOOL_OPTIONS$|JDK_JAVA_OPTIONS$|_JAVA_OPTIONS$|MAVEN_OPTS$|MAVEN_ARGS$)/i.test(key)) {
      throw new Error(`Refusing inherited ${key} for disposable server tests`);
    }
  }
}

export function assertLocalDockerEndpoint(value) {
  if(typeof value !== 'string' || !(value.startsWith('unix://') || /^npipe:\/\/\/\/\.\/pipe\/[A-Za-z0-9_.-]+$/.test(value))) throw new Error('Only a local Docker socket is permitted');
}
