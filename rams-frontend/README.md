# RAMS Frontend

Frontend Angular cho hệ thống RAMS (Resource Allocation Management System). Ứng dụng cung cấp giao diện quản trị để theo dõi nhân sự, dự án, phân bổ nguồn lực, báo cáo capacity và AI Insights.

Backend Spring Boot nằm ở thư mục root của repository.

## Tính năng giao diện

- Dashboard tổng quan với KPI cards, workload chart và capacity distribution.
- Employees: danh sách nhân sự, tìm kiếm, lọc, thêm nhân sự, xem chi tiết nhân sự.
- Projects: danh sách dự án, tìm kiếm, lọc trạng thái, tạo project, xem chi tiết project.
- Allocations: danh sách allocation, phân trang, tạo, sửa, xóa allocation.
- Reports: 3 tab báo cáo gồm utilization, available resources và overloaded employees.
- AI Insights: gợi ý nhân sự phù hợp và phân tích risk theo dữ liệu capacity.
- Popup form, snackbar, loading state, empty state, error state.
- Sidebar có chế độ thu gọn, responsive layout cho màn hình nhỏ.

## Tech Stack

- Angular 21
- Angular Material 21
- Angular CDK
- Standalone Components
- Signals
- Reactive Forms
- New Angular control flow: `@if`, `@for`
- SCSS
- RxJS
- TypeScript 5.9
- Vitest, jsdom

## Cấu trúc thư mục

```text
rams-frontend/
├── proxy.conf.json
├── src/
│   ├── app/
│   │   ├── core/
│   │   │   ├── models/
│   │   │   ├── services/
│   │   │   └── interceptors/
│   │   ├── features/
│   │   │   ├── ai/
│   │   │   ├── allocations/
│   │   │   ├── dashboard/
│   │   │   ├── employees/
│   │   │   ├── projects/
│   │   │   └── reports/
│   │   ├── layouts/
│   │   └── shared/
│   ├── index.html
│   ├── main.ts
│   └── styles.scss
├── angular.json
├── package.json
└── tsconfig.json
```

## Yêu cầu môi trường

- Node.js phiên bản tương thích Angular 21
- npm 10+
- Angular CLI 21, có thể dùng qua `npm run ng`
- Backend RAMS đang chạy tại `http://localhost:8080`

## Cài đặt

Từ thư mục frontend:

```bash
cd rams-frontend
npm install
```

## Chạy development server

Chạy backend trước từ repository root:

```bash
docker compose up -d --build app
```

Chạy frontend:

```bash
npm start
```

Mở ứng dụng:

```text
http://localhost:4200
```

Script `npm start` sử dụng:

```bash
ng serve --proxy-config proxy.conf.json
```

Proxy config:

```json
{
  "/api": {
    "target": "http://localhost:8080",
    "secure": false,
    "pathRewrite": {
      "^/api": ""
    }
  }
}
```

Nhờ proxy này, frontend gọi backend qua `/api/employees`, `/api/projects`, `/api/allocations`, ...

## Scripts

| Script | Mô tả |
| --- | --- |
| `npm start` | Chạy Angular dev server với proxy |
| `npm run build` | Build production bundle |
| `npm run watch` | Build watch mode cho development |
| `npm test` | Chạy unit tests |
| `npm run ng -- <command>` | Chạy Angular CLI command |

## Routing chính

| Route | Màn hình |
| --- | --- |
| `/dashboard` | Dashboard tổng quan nguồn lực |
| `/employees` | Quản lý nhân sự |
| `/employees/:id` | Chi tiết nhân sự và allocation history |
| `/projects` | Quản lý dự án |
| `/projects/:id` | Chi tiết dự án và team allocation |
| `/allocations` | Danh sách allocation |
| `/allocations/new` | Tạo allocation |
| `/allocations/:id/edit` | Sửa allocation |
| `/reports` | Báo cáo utilization, available, overloaded |
| `/ai` | AI Insights |

## Kết nối API

Các service trong `src/app/core/services/` gọi backend qua prefix `/api`:

- `EmployeeService` -> `/api/employees`
- `ProjectService` -> `/api/projects`
- `AllocationService` -> `/api/allocations`
- `ReportService` -> `/api/reports`
- `AiService` -> `/api/ai`

Lỗi API được đọc từ response dạng:

```json
{
  "message": "Error message"
}
```

`error.interceptor.ts` chuyển lỗi về `ApiError` để component hiển thị snackbar hoặc error state.

## Form validation

Frontend mirror các rule quan trọng của backend:

- Employee form yêu cầu employee code, full name, email hợp lệ.
- Project form yêu cầu project code, project name và status.
- Allocation form yêu cầu employee, project, allocation percentage.
- Allocation percentage phải từ `1` đến `100`.
- End date phải sau hoặc bằng start date.
- Khi chọn employee, form gọi workload API để cảnh báo nếu allocation vượt available capacity.
- Project `COMPLETED` không được chọn khi tạo allocation mới.

## Build

```bash
npm run build
```

Output:

```text
dist/rams-frontend
```

## Test

```bash
npm test
```

Nếu cần chạy một lần trong CI:

```bash
npm test -- --watch=false
```

## Quy ước phát triển

- Ưu tiên standalone components.
- Dùng signals cho local UI state.
- Dùng reactive forms cho form nghiệp vụ.
- Dùng Angular Material cho controls chuẩn: dialog, form field, select, button, snack bar, tabs.
- Shared UI component nằm trong `src/app/shared/components`.
- API models nằm trong `src/app/core/models` và bám theo DTO backend.

## Troubleshooting

- Nếu frontend không gọi được API, kiểm tra backend đã chạy tại `http://localhost:8080`.
- Nếu request `/api/...` bị 404, kiểm tra `proxy.conf.json` có được dùng qua `npm start` không.
- Nếu chạy `ng serve` trực tiếp không có proxy, frontend có thể không gọi được backend đúng cách; hãy dùng `npm start`.
- Nếu dependency lỗi sau khi đổi branch, xóa `node_modules` và chạy lại `npm install`.
- Nếu build trong môi trường sandbox bị lỗi quyền đọc file, chạy build trong terminal bình thường của máy.
