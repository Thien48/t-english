package com.tenglish.admin.service;

import java.io.Serializable;
import java.util.UUID;

public record AdminPrincipal(UUID id, String email, String displayName) implements Serializable {}
