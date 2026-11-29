export type ProjectStatus =
  | "EXTRACTING"
  | "EXTRACTION_FAILED"
  | "BASELINE_REVIEW"
  | "ACTIVE";

export interface Project {
  projectId: number;
  name: string;
  company: string | null;
  status: ProjectStatus;
  createdAt: string;
}

export interface ProjectRequest {
  requestId: number;
  title: string;
  isAnalyzed: boolean;
  createdAt: string;
}