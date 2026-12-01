import type { Project, ProjectRequest } from "../types/project";

export const MOCK_PROJECTS: Project[] = [
  {
    projectId: 4,
    name: "OO 브랜드 숏폼 광고 4",
    company: "OO 브랜드",
    status: "ACTIVE",
    createdAt: "2026-11-20T09:47:00+09:00",
  },
  {
    projectId: 3,
    name: "OO 브랜드 숏폼 광고 3",
    company: "OO 브랜드",
    status: "BASELINE_REVIEW",
    createdAt: "2026-11-20T09:47:00+09:00",
  },
  {
    projectId: 2,
    name: "OO 브랜드 숏폼 광고 2",
    company: null,
    status: "ACTIVE",
    createdAt: "2026-11-19T14:05:00+09:00",
  },
  {
    projectId: 1,
    name: "프로젝트명이 두 줄 이상 넘어가면 말줄임표로 처리되는지 확인하는 예시 프로젝트",
    company: "OO 브랜드",
    status: "ACTIVE",
    createdAt: "2026-11-18T20:23:00+09:00",
  },
];

export const MOCK_PROJECT_REQUESTS: Record<number, ProjectRequest[]> = {
  4: [
    {
      requestId: 4,
      title: "인물 표정을 더 자연스럽게 해주세요",
      isAnalyzed: false,
      createdAt: "2026-11-19T20:23:00+09:00",
    },
    {
      requestId: 3,
      title: "더 트렌디한 느낌으로 해주세요",
      isAnalyzed: true,
      createdAt: "2026-11-19T18:10:00+09:00",
    },
    {
      requestId: 2,
      title: "인물 옷 바꿔주세요",
      isAnalyzed: true,
      createdAt: "2026-11-18T11:02:00+09:00",
    },
  ],
};
