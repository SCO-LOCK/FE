import { queryOptions } from '@tanstack/react-query'
import { getAnalysis } from '../apis/requestAnalysis'

export const analysisKeys = {
  all: ['analyses'] as const,
  detail: (analysisId: number) => [...analysisKeys.all, analysisId] as const,
}

export const analysisQueries = {
  detail: (analysisId: number) =>
    queryOptions({
      queryKey: analysisKeys.detail(analysisId),
      queryFn: ({ signal }) => getAnalysis(analysisId, signal),
    }),
}
