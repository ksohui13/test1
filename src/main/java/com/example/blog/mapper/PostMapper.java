package com.example.blog.mapper;

import com.example.blog.domain.Post;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;
import java.util.Optional;

@Mapper
public interface PostMapper {
    int insert(Post post);

    Optional<Post> findById(@Param("id") Long id);

    List<Post> findPage(@Param("limit") int limit,
                        @Param("offset") int offset);

    long countAll();

    int update(Post post);

    int softDelete(@Param("id") Long id);

    int increaseViewCount(@Param("id") Long id);
}
