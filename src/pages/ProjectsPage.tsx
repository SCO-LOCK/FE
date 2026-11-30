import { useState } from "react";
import { useNavigate } from "react-router";
import PlusIcon from "../assets/icons/plus-icon.svg?react";
import ActionButton from "../components/common/ActionButton";
import ProjectCreateModal from "../components/project/modal/ProjectCreateModal";
import ProjectCard from "../components/common/ProjectCard";
import { MOCK_PROJECTS } from "../mocks/projects";
import { PATHS } from "../routes/paths";
import { formatDateTime } from "../utils/formatDate";

export default function ProjectsPage() {
  const navigate = useNavigate();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  // TODO: 프로젝트 목록 API 연결 후 교체
  const projects = MOCK_PROJECTS;

  return (
    <main className="page-grid mt-12 flex-1 content-start gap-y-12 pb-24 lg:mt-24">
      <div className="col-span-full flex flex-wrap items-center gap-(--gap-large)">
        <div className="flex min-w-0 flex-1 flex-col gap-(--gap-small)">
          <h1 className="type-heading-primary text-fg-neutral-primary">내 프로젝트</h1>
          <p className="type-body-medium-soft text-fg-neutral-secondary">
            프로젝트 정보를 입력하고 클라이언트 요청사항을 관리해보세요.
          </p>
        </div>
        <ActionButton
          size="large"
          variant="brandInverse"
          rightIcon={<PlusIcon aria-hidden="true" />}
          aria-haspopup="dialog"
          onClick={() => setIsCreateModalOpen(true)}
        >
          새 프로젝트 만들기
        </ActionButton>
      </div>

      {projects.length === 0 ? (
        <p className="col-span-full flex h-36 items-center justify-center text-center type-body-medium text-fg-neutral-tertiary">
          아직 등록된 프로젝트가 없어요.
        </p>
      ) : (
        <ul className="col-span-full grid grid-cols-1 gap-(--gap-xlarge) sm:grid-cols-2 lg:grid-cols-4">
          {projects.map((project) => (
            <li key={project.projectId}>
              <ProjectCard
                name={project.name}
                company={project.company ?? undefined}
                date={
                  project.status === "ACTIVE"
                    ? formatDateTime(project.createdAt)
                    : "제작 기준 미확정"
                }
                onClick={() =>
                  navigate(`${PATHS.project}?projectId=${project.projectId}`)
                }
              />
            </li>
          ))}
        </ul>
      )}
      {isCreateModalOpen && (
        <ProjectCreateModal onClose={() => setIsCreateModalOpen(false)} />
      )}
    </main>
  );
}