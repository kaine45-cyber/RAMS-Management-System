export interface Allocation {
  allocationId: number;
  employeeId: number;
  employeeName: string;
  projectId: number;
  projectName: string;
  allocationPercent: number;
  roleInProject: string | null;
  startDate: string | null;
  endDate: string | null;
}

export interface AllocationRequest {
  employeeId: number;
  projectId: number;
  allocationPercent: number;
  roleInProject?: string | null;
  startDate?: string | null;
  endDate?: string | null;
}
