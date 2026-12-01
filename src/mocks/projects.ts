import type { Project } from "../types/project";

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
