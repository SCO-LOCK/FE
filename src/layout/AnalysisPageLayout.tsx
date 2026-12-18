import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router';
import ArrowLineIcon from '../assets/icons/ArrowLineIcon';
import IconTextButton from '../components/common/IconTextButton';
import Stepper from '../components/common/Stepper/Stepper';
import { projectQueries } from '../queries/project';
import { getProjectPath } from '../routes/paths';

const STEPS = ['요청사항 입력', 'AI 분석 결과'];

interface AnalysisPageLayoutProps {
  currentStep: 1 | 2;
  projectId: number | null;
  children: ReactNode;
  stepperAction?: ReactNode;
  guide?: ReactNode;
  primaryAction: ReactNode;
}

export default function AnalysisPageLayout({
  currentStep,
  projectId,
  children,
  stepperAction,
  guide,
  primaryAction,
}: AnalysisPageLayoutProps) {
  const navigate = useNavigate();
  const projectPath = getProjectPath(projectId);
  const { data: project } = useQuery(projectQueries.detail(projectId));
  const fallbackLabel = projectId === null ? '내 프로젝트로' : '프로젝트 홈으로';

  return (
    <main className="page-grid mt-12 flex-1 content-start gap-y-12 pb-24 lg:mt-24">
      <div className="col-span-full flex flex-col items-start gap-(--gap-large) lg:col-span-10 lg:col-start-2">
        <IconTextButton
          size="large"
          icon={<ArrowLineIcon direction="left" />}
          label={project?.projectName.trim() || <span data-clarity-unmask="true">{fallbackLabel}</span>}
          data-clarity-mask="true"
          onClick={() => navigate(projectPath)}
          className="-ml-2"
        />

        <div data-clarity-unmask="true" className="flex min-h-11 w-full items-center justify-between gap-(--gap-large) pr-1">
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
        <div data-clarity-unmask="true" className="flex justify-end">{primaryAction}</div>
      </div>
    </main>
  );
}
