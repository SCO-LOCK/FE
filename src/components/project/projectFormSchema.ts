import { z } from "zod";

export const NAME_LIMIT = 30;
export const DESCRIPTION_LIMIT = 2000;
export const ATTACHMENT_LIMIT = 10;

const DOCUMENT_EXTENSIONS = [".txt", ".md", ".pdf"];
const IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png"];
const ATTACHMENT_EXTENSIONS = [...DOCUMENT_EXTENSIONS, ...IMAGE_EXTENSIONS];
const BYTES_PER_MB = 1024 * 1024;
const DOCUMENT_SIZE_LIMIT = 10 * BYTES_PER_MB;
const IMAGE_SIZE_LIMIT = 5 * BYTES_PER_MB;
const TOTAL_SIZE_LIMIT = 30 * BYTES_PER_MB;

export const ATTACHMENT_ACCEPT = ATTACHMENT_EXTENSIONS.join(",");

function hasExtension(file: File, extensions: readonly string[]) {
  const name = file.name.toLowerCase();
  return extensions.some((extension) => name.endsWith(extension));
}

function limitedText(limit: number) {
  return z
    .string()
    .max(limit, `${limit.toLocaleString("ko-KR")}자 이내로 입력해주세요.`);
}

const projectAttachmentsSchema = z.array(z.file()).superRefine((files, ctx) => {
  if (files.length > ATTACHMENT_LIMIT) {
    ctx.addIssue({
      code: "custom",
      message: `파일은 최대 ${ATTACHMENT_LIMIT}개까지 첨부할 수 있어요.`,
    });
  }

  const hasUnsupportedFile = files.some(
    (file) => !hasExtension(file, ATTACHMENT_EXTENSIONS),
  );
  if (hasUnsupportedFile) {
    ctx.addIssue({ code: "custom", message: "지원하지 않는 파일 형식이에요." });
  }

  if (
    files.some(
      (file) =>
        file.size > DOCUMENT_SIZE_LIMIT && hasExtension(file, DOCUMENT_EXTENSIONS),
    )
  ) {
    ctx.addIssue({
      code: "custom",
      message: "문서 파일은 10MB 이하로 첨부해주세요.",
    });
  }

  if (
    files.some(
      (file) => file.size > IMAGE_SIZE_LIMIT && hasExtension(file, IMAGE_EXTENSIONS),
    )
  ) {
    ctx.addIssue({
      code: "custom",
      message: "이미지 파일은 5MB 이하로 첨부해주세요.",
    });
  }

  const totalSize = files.reduce((total, file) => total + file.size, 0);
  if (totalSize > TOTAL_SIZE_LIMIT) {
    ctx.addIssue({
      code: "custom",
      message: "전체 첨부파일은 30MB 이하로 등록해주세요.",
    });
  }
});

export const projectDraftSchema = z.object({
  projectName: limitedText(NAME_LIMIT),
  clientName: limitedText(NAME_LIMIT),
  description: limitedText(DESCRIPTION_LIMIT),
  files: projectAttachmentsSchema,
});

export const projectSubmissionSchema = projectDraftSchema
  .extend({
    projectName: z
      .string()
      .refine((value) => value.trim().length > 0, "프로젝트명을 입력해주세요.")
      .pipe(projectDraftSchema.shape.projectName),
  })
  .refine(
    ({ description, files }) =>
      description.trim().length > 0 || files.length > 0,
    "프로젝트 내용을 입력해주세요.",
  );
