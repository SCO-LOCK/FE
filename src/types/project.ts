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

export interface StartCriteriaExtractionData {
  extractionRunId: number;
}

type ProjectCriteriaItem = {
  title: string;
  content: string;
} & ({ itemId: number; id?: never } | { id: number; itemId?: never });

export interface CriteriaExtractionData extends StartCriteriaExtractionData {
  status: "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";
  items: ProjectCriteriaItem[];
  errorCode?: string;
  message?: string;
}

export interface ProjectCriteriaData {
  projectId: number;
  versionNo: number;
  status: CriteriaVersionStatus;
  items: ProjectCriteriaItem[];
}

export interface ConfirmCriteriaItem {
  id: number;
  title: string;
  content: string;
}

export interface ConfirmCriteriaBody {
  items: ConfirmCriteriaItem[];
}
