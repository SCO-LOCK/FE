import { Outlet, ScrollRestoration, useMatch, useNavigate } from 'react-router'
import TemporaryHeader from '../components/common/TemporaryHeader'
import { PATHS } from '../routes/paths'

export default function RootLayout() {
  const navigate = useNavigate()
  const requestMatch = useMatch(PATHS.request)
  const resultMatch = useMatch(PATHS.result)

  return (
    <>
      <TemporaryHeader
        alignToPageGrid={Boolean(requestMatch || resultMatch)}
        onProjectsClick={() => navigate(PATHS.projects)}
      />
      <Outlet />
      <ScrollRestoration />
    </>
  )
}