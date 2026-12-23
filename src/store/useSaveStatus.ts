import { create } from 'zustand'
import type { SaveStatus } from '../lib/storage'

// Kept apart from the editor store so that saving never re-renders the editor.
export const useSaveStatus = create<{ status: SaveStatus }>(() => ({ status: 'saved' }))

export function reportSaveStatus(status: SaveStatus) {
  const current = useSaveStatus.getState().status
  // An error stays on screen until a later write succeeds.
  if (status === current || (status === 'saving' && current === 'error')) return
  useSaveStatus.setState({ status })
}
