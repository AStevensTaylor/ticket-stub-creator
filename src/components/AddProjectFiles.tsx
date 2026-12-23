import { useRef, useState } from 'react'
import { usePrintProjects } from '../store/usePrintProjects'

export default function AddProjectFiles() {
  const addFiles = usePrintProjects((s) => s.addFiles)
  const fileRef = useRef<HTMLInputElement>(null)
  const [failed, setFailed] = useState<string[]>([])

  return (
    <>
      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        multiple
        hidden
        onChange={(e) => {
          const files = Array.from(e.target.files ?? [])
          e.target.value = '' // let the same file be chosen again
          setFailed([])
          void addFiles(files).then(setFailed)
        }}
      />
      <button className="btn" onClick={() => fileRef.current?.click()} title="Print tickets from other saved projects on the same pages">
        Add project files…
      </button>
      {failed.length > 0 && (
        <p className="status-text" role="alert">
          Not a ticket project: {failed.join(', ')}
        </p>
      )}
    </>
  )
}
