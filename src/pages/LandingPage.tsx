import { Navigate } from "react-router";
import { PATHS } from "../routes/paths";

export default function LandingPage() {
  return <Navigate to={PATHS.projects} replace />;
}
