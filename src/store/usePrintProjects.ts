import { create } from 'zustand'
import type { TicketDocument } from '../types'
import { uid } from '../lib/id'
import { parseProject } from '../lib/projectFile'

/** A project file added to the print dialog. Held for this session only, never saved. */
export interface PrintProject {
  key: string
  name: string
  tickets: TicketDocument[]
}

interface PrintProjectsState {
  projects: PrintProject[]
  /** Copies chosen in the print dialog, so added tickets keep theirs when it is reopened. */
  copies: Record<string, number>
  /** Add project files, returning the names of those that could not be read. */
  addFiles: (files: File[]) => Promise<string[]>
  remove: (key: string) => void
  saveCopies: (copies: Record<string, number>) => void
}

export const usePrintProjects = create<PrintProjectsState>((set) => ({
  projects: [],
  copies: {},

  addFiles: async (files) => {
    const added: PrintProject[] = []
    const failed: string[] = []
    for (const file of files) {
      try {
        const { tickets } = parseProject(await file.text())
        // Fresh ids: the file may be a copy of the open project or of another added one.
        added.push({ key: uid('file'), name: file.name, tickets: tickets.map((t) => ({ ...t, id: uid('print') })) })
      } catch {
        failed.push(file.name)
      }
    }
    set((s) => ({ projects: [...s.projects, ...added] }))
    return failed
  },

  remove: (key) => set((s) => ({ projects: s.projects.filter((p) => p.key !== key) })),

  saveCopies: (copies) => set({ copies }),
}))
