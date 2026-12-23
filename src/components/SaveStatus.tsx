import { useSaveStatus } from '../store/useSaveStatus'

const LABELS = {
  saved: 'Saved',
  saving: 'Saving…',
  error: 'Autosave failed. Use “Save project” to keep a copy.',
  unavailable: 'Saved work could not be loaded, so autosave is off. Reload to retry, or use “Save project” to keep a copy.',
}

export default function SaveStatus() {
  const status = useSaveStatus((s) => s.status)
  return (
    <span className={`save-status ${status}`} role="status">
      {LABELS[status]}
    </span>
  )
}
