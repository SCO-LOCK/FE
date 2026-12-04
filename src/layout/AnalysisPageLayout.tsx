import { useEffect, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { getProject } from '../apis/project';
import ArrowLineIcon from '../assets/icons/ArrowLineIcon';
import IconTextButton from '../components/common/IconTextButton';
import Stepper from '../components/common/Stepper/Stepper';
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
  const [projectName, setProjectName] = useState('');
  const projectLinkLabel = projectName.trim() || (projectId === null ? '내 프로젝트로' : '프로젝트 홈으로');

  useEffect(() => {
    if (projectId === null) return;

    const controller = new AbortController();
    const { signal } = controller;

    async function loadProjectName(id: number) {
      try {
        const project = await getProject(id, signal);
        if (signal.aborted) return;

        setProjectName(project.projectName);
      } catch {
        // 프로젝트명을 불러오지 못하면 비워둡니다.
      }
    }

    void loadProjectName(projectId);

    return () => controller.abort();
  }, [projectId]);

  return (
    <main className="page-grid mt-12 flex-1 content-start gap-y-12 pb-24 lg:mt-24">
      <div className="col-span-full flex flex-col items-start gap-(--gap-large) lg:col-span-10 lg:col-start-2">
        <IconTextButton
          size="large"
          icon={<ArrowLineIcon direction="left" />}
          label={projectLinkLabel}
          data-clarity-mask={projectName.trim() ? 'true' : undefined}
          data-clarity-unmask={projectName.trim() ? undefined : 'true'}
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
