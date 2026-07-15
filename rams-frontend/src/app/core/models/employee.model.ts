export interface Employee {
  employeeId: number;
  employeeCode: string;
  fullName: string;
  email: string;
  role: string | null;
  department: string | null;
}

export interface EmployeeRequest {
  employeeCode: string;
  fullName: string;
  email: string;
  role?: string | null;
  department?: string | null;
}

export interface Workload {
  employeeId: number;
  employeeName: string;
  totalAllocation: number;
  available: number;
}
