import { useState } from "react";
import ActionButton from "../components/common/ActionButton";
import ProjectCreationFlow from "../components/project/modal/ProjectCreationFlow";

const PROJECT_MODAL_TITLE = "새 프로젝트 만들기";

function LandingPage() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-[var(--gap-medium)] p-4">
      <ActionButton
        variant="neutralInverse"
        size="large"
        aria-haspopup="dialog"
        onClick={() => setIsCreateModalOpen(true)}
      >
        {PROJECT_MODAL_TITLE}
      </ActionButton>
      {isCreateModalOpen && (
        <ProjectCreationFlow onClose={() => setIsCreateModalOpen(false)} />
      )}
    </main>
  );
}

export default LandingPage;
