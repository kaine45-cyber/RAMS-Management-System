# RAMS Backend - Resource Allocation Management System

RAMS (Resource Allocation Management System) là backend Spring Boot cho hệ thống quản lý phân bổ nguồn lực. Hệ thống hỗ trợ quản lý nhân sự, dự án, allocation, báo cáo workload/capacity và các API AI Insights dạng rule-based.

Frontend Angular nằm trong thư mục [rams-frontend](./rams-frontend).

## Tính năng chính

- Quản lý nhân sự: tạo mới, xem danh sách, xem chi tiết và xem workload.
- Quản lý dự án: tạo mới, xem danh sách, xem chi tiết, quản lý trạng thái `PLANNING`, `ACTIVE`, `COMPLETED`.
- Quản lý allocation: tạo, cập nhật, xóa, xem danh sách và lọc theo nhân sự hoặc dự án.
- Báo cáo nguồn lực: utilization, available resources, overloaded employees.
- AI Insights rule-based: gợi ý nhân sự phù hợp và phân tích rủi ro capacity.
- Swagger/OpenAPI phục vụ kiểm thử API.
- Docker Compose hỗ trợ chạy PostgreSQL và backend API.

## Tech Stack

- Java 17
- Spring Boot 3.3.5
- Spring Web
- Spring Data JPA
- Bean Validation
- PostgreSQL
- Maven
- Springdoc OpenAPI
- JUnit 5, Mockito
- Docker, Docker Compose

## Cấu trúc thư mục

```text
.
├── src/main/java/com/example/resource
│   ├── config/          # CORS, OpenAPI config
│   ├── controller/      # REST controllers
│   ├── dto/             # Request/response DTOs
│   ├── entity/          # JPA entities
│   ├── exception/       # Custom exceptions + global handler
│   ├── repository/      # Spring Data repositories
│   └── service/         # Service interfaces + implementations
├── src/main/resources
│   ├── application.yml
│   ├── schema.sql
│   └── data.sql
├── src/test/java        # Unit tests
├── rams-frontend/       # Angular frontend
├── docker-compose.yml
├── Dockerfile
└── pom.xml
```

## Yêu cầu môi trường

- Java 17
- Maven 3.9+
- Docker Desktop, nếu chạy bằng Docker Compose
- PostgreSQL 16, nếu chạy database local thủ công

## Cấu hình database

Mặc định ứng dụng đọc cấu hình từ `src/main/resources/application.yml`:

```yaml
spring:
  datasource:
    url: jdbc:postgresql://localhost:55432/resource_db
    username: postgres
    password: postgres
server:
  port: 8080
```

Có thể override bằng biến môi trường:

```text
SPRING_DATASOURCE_URL
SPRING_DATASOURCE_USERNAME
SPRING_DATASOURCE_PASSWORD
```

## Chạy backend local

Khởi động PostgreSQL bằng Docker:

```bash
docker run -d --name rams-postgres -p 55432:5432 -e POSTGRES_DB=resource_db -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres postgres:16
```

Chạy Spring Boot API:

```bash
mvn spring-boot:run
```

Backend chạy tại:

```text
http://localhost:8080
```

Swagger UI:

```text
http://localhost:8080/swagger-ui.html
```

## Chạy bằng Docker Compose

Build và chạy PostgreSQL + backend:

```bash
docker compose up --build
```

Nếu môi trường dùng lệnh Compose cũ:

```bash
docker-compose up --build
```

Chạy nền:

```bash
docker compose up -d --build
```

Dừng services:

```bash
docker compose down
```

Xóa cả volume database:

```bash
docker compose down -v
```

## API chính

### Employees

| Method | Endpoint | Mô tả |
| --- | --- | --- |
| `POST` | `/employees` | Tạo nhân sự |
| `GET` | `/employees` | Lấy danh sách nhân sự |
| `GET` | `/employees/{id}` | Lấy chi tiết nhân sự |
| `GET` | `/employees/{id}/workload` | Lấy workload của nhân sự |

### Projects

| Method | Endpoint | Mô tả |
| --- | --- | --- |
| `POST` | `/projects` | Tạo dự án |
| `GET` | `/projects` | Lấy danh sách dự án |
| `GET` | `/projects/{id}` | Lấy chi tiết dự án |

### Allocations

| Method | Endpoint | Mô tả |
| --- | --- | --- |
| `GET` | `/allocations` | Lấy danh sách allocation |
| `GET` | `/allocations?employeeId={id}` | Lọc allocation theo nhân sự |
| `GET` | `/allocations?projectId={id}` | Lọc allocation theo dự án |
| `GET` | `/allocations/{id}` | Lấy chi tiết allocation |
| `POST` | `/allocations` | Tạo allocation |
| `PUT` | `/allocations/{id}` | Cập nhật allocation |
| `DELETE` | `/allocations/{id}` | Xóa allocation |

### Reports

| Method | Endpoint | Mô tả |
| --- | --- | --- |
| `GET` | `/reports/utilization` | Tổng allocation theo nhân sự |
| `GET` | `/reports/available` | Danh sách nhân sự còn capacity |
| `GET` | `/reports/overloaded` | Danh sách nhân sự quá tải trên 90% |

### AI Insights

| Method | Endpoint | Mô tả |
| --- | --- | --- |
| `POST` | `/ai/recommend` | Gợi ý nhân sự theo query |
| `POST` | `/ai/risk` | Phân tích rủi ro capacity |

## Business Rules

- `allocationPercent` phải từ `1` đến `100`.
- Tổng allocation của một nhân sự không được vượt quá `100%`.
- Không cho phép phân bổ nhân sự vào project có trạng thái `COMPLETED`.
- Khi sửa allocation, hệ thống loại trừ allocation hiện tại trước khi kiểm tra tổng capacity.
- Lỗi API được trả về theo format thống nhất:

```json
{
  "message": "Employee allocation exceeds 100%"
}
```

## Ví dụ request

Tạo allocation:

```json
{
  "employeeId": 1,
  "projectId": 1,
  "allocationPercent": 60,
  "roleInProject": "Backend Developer",
  "startDate": "2026-01-01",
  "endDate": "2026-06-30"
}
```

Gợi ý nhân sự:

```json
{
  "query": "Find Java Developer with at least 50% available"
}
```

Phân tích rủi ro:

```json
{
  "query": "Next sprint needs 2 more Java Developers"
}
```

## Kiểm thử

Chạy unit tests:

```bash
mvn test
```

Đóng gói ứng dụng:

```bash
mvn package
```

Build Docker image:

```bash
docker build -t rams-api .
```

## Chạy cùng frontend

Chạy backend trước:

```bash
docker compose up -d --build app
```

Sau đó chạy frontend:

```bash
cd rams-frontend
npm install
npm start
```

Frontend mặc định chạy tại:

```text
http://localhost:4200
```

Angular dev server proxy `/api` về `http://localhost:8080`, nên frontend gọi API qua `/api/...`.

## Troubleshooting

- Nếu PostgreSQL local đang dùng cổng `5432`, dự án dùng cổng host `55432` để tránh conflict.
- Nếu backend không kết nối được database, kiểm tra container `rams-postgres` đã healthy chưa.
- Nếu frontend gọi API lỗi CORS, ưu tiên chạy frontend bằng `npm start` để dùng proxy; backend cũng đã cấu hình CORS cho `localhost:4200`.
- Nếu schema không khớp entity, kiểm tra `schema.sql` và cấu hình `spring.jpa.hibernate.ddl-auto=validate`.
