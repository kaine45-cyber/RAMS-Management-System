export interface UtilizationRow {
  employeeId: number;
  employeeName: string;
  totalAllocation: number;
}

export interface AvailableResourceRow extends UtilizationRow {
  available: number;
}
