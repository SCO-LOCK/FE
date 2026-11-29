import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
} from "react";
import { z } from "zod";
import UploadIcon from "../../assets/icons/upload-icon.svg?react";
import QuestionIcon from "../../assets/icons/question-icon.svg?react";
import ActionButton from "../common/ActionButton";
import ConfirmModal from "../common/modal/ConfirmModal";
import ErrorMessage from "../common/ErrorMessage";
import HowToCard from "../common/HowToCard";
import IconTextButton from "../common/IconTextButton";
import { InputField } from "../common/input";
import Snackbar from "../common/Snackbar";
import EditableList from "./editables/EditableList";
import { MOCK_PROJECT_CRITERIA } from "./editables/mockProjectCriteria";
import FileItem from "./FileItem";
import {
  ATTACHMENT_ACCEPT,
  ATTACHMENT_LIMIT,
  DESCRIPTION_LIMIT,
  NAME_LIMIT,
  projectDraftSchema,
  projectSubmissionSchema,
} from "./projectFormSchema";

const EMPTY_FIELDS = { projectName: "", clientName: "", description: "" };

export default function ProjectModal({
  className = "",
  onClose,
  ...props
}: ComponentPropsWithRef<"dialog">) {
  const [currentStep, setCurrentStep] = useState<1 | 2>(1);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isHowToOpen, setIsHowToOpen] = useState(true);
  const [fields, setFields] = useState(EMPTY_FIELDS);
  const [criteria, setCriteria] = useState(MOCK_PROJECT_CRITERIA);
  const [files, setFiles] = useState<File[]>([]);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [showValidationErrors, setShowValidationErrors] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const contentId = useId();
  const howToId = useId();
  const contentErrorId = `${contentId}-error`;
  const projectData = { ...fields, files };
  const schema = hasSubmitted ? projectSubmissionSchema : projectDraftSchema;
  const validation = schema.safeParse(projectData);
  const errors =
    validation.success === false ? z.flattenError(validation.error) : undefined;
  const fieldErrors = errors?.fieldErrors;
  const contentError = errors?.formErrors[0];
  const errorStyle = hasSubmitted ? "field" : "message";
  const snackbarMessage = showValidationErrors
    ? fieldErrors?.files?.[0]
    : undefined;

  useLayoutEffect(() => {
    if (currentStep === 2) headingRef.current?.focus();
  }, [currentStep]);

  function addFiles(selectedFiles: FileList | null) {
    if (!selectedFiles?.length) return;

    const selected = Array.from(selectedFiles);
    setShowValidationErrors(false);
    setFiles((previous) => [...previous, ...selected]);
  }

  return (
    <dialog
      {...props}
      className={`modal-grid ${className}`}
      onClose={(event) => {
        if (event.target !== event.currentTarget) return;

        setCurrentStep(1);
        setIsConfirmOpen(false);
        setIsHowToOpen(true);
        setFields(EMPTY_FIELDS);
        setCriteria(MOCK_PROJECT_CRITERIA);
        setFiles([]);
        setHasSubmitted(false);
        setShowValidationErrors(false);
        onClose?.(event);
      }}
    >
      <form
        noValidate
        className="modal-grid-content flex flex-col gap-(--gap-3xlarge)"
        onChange={() => setShowValidationErrors(false)}
        onSubmit={(event) => {
          event.preventDefault();
          if (currentStep !== 1) return;

          setHasSubmitted(true);
          if (!projectSubmissionSchema.safeParse(projectData).success) {
            setShowValidationErrors(true);
            return;
          }

          setIsConfirmOpen(true);
        }}
      >
        <div
          className={`flex flex-col ${currentStep === 1 ? "shrink-0 gap-9" : "min-h-0 flex-1 gap-(--gap-large)"}`}
        >
          <header className="flex shrink-0 flex-col gap-9">
            <ol
              aria-label="프로젝트 생성 단계"
              className="grid grid-cols-2 gap-(--gap-small)"
            >
              {[1, 2].map((step) => {
                const isCurrent = step === currentStep;

                return (
                  <li
                    key={step}
                    aria-current={isCurrent ? "step" : undefined}
                    className={`flex flex-col gap-(--gap-small) type-body-large
                      ${isCurrent ? "text-fg-accent-informative" : "text-fg-neutral-deactive"}`}
                  >
                    <span>step {step}</span>
                    <span
                      aria-hidden="true"
                      className="h-(--border-weight-default) bg-current"
                    />
                  </li>
                );
              })}
            </ol>
            <div className="flex items-end gap-(--gap-small)">
              <h2
                ref={headingRef}
                tabIndex={-1}
                className="type-heading-primary text-fg-neutral-primary"
              >
                {currentStep === 1 ? "새 프로젝트 만들기" : "제작 기준 확인"}
              </h2>
              {currentStep === 2 && (
                <IconTextButton
                  variant="icon"
                  aria-label="How to"
                  aria-expanded={isHowToOpen}
                  aria-controls={howToId}
                  className="shrink-0"
                  icon={
                    <QuestionIcon
                      aria-hidden="true"
                      className={isHowToOpen ? "text-fg-accent-informative" : "text-fg-neutral-deactive"}
                    />
                  }
                  onClick={() => setIsHowToOpen((isOpen) => !isOpen)}
                />
              )}
            </div>
          </header>

          {currentStep === 2 && (
            <div id={howToId} hidden={!isHowToOpen} className="shrink-0">
              <HowToCard
                onClose={() => {
                  setIsHowToOpen(false);
                  headingRef.current?.focus();
                }}
              >
                입력해주신 프로젝트 정보를 분석해 AI가 제작 기준을 정리했어요.
                <br />
                확정한 제작 기준을 바탕으로 이후 클라이언트의 요청사항을 관리해요.
              </HowToCard>
            </div>
          )}

          {currentStep === 1 ? (
            <div className="flex flex-col gap-12">
              <InputField
                label="프로젝트명"
                labelClassName="type-heading-tertiary"
                required
                errorMessage={fieldErrors?.projectName?.[0]}
                errorStyle={errorStyle}
                inputProps={{
                  name: "projectName",
                  placeholder: "프로젝트명을 입력하세요.",
                  maxLength: NAME_LIMIT,
                  showCharacterCount: true,
                  value: fields.projectName,
                  onChange: (event) =>
                    setFields({
                      ...fields,
                      projectName: event.currentTarget.value,
                    }),
                }}
              />
              <InputField
                label="클라이언트/회사"
                labelClassName="type-heading-tertiary"
                errorMessage={fieldErrors?.clientName?.[0]}
                errorStyle={errorStyle}
                inputProps={{
                  name: "clientName",
                  placeholder: "클라이언트/회사명을 입력하세요.",
                  maxLength: NAME_LIMIT,
                  showCharacterCount: true,
                  value: fields.clientName,
                  onChange: (event) =>
                    setFields({
                      ...fields,
                      clientName: event.currentTarget.value,
                    }),
                }}
              />

              <section
                aria-labelledby={contentId}
                aria-describedby={contentError ? contentErrorId : undefined}
                className="flex flex-col gap-(--gap-medium)"
              >
                <div className="flex flex-col gap-(--gap-xsmall)">
                  <h3
                    id={contentId}
                    className="flex gap-(--gap-xsmall) type-heading-tertiary text-fg-neutral-primary"
                  >
                    프로젝트 내용
                    <span aria-hidden="true" className="text-fg-accent-notice">
                      *
                    </span>
                  </h3>
                  <p className="type-body-medium-soft text-fg-neutral-secondary">
                    원고, 기획서, 레퍼런스 이미지 등 제작 기준을 파악하는 데
                    필요한 자료가 있다면 첨부해주세요.
                  </p>
                  {contentError && (
                    <ErrorMessage id={contentErrorId} message={contentError} />
                  )}
                </div>

                <div className="flex flex-col gap-(--gap-3xlarge)">
                  <div className="flex flex-col gap-(--gap-medium)">
                    <div
                      className="flex min-h-[201px] flex-col items-center justify-center gap-(--gap-large)
                        rounded-(--radius-small) bg-bg-neutral-weak px-(--padding-xlarge) py-(--padding-large)"
                      onDragOver={(event) => event.preventDefault()}
                      onDrop={(event) => {
                        event.preventDefault();
                        addFiles(event.dataTransfer.files);
                      }}
                    >
                      <p className="text-center type-body-medium-soft text-fg-neutral-placeholder">
                        첨부할 파일을 끌어다 놓거나,
                        <br />
                        파일 선택 버튼을 눌러 직접 선택해주세요.
                      </p>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept={ATTACHMENT_ACCEPT}
                        multiple
                        hidden
                        onChange={(event) => {
                          addFiles(event.currentTarget.files);
                          event.currentTarget.value = "";
                        }}
                      />
                      <ActionButton
                        variant="neutralInverse"
                        className="h-11"
                        leftIcon={<UploadIcon aria-hidden="true" className="size-5" />}
                        onClick={() => fileInputRef.current?.click()}
                      >
                        파일 선택
                      </ActionButton>
                    </div>

                    <p
                      role="status"
                      className="flex gap-(--gap-xsmall) type-body-small text-fg-neutral-primary"
                    >
                      <span
                        className={
                          files.length > ATTACHMENT_LIMIT
                            ? "text-fg-accent-negative"
                            : "text-fg-accent-positive"
                        }
                      >
                        {files.length}개
                      </span>
                      <span>/ {ATTACHMENT_LIMIT}개</span>
                    </p>
                    {files.length > 0 && (
                      <ul
                        aria-label="선택한 파일"
                        className="flex flex-col gap-(--gap-xsmall)"
                      >
                        {files.map((file, index) => (
                          <FileItem
                            key={`${file.name}-${file.lastModified}-${index}`}
                            file={file}
                            onRemove={() => {
                              setShowValidationErrors(false);
                              setFiles((previous) =>
                                previous.filter(
                                  (_, fileIndex) => fileIndex !== index,
                                ),
                              );
                            }}
                          />
                        ))}
                      </ul>
                    )}
                  </div>

                  <InputField
                    variant="textarea"
                    label="텍스트로 입력하기"
                    labelClassName="type-action-medium-strong py-[3px]"
                    errorMessage={fieldErrors?.description?.[0]}
                    errorStyle={errorStyle}
                    inputProps={{
                      name: "description",
                      maxLength: DESCRIPTION_LIMIT,
                      placeholder:
                        "영상 형식, 스타일, 인물, 제품, 원고, 레퍼런스 등 현재까지 정해진 내용을 자유롭게 입력해주세요.",
                      className: "h-30",
                      value: fields.description,
                      onChange: (event) =>
                        setFields({
                          ...fields,
                          description: event.currentTarget.value,
                        }),
                    }}
                  />
                </div>
              </section>
            </div>
          ) : (
            <EditableList
              items={criteria}
              onChange={(id, value) =>
                setCriteria((previous) =>
                  previous.map((item) =>
                    item.id === id ? { ...item, value } : item,
                  ),
                )
              }
            />
          )}
        </div>

        <div className="mt-auto flex shrink-0 justify-end gap-(--gap-large)">
          <ActionButton
            size="large"
            className="h-12"
            onClick={(event) => event.currentTarget.closest("dialog")?.close()}
          >
            나가기
          </ActionButton>
          {currentStep === 1 ? (
            <ActionButton
              size="large"
              type="submit"
              variant="brandInverse"
              className="h-12"
            >
              입력 완료
            </ActionButton>
          ) : (
            <ActionButton
              size="large"
              variant="brandInverse"
              className="h-12 disabled:opacity-100!"
              disabled
            >
              제작 기준 확정
            </ActionButton>
          )}
        </div>
      </form>
      <ConfirmModal
        isOpen={isConfirmOpen}
        title="프로젝트 정보를 분석할까요?"
        description={
          <>
            입력한 내용을 바탕으로 제작 기준을 정리합니다. 분석이 완료되면
            <br />
            원본 자료를 수정할 수 없습니다.
          </>
        }
        buttonText="분석 시작"
        onCancel={() => setIsConfirmOpen(false)}
        onConfirm={() => {
          setIsConfirmOpen(false);
          setCurrentStep(2);
        }}
      />
      {snackbarMessage && (
        <div className="pointer-events-none absolute inset-x-(--measurement-36) top-(--measurement-36) z-10 flex justify-end">
          <Snackbar
            message={snackbarMessage}
            onClose={() => setShowValidationErrors(false)}
            className="pointer-events-auto"
          />
        </div>
      )}
    </dialog>
  );
}
