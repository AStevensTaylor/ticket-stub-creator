import { create } from 'zustand'
import { createSaver, load } from '../lib/storage'

const UPLOADS_KEY = 'ticket-stub-creator:uploads:v1'
const MAX_UPLOADS = 24

interface UploadsState {
  uploads: string[]
  saveFailed: boolean
  load: () => Promise<void>
  add: (urls: string[]) => Promise<void>
  remove: (index: number) => void
}

const isUploads = (v: unknown): v is string[] => Array.isArray(v) && v.every((u) => typeof u === 'string')

export const useUploads = create<UploadsState>((set, get) => {
  let loading: Promise<void> | undefined
  const save = createSaver(UPLOADS_KEY, 0, (status) => {
    if (status !== 'saving') set({ saveFailed: status === 'error' })
  })
  // Stays false if the saved list cannot be read, so that it is not overwritten.
  let writable = false
  const update = (uploads: string[]) => {
    set({ uploads })
    if (writable) save(uploads)
  }

  return {
    uploads: [],
    saveFailed: false,
    load: () =>
      (loading ??= load(UPLOADS_KEY, isUploads).then(
        (saved) => {
          writable = true
          set({ uploads: saved ?? [] })
        },
        () => set({ saveFailed: true }),
      )),
    add: async (urls) => {
      // Wait for the saved list first, so it is neither overwritten nor overwrites these.
      await get().load()
      update([...urls, ...get().uploads].slice(0, MAX_UPLOADS))
    },
    remove: (index) => update(get().uploads.filter((_, i) => i !== index)),
  }
})
