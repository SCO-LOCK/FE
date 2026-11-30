import type { ReactNode } from 'react';
import { useNavigate } from 'react-router';
import ArrowLineIcon from '../assets/icons/ArrowLineIcon';
import IconTextButton from '../components/common/IconTextButton';
import Stepper from '../components/common/Stepper/Stepper';
import { PATHS } from '../routes/paths';

const STEPS = ['요청사항 입력', 'AI 분석 결과'];

interface AnalysisPageLayoutProps {
  currentStep: 1 | 2;
  projectId: number | null;
  children: ReactNode;
  stepperAction?: ReactNode;
  guide?: ReactNode;
  primaryAction: ReactNode;
  secondaryAction?: ReactNode;
}

export default function AnalysisPageLayout({
  currentStep,
  projectId,
  children,
  stepperAction,
  guide,
  primaryAction,
  secondaryAction,
}: AnalysisPageLayoutProps) {
  const navigate = useNavigate();
  const projectPath =
    projectId === null ? PATHS.projects : `${PATHS.project}?projectId=${projectId}`;

  return (
    <main className="page-grid mt-12 flex-1 content-start gap-y-12 pb-24 lg:mt-24">
      <div className="col-span-full flex flex-col items-start gap-(--gap-large) lg:col-span-10 lg:col-start-2">
        {/* TODO: 프로젝트 조회 API 연결 후 실제 프로젝트명 표시 */}
        <IconTextButton
          size="large"
          icon={<ArrowLineIcon direction="left" />}
          label="프로젝트명"
          onClick={() => navigate(projectPath)}
          className="-ml-2"
        />

        <div className="flex min-h-11 w-full items-center justify-between gap-(--gap-large) pr-1">
          <Stepper
            steps={STEPS}
            currentStep={currentStep}
            direction="horizontal"
            className="-ml-2 flex-wrap"
          />
          {stepperAction}
        </div>

        {guide}
      </div>

      <div className="col-span-full flex min-w-0 flex-col gap-8 lg:col-span-10 lg:col-start-2">
        {children}

        <div className="flex flex-wrap items-center gap-(--gap-small)">
          {secondaryAction}
          <div className="ml-auto">{primaryAction}</div>
        </div>
      </div>
    </main>
  );
}