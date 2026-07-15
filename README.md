# Project Resource Allocation Management System

Spring Boot backend for managing employees, projects, allocations, workload reports, and simple rule-based AI demo endpoints.

## Tech Stack

- Java 17
- Spring Boot 3
- Spring Data JPA
- PostgreSQL
- Maven
- Swagger/OpenAPI
- JUnit 5 + Mockito
- Docker Compose

## Run Locally

Start PostgreSQL:

```bash
docker run -d --name rams-postgres -p 55432:5432 -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=resource_db postgres:16
```

Run the API:

```bash
mvn spring-boot:run
```

Swagger UI:

```text
http://localhost:8080/swagger-ui.html
```

The local PostgreSQL port is `55432` to avoid conflicts with an existing PostgreSQL service on `5432`.

## Run With Docker Compose

```bash
docker compose up --build
```

If your Docker installation uses the standalone Compose command, run:

```bash
docker-compose up --build
```

Stop local containers:

```bash
docker-compose down
```

## Main APIs

- `POST /employees`
- `GET /employees`
- `GET /employees/{id}`
- `GET /employees/{id}/workload`
- `POST /projects`
- `GET /projects`
- `GET /projects/{id}`
- `POST /allocations`
- `PUT /allocations/{id}`
- `DELETE /allocations/{id}`
- `GET /reports/utilization`
- `GET /reports/available`
- `GET /reports/overloaded`
- `POST /ai/recommend`
- `POST /ai/risk`

## Frontend

Angular 21 frontend is in `rams-frontend/`.

Run the backend first:

```bash
docker-compose up -d --build app
```

Run the frontend dev server:

```bash
cd rams-frontend
npm start
```

Frontend URL:

```text
http://localhost:4200
```

The Angular dev server uses `rams-frontend/proxy.conf.json` to proxy `/api` to `http://localhost:8080`.

Frontend verification:

```bash
cd rams-frontend
npm run build
npm test -- --watch=false
```

## Business Rules

- Allocation percent must be from 1 to 100.
- Total allocation for one employee must not exceed 100%.
- Allocation to a `COMPLETED` project is rejected.

Error responses use a consistent shape:

```json
{
  "message": "Employee allocation exceeds 100%"
}
```

## Example Requests

Create allocation:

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

AI recommendation:

```json
{
  "query": "Find Java Developer with at least 50% available"
}
```

## Verification

```bash
mvn test
```

Package the application:

```bash
mvn package
```
