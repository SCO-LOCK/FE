import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate } from "react-router";
import { ApiError } from "../apis/apiClient";
import PlusIcon from "../assets/icons/plus-icon.svg?react";
import ActionButton from "../components/common/ActionButton";
import ProjectCard from "../components/common/ProjectCard";
import ProjectCardSkeleton from "../components/common/ProjectCardSkeleton";
import Snackbar from "../components/common/Snackbar";
import ProjectModalFlow, { type ProjectModalEntry } from "../components/project/modal/ProjectModalFlow";
import { projectKeys, projectQueries } from "../queries/project";
import { getProjectPath } from "../routes/paths";
import type { Project } from "../types/project";
import { formatDateTime } from "../utils/formatDate";

const SKELETON_CARD_COUNT = 4;

export default function ProjectsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [modal, setModal] = useState<ProjectModalEntry | null>(null);
  const { data: projects, isPending, error, refetch } = useQuery(projectQueries.list());
  const [dismissedError, setDismissedError] = useState<Error | null>(null);

  function refreshProjects() {
    void queryClient.invalidateQueries({ queryKey: projectKeys.list() });
  }

  function handleProjectClick({ projectId, criteriaVersionStatus }: Project) {
    if (criteriaVersionStatus === "DRAFT") {
      setModal({ mode: "review", projectId });
      return;
    }

    navigate(getProjectPath(projectId));
  }

  return (
    <main className="page-grid mt-12 flex-1 content-start gap-y-12 pb-24 lg:mt-24">
      <div data-clarity-unmask="true" className="col-span-full flex flex-wrap items-center gap-(--gap-large)">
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
          onClick={() => setModal({ mode: "create" })}
        >
          새 프로젝트 만들기
        </ActionButton>
      </div>

      {error && error !== dismissedError && (
        <Snackbar
          message={error instanceof ApiError ? error.message : "프로젝트 목록을 불러오지 못했어요."}
          maskMessageInClarity
          onRetry={() => {
            setDismissedError(error);
            void refetch();
          }}
          onClose={() => setDismissedError(error)}
          className="col-span-full"
        />
      )}
      {isPending && (
        <div
          role="status"
          className="col-span-full grid grid-cols-1 gap-(--gap-xlarge) sm:grid-cols-2 lg:grid-cols-4"
        >
          <span className="sr-only">프로젝트 목록을 불러오고 있어요.</span>
          {Array.from({ length: SKELETON_CARD_COUNT }, (_, index) => (
            <ProjectCardSkeleton key={index} />
          ))}
        </div>
      )}
      {projects && projects.length === 0 && (
        <p data-clarity-unmask="true" className="col-span-full flex h-36 items-center justify-center text-center type-body-medium text-fg-neutral-tertiary">
          아직 등록된 프로젝트가 없어요.
        </p>
      )}
      {projects && projects.length > 0 && (
        <ul
          data-clarity-mask="true"
          className="col-span-full grid grid-cols-1 gap-(--gap-xlarge) sm:grid-cols-2 lg:grid-cols-4"
        >
          {projects.map((project) => {
            const isDraft = project.criteriaVersionStatus === "DRAFT";

            return (
              <li key={project.projectId}>
                <ProjectCard
                  name={project.name}
                  company={project.clientName ?? undefined}
                  date={isDraft ? "제작 기준 미확정" : formatDateTime(project.createdAt)}
                  aria-haspopup={isDraft ? "dialog" : undefined}
                  onClick={() => handleProjectClick(project)}
                />
              </li>
            );
          })}
        </ul>
      )}
      {modal && (
        <ProjectModalFlow
          key={modal.mode === "create" ? "create" : modal.projectId}
          entry={modal}
          onClose={() => setModal(null)}
          onExtractionComplete={refreshProjects}
        />
      )}
    </main>
  );
}
