export const PATHS = {
  home: '/',
  projects: '/projects',
  project: '/project',
  request: '/request',
  result: '/result',
};

export function parseRouteId(value: string | null): number | null {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export function getProjectPath(projectId: number | null) {
  return projectId === null ? PATHS.projects : `${PATHS.project}?projectId=${projectId}`;
}
