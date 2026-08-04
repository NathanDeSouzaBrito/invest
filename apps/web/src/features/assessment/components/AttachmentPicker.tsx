import type { ChangeEvent, RefObject } from 'react'
import { formatFileSize } from '../../../shared/lib/formatters'

type AttachmentPickerProps = {
  attachments: File[]
  error?: string
  inputRef: RefObject<HTMLInputElement | null>
  onFilesSelected: (files: File[]) => void
  onRemove: (file: File) => void
}

export function AttachmentPicker({
  attachments,
  error,
  inputRef,
  onFilesSelected,
  onRemove,
}: AttachmentPickerProps) {
  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    onFilesSelected(Array.from(event.target.files ?? []))
    event.target.value = ''
  }

  return (
    <div className={`form-field attachment-field${error ? ' has-error' : ''}`}>
      <div className="field-label-row">
        <label htmlFor="review-attachments">
          Anexos <span>(opcional)</span>
        </label>
      </div>
      <input
        accept="application/pdf,image/jpeg,image/png"
        className="visually-hidden"
        id="review-attachments"
        multiple
        onChange={handleFileChange}
        ref={inputRef}
        type="file"
      />
      <div className="attachment-picker">
        <div className="attachment-picker-icon" aria-hidden="true">
          ↑
        </div>
        <div>
          <strong>Inclua um documento ou imagem, se desejar</strong>
          <span>PDF, PNG ou JPG · até 5 MB cada · máximo de 3 arquivos</span>
        </div>
        <button
          className="button button-small button-secondary"
          onClick={() => inputRef.current?.click()}
          type="button"
        >
          Selecionar
        </button>
      </div>
      {attachments.length > 0 ? (
        <ul className="attachment-list" aria-label="Arquivos selecionados">
          {attachments.map((file) => (
            <li key={`${file.name}-${file.lastModified}`}>
              <span className="attachment-file-icon" aria-hidden="true">
                ⌁
              </span>
              <span className="attachment-name">{file.name}</span>
              <span className="attachment-size">{formatFileSize(file.size)}</span>
              <button
                aria-label={`Remover ${file.name}`}
                className="remove-attachment"
                onClick={() => onRemove(file)}
                type="button"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {error ? (
        <p className="field-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}
