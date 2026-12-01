import type {
  CreateProjectBody,
  CreateProjectData,
  Project,
  ProjectDetail,
  ProjectListData,
} from "../types/project";
import { fetchData } from "./apiClient";

export function createProject(
  { name, clientName, criteriaText, file }: CreateProjectBody,
  signal?: AbortSignal,
): Promise<CreateProjectData> {
  const body = new FormData();
  body.set("name", name);
  body.set("clientName", clientName);
  body.set("criteriaText", criteriaText);
  for (const attachment of file) body.append("file", attachment);

  return fetchData<CreateProjectData>("/projects", { method: "POST", body, signal });
}

export async function getProjects(signal?: AbortSignal): Promise<Project[]> {
  const { projects } = await fetchData<ProjectListData>("/projects", {
    cache: "no-store",
    signal,
  });

  return projects;
}

export function getProject(projectId: number, signal?: AbortSignal): Promise<ProjectDetail> {
  return fetchData<ProjectDetail>(`/projects/${projectId}`, { cache: "no-store", signal });
}
