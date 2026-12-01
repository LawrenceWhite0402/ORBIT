import { CalendarPanel } from '../components/CalendarPanel'
import { usePageTitle } from '../lib/usePageTitle'

export function CalendarPage() {
  usePageTitle('关键事件')
  return <CalendarPanel titled />
}
