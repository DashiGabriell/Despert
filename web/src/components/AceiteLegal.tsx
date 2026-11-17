import { Link } from 'react-router-dom'

type Props = {
  aceito: boolean
  onChange: (aceito: boolean) => void
  id?: string
}

/** Checkbox obrigatório no cadastro: Termos e Privacidade. */
export default function AceiteLegal({ aceito, onChange, id = 'aceite-legal' }: Props) {
  return (
    <label htmlFor={id} className="mb-5 flex cursor-pointer items-start gap-2.5 text-sm leading-snug text-ink/90">
      <input
        id={id}
        type="checkbox"
        className="mt-0.5 size-4 shrink-0 accent-[var(--color-primary)]"
        checked={aceito}
        onChange={(e) => onChange(e.target.checked)}
      />

      <span>
        Li e aceito os{' '}
        <Link to="/termos" target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-2">
          Termos de uso
        </Link>{' '}
        e a{' '}
        <Link
          to="/privacidade"
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-primary underline underline-offset-2"
        >
          Política de privacidade
        </Link>
        .
      </span>
    </label>
  )
}
