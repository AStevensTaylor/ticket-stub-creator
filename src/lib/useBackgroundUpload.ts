import { useState } from 'react'
import { useEditor } from '../store/useEditor'
import { createBackgroundImage } from './backgroundImage'
import { fileToDataURL } from './images'

/** Read the first image file and set it as the background, keeping the current settings on replace. */
export function useBackgroundUpload() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleFiles = async (files: FileList | null) => {
    if (!files?.length) return
    setError(null)
    const file = Array.from(files).find((f) => f.type.startsWith('image/'))
    if (!file) {
      setError('Please choose an image file')
      return
    }
    setBusy(true)
    try {
      const src = await fileToDataURL(file)
      const { activeDoc, setBackground } = useEditor.getState()
      const current = activeDoc().background.image
      setBackground({ image: current ? { ...current, src } : createBackgroundImage(src) })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not read image')
    } finally {
      setBusy(false)
    }
  }

  return { busy, error, handleFiles }
}
