-- ARCH-008: remove the Spring Session tables retired by ARCH-007 (docs/migrations/0020-arch-008-drop-spring-session.md).
DROP TABLE IF EXISTS spring_session_attributes;
DROP TABLE IF EXISTS spring_session;
