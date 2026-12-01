import { useEffect, useState } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router";
import { getClientRequests } from "../apis/requestAnalysis";
import ArrowLineIcon from "../assets/icons/ArrowLineIcon";
import ActionButton from "../components/common/ActionButton";
import IconTextButton from "../components/common/IconTextButton";
import RequestTable from "../components/common/RequestTable";
import { MOCK_PROJECTS } from "../mocks/projects";
import { parseRouteId, PATHS } from "../routes/paths";
import type { ClientRequestSummary } from "../types/clientRequest";
import { formatShortDate, formatTime } from "../utils/formatDate";

interface ProjectRequestsProps {
  projectId: number;
}

function ProjectRequests({ projectId }: ProjectRequestsProps) {
  const navigate = useNavigate();
  const [requests, setRequests] = useState<ClientRequestSummary[] | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function loadRequests() {
      try {
        const result = await getClientRequests(projectId, signal);
        if (signal.aborted) return;

        setRequests(result);
      } catch {
        // TODO: 로딩, 에러 화면은 디자인 확정 후 추가
      }
    }

    void loadRequests();

    return () => controller.abort();
  }, [projectId]);

  function handleRowClick(requestId: number) {
    const request = requests?.find((item) => item.requestId === requestId);

    if (request?.analysisStatus === "COMPLETED" && request.latestAnalysisId !== null) {
      navigate(`${PATHS.result}?projectId=${projectId}&analysisId=${request.latestAnalysisId}`);
      return;
    }

    navigate(`${PATHS.request}?projectId=${projectId}`);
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

export default function ProjectHomePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const projectId = parseRouteId(searchParams.get("projectId"));
  // TODO: 프로젝트 조회 API 연결 후 교체
  const project = MOCK_PROJECTS.find((item) => item.projectId === projectId);

  if (!project) {
    return <Navigate to={PATHS.projects} replace />;
  }

  const requestPath = `${PATHS.request}?projectId=${project.projectId}`;

  return (
    <main className="page-grid mt-12 flex-1 content-start gap-y-12 pb-24 lg:mt-24">
      <div className="col-span-full flex flex-col items-start gap-(--gap-large)">
        <IconTextButton
          size="large"
          icon={<ArrowLineIcon direction="left" />}
          label="내 프로젝트"
          onClick={() => navigate(PATHS.projects)}
          className="-ml-2"
        />

        <div className="flex w-full flex-wrap items-center gap-(--gap-large)">
          <div className="flex min-w-0 flex-1 flex-wrap items-end gap-x-(--gap-large)">
            <h1 className="min-w-0 wrap-break-word type-heading-primary text-fg-neutral-primary">
              {project.name}
            </h1>
            {project.company && (
              <p className="pb-(--padding-small) type-body-large text-fg-neutral-secondary">
                {project.company}
              </p>
            )}
          </div>
          <ActionButton
            size="large"
            variant="brandInverse"
            onClick={() => navigate(requestPath)}
          >
            요청사항 입력
          </ActionButton>
        </div>
      </div>

      <section aria-label="요청 내역" className="col-span-full">
        <ProjectRequests key={project.projectId} projectId={project.projectId} />
      </section>
    </main>
  );
}
