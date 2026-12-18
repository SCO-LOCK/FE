import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router";
import { ApiError } from "../apis/apiClient";
import { getClientRequests } from "../apis/requestAnalysis";
import ArrowLineIcon from "../assets/icons/ArrowLineIcon";
import ActionButton from "../components/common/ActionButton";
import IconTextButton from "../components/common/IconTextButton";
import RequestTable from "../components/common/RequestTable";
import Snackbar from "../components/common/Snackbar";
import { projectQueries } from "../queries/project";
import { parseRouteId, PATHS } from "../routes/paths";
import type { ClientRequestSummary } from "../types/clientRequest";
import { formatShortDate, formatTime } from "../utils/formatDate";

interface ProjectRequestsProps {
  projectId: number;
}

function ProjectRequests({ projectId }: ProjectRequestsProps) {
  const navigate = useNavigate();
  const [requests, setRequests] = useState<ClientRequestSummary[] | null>(null);
  const [requestError, setRequestError] = useState("");
  const [requestRevision, setRequestRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function loadRequests() {
      try {
        const result = await getClientRequests(projectId, signal);
        if (signal.aborted) return;

        setRequests(result);
      } catch (error) {
        if (!signal.aborted) {
          setRequestError(error instanceof ApiError ? error.message : "요청 내역을 불러오지 못했어요.");
        }
      }
    }

    void loadRequests();

    return () => controller.abort();
  }, [projectId, requestRevision]);

  function handleRowClick(requestId: number) {
    const request = requests?.find((item) => item.requestId === requestId);

    if (request?.analysisStatus === "COMPLETED" && request.latestAnalysisId !== null) {
      navigate(`${PATHS.result}?projectId=${projectId}&analysisId=${request.latestAnalysisId}`);
      return;
    }

    navigate(`${PATHS.request}?projectId=${projectId}`);
  }

  if (requestError) {
    return (
      <Snackbar
        message={requestError}
        maskMessageInClarity
        onRetry={() => {
          setRequestError("");
          setRequestRevision((revision) => revision + 1);
        }}
        onClose={() => setRequestError("")}
      />
    );
  }

  if (!requests) return null;

  const rows = requests.map((request) => ({
    requestId: request.requestId,
    title: request.requestText,
    date: formatShortDate(request.createdAt),
    time: formatTime(request.createdAt),
    // TODO: 분석 중(PENDING, PROCESSING)과 실패(FAILED) 표시는 디자인 확정 후 반영
    status: request.analysisStatus === "COMPLETED" ? ("done" as const) : ("before" as const),
  }));

  return <RequestTable rows={rows} onRowClick={handleRowClick} />;
}

interface ProjectDetailContentProps {
  projectId: number;
}

function ProjectDetailContent({ projectId }: ProjectDetailContentProps) {
  const navigate = useNavigate();
  const { data: project, error, refetch } = useQuery(projectQueries.detail(projectId));
  const [dismissedError, setDismissedError] = useState<Error | null>(null);
  const requestPath = `${PATHS.request}?projectId=${projectId}`;

  if (error instanceof ApiError && error.code === "PROJECT404") {
    return <Navigate to={PATHS.projects} replace />;
  }

  return (
    <main className="page-grid mt-12 flex-1 content-start gap-y-12 pb-24 lg:mt-24">
      <div className="col-span-full flex flex-col items-start gap-(--gap-large)">
        <IconTextButton
          size="large"
          icon={<ArrowLineIcon direction="left" />}
          label="내 프로젝트"
          data-clarity-unmask="true"
          onClick={() => navigate(PATHS.projects)}
          className="-ml-2"
        />

        <div className="flex w-full flex-wrap items-center gap-(--gap-large)">
          <div data-clarity-mask="true" className="flex min-w-0 flex-1 flex-wrap items-end gap-x-(--gap-large)">
            {project && (
              <>
                <h1 className="min-w-0 wrap-break-word type-heading-primary text-fg-neutral-primary">
                  {project.projectName}
                </h1>
                {project.clientName && (
                  <p data-clarity-unmask="true" className="pb-(--padding-small) type-body-large text-fg-neutral-secondary">
                    {project.clientName}
                  </p>
                )}
              </>
            )}
          </div>
          <ActionButton
            size="large"
            data-clarity-unmask="true"
            variant="brandInverse"
            onClick={() => navigate(requestPath)}
          >
            요청사항 입력
          </ActionButton>
        </div>
      </div>

      {error && error !== dismissedError && (
        <Snackbar
          message={error instanceof ApiError ? error.message : "프로젝트 정보를 불러오지 못했어요."}
          maskMessageInClarity
          onRetry={() => {
            setDismissedError(error);
            void refetch();
          }}
          onClose={() => setDismissedError(error)}
          className="col-span-full"
        />
      )}
      <section aria-label="요청 내역" className="col-span-full">
        <ProjectRequests projectId={projectId} />
      </section>
    </main>
  );
}

export default function ProjectDetailPage() {
  const [searchParams] = useSearchParams();
  const projectId = parseRouteId(searchParams.get("projectId"));

  if (projectId === null) {
    return <Navigate to={PATHS.projects} replace />;
  }

  return <ProjectDetailContent key={projectId} projectId={projectId} />;
}
