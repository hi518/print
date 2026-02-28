import { useRef, type ChangeEvent } from 'react'

type UploadButtonProps = {
  children?: React.ReactNode
  accept?: string
  multiple?: boolean
  className?: string
  onFilesSelected?: (files: FileList) => void
}

export default function UploadButton({
  children,
  accept,
  multiple,
  className,
  onFilesSelected,
}: UploadButtonProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)

  const handleClick = () => {
    inputRef.current?.click()
  }

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (files && onFilesSelected) {
      onFilesSelected(files)
    }
    event.target.value = ''
  }

  return (
    <>
      <button type="button" onClick={handleClick} className={className}>
        {children}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={handleChange}
        style={{ display: 'none' }}
      />
    </>
  )
}

