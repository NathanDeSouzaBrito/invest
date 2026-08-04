import type { RatingCriterion } from '../../../shared/types/review'

type RatingFieldProps = {
  criterion: RatingCriterion
  error?: string
  onChange: (value: number) => void
  value: number | null
}

export function RatingField({
  criterion,
  value,
  error,
  onChange,
}: RatingFieldProps) {
  const errorId = `${criterion.key}-error`

  return (
    <fieldset className={`rating-field${error ? ' has-error' : ''}`}>
      <legend>
        <span>{criterion.label}</span>
        <em>Obrigatório</em>
      </legend>
      <p>{criterion.description}</p>
      <div className="rating-options" aria-describedby={error ? errorId : undefined}>
        {[1, 2, 3, 4, 5].map((score) => (
          <label className="rating-option" key={score}>
            <input
              aria-label={`${criterion.label}: nota ${score} de 5`}
              checked={value === score}
              name={criterion.key}
              onChange={() => onChange(score)}
              type="radio"
              value={score}
            />
            <span>{score}</span>
          </label>
        ))}
      </div>
      <div className="rating-scale" aria-hidden="true">
        <span>Muito ruim</span>
        <span>Excelente</span>
      </div>
      {error ? (
        <p className="field-error" id={errorId} role="alert">
          {error}
        </p>
      ) : null}
    </fieldset>
  )
}
