# <img src="./public/favicon.svg" width="32" alt=""> SCO/LOCK Frontend

**영상 제작자가 클라이언트의 새 요청을 기존 제작 기준과 비교하고, 작업 전에 확인할 질문을 정리하는 서비스입니다.**

[서비스 열기](https://fe-orpin-eta.vercel.app/projects) · [릴리즈 노트](https://github.com/SCO-LOCK/FE/releases) · [CI](https://github.com/SCO-LOCK/FE/actions/workflows/ci.yml)

## 어떤 상황에서 쓰나요?

세로형 릴스 한 편을 제작하기로 했는데, 클라이언트가 “유튜브에도 올릴 수 있게 가로로 만들어 주세요”라고 요청했습니다. 기존 영상의 비율을 바꾸면 될까요? 가로형 영상을 한 편 더 납품해야 할까요?

SCO/LOCK은 이런 요청을 받았을 때 기존 합의와 새 요청을 나란히 보여주고, 클라이언트에게 물어볼 질문을 제안합니다.

| 분석 항목          | 예시                                                                                           |
| ------------------ | ---------------------------------------------------------------------------------------------- |
| 기존 제작 기준     | 9:16 세로형 릴스 1편, 30초 이내                                                                |
| 새 요청사항        | 유튜브에도 올릴 수 있게 가로로 만들어 주세요.                                                  |
| 확인이 필요한 이유 | 기존 영상의 규격을 변경하는지, 납품할 영상이 늘어나는지에 따라 작업 범위가 달라집니다.         |
| 질문 예시          | 기존 세로형 영상 대신 가로형으로 납품할까요? 아니면 세로형과 가로형을 각각 한 편씩 납품할까요? |

## 사용 방법

1. **프로젝트 만들기** — 프로젝트명을 입력하고 기획서, 원고, 레퍼런스 이미지 또는 설명을 등록합니다.
2. **제작 기준 확정하기** — AI가 정리한 기준을 검토하고 수정한 뒤 확정합니다. 중간에 나갔다면 내 프로젝트에서 **제작 기준 미확정** 카드를 눌러 이어갈 수 있습니다.
3. **요청사항 분석하기** — 프로젝트 상세 화면에서 클라이언트가 보낸 요청을 최대 2,000자까지 입력하고 분석을 시작합니다.
4. **결과 확인하기** — 확인이 필요한 항목과 이유를 읽고 질문 예시를 복사합니다. 분석이 끝난 요청은 프로젝트별 요청 내역에서 다시 열 수 있습니다.

<details>
<summary>프로젝트 입력 및 파일 첨부 조건</summary>

프로젝트명은 필수이며, 프로젝트 설명과 첨부파일 중 하나 이상을 등록해야 합니다.

| 항목                          | 제한                             |
| ----------------------------- | -------------------------------- |
| 프로젝트명, 클라이언트/회사명 | 각각 최대 30자                   |
| 프로젝트 설명                 | 최대 2,000자                     |
| 문서                          | TXT, MD, PDF · 파일당 최대 10MB  |
| 이미지                        | JPG, JPEG, PNG · 파일당 최대 5MB |
| 전체 첨부파일                 | 최대 10개, 합계 30MB 이하        |

[입력 검증 코드](./src/components/project/projectFormSchema.ts)

</details>

## 로컬 실행

[CI](./.github/workflows/ci.yml)에서는 Node.js 26과 pnpm 11.25.0을 사용합니다. 프로젝트 조회와 AI 분석을 사용하려면 SCO/LOCK 백엔드에 연결해야 합니다.

```sh
git clone https://github.com/SCO-LOCK/FE.git
cd FE
pnpm install --frozen-lockfile
```

저장소 루트에 `.env.local`을 만들고 실행 중인 백엔드 주소를 지정합니다. 아래는 백엔드를 로컬 8080 포트에서 실행하는 경우의 예시입니다.

```dotenv
VITE_API_BASE_URL=http://localhost:8080
VITE_CLARITY_PROJECT_ID=
```

- `VITE_API_BASE_URL` — [Vite 프록시](./vite.config.ts)가 요청 경로에서 `/api`를 제거합니다. 위 설정에서는 `GET /api/projects`가 `GET http://localhost:8080/projects`로 전달됩니다.
- `VITE_CLARITY_PROJECT_ID` — 선택 사항입니다. 비워 두면 Microsoft Clarity 스크립트를 로드하지 않습니다.

```sh
pnpm dev
```

터미널에 표시된 주소(기본값 [http://localhost:5173](http://localhost:5173))를 열면 **내 프로젝트**로 이동합니다. 환경 변수를 변경했다면 개발 서버를 다시 시작하세요.

| 명령어         | 용도                                |
| -------------- | ----------------------------------- |
| `pnpm lint`    | ESLint 검사                         |
| `pnpm build`   | TypeScript 타입 검사 후 Vite로 빌드 |
| `pnpm preview` | 빌드 결과를 로컬에서 미리보기       |

## 프론트엔드 구조

React 19와 TypeScript로 구현하고 React Router로 화면을 연결합니다. 스타일은 Tailwind CSS 4와 [디자인 토큰](./src/styles/tokens), 폼 검증은 Zod를 사용합니다.

| 화면                       | 경로                               | 진입 컴포넌트                                          |
| -------------------------- | ---------------------------------- | ------------------------------------------------------ |
| 내 프로젝트                | `/projects`                        | [ProjectsPage](./src/pages/ProjectsPage.tsx)           |
| 프로젝트 상세 및 요청 내역 | `/project?projectId=…`             | [ProjectDetailPage](./src/pages/ProjectDetailPage.tsx) |
| 요청사항 입력              | `/request?projectId=…`             | [RequestPage](./src/pages/RequestPage.tsx)             |
| 분석 결과                  | `/result?projectId=…&analysisId=…` | [ResultPage](./src/pages/ResultPage.tsx)               |

- **제작 기준 검토** — [ProjectModalFlow](./src/components/project/modal/ProjectModalFlow.tsx)에서 새 프로젝트 생성과 미확정 프로젝트의 기준 검토를 처리합니다.
- **비동기 분석** — [usePolling](./src/hooks/usePolling.ts)은 이전 조회가 끝난 뒤 다음 조회를 예약합니다. 화면을 벗어나면 타이머를 해제하고 진행 중인 조회를 취소합니다.
- **게스트 세션** — [API 클라이언트](./src/apis/apiClient.ts)는 `401` 응답을 받으면 `POST /api/guest`로 세션을 발급받고 원래 요청을 한 번 재시도합니다. 발급 중에 들어온 다른 `401` 응답도 같은 발급 요청을 공유합니다.
- **사용 흐름 분석** — [Clarity 이벤트](./src/utils/trackEvent.ts)로 프로젝트 생성, 제작 기준 확정, 요청 분석 완료 등을 기록합니다. 프로젝트명, 입력값, 첨부파일명, AI 결과는 마스킹합니다.
  프로젝트 목록과 상세 화면의 클라이언트명은 마스킹하지 않으므로 세션 녹화에 포함될 수 있습니다.

## 배포 및 릴리즈

`develop`과 `main`을 대상으로 하는 PR과 두 브랜치의 push에서 GitHub Actions가 린트와 빌드를 실행합니다. [Vercel 설정](./vercel.ts)은 API 요청을 백엔드로 전달하고, 화면 URL로 직접 접속하면 React 앱을 제공합니다.

| 버전                                                         | 주요 변경 사항                                                                                         |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| [v0.2.1](https://github.com/SCO-LOCK/FE/releases/tag/v0.2.1) | 게스트 세션 자동 발급, 동시 발급 요청 공유 및 원래 요청 재시도                                         |
| [v0.2.0](https://github.com/SCO-LOCK/FE/releases/tag/v0.2.0) | 프로젝트 목록·상세와 요청 내역, AI 제작 기준 추출·수정·확정, 요청 입력 검증, 공용 UI 및 Clarity 이벤트 |
