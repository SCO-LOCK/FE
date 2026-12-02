export interface CreateClientRequestBody {
  requestText: string;
}

export interface ClientRequest extends CreateClientRequestBody {
  requestId: number;
  projectId: number;
  createdAt: string;
}

export type CreateClientRequestData =
  | ClientRequest
  | (Omit<ClientRequest, 'requestId'> & { id: number });

export type AnalysisStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

export interface ClientRequestSummary {
  requestId: number;
  requestText: string;
  createdAt: string;
  latestAnalysisId: number | null;
  analysisStatus: AnalysisStatus | null;
}

export interface ClientRequestListData {
  requests: ClientRequestSummary[];
}
