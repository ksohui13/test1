package com.example.blog.service;

import com.example.blog.domain.Post;
import com.example.blog.dto.PostCreateRequest;
import com.example.blog.dto.PostResponse;
import com.example.blog.dto.PostUpdateRequest;
import com.example.blog.exception.NotFoundException;
import com.example.blog.mapper.PostMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PostService {
    private final PostMapper postMapper;

    public PostService(PostMapper postMapper) {
        this.postMapper = postMapper;
    }

    @Transactional
    public Long create(PostCreateRequest req) {
        Post p = new Post();
        p.setTitle(req.getTitle());
        p.setContent(req.getContent());
        p.setAuthor(req.getAuthor());
        postMapper.insert(p);
        return p.getId();
    }

    @Transactional
    public PostResponse get(Long id, boolean increaseView) {
        if (increaseView) {
            int updated = postMapper.increaseViewCount(id);
            if (updated == 0) throw new NotFoundException("게시글이 존재하지 않습니다. id=" + id);
        }

        Post p = postMapper.findById(id)
                .orElseThrow(() -> new NotFoundException("게시글이 존재하지 않습니다. id=" + id));

        return PostResponse.of(
                p.getId(), p.getTitle(), p.getContent(), p.getAuthor(),
                p.getViewCount(), p.getCreatedAt(), p.getUpdatedAt()
        );
    }

    @Transactional(readOnly = true)
    public List<PostResponse> list(int page, int size) {
        int safePage = Math.max(page, 1);
        int safeSize = Math.min(Math.max(size, 1), 50);
        int offset = (safePage - 1) * safeSize;

        return postMapper.findPage(safeSize, offset).stream()
                .map(p -> PostResponse.of(
                        p.getId(), p.getTitle(), p.getContent(), p.getAuthor(),
                        p.getViewCount(), p.getCreatedAt(), p.getUpdatedAt()
                ))
                .toList();
    }

    @Transactional(readOnly = true)
    public long count() {
        return postMapper.countAll();
    }

    @Transactional
    public void update(Long id, PostUpdateRequest req) {
        Post p = new Post();
        p.setId(id);
        p.setTitle(req.getTitle());
        p.setContent(req.getContent());

        int updated = postMapper.update(p);
        if (updated == 0) throw new NotFoundException("게시글이 존재하지 않습니다. id=" + id);
    }

    @Transactional
    public void delete(Long id) {
        int updated = postMapper.softDelete(id);
        if (updated == 0) throw new NotFoundException("게시글이 존재하지 않습니다. id=" + id);
    }
}
