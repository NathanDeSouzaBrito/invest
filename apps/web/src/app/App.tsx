import { getAssessmentPath, getCurrentRoute } from './routes'
import { DemoPage } from '../features/demo/pages/DemoPage'
import { ModerationPage } from '../features/moderation/pages/ModerationPage'
import { AssessmentPage } from '../features/assessment/pages/AssessmentPage'

export default function App() {
  const route = getCurrentRoute()

  if (route.name === 'moderation') {
    return <ModerationPage customerAreaPath="/demonstracao" />
  }

  if (route.name === 'demo') {
    return <DemoPage />
  }

  return (
    <AssessmentPage
      customerAreaPath={getAssessmentPath(route.token)}
      token={route.token}
    />
  )
}
