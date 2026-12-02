export type CriteriaVersionStatus = "DRAFT" | "CONFIRMED";

export interface Project {
  projectId: number;
  name: string;
  clientName: string | null;
  criteriaVersionStatus: CriteriaVersionStatus;
  createdAt: string;
}

export interface ProjectListData {
  projects: Project[];
}

export interface ProjectDetail {
  projectName: string;
  clientName: string | null;
}

export interface CreateProjectBody {
  name: string;
  clientName: string;
  criteriaText: string;
  file: readonly File[];
}

export interface CreateProjectData {
  projectId: number;
  criteriaVersionID: number;
}
