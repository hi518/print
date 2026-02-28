import { useNavigate } from 'react-router-dom'

export default function Home() {
  const navigate = useNavigate()

  const handlePickFromComputer = async () => {
    if (!window.ipcRenderer) return

    const filePaths = (await window.ipcRenderer.invoke('open-model-file')) as
      | string[]
      | null
    if (!filePaths || filePaths.length === 0) return

    localStorage.setItem('lastModelPaths', JSON.stringify(filePaths))
    navigate('/preview', { state: { filePaths } })
  }

  return (
    <div className='flex h-full w-full items-center justify-center gap-4'>
      <button className='flex h-16 w-73 cursor-pointer items-center justify-center gap-4 rounded-lg bg-white-alpha-08 text-white hover:bg-white-alpha-12'>
        <span className='material-symbols-outlined'>cloud</span>
        <span>Cloud Drive</span>
      </button>
      <button
        type='button'
        className='flex h-16 w-73 cursor-pointer items-center justify-center gap-4 rounded-lg bg-white-alpha-08 text-white hover:bg-white-alpha-12'
        onClick={handlePickFromComputer}
      >
        <span className='material-symbols-outlined'>computer</span>
        <div className='text-sm font-medium leading-9 tracking-wide text-white'>
          Computer
        </div>
      </button>
    </div>
  )
}
