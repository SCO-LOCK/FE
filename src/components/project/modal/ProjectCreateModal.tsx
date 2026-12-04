import { useEffect, useId, useRef, useState } from "react";
import { z } from "zod";
import { ApiError } from "../../../apis/apiClient";
import { createProject } from "../../../apis/project";
import UploadIcon from "../../../assets/icons/upload-icon.svg?react";
import { trackEvent } from "../../../utils/trackEvent";
import ActionButton from "../../common/ActionButton";
import ConfirmModal from "../../common/modal/ConfirmModal";
import ErrorMessage from "../../common/ErrorMessage";
import { InputField } from "../../common/input";
import Snackbar from "../../common/Snackbar";
import FileItem from "../FileItem";
import ProjectModal from "./ProjectModal";
import {
  ATTACHMENT_ACCEPT,
  ATTACHMENT_LIMIT,
  DESCRIPTION_LIMIT,
  NAME_LIMIT,
  projectDraftSchema,
  projectSubmissionSchema,
} from "../projectFormSchema";

const EMPTY_FIELDS = { projectName: "", clientName: "", description: "" };

interface ProjectCreateModalProps {
  onClose: () => void;
  onCreated: (projectId: number) => void;
}

export default function ProjectCreateModal({ onClose, onCreated }: ProjectCreateModalProps) {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [fields, setFields] = useState(EMPTY_FIELDS);
  const [files, setFiles] = useState<File[]>([]);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [showValidationErrors, setShowValidationErrors] = useState(false);
  const [createError, setCreateError] = useState("");
  const createControllerRef = useRef<AbortController | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const contentId = useId();
  const contentErrorId = `${contentId}-error`;
  const projectData = { ...fields, files };
  const schema = hasSubmitted ? projectSubmissionSchema : projectDraftSchema;
  const validation = schema.safeParse(projectData);
  const errors =
    validation.success === false ? z.flattenError(validation.error) : undefined;
  const fieldErrors = errors?.fieldErrors;
  const contentError = errors?.formErrors[0];
  const errorStyle = hasSubmitted ? "field" : "message";
  const snackbarMessage = createError || (showValidationErrors ? fieldErrors?.files?.[0] : undefined);

  useEffect(() => () => createControllerRef.current?.abort(), []);

  function dismissSnackbar() {
    setCreateError("");
    setShowValidationErrors(false);
  }

  function openConfirmation() {
    setCreateError("");
    setHasSubmitted(true);
    if (!projectSubmissionSchema.safeParse(projectData).success) {
      setShowValidationErrors(true);
      return;
    }

    setIsConfirmOpen(true);
  }

  async function handleCreateProject() {
    if (createControllerRef.current) return;

    const result = projectSubmissionSchema.safeParse(projectData);
    if (!result.success) return;

    const controller = new AbortController();
    createControllerRef.current = controller;

    try {
      const { projectName, clientName, description, files } = result.data;

      const { projectId } = await createProject(
        {
          name: projectName,
          clientName,
          criteriaText: description,
          file: files,
        },
        controller.signal,
      );

      if (controller.signal.aborted) return;

      trackEvent("project_created");
      onCreated(projectId);
    } catch (error) {
      if (!controller.signal.aborted) {
        setIsConfirmOpen(false);
        setCreateError(error instanceof ApiError ? error.message : "프로젝트를 생성하지 못했어요.");
      }
    } finally {
      if (createControllerRef.current === controller) {
        createControllerRef.current = null;
      }
    }
  }

  function addFiles(selectedFiles: FileList | null) {
    if (!selectedFiles?.length) return;

    const selected = Array.from(selectedFiles);
    dismissSnackbar();
    setFiles((previous) => [...previous, ...selected]);
  }

  return (
    <ProjectModal label="새 프로젝트 만들기" onClose={onClose}>
      <form
        noValidate
        className="modal-grid-content flex flex-col gap-(--gap-3xlarge)"
        onChange={dismissSnackbar}
        onSubmit={(event) => {
          event.preventDefault();
          openConfirmation();
        }}
      >
        <div className="flex shrink-0 flex-col gap-9">
          <h2 data-clarity-unmask="true" className="type-heading-primary text-fg-neutral-primary">
            새 프로젝트 만들기
          </h2>
          <div className="flex flex-col gap-12">
            <InputField
              label="프로젝트명"
              maskInClarity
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
              maskInClarity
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
              <div data-clarity-unmask="true" className="flex flex-col gap-(--gap-xsmall)">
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
                    data-clarity-unmask="true"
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
                      data-clarity-mask="true"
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
                      leftIcon={
                        <UploadIcon aria-hidden="true" className="size-5" />
                      }
                      onClick={() => fileInputRef.current?.click()}
                    >
                      파일 선택
                    </ActionButton>
                  </div>

                  <p
                    role="status"
                    data-clarity-unmask="true"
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
                      data-clarity-mask="true"
                      aria-label="선택한 파일"
                      className="flex flex-col gap-(--gap-xsmall)"
                    >
                      {files.map((file, index) => (
                        <FileItem
                          key={`${file.name}-${file.lastModified}-${index}`}
                          file={file}
                          onRemove={() => {
                            dismissSnackbar();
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
                  maskInClarity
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
        </div>

        <div data-clarity-unmask="true" className="mt-auto flex shrink-0 justify-end gap-(--gap-large)">
          <ActionButton size="large" className="h-12" onClick={onClose}>
            나가기
          </ActionButton>
          <ActionButton
            size="large"
            type="submit"
            variant="brandInverse"
            className="h-12"
          >
            입력 완료
          </ActionButton>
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
        onConfirm={() => void handleCreateProject()}
      />
      {snackbarMessage && (
        <div className="pointer-events-none absolute inset-x-(--measurement-36) top-(--measurement-36) z-10 flex justify-end">
          <Snackbar
            message={snackbarMessage}
            maskMessageInClarity={Boolean(createError)}
            onRetry={createError ? openConfirmation : undefined}
            onClose={dismissSnackbar}
            className="pointer-events-auto"
          />
        </div>
      )}
    </ProjectModal>
  );
}
