import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ChangeEvent,
} from 'react';
import {
  Music2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Upload,
  Volume1,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CAROLS, CAROL_BY_ID, type Carol } from '../data/carols';
import { assetUrl } from '../lib/assets';
import { SynthEngine } from '../lib/audioEngine';
import { formatTime } from '../lib/format';
import {
  readVolumePreference,
  writeVolumePreference,
} from '../lib/storage';
import { usePrefersReducedMotion } from '../lib/useReducedMotion';
import { ParolPrint, SparkMark } from './Ornaments';

type CustomTrack = { url: string; name: string };

type CarolsSectionProps = {
  playSignal: number;
};

const MAX_AUDIO_BYTES = 30 * 1024 * 1024;
const AUDIO_EXTENSION = /\.(mp3|wav|ogg|m4a|aac)$/i;

function artworkFor(carol: Carol) {
  switch (carol.art) {
    case 'bell':
      return (
        <img
          src={assetUrl('art/bell-print.svg')}
          alt={`Risograph print of two golden jingle bells with a crimson bow for ${carol.title}`}
          width={640}
          height={640}
          loading="lazy"
          decoding="async"
        />
      );
    case 'silent':
      return (
        <img
          src={assetUrl('art/silent-night-print.svg')}
          alt={`Risograph print of a nipa hut glowing under a starry night for ${carol.title}`}
          width={640}
          height={640}
          loading="lazy"
          decoding="async"
        />
      );
    case 'carolers':
      return (
        <img
          src={assetUrl('art/carolers-print.svg')}
          alt={`Risograph print of carolers singing at a glowing doorway for ${carol.title}`}
          width={640}
          height={800}
          loading="lazy"
          decoding="async"
        />
      );
    case 'parol':
      return <ParolPrint className="player__art-svg" label={`Risograph parol artwork for ${carol.title}`} />;
  }
}

function pad2(value: number): string {
  return value.toString().padStart(2, '0');
}

export function CarolsSection({ playSignal }: CarolsSectionProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [selectedId, setSelectedId] = useState<string>(CAROLS[0].id);
  const [customTracks, setCustomTracks] = useState<Record<string, CustomTrack>>({});
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(CAROLS[0].duration);
  const [volume, setVolume] = useState(readVolumePreference);
  const [muted, setMuted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [trackNotice, setTrackNotice] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');

  const engineRef = useRef<SynthEngine | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const lyricScrollerRef = useRef<HTMLDivElement | null>(null);
  const lyricRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const rafRef = useRef(0);
  const pendingAutoplayRef = useRef(false);
  const selectedIdRef = useRef(selectedId);
  const customTracksRef = useRef(customTracks);
  const volumeRef = useRef(volume);
  const mutedRef = useRef(muted);
  const isPlayingRef = useRef(isPlaying);
  const currentTimeRef = useRef(currentTime);
  const durationRef = useRef(duration);
  const lastAudibleVolumeRef = useRef(volume > 0 ? volume : 0.72);

  const carol = CAROL_BY_ID[selectedId] ?? CAROLS[0];
  const customTrack = customTracks[selectedId];
  const trackNumber = CAROLS.findIndex((item) => item.id === selectedId);
  const customKey = customTrack?.url ?? '';

  selectedIdRef.current = selectedId;
  customTracksRef.current = customTracks;
  volumeRef.current = volume;
  mutedRef.current = muted;
  isPlayingRef.current = isPlaying;
  currentTimeRef.current = currentTime;
  durationRef.current = duration;

  const trackDuration = customTrack ? duration : carol.duration;
  const activeLine = useMemo(() => {
    if (customTrack) {
      return -1;
    }
    for (let index = 0; index < carol.lines.length; index += 1) {
      const start = carol.lines[index].start - 0.12;
      const nextStart =
        index + 1 < carol.lines.length ? carol.lines[index + 1].start - 0.12 : Number.POSITIVE_INFINITY;
      if (currentTime >= start && currentTime < nextStart) {
        return index;
      }
    }
    return -1;
  }, [carol, currentTime, customTrack]);

  useEffect(() => {
    const engine = new SynthEngine();
    engineRef.current = engine;
    engine.onEnded = () => {
      handleTrackEnded();
    };
    engine.setVolume(mutedRef.current ? 0 : volumeRef.current);
    return () => {
      cancelRaf();
      audioRef.current?.pause();
      engine.destroy();
      engineRef.current = null;
    };
    // Engine lives for the lifetime of the section.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        engineRef.current?.unlock();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  useEffect(() => {
    return () => {
      Object.values(customTracksRef.current).forEach((track) => {
        URL.revokeObjectURL(track.url);
      });
    };
  }, []);

  function getEngine(): SynthEngine {
    if (!engineRef.current) {
      engineRef.current = new SynthEngine();
      engineRef.current.onEnded = () => {
        handleTrackEnded();
      };
    }
    return engineRef.current;
  }

  function cancelRaf() {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  }

  function startRaf() {
    cancelRaf();
    const loop = () => {
      const id = selectedIdRef.current;
      const currentCustom = customTracksRef.current[id];
      if (currentCustom) {
        const audio = audioRef.current;
        if (audio) {
          setCurrentTime(audio.currentTime || 0);
        }
      } else {
        const engine = engineRef.current;
        if (engine) {
          setCurrentTime(engine.getTime());
        }
      }
      rafRef.current = window.requestAnimationFrame(loop);
    };
    rafRef.current = window.requestAnimationFrame(loop);
  }

  function applyGain(nextVolume: number, nextMuted: boolean) {
    const gain = nextMuted ? 0 : nextVolume;
    engineRef.current?.setVolume(gain);
    const audio = audioRef.current;
    if (audio) {
      audio.volume = gain;
    }
  }

  function haltPlayback() {
    cancelRaf();
    engineRef.current?.pause();
    audioRef.current?.pause();
    setIsPlaying(false);
  }

  async function playCurrent(offset?: number) {
    const id = selectedIdRef.current;
    const currentCarol = CAROL_BY_ID[id];
    if (!currentCarol) {
      return;
    }
    const currentCustom = customTracksRef.current[id];
    setError(null);
    try {
      if (currentCustom) {
        const audio = audioRef.current;
        if (!audio) {
          return;
        }
        if (offset !== undefined && Number.isFinite(offset)) {
          const limit = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : offset;
          audio.currentTime = Math.max(0, Math.min(offset, limit));
        }
        audio.volume = mutedRef.current ? 0 : volumeRef.current;
        await audio.play();
      } else {
        const engine = getEngine();
        engine.load(currentCarol);
        engine.setVolume(mutedRef.current ? 0 : volumeRef.current);
        await engine.play(offset);
      }
      setIsPlaying(true);
      startRaf();
      setAnnouncement(`Playing ${currentCarol.title}`);
    } catch {
      cancelRaf();
      setIsPlaying(false);
      setError(
        'Audio could not start. Tap play once more, or check that this tab is allowed to make sound.',
      );
    }
  }

  function handleTrackEnded() {
    cancelRaf();
    const finishedId = selectedIdRef.current;
    const finished = CAROL_BY_ID[finishedId];
    if (!finished) {
      return;
    }
    const finishedCustom = customTracksRef.current[finishedId];
    const finishedDuration = finishedCustom
      ? audioRef.current?.duration && Number.isFinite(audioRef.current.duration)
        ? audioRef.current.duration
        : durationRef.current
      : finished.duration;

    setIsPlaying(false);
    setCurrentTime(finishedDuration || finished.duration);

    const index = CAROLS.findIndex((item) => item.id === finishedId);
    const next = CAROLS[(index + 1) % CAROLS.length];
    if (next && next.id !== finishedId) {
      pendingAutoplayRef.current = true;
      selectedIdRef.current = next.id;
      setSelectedId(next.id);
      setTrackNotice(null);
      setAnnouncement(`${finished.title} finished. Now playing ${next.title}.`);
    } else {
      setCurrentTime(0);
    }
  }

  function haltForSwitch() {
    pendingAutoplayRef.current = false;
    cancelRaf();
    engineRef.current?.pause();
    audioRef.current?.pause();
    setIsPlaying(false);
    setCurrentTime(0);
    setError(null);
  }

  function selectTrack(id: string) {
    if (id === selectedIdRef.current) {
      return;
    }
    const keepPlaying = isPlayingRef.current;
    haltForSwitch();
    pendingAutoplayRef.current = keepPlaying;
    setTrackNotice(null);
    selectedIdRef.current = id;
    setSelectedId(id);
    const next = CAROL_BY_ID[id];
    if (next) {
      setAnnouncement(`Selected ${next.title}`);
    }
  }

  function stepTrack(direction: 1 | -1) {
    const index = CAROLS.findIndex((item) => item.id === selectedIdRef.current);
    const next = CAROLS[(index + direction + CAROLS.length) % CAROLS.length];
    if (!next) {
      return;
    }
    const keepPlaying = isPlayingRef.current;
    pendingAutoplayRef.current = keepPlaying;
    haltForSwitch();
    if (keepPlaying) {
      pendingAutoplayRef.current = true;
    }
    setTrackNotice(null);
    selectedIdRef.current = next.id;
    setSelectedId(next.id);
    setAnnouncement(`Selected ${next.title}`);
  }

  useEffect(() => {
    const nextCarol = CAROL_BY_ID[selectedId];
    if (!nextCarol) {
      return;
    }
    const custom = customTracksRef.current[selectedId];
    const engine = getEngine();
    const audio = audioRef.current;

    cancelRaf();
    engine.pause();
    engine.stop();
    if (audio) {
      audio.pause();
    }
    setIsPlaying(false);
    setCurrentTime(0);
    setError(null);

    if (custom) {
      if (audio) {
        audio.src = custom.url;
        audio.volume = mutedRef.current ? 0 : volumeRef.current;
        audio.load();
      }
      setDuration(0);
    } else {
      engine.load(nextCarol);
      engine.setVolume(mutedRef.current ? 0 : volumeRef.current);
      setDuration(nextCarol.duration);
      if (audio) {
        audio.removeAttribute('src');
        audio.load();
      }
    }

    if (!pendingAutoplayRef.current) {
      return;
    }
    pendingAutoplayRef.current = false;
    const autoplay = async () => {
      setError(null);
      try {
        if (custom && audio) {
          audio.volume = mutedRef.current ? 0 : volumeRef.current;
          await audio.play();
        } else {
          await engine.play(0);
        }
        setIsPlaying(true);
        startRaf();
        setAnnouncement(`Playing ${nextCarol.title}`);
      } catch {
        cancelRaf();
        setIsPlaying(false);
        setError('Audio could not keep playing. Tap play to try again.');
      }
    };
    void autoplay();
    // Only reload when the selected song or its uploaded track changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId, customKey]);

  useEffect(() => {
    if (playSignal === 0) {
      return;
    }
    if (isPlayingRef.current) {
      return;
    }
    const id = selectedIdRef.current;
    const currentCarol = CAROL_BY_ID[id];
    if (!currentCarol) {
      return;
    }
    const currentCustom = customTracksRef.current[id];
    const limit = currentCustom ? durationRef.current : currentCarol.duration;
    const atEnd = limit > 0 && currentTimeRef.current >= limit - 0.2;
    void playCurrent(atEnd ? 0 : currentTimeRef.current || 0);
    // The signal is an intentional external trigger from the hero button.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playSignal]);

  useEffect(() => {
    if (activeLine < 0) {
      return;
    }
    const scroller = lyricScrollerRef.current;
    const line = lyricRefs.current[activeLine];
    if (!scroller || !line) {
      return;
    }
    const target = line.offsetTop - scroller.clientHeight / 2 + line.clientHeight / 2;
    scroller.scrollTo({
      top: Math.max(0, target),
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  }, [activeLine, reducedMotion]);

  function handleToggle() {
    if (isPlaying) {
      const id = selectedIdRef.current;
      const currentCustom = customTracksRef.current[id];
      if (currentCustom) {
        const audio = audioRef.current;
        if (audio) {
          audio.pause();
          setCurrentTime(audio.currentTime || 0);
        }
      } else {
        const engine = engineRef.current;
        if (engine) {
          engine.pause();
          setCurrentTime(engine.getTime());
        }
      }
      cancelRaf();
      setIsPlaying(false);
      setAnnouncement(`Paused ${carol.title}`);
      return;
    }
    const limit = customTrack ? duration : carol.duration;
    let offset = currentTime;
    if (limit > 0 && offset >= limit - 0.2) {
      offset = 0;
    }
    void playCurrent(offset);
  }

  function handleSeek(value: number) {
    const id = selectedIdRef.current;
    const currentCarol = CAROL_BY_ID[id];
    if (!currentCarol) {
      return;
    }
    const currentCustom = customTracksRef.current[id];
    if (currentCustom) {
      const audio = audioRef.current;
      const limit =
        audio && Number.isFinite(audio.duration) && audio.duration > 0
          ? audio.duration
          : durationRef.current;
      if (!audio || !limit) {
        return;
      }
      const target = Math.max(0, Math.min(value, limit));
      audio.currentTime = target;
      setCurrentTime(target);
      return;
    }
    const target = Math.max(0, Math.min(value, currentCarol.duration));
    const engine = getEngine();
    engine.load(currentCarol);
    engine.seek(target);
    setCurrentTime(target);
  }

  function handleSeekToLine(start: number, text: string) {
    if (customTrack) {
      return;
    }
    handleSeek(start);
    setAnnouncement(`Jumped to ${text}`);
  }

  function handleVolumeChange(value: number) {
    const next = Math.max(0, Math.min(1, value));
    const nextMuted = muted && !(next > 0);
    setVolume(next);
    writeVolumePreference(next);
    if (next > 0) {
      lastAudibleVolumeRef.current = next;
    }
    applyGain(next, nextMuted);
    if (muted && !nextMuted) {
      setMuted(false);
    }
  }

  function handleMuteToggle() {
    if (muted || volume <= 0) {
      const restored =
        volume > 0 ? volume : lastAudibleVolumeRef.current > 0 ? lastAudibleVolumeRef.current : 0.72;
      if (volume <= 0) {
        setVolume(restored);
        writeVolumePreference(restored);
        lastAudibleVolumeRef.current = restored;
      }
      setMuted(false);
      applyGain(restored, false);
      return;
    }
    lastAudibleVolumeRef.current = volume;
    setMuted(true);
    applyGain(volume, true);
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = '';
    if (!file) {
      return;
    }
    const looksLikeAudio = file.type.startsWith('audio/') || AUDIO_EXTENSION.test(file.name);
    if (!looksLikeAudio) {
      setError('Please choose an MP3, WAV, OGG, or M4A audio file.');
      return;
    }
    if (file.size > MAX_AUDIO_BYTES) {
      setError('That audio file is over 30 MB. Try a shorter clip or a smaller export.');
      return;
    }
    const id = selectedIdRef.current;
    const url = URL.createObjectURL(file);
    const nextTracks = { ...customTracksRef.current };
    const previous = nextTracks[id];
    nextTracks[id] = { url, name: file.name.slice(0, 80) };
    if (previous) {
      URL.revokeObjectURL(previous.url);
    }
    pendingAutoplayRef.current = false;
    haltPlayback();
    customTracksRef.current = nextTracks;
    setCustomTracks(nextTracks);
    setError(null);
    const notice = `"${file.name.slice(0, 60)}" is ready. Press play to hear your track for ${carol.title}.`;
    setTrackNotice(notice);
    setAnnouncement(notice);
  }

  function removeCustomTrack() {
    const id = selectedIdRef.current;
    const current = customTracksRef.current[id];
    if (!current) {
      return;
    }
    URL.revokeObjectURL(current.url);
    const nextTracks = { ...customTracksRef.current };
    delete nextTracks[id];
    pendingAutoplayRef.current = false;
    haltPlayback();
    customTracksRef.current = nextTracks;
    setCustomTracks(nextTracks);
    const notice = `Custom track removed. The built-in ${carol.title} is back.`;
    setTrackNotice(notice);
    setAnnouncement(notice);
  }

  const progressMax = Math.max(trackDuration, 0.01);
  const progressValue = Math.min(currentTime, progressMax);
  const volumeIcon = muted || volume === 0 ? <VolumeX size={18} /> : volume < 0.5 ? <Volume1 size={18} /> : <Volume2 size={18} />;

  return (
    <section className="carols" id="carols" aria-labelledby="carols-title">
      <div className="section-head">
        <div className="section-head__main">
          <p className="section-index">
            <span>01</span> Carols
          </p>
          <h2 className="section-title" id="carols-title">
            Pick a carol. <em>Sing it loud.</em>
          </h2>
        </div>
        <div className="section-note">
          <p>
            A little song for every doorstep. Choose a carol and follow the words.
          </p>
          <p className="hand section-note__hand">
            <SparkMark size={14} /> Upload your own recording if you have one!
          </p>
        </div>
      </div>

      <div className="carols__stack">
        <div className="carols__undersheet" aria-hidden="true" />

        <div className="carols__spread">
          <div className="player-panel">
            <div className="player-panel__topline">
              <span className="player-panel__label">Now playing</span>
              <span className="player-panel__serial">
                Track {pad2(trackNumber + 1)} / {pad2(CAROLS.length)}
              </span>
            </div>

            <div className="player__art">
              <span className="tape player__art-tape" aria-hidden="true" />
              {artworkFor(carol)}
              {customTrack ? <span className="player__art-badge">Your track</span> : null}
            </div>

            <div className="player__meta">
              <p className="player__kicker">{carol.kicker}</p>
              <h3 className="player__title">{carol.title}</h3>
              <p className="player__blurb">{carol.blurb}</p>
            </div>

            <div className="player__progress">
              <input
                type="range"
                className="range range--progress"
                min={0}
                max={progressMax}
                step={0.05}
                value={progressValue}
                onChange={(event) => handleSeek(Number(event.currentTarget.value))}
                disabled={trackDuration <= 0}
                aria-label={`Seek within ${carol.title}`}
                aria-valuetext={`${formatTime(currentTime)} of ${formatTime(trackDuration)}`}
                style={{ '--fill': `${Math.min(100, (progressValue / progressMax) * 100)}%` } as CSSProperties}
              />
              <div className="player__times" aria-hidden="true">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(trackDuration)}</span>
              </div>
            </div>

            <div className="player__transport">
              <button type="button" className="icon-button" onClick={() => stepTrack(-1)} aria-label="Previous carol">
                <SkipBack size={20} strokeWidth={2.2} aria-hidden="true" />
              </button>

              <button
                type="button"
                className="play-button"
                onClick={handleToggle}
                aria-label={isPlaying ? `Pause ${carol.title}` : `Play ${carol.title}`}
              >
                {isPlaying ? (
                  <Pause size={26} strokeWidth={2.4} fill="currentColor" aria-hidden="true" />
                ) : (
                  <Play size={26} strokeWidth={2.4} fill="currentColor" aria-hidden="true" />
                )}
              </button>

              <button type="button" className="icon-button" onClick={() => stepTrack(1)} aria-label="Next carol">
                <SkipForward size={20} strokeWidth={2.2} aria-hidden="true" />
              </button>

              <div className={`eq player__eq${isPlaying ? ' is-on' : ''}`} aria-hidden="true">
                <span />
                <span />
                <span />
                <span />
                <span />
              </div>

              <div className="player__volume">
                <button
                  type="button"
                  className="icon-button icon-button--small"
                  onClick={handleMuteToggle}
                  aria-label={muted ? 'Unmute carols' : 'Mute carols'}
                  aria-pressed={muted}
                >
                  {volumeIcon}
                </button>
                <input
                  type="range"
                  className="range range--volume"
                  min={0}
                  max={1}
                  step={0.01}
                  value={muted ? 0 : volume}
                  onChange={(event) => handleVolumeChange(Number(event.currentTarget.value))}
                  aria-label="Carol volume"
                  aria-valuetext={`${Math.round((muted ? 0 : volume) * 100)} percent`}
                  style={{ '--fill': `${Math.round((muted ? 0 : volume) * 100)}%` } as CSSProperties}
                />
              </div>
            </div>

            {error ? (
              <p className="player__error" role="alert">
                {error}
              </p>
            ) : null}
            {trackNotice ? (
              <p className="player__notice">
                <SparkMark size={12} /> {trackNotice}
              </p>
            ) : null}

            <ol className="setlist" aria-label="Carol set list">
              {CAROLS.map((item, index) => {
                const active = item.id === selectedId;
                const custom = Boolean(customTracks[item.id]);
                const styleText = item.kicker.split(' · ').slice(-2).join(' · ');
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`setlist__item${active ? ' is-active' : ''}`}
                      onClick={() => selectTrack(item.id)}
                      aria-pressed={active}
                    >
                      <span className="setlist__num">{pad2(index + 1)}</span>
                      <span className="setlist__info">
                        <span className="setlist__title">{item.title}</span>
                        <span className="setlist__sub">
                          {styleText}
                          {custom ? ' · your track' : ''}
                        </span>
                      </span>
                      <span className="setlist__state">
                        {active && isPlaying ? (
                          <>
                            <span className="eq eq--tiny is-on" aria-hidden="true">
                              <span />
                              <span />
                              <span />
                            </span>
                            <span className="sr-only">Now playing</span>
                          </>
                        ) : (
                          <span className="setlist__duration">{formatTime(item.duration)}</span>
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>

            <div className="player__upload">
              <div className="player__upload-copy">
                <p className="player__upload-title">Have a recording?</p>
                <p className="player__upload-text">
                  Play your own MP3, WAV, OGG, or M4A for this carol. Lyrics pause for uploads.
                </p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                className="sr-only"
                accept="audio/mpeg,audio/wav,audio/ogg,audio/mp4,audio/aac,.mp3,.wav,.ogg,.m4a,.aac"
                onChange={handleFileChange}
                tabIndex={-1}
                aria-hidden="true"
              />
              {customTrack ? (
                <div className="player__upload-actions">
                  <p className="player__upload-file">
                    <Music2 size={14} aria-hidden="true" />
                    <span>{customTrack.name}</span>
                  </p>
                  <button type="button" className="btn btn--small btn--ghost" onClick={removeCustomTrack}>
                    Remove track
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="btn btn--small btn--outline"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload size={15} strokeWidth={2.3} aria-hidden="true" />
                  Use my track
                </button>
              )}
            </div>

            <audio
              ref={audioRef}
              preload="metadata"
              onLoadedMetadata={() => {
                const audio = audioRef.current;
                if (!audio) {
                  return;
                }
                const id = selectedIdRef.current;
                if (customTracksRef.current[id]) {
                  setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
                }
              }}
              onEnded={() => {
                const id = selectedIdRef.current;
                if (customTracksRef.current[id]) {
                  handleTrackEnded();
                }
              }}
              onError={() => {
                const id = selectedIdRef.current;
                if (!customTracksRef.current[id]) {
                  return;
                }
                cancelRaf();
                setIsPlaying(false);
                setError(
                  'This audio file could not be played. Try a different MP3, WAV, OGG, or M4A file.',
                );
              }}
            />
          </div>

          <article className="songbook" aria-label={`Songbook for ${carol.title}`}>
            <header className="songbook__head">
              <div>
                <p className="songbook__eyebrow">Himig &amp; Titik · Songbook</p>
                <h3 className="songbook__title">Sing along</h3>
              </div>
              <span className="songbook__serial">No. 01 · Pasko 2026</span>
            </header>

            <div className="songbook__body" ref={lyricScrollerRef}>
              {customTrack ? (
                <div className="songbook__custom">
                  <p className="songbook__custom-hand hand">Your track is on deck!</p>
                  <p>
                    Lyrics stay tucked away while your uploaded audio plays, since there is no timing
                    map for your recording.
                  </p>
                  <p className="songbook__custom-small">
                    Remove the custom track to bring back the synced lyrics for “{carol.title}.”
                  </p>
                </div>
              ) : (
                <ol className="lyrics">
                  {carol.lines.map((line, index) => {
                    const active = index === activeLine;
                    const past = activeLine >= 0 && index < activeLine;
                    return (
                      <li key={`${line.text}-${index}`}>
                        <button
                          type="button"
                          ref={(node) => {
                            lyricRefs.current[index] = node;
                          }}
                          className={`lyric${active ? ' is-active' : ''}${past ? ' is-past' : ''}`}
                          onClick={() => handleSeekToLine(line.start, line.text)}
                          aria-label={`Jump to line: ${line.text}`}
                        >
                          <span className="lyric__mark" aria-hidden="true">
                            {active ? '❧' : ''}
                          </span>
                          <span className="lyric__text">{line.text}</span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>

            <footer className="songbook__foot">
              <span>
                {customTrack
                  ? 'Your track · no timing map'
                  : `${Math.round(carol.bpm)} bpm · ${carol.title}`}
              </span>
              <span className="songbook__hint">
                {customTrack ? 'Built-in lyrics are paused' : 'Tap a line to jump there'}
              </span>
            </footer>
          </article>
        </div>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>
    </section>
  );
}
