export type ProjectStatus = 'PLANNING' | 'ACTIVE' | 'COMPLETED';

export interface Project {
  projectId: number;
  projectCode: string;
  projectName: string;
  customer: string | null;
  startDate: string | null;
  endDate: string | null;
  status: ProjectStatus;
}

export interface ProjectRequest {
  projectCode: string;
  projectName: string;
  customer?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  status: ProjectStatus;
}
