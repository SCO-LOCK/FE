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
