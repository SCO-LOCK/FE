import type { CreateProjectBody, CreateProjectData } from "../types/project";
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
