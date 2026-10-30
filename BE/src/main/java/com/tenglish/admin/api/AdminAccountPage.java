package com.tenglish.admin.api;

import java.util.List;

public record AdminAccountPage(List<AdminAccountSummary> items, int page, int size, long total, boolean hasMore) {}
