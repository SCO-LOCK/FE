import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { ApiError } from "../apis/apiClient";
import { getProjectCriteria, getProjects } from "../apis/project";
import PlusIcon from "../assets/icons/plus-icon.svg?react";
import ActionButton from "../components/common/ActionButton";
import ProjectCard from "../components/common/ProjectCard";
import Snackbar from "../components/common/Snackbar";
import ProjectModalFlow, { type ProjectModalEntry } from "../components/project/modal/ProjectModalFlow";
import { getProjectPath } from "../routes/paths";
import type { Project } from "../types/project";
import { formatDateTime } from "../utils/formatDate";

export default function ProjectsPage() {
  const navigate = useNavigate();
  const [modalEntry, setModalEntry] = useState<ProjectModalEntry | null>(null);
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [listRevision, setListRevision] = useState(0);
  const [listError, setListError] = useState("");
  const [reviewError, setReviewError] = useState<{ projectId: number; message: string } | null>(null);
  const reviewController = useRef<AbortController | null>(null);

  useEffect(() => () => reviewController.current?.abort(), []);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function loadProjects() {
      try {
        const result = await getProjects(signal);
        if (signal.aborted) return;

        setProjects(result);
      } catch (error) {
        if (!signal.aborted) {
          setListError(error instanceof ApiError ? error.message : "프로젝트 목록을 불러오지 못했어요.");
        }
      }
    }

    void loadProjects();

    return () => controller.abort();
  }, [listRevision]);

  function refreshProjects() {
    setListError("");
    setListRevision((revision) => revision + 1);
  }

  async function openProjectReview(projectId: number) {
    reviewController.current?.abort();
    setReviewError(null);

    const controller = new AbortController();
    reviewController.current = controller;
    const { signal } = controller;

    try {
      const { items } = await getProjectCriteria(projectId, signal);
      if (!signal.aborted) setModalEntry({ mode: "review", projectId, items });
    } catch (error) {
      if (!signal.aborted) {
        setReviewError({
          projectId,
          message: error instanceof ApiError ? error.message : "제작 기준을 불러오지 못했어요.",
        });
      }
    } finally {
      if (reviewController.current === controller) reviewController.current = null;
    }
  }

  function handleProjectClick({ projectId, criteriaVersionStatus }: Project) {
    if (criteriaVersionStatus === "DRAFT") {
      void openProjectReview(projectId);
      return;
    }

    reviewController.current?.abort();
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
          onClick={() => {
            reviewController.current?.abort();
            setReviewError(null);
            setModalEntry({ mode: "create" });
          }}
        >
          새 프로젝트 만들기
        </ActionButton>
      </div>

      {listError && (
        <Snackbar
          message={listError}
          maskMessageInClarity
          onRetry={refreshProjects}
          onClose={() => setListError("")}
          className="col-span-full"
        />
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
      {modalEntry && (
        <ProjectModalFlow
          key={modalEntry.mode === "create" ? "create" : modalEntry.projectId}
          entry={modalEntry}
          onClose={() => setModalEntry(null)}
          onExtractionComplete={refreshProjects}
          onCriteriaConfirmed={refreshProjects}
        />
      )}
      {reviewError && (
        <Snackbar
          message={reviewError.message}
          maskMessageInClarity
          onRetry={() => void openProjectReview(reviewError.projectId)}
          onClose={() => setReviewError(null)}
          className="fixed top-16 right-(--grid-page-margin) z-10"
        />
      )}
    </main>
  );
}
