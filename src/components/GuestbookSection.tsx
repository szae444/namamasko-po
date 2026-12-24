import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
} from 'react';
import { Eraser, Stamp } from 'lucide-react';
import {
  MAX_MESSAGE,
  MAX_NAME,
  MAX_NOTES,
  NOTE_INKS,
  NOTE_STAMPS,
  getSeedNotes,
  makeNoteId,
  sanitizeNotes,
  type GuestNote,
  type NoteInk,
  type NoteStamp,
} from '../data/guestbook';
import { formatNoteDate } from '../lib/format';
import { STORAGE_KEYS, readJson, writeJson } from '../lib/storage';
import { usePrefersReducedMotion } from '../lib/useReducedMotion';
import { SparkMark, StampGlyph } from './Ornaments';

const STAMP_LABELS: Record<NoteStamp, string> = {
  parol: 'Parol',
  bell: 'Bell',
  holly: 'Holly',
  star: 'Star',
};

const INK_LABELS: Record<NoteInk, string> = {
  crimson: 'Crimson',
  cobalt: 'Cobalt',
  pine: 'Pine',
  tangerine: 'Tangerine',
};

const TILTS = [-1.7, 1.2, -0.6, 1.6, -1.1, 0.5];

function tiltFor(id: string): number {
  let hash = 0;
  for (let index = 0; index < id.length; index += 1) {
    hash = (hash * 31 + id.charCodeAt(index)) % 9973;
  }
  return TILTS[hash % TILTS.length];
}

function readInitialNotes(): GuestNote[] {
  return readJson(STORAGE_KEYS.notes, sanitizeNotes) ?? getSeedNotes();
}

export function GuestbookSection() {
  const reducedMotion = usePrefersReducedMotion();
  const [notes, setNotes] = useState<GuestNote[]>(readInitialNotes);
  const [opened, setOpened] = useState(false);
  const [knocking, setKnocking] = useState(false);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [stamp, setStamp] = useState<NoteStamp>('parol');
  const [ink, setInk] = useState<NoteInk>('crimson');
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState('');
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const knockTimerRef = useRef<number | null>(null);
  const focusTimerRef = useRef<number | null>(null);

  const full = notes.length >= MAX_NOTES;

  useEffect(() => {
    return () => {
      if (knockTimerRef.current !== null) {
        window.clearTimeout(knockTimerRef.current);
      }
      if (focusTimerRef.current !== null) {
        window.clearTimeout(focusTimerRef.current);
      }
    };
  }, []);

  function handleKnock() {
    if (knocking) {
      return;
    }
    if (opened) {
      nameInputRef.current?.focus();
      return;
    }
    setKnocking(true);
    setStatus('Tok! Tok! Tok! The door is opening.');
    knockTimerRef.current = window.setTimeout(
      () => {
        knockTimerRef.current = null;
        setKnocking(false);
        setOpened(true);
        setStatus('The door is open. Write a short greeting, then stamp it on the page.');
        focusTimerRef.current = window.setTimeout(
          () => {
            focusTimerRef.current = null;
            nameInputRef.current?.focus();
          },
          reducedMotion ? 30 : 160,
        );
      },
      reducedMotion ? 80 : 560,
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanName = name.trim().replace(/\s+/g, ' ').slice(0, MAX_NAME);
    const cleanMessage = message.trim().replace(/\s+/g, ' ').slice(0, MAX_MESSAGE);
    if (!cleanName || !cleanMessage) {
      setError('Please add your name and a short greeting before stamping the page.');
      setStatus('Your greeting was not stamped yet. Add your name and message.');
      return;
    }
    if (notes.length >= MAX_NOTES) {
      setError(`The page is full with ${MAX_NOTES} notes. Salamat for the love!`);
      return;
    }

    const newNote: GuestNote = {
      id: makeNoteId(),
      name: cleanName,
      message: cleanMessage,
      stamp,
      ink,
      createdAt: new Date().toISOString(),
    };
    const next = [newNote, ...notes].slice(0, MAX_NOTES);
    const persisted = writeJson(STORAGE_KEYS.notes, next);
    setNotes(next);
    setJustAddedId(newNote.id);
    setName('');
    setMessage('');
    setError(null);
    const thanks = persisted
      ? `Salamat, ${cleanName}! Your greeting is stamped on the page.`
      : `Salamat, ${cleanName}! Your greeting is on the page for this visit, but this browser blocked local storage.`;
    setStatus(thanks);
  }

  function handleClear() {
    setName('');
    setMessage('');
    setError(null);
    nameInputRef.current?.focus();
  }

  const doorLabel = opened
    ? 'Door is open. Write a greeting in the form below.'
    : 'Knock on the door to open the greeting form.';
  const stampCountLabel = `${notes.length} ${notes.length === 1 ? 'note' : 'notes'} on the page`;

  return (
    <section className="guestbook" id="guestbook" aria-labelledby="guestbook-title">
      <div className="guestbook__inner">
        <div className="section-head">
          <div className="section-head__main">
            <p className="section-index">
              <span>03</span> Guestbook
            </p>
            <h2 className="section-title" id="guestbook-title">
              Knock, knock — <em>namamasko po!</em>
            </h2>
          </div>
          <div className="section-note">
            <p>Leave a short holiday greeting. It gets stamped right onto the page.</p>
            <p className="hand section-note__hand">
              <SparkMark size={14} /> Notes stay in this browser. Keep it kind!
            </p>
          </div>
        </div>

        <div className="guestbook__stack">
          <div className="guestbook__sky" aria-hidden="true" />

          <div className="guestbook__board">
            <div className={`door-column${knocking ? ' is-knocking' : ''}${opened ? ' is-open' : ''}`}>
              <div className="knock-sign" aria-hidden="true">
                <span>Tok!</span>
                <span>Tok!</span>
                <span>Tok!</span>
              </div>

              <div className="door-stage">
                <div className="door-frame">
                  <div className="door-frame__inside" aria-hidden="true">
                    <span className="door-frame__light" />
                    <SparkMark className="door-frame__star" size={24} />
                    <span className="door-frame__welcome hand">Tuloy po kayo!</span>
                  </div>

                  <button
                    type="button"
                    className="door-panel"
                    onClick={handleKnock}
                    aria-label={doorLabel}
                    aria-expanded={opened}
                  >
                    <span className="door-panel__mould door-panel__mould--top" aria-hidden="true" />
                    <span className="door-panel__mould door-panel__mould--mid" aria-hidden="true" />
                    <span className="door-panel__mould door-panel__mould--low" aria-hidden="true" />

                    <span className="door-panel__wreath" aria-hidden="true">
                      <StampGlyph type="holly" className="door-panel__holly" />
                      <span className="door-panel__bow" />
                    </span>

                    <span className="door-panel__plate" aria-hidden="true">
                      Welcome
                    </span>
                    <span className="door-panel__knob" aria-hidden="true" />
                  </button>
                </div>

                <div className="door-mat" aria-hidden="true">
                  <span>Tuloy po kayo</span>
                </div>
              </div>

              <p className="door-hint">
                {opened ? (
                  <>
                    <span className="hand">Tuloy po kayo!</span> Write a short greeting below and
                    stamp it onto the page.
                  </>
                ) : (
                  <>
                    <span className="hand">Knock on the door</span> to leave a greeting. Give it a
                    tap!
                  </>
                )}
              </p>

              {opened ? (
                <form className="knock-form" onSubmit={handleSubmit} noValidate>
                  <div className="knock-form__head">
                    <p className="knock-form__hello hand">Kumusta! Leave a note:</p>
                    <SparkMark size={18} />
                  </div>

                  <div className="field">
                    <div className="field__top">
                      <label htmlFor="guest-name">Your name</label>
                      <span className="field__count">
                        {name.length} / {MAX_NAME}
                      </span>
                    </div>
                    <input
                      id="guest-name"
                      ref={nameInputRef}
                      type="text"
                      maxLength={MAX_NAME}
                      value={name}
                      autoComplete="name"
                      placeholder="Ate Joy"
                      disabled={full}
                      onChange={(event) => {
                        setName(event.currentTarget.value);
                        if (error) {
                          setError(null);
                        }
                      }}
                    />
                  </div>

                  <div className="field">
                    <div className="field__top">
                      <label htmlFor="guest-message">Your greeting</label>
                      <span className="field__count">
                        {message.length} / {MAX_MESSAGE}
                      </span>
                    </div>
                    <textarea
                      id="guest-message"
                      rows={3}
                      maxLength={MAX_MESSAGE}
                      value={message}
                      placeholder="Maligayang Pasko! Ang ganda ng mga parol…"
                      disabled={full}
                      onChange={(event) => {
                        setMessage(event.currentTarget.value);
                        if (error) {
                          setError(null);
                        }
                      }}
                    />
                  </div>

                  <fieldset className="field stamp-field" disabled={full}>
                    <legend>Pick a stamp</legend>
                    <div className="stamp-options">
                      {NOTE_STAMPS.map((option) => (
                        <label
                          key={option}
                          className={`stamp-option${stamp === option ? ' is-selected' : ''}`}
                        >
                          <input
                            type="radio"
                            className="sr-radio"
                            name="guest-stamp"
                            value={option}
                            checked={stamp === option}
                            onChange={() => setStamp(option)}
                          />
                          <StampGlyph type={option} className="stamp-option__glyph" />
                          <span className="stamp-option__label">{STAMP_LABELS[option]}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  <fieldset className="field ink-field" disabled={full}>
                    <legend>Ink color</legend>
                    <div className="ink-options">
                      {NOTE_INKS.map((option) => (
                        <label
                          key={option}
                          className={`ink-option ink-option--${option}${ink === option ? ' is-selected' : ''}`}
                        >
                          <input
                            type="radio"
                            className="sr-radio"
                            name="guest-ink"
                            value={option}
                            checked={ink === option}
                            onChange={() => setInk(option)}
                          />
                          <span className="ink-option__dot" aria-hidden="true" />
                          <span className="ink-option__label">{INK_LABELS[option]}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  {error ? (
                    <p className="knock-form__error" role="alert">
                      {error}
                    </p>
                  ) : null}

                  {full ? (
                    <p className="knock-form__full">
                      The page is full with {MAX_NOTES} notes. Salamat for all the love!
                    </p>
                  ) : null}

                  <div className="knock-form__actions">
                    <button type="submit" className="btn btn--primary" disabled={full}>
                      <Stamp size={17} strokeWidth={2.3} aria-hidden="true" />
                      Stamp my greeting
                    </button>
                    <button type="button" className="btn btn--ghost" onClick={handleClear} disabled={full}>
                      <Eraser size={16} strokeWidth={2.3} aria-hidden="true" />
                      Clear
                    </button>
                  </div>
                </form>
              ) : null}
            </div>

            <div className="notes-column">
              <div className="notes-column__head">
                <h3 className="notes-column__title">Greetings from the kanto</h3>
                <p className="notes-column__count">{stampCountLabel}</p>
              </div>

              {notes.length === 0 ? (
                <p className="notes-empty hand">Wala pa ang mga notes. Be the first to knock!</p>
              ) : (
                <ul className="notes-grid">
                  {notes.map((note) => (
                    <li
                      key={note.id}
                      className={`note note--${note.ink}${justAddedId === note.id ? ' is-new' : ''}`}
                      style={{ '--tilt': `${tiltFor(note.id)}deg` } as CSSProperties}
                    >
                      <article className="note__paper">
                        <header className="note__head">
                          <span className="note__stamp">
                            <StampGlyph type={note.stamp} className="note__stamp-glyph" />
                            <span className="note__stamp-label">{STAMP_LABELS[note.stamp]}</span>
                          </span>
                          <time className="note__date" dateTime={note.createdAt}>
                            {formatNoteDate(note.createdAt)}
                          </time>
                        </header>
                        <p className="note__message">{note.message}</p>
                        {!note.id.startsWith("seed-") && <button type="button" className="note-remove" aria-label={`Remove greeting from ${note.name}`} onClick={() => { const next = notes.filter(item => item.id !== note.id); setNotes(next); setStatus(writeJson(STORAGE_KEYS.notes, next) ? "Greeting removed." : "Removed for this visit; storage is unavailable."); }}>Remove</button>}
                        <footer className="note__by">
                          <span className="note__dash" aria-hidden="true">
                            —
                          </span>
                          {note.name}
                        </footer>
                      </article>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        <p className="sr-only" role="status" aria-live="polite">
          {status}
        </p>
      </div>
    </section>
  );
}
