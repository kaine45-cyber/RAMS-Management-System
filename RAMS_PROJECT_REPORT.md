# BÁO CÁO MOCK PROJECT
## Đề tài: Resource Allocation Management System (RAMS)
---
### 👤 Thông tin học viên
*   **Họ và tên**: Chưa cung cấp
*   **Account**: kaine45-cyber
*   **Lớp**: Chưa cung cấp
---
### 🔗 Đường dẫn mã nguồn (GitHub Repository)
*   **Link GitHub Repository**: [https://github.com/kaine45-cyber/RAMS-Management-System](https://github.com/kaine45-cyber/RAMS-Management-System)
*   **Backend Source**: [https://github.com/kaine45-cyber/RAMS-Management-System/tree/main/src](https://github.com/kaine45-cyber/RAMS-Management-System/tree/main/src)
*   **Frontend Source**: [https://github.com/kaine45-cyber/RAMS-Management-System/tree/main/rams-frontend](https://github.com/kaine45-cyber/RAMS-Management-System/tree/main/rams-frontend)
---
### 🛠️ Tóm tắt các nội dung dự án đã thực hiện
Dự án **RAMS** (Resource Allocation Management System) là hệ thống quản lý phân bổ nguồn lực cho doanh nghiệp, hỗ trợ theo dõi nhân sự, dự án, tỷ lệ phân bổ công việc, tình trạng quá tải và năng lực còn trống của từng nhân sự. Dự án được xây dựng theo mô hình full-stack với **Spring Boot Backend**, **Angular 21 Frontend** và cơ sở dữ liệu **PostgreSQL**.

1.  **Quản lý nhân sự (Employee Management)**:
    *   Hệ thống cho phép tạo mới nhân sự, xem danh sách nhân sự và xem chi tiết từng nhân sự.
    *   Mỗi nhân sự được quản lý các thông tin chính gồm mã nhân viên, họ tên, email, vai trò và phòng ban.
    *   Hệ thống có chức năng xem workload của từng nhân sự, bao gồm tổng phần trăm đã được phân bổ và phần trăm capacity còn trống.

2.  **Quản lý dự án (Project Management)**:
    *   Hệ thống cho phép tạo mới dự án, xem danh sách dự án và xem chi tiết từng dự án.
    *   Mỗi dự án có các thông tin như mã dự án, tên dự án, khách hàng, ngày bắt đầu, ngày kết thúc và trạng thái.
    *   Dự án được phân loại theo trạng thái `PLANNING`, `ACTIVE`, `COMPLETED`, giúp quản lý vòng đời dự án rõ ràng.

3.  **Quản lý phân bổ nguồn lực (Resource Allocation)**:
    *   Hệ thống cho phép tạo, cập nhật, xóa và xem danh sách phân bổ nhân sự vào dự án.
    *   Mỗi allocation lưu thông tin nhân sự, dự án, phần trăm phân bổ, vai trò trong dự án, ngày bắt đầu và ngày kết thúc.
    *   Danh sách allocation có thể lọc theo nhân sự hoặc dự án để phục vụ màn hình chi tiết Employee/Project.
    *   Giao diện allocation hỗ trợ tạo mới, chỉnh sửa, xóa có xác nhận và hiển thị mức độ rủi ro theo workload.

4.  **Ràng buộc nghiệp vụ (Business Rules)**:
    *   Phần trăm allocation của mỗi bản ghi phải nằm trong khoảng từ `1%` đến `100%`.
    *   Tổng allocation của một nhân sự không được vượt quá `100%`, giúp tránh phân bổ quá tải.
    *   Hệ thống không cho phép phân bổ nhân sự vào dự án đã hoàn thành (`COMPLETED`).
    *   Khi tạo hoặc sửa allocation, frontend hiển thị capacity còn lại của nhân sự và cảnh báo nếu phần trăm phân bổ vượt quá khả năng hiện tại.

5.  **Báo cáo và thống kê nguồn lực (Reports & Dashboard)**:
    *   Dashboard hiển thị tổng số nhân sự, số dự án đang active, số nhân sự còn available và số nhân sự bị overload.
    *   Hệ thống có biểu đồ workload overview giúp quan sát nhanh mức độ sử dụng nguồn lực của từng nhân sự.
    *   Capacity distribution thể hiện tỷ lệ nhân sự ở các nhóm an toàn, gần quá tải và quá tải.
    *   Reports gồm 3 nhóm chính: utilization report, available resources và overloaded employees.
    *   Các danh sách dài được hỗ trợ phân trang để tăng trải nghiệm sử dụng.

6.  **AI Insights dạng rule-based**:
    *   Hệ thống có chức năng gợi ý nhân sự phù hợp dựa trên câu query, vai trò cần tìm và phần trăm available mong muốn.
    *   Chức năng risk detection phân tích dữ liệu capacity hiện tại để đưa ra mức độ rủi ro và cảnh báo.
    *   AI Insights hiện được xây dựng theo hướng rule-based parsing, phù hợp cho demo ổn định và không phụ thuộc dịch vụ AI bên ngoài.

7.  **Giao diện người dùng (Frontend)**:
    *   Frontend được xây dựng bằng **Angular 21**, sử dụng **Standalone Components**, **Signals**, **Reactive Forms**, **Angular Material** và **SCSS**.
    *   Giao diện gồm sidebar, topbar, breadcrumb, dashboard, employees, projects, allocations, reports và AI insights.
    *   Các màn hình chính có trạng thái loading, empty state, error state, popup form và thông báo snackbar.
    *   Thiết kế dashboard và các bảng dữ liệu theo phong cách enterprise dashboard, dễ đọc và thuận tiện cho nghiệp vụ quản lý nguồn lực.

8.  **Backend API và kiến trúc kỹ thuật**:
    *   Backend được xây dựng bằng **Java 17**, **Spring Boot 3.3.5**, **Spring Web**, **Spring Data JPA**, **Bean Validation** và **PostgreSQL**.
    *   Dự án tổ chức theo các lớp Controller, Service, Repository, Entity, DTO và Exception Handler.
    *   API có Swagger/OpenAPI để hỗ trợ kiểm thử và tài liệu hóa endpoint.
    *   Error response được chuẩn hóa theo dạng `{ "message": "..." }`, giúp frontend xử lý lỗi thống nhất.

9.  **Cấu hình chạy và triển khai**:
    *   Dự án có `Dockerfile` để build backend thành container.
    *   `docker-compose.yml` hỗ trợ chạy PostgreSQL và backend API.
    *   Frontend có `proxy.conf.json` để proxy `/api` về backend trong môi trường development.
    *   README cung cấp hướng dẫn chạy backend, frontend, Docker Compose, Swagger UI và các API chính.

---
### ✅ Kết quả đạt được
*   Hoàn thành hệ thống quản lý phân bổ nguồn lực với các module chính: Employees, Projects, Allocations, Reports, Dashboard và AI Insights.
*   Đảm bảo các business rules quan trọng của bài toán resource allocation.
*   Cung cấp giao diện quản trị trực quan, có phân trang, popup form và biểu đồ/tổng quan workload.
*   Backend và frontend được kết nối thông qua REST API, có cấu hình proxy/CORS phục vụ phát triển local.
*   Dự án có khả năng chạy local với PostgreSQL, Maven, Angular CLI và Docker Compose.

---
### 📌 Kết luận
Dự án **RAMS Management System** đã xây dựng được một hệ thống quản lý nguồn lực tương đối hoàn chỉnh, đáp ứng các nghiệp vụ chính của bài toán phân bổ nhân sự vào dự án. Hệ thống giúp quản lý thông tin nhân sự, dự án, allocation, theo dõi tình trạng sử dụng capacity, phát hiện nhân sự quá tải và hỗ trợ gợi ý nguồn lực thông qua AI Insights dạng rule-based. Đây là nền tảng tốt để tiếp tục mở rộng các chức năng nâng cao như phân quyền người dùng, CRUD đầy đủ cho tất cả thực thể, dashboard analytics chuyên sâu và triển khai frontend cùng backend trên môi trường production.
