import { useQueryClient } from "@tanstack/react-query";
import { Lottie } from "lottie-react";
import { useEffect, useId, useRef, useState } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router";
import { ApiError } from "../apis/apiClient";
import {
  createClientRequest,
  getAnalysis,
  startAnalysis,
} from "../apis/requestAnalysis";
import loadingAnimation from "../assets/lottie/loading.json";
import QuestionIcon from "../assets/icons/question-icon.svg?react";
import ActionButton from "../components/common/ActionButton";
import AnalysisModal from "../components/common/modal/AnalysisModal";
import HowToCard from "../components/common/HowToCard";
import IconTextButton from "../components/common/IconTextButton";
import { InputField } from "../components/common/input";
import Snackbar from "../components/common/Snackbar";
import usePolling from "../hooks/usePolling";
import { analysisQueries } from "../queries/requestAnalysis";
import { trackEvent } from "../utils/trackEvent";
import AnalysisPageLayout from "../layout/AnalysisPageLayout";
import { parseRouteId, PATHS } from "../routes/paths";
import type { ClientRequest } from "../types/clientRequest";

const EMPTY_REQUEST_MESSAGE = "클라이언트 요청사항을 입력해주세요.";
const ANALYSIS_ERROR_MESSAGE = "요청을 분석하지 못했어요.";
const REQUEST_TEXT_LIMIT = 2000;
const REQUEST_TEXT_LIMIT_MESSAGE = `${REQUEST_TEXT_LIMIT.toLocaleString("ko-KR")}자 이내로 입력해주세요.`;
const POLLING_INTERVAL_MS = 2500;
const REQUEST_TEXT_STORAGE_KEY = "requestText";

type RegisteredRequest = Pick<ClientRequest, "requestId" | "requestText">;

interface RequestFormProps {
  projectId: number;
}

function RequestForm({ projectId }: RequestFormProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const storageKey = `${REQUEST_TEXT_STORAGE_KEY}:${projectId}`;
  const analysisIdStorageKey = `analysisId:${projectId}`;
  const submitControllerRef = useRef<AbortController | null>(null);
  const registeredRequestRef = useRef<RegisteredRequest | null>(null);
  const [requestText, setRequestText] = useState(
    () => sessionStorage.getItem(storageKey) ?? "",
  );
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [analysisError, setAnalysisError] = useState("");
  const [pollingAnalysisId, setPollingAnalysisId] = useState(() =>
    parseRouteId(sessionStorage.getItem(analysisIdStorageKey)),
  );
  const [currentStep, setCurrentStep] = useState<string | null>(null);
  const isPolling = pollingAnalysisId !== null;
  const isOverLimit = requestText.length > REQUEST_TEXT_LIMIT;
  const [isHowToOpen, setIsHowToOpen] = useState(true);
  const howToId = useId();
  const howToToggleId = useId();

  useEffect(() => () => submitControllerRef.current?.abort(), []);

  const stopPolling = usePolling({
    key: pollingAnalysisId,
    intervalMs: POLLING_INTERVAL_MS,
    request: getAnalysis,
    shouldContinue: ({ status }) =>
      status === "PENDING" || status === "RUNNING" || status === "PROCESSING",
    onUpdate: (analysis) => setCurrentStep(analysis.currentStep ?? null),
    onComplete: async (analysis, analysisId) => {
      sessionStorage.removeItem(analysisIdStorageKey);
      setPollingAnalysisId(null);

      if (analysis.status === "FAILED") {
        setAnalysisError(ANALYSIS_ERROR_MESSAGE);
        return;
      }

      if (analysis.status === "COMPLETED") {
        queryClient.setQueryData(analysisQueries.detail(analysisId).queryKey, analysis);
        trackEvent("client_request_analysis_completed");
      }

      await navigate(
        `${PATHS.result}?projectId=${projectId}&analysisId=${analysisId}`,
      );
    },
    onError: () => {
      setPollingAnalysisId(null);
      setAnalysisError(ANALYSIS_ERROR_MESSAGE);
    },
  });

  function handleCloseWait() {
    stopPolling();
    setPollingAnalysisId(null);
  }

  const handleAnalyzeClick = async () => {
    if (submitControllerRef.current || isPolling) return;

    if (requestText.trim() === "") {
      setErrorMessage(EMPTY_REQUEST_MESSAGE);
      return;
    }

    if (isOverLimit) return;

    const controller = new AbortController();
    submitControllerRef.current = controller;
    setAnalysisError("");
    setIsSubmitting(true);

    try {
      const savedAnalysisId = parseRouteId(
        sessionStorage.getItem(analysisIdStorageKey),
      );
      if (
        savedAnalysisId !== null &&
        sessionStorage.getItem(storageKey) === requestText
      ) {
        setPollingAnalysisId(savedAnalysisId);
        return;
      }

      sessionStorage.removeItem(analysisIdStorageKey);
      sessionStorage.setItem(storageKey, requestText);
      let registeredRequest = registeredRequestRef.current;

      if (registeredRequest?.requestText !== requestText) {
        const { requestId } = await createClientRequest(
          projectId,
          { requestText },
          controller.signal,
        );
        registeredRequest = { requestId, requestText };
        registeredRequestRef.current = registeredRequest;
      }

      const { analysisId } = await startAnalysis(
        projectId,
        registeredRequest.requestId,
        controller.signal,
      );
      sessionStorage.setItem(analysisIdStorageKey, String(analysisId));
      setCurrentStep(null);
      setPollingAnalysisId(analysisId);
    } catch (error) {
      if (controller.signal.aborted) return;

      if (error instanceof ApiError) {
        const requestTextError = error.details?.find(
          ({ field }) => field === "requestText",
        );

        if (requestTextError) {
          setErrorMessage(requestTextError.reason);
          return;
        }

        if (error.code === "REQUEST404") {
          registeredRequestRef.current = null;
        }
      }
      setAnalysisError(ANALYSIS_ERROR_MESSAGE);
    } finally {
      submitControllerRef.current = null;
      if (!controller.signal.aborted) setIsSubmitting(false);
    }
  };

  return (
    <>
      <AnalysisPageLayout
        currentStep={1}
        projectId={projectId}
        stepperAction={
          <IconTextButton
            id={howToToggleId}
            variant="icon"
            aria-label="How to"
            aria-expanded={isHowToOpen}
            aria-controls={howToId}
            icon={
              <QuestionIcon
                aria-hidden="true"
                className={
                  isHowToOpen
                    ? "text-fg-accent-informative"
                    : "text-fg-neutral-deactive"
                }
              />
            }
            onClick={() => setIsHowToOpen((isOpen) => !isOpen)}
          />
        }
        guide={
          <div data-clarity-unmask="true" id={howToId} hidden={!isHowToOpen} className="w-full">
            <HowToCard
              onClose={() => {
                setIsHowToOpen(false);
                document.getElementById(howToToggleId)?.focus();
              }}
            >
              클라이언트의 요청사항을 입력하면 재작업이 발생할 수 있는 지점을
              찾아드려요.
            </HowToCard>
          </div>
        }
        primaryAction={
          <ActionButton
            size="large"
            variant="brandInverse"
            onClick={handleAnalyzeClick}
            disabled={isSubmitting || isPolling}
          >
            {isSubmitting ? "분석 요청 중" : "AI 분석 결과 확인"}
          </ActionButton>
        }
      >
        <section className="flex flex-col gap-(--gap-large)">
          <h2
            id="request-title"
            data-clarity-unmask="true"
            className="flex gap-(--gap-small) type-heading-secondary text-fg-neutral-primary"
          >
            클라이언트 요청사항
            <span aria-hidden="true" className="text-fg-accent-notice">
              *
            </span>
          </h2>

          <InputField
            variant="textarea"
            required
            maskInClarity
            errorMessage={isOverLimit ? REQUEST_TEXT_LIMIT_MESSAGE : errorMessage}
            inputProps={{
              "aria-labelledby": "request-title",
              placeholder: "클라이언트에게 받은 요청을 그대로 입력해주세요.",
              value: requestText,
              readOnly: isSubmitting || isPolling,
              onChange: (event) => {
                setRequestText(event.target.value);
                setErrorMessage("");
                setAnalysisError("");
              },
              className: "h-60 md:h-80",
            }}
          />
        </section>
      </AnalysisPageLayout>

      {analysisError && (
        <Snackbar
          message={analysisError}
          onRetry={handleAnalyzeClick}
          onClose={() => setAnalysisError("")}
          className="fixed top-16 right-(--grid-page-margin) z-10 lg:top-23 lg:right-10"
        />
      )}
      <AnalysisModal
        isPending={isPolling}
        currentStep={currentStep}
        cancelLabel="분석 대기 닫기"
        onCancel={handleCloseWait}
        animation={
          isPolling && (
            <Lottie
              src={loadingAnimation}
              autoplay
              loop
              className="size-full"
            />
          )
        }
      />
    </>
  );
}

export default function RequestPage() {
  const [searchParams] = useSearchParams();
  const projectId = parseRouteId(searchParams.get("projectId"));
  if (projectId === null) {
    return <Navigate to={PATHS.projects} replace />;
  }
  return <RequestForm key={projectId} projectId={projectId} />;
}
