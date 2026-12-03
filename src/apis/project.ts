import type {
  ConfirmCriteriaBody,
  CreateProjectBody,
  CreateProjectData,
  CriteriaExtractionData,
  Project,
  ProjectCriteriaData,
  ProjectDetail,
  ProjectListData,
  StartCriteriaExtractionData,
} from "../types/project";
import { fetchData, sendRequest } from "./apiClient";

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

export async function startCriteriaExtraction(
  projectId: number,
  idempotencyKey: string,
  signal?: AbortSignal,
) {
  const data = await fetchData<StartCriteriaExtractionData>(
    `/projects/${projectId}/criteria/extractions`,
    { method: "POST", headers: { "Idempotency-Key": idempotencyKey }, signal },
  );

  if (!Number.isSafeInteger(data.extractionRunId) || data.extractionRunId <= 0) {
    throw new Error("제작 기준 추출 ID를 받지 못했어요.");
  }

  return data;
}

export function getCriteriaExtraction(
  projectId: number,
  extractionRunId: number,
  signal?: AbortSignal,
) {
  return fetchData<CriteriaExtractionData>(
    `/projects/${projectId}/criteria/extractions/${extractionRunId}`,
    { headers: { "Content-Type": "application/json" }, cache: "no-store", signal },
  );
}

export function getProjectCriteria(projectId: number, signal?: AbortSignal) {
  return fetchData<ProjectCriteriaData>(`/projects/${projectId}/criteria`, {
    cache: "no-store",
    signal,
  });
}

export function getProject(projectId: number, signal?: AbortSignal): Promise<ProjectDetail> {
  return fetchData<ProjectDetail>(`/projects/${projectId}`, { cache: "no-store", signal });
}

export function confirmProjectCriteria(
  projectId: number,
  body: ConfirmCriteriaBody,
  signal?: AbortSignal,
) {
  return sendRequest(`/projects/${projectId}/criteria/confirm`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });
}
