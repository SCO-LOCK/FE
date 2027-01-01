import { queryOptions, skipToken } from "@tanstack/react-query";
import { getProject, getProjectCriteria, getProjects } from "../apis/project";
import { getClientRequests } from "../apis/requestAnalysis";

export const projectKeys = {
  all: ["projects"] as const,
  list: () => [...projectKeys.all, "list"] as const,
  detail: (projectId: number | null) =>
    [...projectKeys.all, "detail", projectId] as const,
  requests: (projectId: number) =>
    [...projectKeys.detail(projectId), "requests"] as const,
  criteria: (projectId: number | null) =>
    [...projectKeys.detail(projectId), "criteria"] as const,

  // extraction: 추후 폴링 대체시 사용
  extraction: (projectId: number, extractionRunId: number) =>
    [
      ...projectKeys.criteria(projectId),
      "extractions",
      extractionRunId,
    ] as const,
};

export const projectQueries = {
  list: () =>
    queryOptions({
      queryKey: projectKeys.list(),
      queryFn: ({ signal }) => getProjects(signal),
    }),
  detail: (projectId: number | null) =>
    queryOptions({
      queryKey: projectKeys.detail(projectId),
      queryFn: projectId === null ? skipToken : ({ signal }) => getProject(projectId, signal),
      staleTime: 60_000,
    }),
  requests: (projectId: number) =>
    queryOptions({
      queryKey: projectKeys.requests(projectId),
      queryFn: ({ signal }) => getClientRequests(projectId, signal),
    }),
  criteria: (projectId: number | null) =>
    queryOptions({
      queryKey: projectKeys.criteria(projectId),
      queryFn: projectId === null ? skipToken : ({ signal }) => getProjectCriteria(projectId, signal),
    }),
};
