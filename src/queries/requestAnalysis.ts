import { projectKeys } from './project'

export const requestKeys = {
  list: (projectId: number) =>
    [...projectKeys.detail(projectId), 'requests'] as const,
}

export const analysisKeys = {
  all: ['analyses'] as const,
  detail: (analysisId: number) => [...analysisKeys.all, analysisId] as const,
}
