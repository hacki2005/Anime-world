import { useEffect, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Copy, X } from 'lucide-react';
import { RingCharacterCard, SCENE_PLATE, WORLD_META } from '../data/ringCards';

interface CharacterModalProps {
  card: RingCharacterCard | null;
  onClose: () => void;
  onStep: (delta: number) => void;
}

export function CharacterModal({ card, onClose, onStep }: CharacterModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [card]);

  useEffect(() => {
    if (!card) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      } else if (e.key === 'ArrowRight') {
        onStep(1);
      } else if (e.key === 'ArrowLeft') {
        onStep(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [card, onClose, onStep]);

  if (!card) return null;

  const world = WORLD_META[card.world];

  const handleCopy = async () => {
    const line = `"${card.slogan}" — ${card.character} (${card.anime})`;
    try {
      await navigator.clipboard.writeText(line);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <div
      className="slogan-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="slogan-modal-character"
      onClick={onClose}
    >
      <div className="slogan-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="slogan-modal-media">
          <img
            className="slogan-modal-media-bg"
            src={card.sceneBg}
            alt=""
            aria-hidden="true"
            onError={(e) => {
              e.currentTarget.src = SCENE_PLATE;
            }}
          />
          <div className="slogan-modal-media-shade" />
          <div className="slogan-modal-portrait-wrap">
            <img
              className="slogan-modal-portrait"
              src={card.image}
              alt={`${card.character} from ${card.anime}`}
              onError={(e) => {
                e.currentTarget.src = card.sceneBg || SCENE_PLATE;
              }}
            />
          </div>
          <span
            className="slogan-modal-badge"
            style={{
              backgroundColor: world.worldColor,
              color: world.onColor,
            }}
          >
            {world.label}
          </span>
          <button
            type="button"
            className="slogan-modal-close"
            onClick={onClose}
            aria-label="Close character slogan"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="slogan-modal-body">
          <div className="slogan-modal-meta-row">
            <span className="slogan-modal-anime">
              {card.anime} · {card.year} · {card.studio}
            </span>
            <span className="slogan-modal-jp-title">{card.japaneseTitle}</span>
          </div>

          <div className="slogan-modal-title-row">
            <div>
              <h2 id="slogan-modal-character" className="slogan-modal-character">
                {card.character}
              </h2>
              <p className="slogan-modal-role">{card.role}</p>
            </div>
          </div>

          <blockquote className="slogan-modal-quote">
            “{card.slogan}”
          </blockquote>
          {card.japaneseSlogan && (
            <p className="slogan-modal-jp-quote">{card.japaneseSlogan}</p>
          )}
          <p className="slogan-modal-context">{card.context}</p>

          <div className="slogan-modal-actions">
            <div className="slogan-modal-nav-group">
              <button
                type="button"
                className="slogan-modal-ghost"
                onClick={() => onStep(-1)}
                aria-label="Previous character"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                className="slogan-modal-ghost"
                onClick={() => onStep(1)}
                aria-label="Next character"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              className="slogan-modal-copy"
              onClick={handleCopy}
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>COPIED SLOGAN</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>COPY SLOGAN</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
