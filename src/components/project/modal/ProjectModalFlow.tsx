import { useQuery } from "@tanstack/react-query";
import { Lottie } from "lottie-react";
import { useEffect, useRef, useState } from "react";
import { ApiError } from "../../../apis/apiClient";
import { getCriteriaExtraction, startCriteriaExtraction } from "../../../apis/project";
import loadingAnimation from "../../../assets/lottie/loading.json";
import usePolling from "../../../hooks/usePolling";
import { projectQueries } from "../../../queries/project";
import type { CriteriaExtractionData } from "../../../types/project";
import { trackEvent } from "../../../utils/trackEvent";
import AnalysisModal from "../../common/modal/AnalysisModal";
import Snackbar from "../../common/Snackbar";
import ProjectCreateModal from "./ProjectCreateModal";
import ProjectCriteriaModal from "./ProjectCriteriaModal";

export type ProjectModalEntry =
  | { mode: "create" }
  | { mode: "review"; projectId: number };

type ProjectModalStep =
  | { step: "create" }
  | { step: "starting" }
  | { step: "polling"; projectId: number; extractionRunId: number }
  | { step: "review"; projectId: number; items?: CriteriaExtractionData["items"] }
  | { step: "error"; message: string; retry?: () => void };

const POLLING_INTERVAL_MS = 2500;
const EXTRACTION_ERROR_MESSAGE = "제작 기준을 추출하지 못했어요.";

interface ProjectModalFlowProps {
  entry: ProjectModalEntry;
  onClose: () => void;
  onExtractionComplete?: () => void;
  onCriteriaConfirmed?: () => void;
}

export default function ProjectModalFlow({
  entry,
  onClose,
  onExtractionComplete,
  onCriteriaConfirmed,
}: ProjectModalFlowProps) {
  const [state, setState] = useState<ProjectModalStep>(() =>
    entry.mode === "create"
      ? { step: "create" }
      : { step: "review", projectId: entry.projectId },
  );
  const reviewProjectId = entry.mode === "review" ? entry.projectId : null;
  const criteria = useQuery({
    ...projectQueries.criteria(reviewProjectId),
    refetchOnMount: "always",
    refetchOnReconnect: false,
  });

  const startControllerRef = useRef<AbortController | null>(null);
  const pollingRun = state.step === "polling" ? state : null;
  const isWaitingForExtraction = state.step === "starting" || state.step === "polling";

  const stopPolling = usePolling({
    key: pollingRun,
    intervalMs: POLLING_INTERVAL_MS,
    request: ({ projectId, extractionRunId }, signal) =>
      getCriteriaExtraction(projectId, extractionRunId, signal),
    shouldContinue: ({ status }) => status === "PENDING" || status === "PROCESSING",
    onComplete: (extraction, { projectId }) => {
      if (extraction.status === "COMPLETED") {
        setState({ step: "review", projectId, items: extraction.items });
        onExtractionComplete?.();
      } else {
        setState({
          step: "error",
          message: extraction.message || EXTRACTION_ERROR_MESSAGE,
        });
      }
    },
    onError: (error) => {
      if (!pollingRun) return;

      setState({
        step: "error",
        message: error instanceof ApiError ? error.message : "제작 기준 추출 상태를 확인하지 못했어요.",
        retry: () => setState(pollingRun),
      });
    },
  });

  useEffect(() => () => startControllerRef.current?.abort(), []);

  useEffect(() => {
    if (isWaitingForExtraction) trackEvent("criteria_extraction_wait_opened");
  }, [isWaitingForExtraction]);

  async function handleProjectCreated(projectId: number, idempotencyKey = crypto.randomUUID()) {
    if (startControllerRef.current) return;
    if (!Number.isSafeInteger(projectId) || projectId <= 0) {
      setState({ step: "error", message: "프로젝트 ID를 받지 못했어요." });
      return;
    }

    setState({ step: "starting" });

    const controller = new AbortController();
    startControllerRef.current = controller;
    try {
      const { extractionRunId } = await startCriteriaExtraction(
        projectId,
        idempotencyKey,
        controller.signal,
      );
      if (controller.signal.aborted) return;

      setState({ step: "polling", projectId, extractionRunId });
    } catch (error) {
      if (controller.signal.aborted) return;

      const isExtractionLimitReached =
        error instanceof ApiError &&
        error.status === 429 &&
        error.code === "RATE_LIMIT_EXCEEDED";

      setState({
        step: "error",
        message: error instanceof ApiError ? error.message : EXTRACTION_ERROR_MESSAGE,
        retry: isExtractionLimitReached
          ? undefined
          : () => void handleProjectCreated(projectId, idempotencyKey),
      });
    } finally {
      startControllerRef.current = null;
    }
  }

  function renderError(message: string, retry?: () => void) {
    return (
      <Snackbar
        message={message}
        maskMessageInClarity
        onRetry={retry}
        onClose={onClose}
        className="fixed top-16 right-(--grid-page-margin) z-10"
      />
    );
  }

  switch (state.step) {
    case "create":
      return <ProjectCreateModal onClose={onClose} onCreated={(id) => void handleProjectCreated(id)} />;
    case "starting":
    case "polling":
      return (
        <AnalysisModal
          isPending
          title="프로젝트 정보를 분석하고 있어요"
          description="입력한 프로젝트 정보를 바탕으로 제작 기준을 정리 중이에요."
          cancelLabel="분석 대기 닫기"
          onCancel={() => {
            trackEvent("criteria_extraction_wait_dismissed");
            startControllerRef.current?.abort();
            stopPolling();
            onClose();
          }}
          animation={<Lottie src={loadingAnimation} autoplay loop className="size-full" />}
        />
      );
    case "review": {
      if (entry.mode === "review") {
        // 이전 캐시가 있어도 이번 조회가 끝난 뒤 편집을 시작합니다.
        if (!criteria.isFetchedAfterMount) return null;
        if (criteria.error) {
          return renderError(
            criteria.error instanceof ApiError ? criteria.error.message : "제작 기준을 불러오지 못했어요.",
            () => void criteria.refetch(),
          );
        }
      }

      const items = entry.mode === "review" ? criteria.data?.items : state.items;
      if (!items) return null;

      return (
        <ProjectCriteriaModal
          key={state.projectId}
          projectId={state.projectId}
          initialItems={items.map((item) => ({
            id: String(item.itemId ?? item.id),
            label: item.title,
            value: item.content,
          }))}
          onClose={onClose}
          onConfirmed={() => {
            onCriteriaConfirmed?.();
            onClose();
          }}
        />
      );
    }
    case "error":
      return renderError(state.message, state.retry);
  }
}
