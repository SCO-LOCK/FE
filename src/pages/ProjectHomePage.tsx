import { Navigate, useNavigate, useSearchParams } from "react-router";
import ArrowLineIcon from "../assets/icons/ArrowLineIcon";
import ActionButton from "../components/common/ActionButton";
import IconTextButton from "../components/common/IconTextButton";
import RequestTable from "../components/common/RequestTable";
import { MOCK_PROJECT_REQUESTS, MOCK_PROJECTS } from "../mocks/projects";
import { parseRouteId, PATHS } from "../routes/paths";
import { formatShortDate, formatTime } from "../utils/formatDate";

export default function ProjectHomePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const projectId = parseRouteId(searchParams.get("projectId"));
  // TODO: 프로젝트 조회, 요청 내역 API 연결 후 교체
  const project = MOCK_PROJECTS.find((item) => item.projectId === projectId);

  if (!project) {
    return <Navigate to={PATHS.projects} replace />;
  }

  const requests = MOCK_PROJECT_REQUESTS[project.projectId] ?? [];
  const requestPath = `${PATHS.request}?projectId=${project.projectId}`;
  const rows = requests.map((request) => ({
    requestId: request.requestId,
    title: request.title,
    date: formatShortDate(request.createdAt),
    time: formatTime(request.createdAt),
    status: request.isAnalyzed ? ("done" as const) : ("before" as const),
  }));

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
        {/* TODO: 요청 상세(분석 전: 입력 / 분석 완료: 저장된 결과) 연결 */}
        <RequestTable rows={rows} onRowClick={() => navigate(requestPath)} />
      </section>
    </main>
  );
}
