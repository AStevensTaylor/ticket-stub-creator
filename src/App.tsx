import { useEffect, useState } from 'react'
import TopBar from './components/TopBar'
import Sidebar from './components/Sidebar'
import CanvasEditor from './components/CanvasEditor'
import PropertiesPanel from './components/PropertiesPanel'
import ExportDialog from './components/ExportDialog'
import PrintDialog from './components/PrintDialog'
import { waitForFonts } from './lib/fonts'
import { hydrate, useEditor } from './store/useEditor'
import { useUploads } from './store/useUploads'

export default function App() {
  const [dialog, setDialog] = useState<'export' | 'print' | null>(null)
  const [fontsReady, setFontsReady] = useState(false)

  // The editor is not shown until the saved project has loaded, so it cannot be overwritten.
  const [loaded, setLoaded] = useState(false)
  useEffect(() => {
    void hydrate().then(() => setLoaded(true))
    // Loaded at startup so that old localStorage uploads are migrated, freeing space.
    void useUploads.getState().load()
  }, [])

  useEffect(() => {
    waitForFonts().finally(() => setFontsReady(true))
  }, [])

  // Re-render the active document once fonts arrive so text is measured with the right metrics.
  const setZoom = useEditor((s) => s.setZoom)
  useEffect(() => {
    if (fontsReady) setZoom('fit')
  }, [fontsReady, setZoom])

  if (!loaded) {
    return (
      <div className="app-loading" role="status">
        Loading your project…
      </div>
    )
  }

  return (
    <div className={`app ${fontsReady ? 'fonts-ready' : ''}`}>
      <TopBar onExport={() => setDialog('export')} onPrint={() => setDialog('print')} />
      <div className="workspace">
        <Sidebar />
        <CanvasEditor key={fontsReady ? 'ready' : 'loading'} />
        <PropertiesPanel />
      </div>
      {dialog === 'export' && <ExportDialog onClose={() => setDialog(null)} />}
      {dialog === 'print' && <PrintDialog onClose={() => setDialog(null)} />}
    </div>
  )
}
