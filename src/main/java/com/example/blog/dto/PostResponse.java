package com.example.blog.dto;

import java.time.LocalDateTime;

public class PostResponse {
    private Long id;
    private String title;
    private String content;
    private String author;
    private Long viewCount;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static PostResponse of(Long id, String title, String content, String author,
                                  Long viewCount, LocalDateTime createdAt, LocalDateTime updatedAt) {
        PostResponse r = new PostResponse();
        r.id = id; r.title = title; r.content = content; r.author = author;
        r.viewCount = viewCount; r.createdAt = createdAt; r.updatedAt = updatedAt;
        return r;
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getContent() { return content; }
    public String getAuthor() { return author; }
    public Long getViewCount() { return viewCount; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
