package com.tenglish.progress.api;

import java.util.List;

public record ProgressPageResponse(List<ProgressResponse> items, int page, int size, boolean hasMore) {
    public ProgressPageResponse {
        items = List.copyOf(items);
    }
}
