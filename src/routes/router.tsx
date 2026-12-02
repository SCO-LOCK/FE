import ResultPage from "../pages/ResultPage";
import { PATHS } from "./paths";
import { createBrowserRouter } from "react-router";
import RootLayout from "../layout/RootLayout";
import LandingPage from "../pages/LandingPage";
import ProjectDetailPage from "../pages/ProjectDetailPage";
import ProjectsPage from "../pages/ProjectsPage";
import RequestPage from "../pages/RequestPage";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: RootLayout,
    children: [
      { index: true, Component: LandingPage },
      { path: PATHS.request, Component: RequestPage },
      { path: PATHS.projects, Component: ProjectsPage },
      { path: PATHS.project, Component: ProjectDetailPage },
      { path: PATHS.result, Component: ResultPage },
      { path: "*", Component: LandingPage },
    ],
  },
]);
