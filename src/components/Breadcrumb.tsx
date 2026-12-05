import { ArrowLeft, Globe2 } from 'lucide-react';

interface Props {
  cityName: string;
  onBack: () => void;
}

export function Breadcrumb({ cityName, onBack }: Props) {
  return (
    <nav className="breadcrumb" aria-label="Fil d'Ariane">
      <button type="button" className="breadcrumb__back" onClick={onBack}>
        <ArrowLeft size={15} /> <Globe2 size={15} /> Carte du monde
      </button>
      <span className="breadcrumb__sep" aria-hidden>
        ›
      </span>
      <span className="breadcrumb__current">Plan de {cityName}</span>
    </nav>
  );
}
