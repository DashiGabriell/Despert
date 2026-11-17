import { Link } from 'react-router-dom'

type Props = {
  className?: string
  separador?: string
}

/** Links públicos para Termos e Privacidade. */
export default function LinksLegais({ className = '', separador = ' · ' }: Props) {
  return (
    <span className={className}>
      <Link to="/termos" className="font-semibold text-ink hover:text-primary">
        Termos
      </Link>
      {separador}
      <Link to="/privacidade" className="font-semibold text-ink hover:text-primary">
        Privacidade
      </Link>
    </span>
  )
}
