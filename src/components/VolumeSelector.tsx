import { BookOpen } from 'lucide-react';
import { VOLUMES } from '../data/volumes';
import type { VolumeId } from '../data/types';

interface Props {
  volume: VolumeId;
  onChange: (v: VolumeId) => void;
}

export function VolumeSelector({ volume, onChange }: Props) {
  return (
    <div className="volume-selector" role="radiogroup" aria-label="Progression de lecture">
      <span className="volume-selector__label">
        <BookOpen size={16} aria-hidden /> Ma lecture
      </span>
      <ol className="volume-selector__track">
        {VOLUMES.map((v) => {
          const state = v.id < volume ? 'read' : v.id === volume ? 'current' : 'sealed';
          return (
            <li key={v.id}>
              <button
                type="button"
                role="radio"
                aria-checked={v.id === volume}
                className={`volume-pip volume-pip--${state}`}
                onClick={() => onChange(v.id)}
                title={`Volume ${v.id} — ${v.title}`}
              >
                <span className="volume-pip__num">{toRoman(v.id)}</span>
                <span className="volume-pip__title">{v.title}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
const toRoman = (n: number) => ROMAN[n - 1];
