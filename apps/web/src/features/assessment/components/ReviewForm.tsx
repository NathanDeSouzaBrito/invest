import { type FormEvent, useRef, useState } from 'react'
import {
  acceptedAttachmentTypes,
  emptyRatings,
  maximumAttachmentSize,
  maximumAttachments,
  ratingCriteria,
} from '../../../shared/constants/review'
import { getRequestErrorMessage } from '../../../shared/lib/request-errors'
import type {
  CreateReviewResponse,
  RatingValues,
} from '../../../shared/types/review'
import { createReview } from '../api/review-invitations'
import {
  getCompletedRatings,
  type AssessmentFieldErrorKey,
  type AssessmentFieldErrors,
} from '../model/form'
import { AttachmentPicker } from './AttachmentPicker'
import { RatingField } from './RatingField'

type ReviewFormProps = {
  onSuccess: (review: CreateReviewResponse) => void
  token: string
}

export function ReviewForm({ token, onSuccess }: ReviewFormProps) {
  const [comment, setComment] = useState('')
  const [ratings, setRatings] = useState<RatingValues>(emptyRatings)
  const [policyAccepted, setPolicyAccepted] = useState(false)
  const [attachments, setAttachments] = useState<File[]>([])
  const [fieldErrors, setFieldErrors] = useState<AssessmentFieldErrors>({})
  const [submissionError, setSubmissionError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  function clearFieldError(field: AssessmentFieldErrorKey) {
    setFieldErrors((current) => ({ ...current, [field]: undefined }))
  }

  function addAttachments(files: File[]) {
    if (files.length === 0) {
      return
    }

    const invalidFile = files.find(
      (file) =>
        !acceptedAttachmentTypes.has(file.type) ||
        file.size > maximumAttachmentSize,
    )

    if (invalidFile) {
      setFieldErrors((current) => ({
        ...current,
        attachments: 'Envie apenas arquivos PDF, PNG ou JPG de até 5 MB.',
      }))
      return
    }

    if (attachments.length + files.length > maximumAttachments) {
      setFieldErrors((current) => ({
        ...current,
        attachments: `Você pode anexar no máximo ${maximumAttachments} arquivos.`,
      }))
      return
    }

    const knownFiles = new Set(
      attachments.map((file) => `${file.name}-${file.size}`),
    )
    const newFiles = files.filter(
      (file) => !knownFiles.has(`${file.name}-${file.size}`),
    )

    setAttachments((current) => [...current, ...newFiles])
    clearFieldError('attachments')
  }

  function removeAttachment(fileToRemove: File) {
    setAttachments((current) =>
      current.filter((file) => file !== fileToRemove),
    )
    clearFieldError('attachments')
  }

  function validateForm(): {
    errors: AssessmentFieldErrors
    ratings: ReturnType<typeof getCompletedRatings>
  } {
    const errors: AssessmentFieldErrors = {}

    if (comment.trim().length < 10) {
      errors.comment = 'Conte sua experiência em pelo menos 10 caracteres.'
    }

    for (const criterion of ratingCriteria) {
      if (ratings[criterion.key] === null) {
        errors[criterion.key] = 'Selecione uma nota para continuar.'
      }
    }

    if (!policyAccepted) {
      errors.policy = 'Você precisa aceitar a política para enviar sua avaliação.'
    }

    const completedRatings = getCompletedRatings(ratings)

    setFieldErrors(errors)
    return { errors, ratings: completedRatings }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmissionError(null)

    const validation = validateForm()

    if (!validation.ratings || Object.keys(validation.errors).length > 0) {
      return
    }

    setIsSubmitting(true)

    try {
      const formData = new FormData()
      formData.append('comment', comment.trim())
      formData.append(
        'ratings[informationClarity]',
        String(validation.ratings.informationClarity),
      )
      formData.append(
        'ratings[platformUsability]',
        String(validation.ratings.platformUsability),
      )
      formData.append('ratings[support]', String(validation.ratings.support))
      formData.append(
        'ratings[overallExperience]',
        String(validation.ratings.overallExperience),
      )
      formData.append('policyAccepted', 'true')

      attachments.forEach((file) => {
        formData.append('attachments', file, file.name)
      })

      const response = await createReview(token, formData)
      onSuccess(response)
    } catch (error) {
      setSubmissionError(getRequestErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form
      className="review-form"
      id="formulario-de-avaliacao"
      noValidate
      onSubmit={handleSubmit}
    >
      <div className="form-header">
        <div>
          <p className="form-step">Etapa única</p>
          <h2>Conte como foi para você</h2>
        </div>
        <span className="required-note">* Campos obrigatórios</span>
      </div>

      <div className="ratings-list">
        {ratingCriteria.map((criterion) => (
          <RatingField
            criterion={criterion}
            error={fieldErrors[criterion.key]}
            key={criterion.key}
            onChange={(score) => {
              setRatings((current) => ({ ...current, [criterion.key]: score }))
              clearFieldError(criterion.key)
            }}
            value={ratings[criterion.key]}
          />
        ))}
      </div>

      <div className={`form-field${fieldErrors.comment ? ' has-error' : ''}`}>
        <div className="field-label-row">
          <label htmlFor="review-comment">Deixe um comentário</label>
          <span>mínimo de 10 caracteres</span>
        </div>
        <textarea
          aria-describedby={
            fieldErrors.comment ? 'comment-error' : 'comment-help'
          }
          id="review-comment"
          maxLength={1000}
          onChange={(event) => {
            setComment(event.target.value)
            clearFieldError('comment')
          }}
          placeholder="O que funcionou bem? O que poderia ser melhor?"
          rows={5}
          value={comment}
        />
        <div className="field-support-row">
          <span id="comment-help">Não inclua dados pessoais ou bancários.</span>
          <span aria-live="polite">{comment.length}/1000</span>
        </div>
        {fieldErrors.comment ? (
          <p className="field-error" id="comment-error" role="alert">
            {fieldErrors.comment}
          </p>
        ) : null}
      </div>

      <AttachmentPicker
        attachments={attachments}
        error={fieldErrors.attachments}
        inputRef={fileInputRef}
        onFilesSelected={addAttachments}
        onRemove={removeAttachment}
      />

      <div className={`policy-field${fieldErrors.policy ? ' has-error' : ''}`}>
        <label className="policy-checkbox">
          <input
            checked={policyAccepted}
            onChange={(event) => {
              setPolicyAccepted(event.target.checked)
              clearFieldError('policy')
            }}
            type="checkbox"
          />
          <span className="custom-checkbox" aria-hidden="true">
            ✓
          </span>
          <span>
            Li e aceito a <a href="#politica-de-avaliacoes">Política de avaliações</a>.
            {' '}Entendo que minha avaliação poderá ser moderada antes de ser publicada.
          </span>
        </label>
        {fieldErrors.policy ? (
          <p className="field-error" role="alert">
            {fieldErrors.policy}
          </p>
        ) : null}
      </div>

      {submissionError ? (
        <div className="form-alert" role="alert">
          <span aria-hidden="true">!</span>
          <p>{submissionError}</p>
        </div>
      ) : null}

      <div className="form-actions">
        <button className="button button-primary" disabled={isSubmitting} type="submit">
          {isSubmitting ? 'Enviando avaliação...' : 'Enviar avaliação'}
          {!isSubmitting ? <span aria-hidden="true">→</span> : null}
        </button>
        <p>Seu feedback será analisado antes de qualquer publicação.</p>
      </div>
    </form>
  )
}
