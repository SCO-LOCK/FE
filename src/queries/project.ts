export const projectKeys = {
  all: ["projects"] as const,
  list: () => [...projectKeys.all, "list"] as const,
  detail: (projectId: number) =>
    [...projectKeys.all, "detail", projectId] as const,
  criteria: (projectId: number) =>
    [...projectKeys.detail(projectId), "criteria"] as const,

  // extraction: 추후 폴링 대체시 사용
  extraction: (projectId: number, extractionRunId: number) =>
    [
      ...projectKeys.criteria(projectId),
      "extractions",
      extractionRunId,
    ] as const,
};
