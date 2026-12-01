import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { getProjects } from "../apis/project";
import PlusIcon from "../assets/icons/plus-icon.svg?react";
import ActionButton from "../components/common/ActionButton";
import ProjectCreationFlow from "../components/project/modal/ProjectCreationFlow";
import ProjectCard from "../components/common/ProjectCard";
import { getProjectPath } from "../routes/paths";
import type { Project } from "../types/project";
import { formatDateTime } from "../utils/formatDate";

export default function ProjectsPage() {
  const navigate = useNavigate();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [projects, setProjects] = useState<Project[] | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function loadProjects() {
      try {
        const result = await getProjects(signal);
        if (signal.aborted) return;

        setProjects(result);
      } catch {
        // TODO: 로딩, 에러 화면은 디자인 확정 후 추가
      }
    }

    void loadProjects();

    return () => controller.abort();
  }, []);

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

      {projects && projects.length === 0 && (
        <p className="col-span-full flex h-36 items-center justify-center text-center type-body-medium text-fg-neutral-tertiary">
          아직 등록된 프로젝트가 없어요.
        </p>
      )}
      {projects && projects.length > 0 && (
        <ul className="col-span-full grid grid-cols-1 gap-(--gap-xlarge) sm:grid-cols-2 lg:grid-cols-4">
          {projects.map((project) => (
            <li key={project.projectId}>
              <ProjectCard
                name={project.name}
                company={project.clientName ?? undefined}
                date={
                  project.criteriaVersionStatus === "CONFIRMED"
                    ? formatDateTime(project.createdAt)
                    : "제작 기준 미확정"
                }
                onClick={() =>
                  navigate(getProjectPath(project.projectId))
                }
              />
            </li>
          ))}
        </ul>
      )}
      {isCreateModalOpen && (
        <ProjectCreationFlow onClose={() => setIsCreateModalOpen(false)} />
      )}
    </main>
  );
}
