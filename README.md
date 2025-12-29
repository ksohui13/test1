# Blog CRUD (Java 17 + Spring Boot 3 + MyBatis) + Simple UI

## Run
- Requires Java 17+
- If you have Gradle installed:
  ```bash
  gradle bootRun
  ```
- Or generate wrapper once (requires gradle installed):
  ```bash
  gradle wrapper
  ./gradlew bootRun
  ```

## UI
- Open in browser: http://localhost:8080/

## Endpoints
- POST   /api/posts
- GET    /api/posts/{id}?increaseView=true|false
- GET    /api/posts?page=1&size=10
- GET    /api/posts/count
- PUT    /api/posts/{id}
- DELETE /api/posts/{id}   (soft delete)

## H2 Console
- http://localhost:8080/h2-console
- JDBC URL: jdbc:h2:mem:blogdb;MODE=MySQL;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE
