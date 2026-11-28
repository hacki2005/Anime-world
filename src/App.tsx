import React, { startTransition, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Loader2, Search, X } from 'lucide-react';
import {
  BACK_PETALS,
  extractFranchiseRoot,
  FRONT_PETALS,
  isValidMalEntry,
  malEntryToCard,
  MalRawEntry,
  MOTES,
  RING_CHARACTERS,
  RingCharacterCard,
  SCENE_PLATE,
  WORLD_META,
} from './data/ringCards';
import { CharacterModal } from './components/CharacterModal';

interface Spring1D {
  value: number;
  velocity: number;
}

function stepSpring(s: Spring1D, target: number, stiffness: number, damping: number, mass: number, dt: number): number {
  const force = -stiffness * (s.value - target);
  const damper = -damping * s.velocity;
  const accel = (force + damper) / mass;
  s.velocity += accel * dt;
  s.value += s.velocity * dt;
  return s.value;
}

function cubicBezierY(t: number, p1x: number, p1y: number, p2x: number, p2y: number): number {
  const cx = 3 * p1x;
  const bx = 3 * (p2x - p1x) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * p1y;
  const by = 3 * (p2y - p1y) - cy;
  const ay = 1 - cy - by;

  let u = t;
  for (let i = 0; i < 6; i++) {
    const x = ((ax * u + bx) * u + cx) * u - t;
    const dx = (3 * ax * u + 2 * bx) * u + cx;
    if (Math.abs(x) < 1e-5 || Math.abs(dx) < 1e-6) break;
    u -= x / dx;
  }
  u = Math.max(0, Math.min(1, u));
  return ((ay * u + by) * u + cy) * u;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function normAngle(deg: number): number {
  return ((((deg + 180) % 360) + 360) % 360) - 180;
}

function computeStableSlotMap(
  rotation: number,
  total: number,
  seqToIdx: Map<number, number>
): { map: number[]; maxSeq: number } {
  const res: number[] = [];
  let maxSeq = 0;
  for (let slot = 0; slot < 16; slot++) {
    const a = Math.floor(((360 * slot) / 16 + rotation + 180) / 360);
    // Sequence advances forward as rotation increases (center slot 0 -> front arc)
    const seq = a * 16 - slot + 4;
    if (seq > maxSeq) maxSeq = seq;

    let idx = seqToIdx.get(seq);
    if (idx === undefined) {
      idx = ((seq % total) + total) % total;
      seqToIdx.set(seq, idx);
    }
    res.push(idx);
  }
  return { map: res, maxSeq };
}

export default function App() {
  const [cards, setCards] = useState<RingCharacterCard[]>(RING_CHARACTERS);
  const cardsRef = useRef<RingCharacterCard[]>(RING_CHARACTERS);
  cardsRef.current = cards;

  const seqToIdxRef = useRef<Map<number, number>>(new Map());
  const nextMalOffsetRef = useRef<number>(300);
  const fetchingMalRef = useRef<boolean>(false);

  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [loaderVisible, setLoaderVisible] = useState(!reducedMotion);
  const [loaderFading, setLoaderFading] = useState(false);
  const [odoExiting, setOdoExiting] = useState(false);
  const [frameOpen, setFrameOpen] = useState(!reducedMotion);
  const [frameRevealed, setFrameRevealed] = useState(reducedMotion);
  const [typedCaption, setTypedCaption] = useState('');
  const [percent, setPercent] = useState(0);

  const [slotMap, setSlotMap] = useState<number[]>(
    () => computeStableSlotMap(0, RING_CHARACTERS.length, seqToIdxRef.current).map
  );
  const [selectedCard, setSelectedCard] = useState<RingCharacterCard | null>(null);
  const [activeBgCard, setActiveBgCard] = useState<RingCharacterCard | null>(null);
  const [isDraggingUI, setIsDraggingUI] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchingMal, setSearchingMal] = useState(false);
  const [remoteMatches, setRemoteMatches] = useState<RingCharacterCard[]>([]);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const searchDockRef = useRef<HTMLDivElement | null>(null);

  const frameRef = useRef<HTMLDivElement | null>(null);
  const lensRef = useRef<HTMLDivElement | null>(null);
  const centreRef = useRef<HTMLDivElement | null>(null);
  const wallRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const tiltRefs = useRef<Array<HTMLDivElement | null>>([]);
  const faceRefs = useRef<Array<HTMLDivElement | null>>([]);

  const homeSceneRef = useRef<HTMLDivElement | null>(null);
  const homeBackPetalsRef = useRef<HTMLDivElement | null>(null);
  const homeMistRef = useRef<HTMLDivElement | null>(null);
  const homeMotesRef = useRef<HTMLDivElement | null>(null);
  const homeFrontPetalsRef = useRef<HTMLDivElement | null>(null);

  const animState = useRef({
    mTarget: 0,
    m: 0,
    g: 0,
    gVel: 0,
    f: reducedMotion ? 1 : 0,
    e: reducedMotion ? 1 : 0,
    introDone: reducedMotion,
    expansionDone: reducedMotion,
    revealing: reducedMotion,
    E: 1,
    dragging: false,
    dragMoved: false,
    dragStartX: 0,
    dragStartY: 0,
    dragStartM: 0,
    lastDragEndTime: 0,
    hoveredCardIdx: -1,
    pointerX: 0,
    pointerY: 0,
    pxSpring: { value: 0, velocity: 0 } as Spring1D,
    pySpring: { value: 0, velocity: 0 } as Spring1D,
    viewportW: typeof window !== 'undefined' ? window.innerWidth : 1440,
    viewportH: typeof window !== 'undefined' ? window.innerHeight : 900,
    frameCenterY: typeof window !== 'undefined' ? window.innerHeight * 0.5 : 450,
    cardTilts: Array.from({ length: 16 }, () => ({
      rx: { value: 0, velocity: 0 } as Spring1D,
      ry: { value: 0, velocity: 0 } as Spring1D,
      tz: { value: 0, velocity: 0 } as Spring1D,
      tx: 0,
      ty: 0,
      ttz: 0,
    })),
    slotMapStr: '',
    lastTick: 0,
  });

  // Stream next MyAnimeList topanime pages cleanly & deduplicate strictly
  const loadMoreMalAnime = useCallback(async () => {
    if (fetchingMalRef.current) return;
    fetchingMalRef.current = true;
    try {
      const offset = nextMalOffsetRef.current;
      const res = await fetch(`/api/mal/topanime?offset=${offset}`);
      if (!res.ok) return;
      const data = (await res.json()) as { nextOffset?: number; items?: MalRawEntry[] };
      nextMalOffsetRef.current = typeof data.nextOffset === 'number' ? data.nextOffset : offset + 50;

      const incoming = data.items || [];
      if (incoming.length === 0) return;

      setCards((prev) => {
        const seenIds = new Set(prev.map((c) => c.malId));
        const seenImgs = new Set(prev.map((c) => c.image));
        const seenChars = new Set(prev.map((c) => c.character.toLowerCase()));
        const seenFranchises = new Set(prev.map((c) => extractFranchiseRoot(c.anime)));

        const additions: RingCharacterCard[] = [];
        for (const raw of incoming) {
          if (!isValidMalEntry(raw)) continue;
          const card = malEntryToCard(raw, prev.length + additions.length);
          const charKey = card.character.toLowerCase();
          const franchiseKey = extractFranchiseRoot(card.anime);

          if (
            seenIds.has(card.malId) ||
            seenImgs.has(card.image) ||
            seenChars.has(charKey) ||
            (franchiseKey && seenFranchises.has(franchiseKey))
          ) {
            continue;
          }
          seenIds.add(card.malId);
          seenImgs.add(card.image);
          seenChars.add(charKey);
          if (franchiseKey) seenFranchises.add(franchiseKey);
          additions.push(card);
        }

        if (additions.length === 0) return prev;
        return [...prev, ...additions];
      });
    } catch {
      // Quietly tolerate transient network issues; existing catalog stays active
    } finally {
      fetchingMalRef.current = false;
    }
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const syncDimensions = () => {
      const s = animState.current;
      s.viewportW = window.innerWidth;
      s.viewportH = window.innerHeight;
      if (frameRef.current) {
        const fr = frameRef.current.getBoundingClientRect();
        if (fr.height > 0) s.frameCenterY = fr.top + fr.height / 2;
      }
    };
    syncDimensions();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncDimensions) : null;
    if (ro && frameRef.current) ro.observe(frameRef.current);
    window.addEventListener('resize', syncDimensions);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', syncDimensions);
    };
  }, []);

  const finishIntroImmediately = useCallback(() => {
    const s = animState.current;
    s.f = 1;
    s.e = 1;
    s.introDone = true;
    s.expansionDone = true;
    s.revealing = true;
    setLoaderVisible(false);
    setFrameOpen(false);
    setFrameRevealed(true);
  }, []);

  const triggerReveal = useCallback(() => {
    const s = animState.current;
    if (s.revealing) return;
    s.revealing = true;

    setOdoExiting(true);
    setLoaderFading(true);
    setFrameOpen(false);
    setFrameRevealed(true);

    const revealStart = performance.now();
    const stepExp = (now: number) => {
      const p = clamp((now - revealStart) / 1900, 0, 1);
      animState.current.e = cubicBezierY(p, 0.5, 0, 0.15, 1);
      if (p < 1 && !animState.current.expansionDone) {
        requestAnimationFrame(stepExp);
      } else {
        animState.current.e = 1;
      }
    };
    requestAnimationFrame(stepExp);

    window.setTimeout(() => {
      setLoaderVisible(false);
    }, 1000);

    window.setTimeout(() => {
      animState.current.introDone = true;
      animState.current.expansionDone = true;
      animState.current.e = 1;
    }, 1900);
  }, []);

  // Preload initial visible MAL portraits + background plate so intro reveals cleanly
  useEffect(() => {
    if (reducedMotion) {
      finishIntroImmediately();
      return;
    }

    const caption = 'LOADING ANIME WORLD';
    let charTimer: number | undefined;
    const startTyping = window.setTimeout(() => {
      let i = 0;
      charTimer = window.setInterval(() => {
        i += 1;
        setTypedCaption(caption.slice(0, i));
        if (i >= caption.length && charTimer) {
          window.clearInterval(charTimer);
        }
      }, 45);
    }, 350);

    const initialCards = RING_CHARACTERS.slice(0, 20);
    const urls = Array.from(
      new Set([SCENE_PLATE, ...initialCards.map((c) => c.image), ...initialCards.map((c) => c.sceneBg)])
    );
    let loaded = 0;
    let targetPct = 0;
    let currentPct = 0;
    let pctAnimFrame = 0;
    let allLoaded = false;
    let formationDone = false;

    const tryTriggerReveal = () => {
      if (allLoaded && formationDone && currentPct >= 99.5) {
        setPercent(100);
        triggerReveal();
      }
    };

    const markLoaded = () => {
      loaded += 1;
      targetPct = Math.round((loaded / urls.length) * 100);
      if (loaded >= urls.length) {
        allLoaded = true;
        targetPct = 100;
      }
    };

    urls.forEach((src) => {
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      img.onload = () => {
        if (typeof img.decode === 'function') {
          img.decode().catch(() => {}).finally(markLoaded);
        } else {
          markLoaded();
        }
      };
      img.onerror = markLoaded;
      img.src = src;
    });

    const failsafe = window.setTimeout(() => {
      allLoaded = true;
      targetPct = 100;
      tryTriggerReveal();
    }, 6500);

    const seqStart = performance.now();
    const tickLoader = (now: number) => {
      if (animState.current.revealing) return;

      const fElapsed = (now - seqStart) / 2500;
      animState.current.f = clamp(fElapsed, 0, 1);
      if (fElapsed >= 1) {
        formationDone = true;
      }

      if (currentPct < targetPct) {
        currentPct += Math.max(0.9, (targetPct - currentPct) * 0.16);
        if (targetPct === 100 && currentPct > 99.3) currentPct = 100;
        setPercent(Math.round(currentPct));
      }

      tryTriggerReveal();
      pctAnimFrame = requestAnimationFrame(tickLoader);
    };
    pctAnimFrame = requestAnimationFrame(tickLoader);

    const onKeySkip = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Tab') {
        finishIntroImmediately();
      }
    };
    window.addEventListener('keydown', onKeySkip);

    return () => {
      window.clearTimeout(startTyping);
      if (charTimer) window.clearInterval(charTimer);
      window.clearTimeout(failsafe);
      cancelAnimationFrame(pctAnimFrame);
      window.removeEventListener('keydown', onKeySkip);
    };
  }, [reducedMotion, finishIntroImmediately, triggerReveal]);

  // Proactively pre-fetch additional MAL pages once user enters the stage
  useEffect(() => {
    if (!loaderVisible) {
      void loadMoreMalAnime();
    }
  }, [loaderVisible, loadMoreMalAnime]);

  // Keyboard "/" shortcut to focus top search bar & click-outside to close dropdown
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        !selectedCard &&
        !loaderVisible &&
        document.activeElement !== searchInputRef.current
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'Escape' && document.activeElement === searchInputRef.current) {
        setSearchFocused(false);
        searchInputRef.current?.blur();
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      if (searchDockRef.current && !searchDockRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onPointerDown);
    };
  }, [selectedCard, loaderVisible]);

  // Live MyAnimeList search with debounce + catalog deduplication
  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 2) {
      setRemoteMatches([]);
      setSearchingMal(false);
      return;
    }

    let cancelled = false;
    setSearchingMal(true);
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(`/api/mal/search?q=${encodeURIComponent(q)}`);
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as { items?: MalRawEntry[] };
        if (cancelled) return;

        const validRaw = (data.items || []).filter(isValidMalEntry);
        const mapped = validRaw.map((raw, idx) => malEntryToCard(raw, cardsRef.current.length + idx));

        // Deduplicate against current cards & merge unique results into catalog
        setCards((prev) => {
          const seenIds = new Set(prev.map((c) => c.malId));
          const seenImgs = new Set(prev.map((c) => c.image));
          const seenChars = new Set(prev.map((c) => c.character.toLowerCase()));
          const additions: RingCharacterCard[] = [];

          for (const card of mapped) {
            const charKey = card.character.toLowerCase();
            if (seenIds.has(card.malId) || seenImgs.has(card.image) || seenChars.has(charKey)) {
              continue;
            }
            seenIds.add(card.malId);
            seenImgs.add(card.image);
            seenChars.add(charKey);
            additions.push(card);
          }

          return additions.length > 0 ? [...prev, ...additions] : prev;
        });

        setRemoteMatches(mapped);
      } catch {
        // Ignore transient network errors
      } finally {
        if (!cancelled) setSearchingMal(false);
      }
    }, 340);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [searchQuery]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];

    const localHits = cards.filter(
      (c) =>
        c.anime.toLowerCase().includes(q) ||
        c.character.toLowerCase().includes(q) ||
        c.slogan.toLowerCase().includes(q) ||
        c.japaneseTitle.toLowerCase().includes(q) ||
        c.studio.toLowerCase().includes(q)
    );

    const seenIds = new Set<number>();
    const combined: RingCharacterCard[] = [];
    for (const item of [...localHits, ...remoteMatches]) {
      if (seenIds.has(item.malId)) continue;
      seenIds.add(item.malId);
      combined.push(item);
      if (combined.length >= 10) break;
    }
    return combined;
  }, [searchQuery, cards, remoteMatches]);

  // 3D Cylindrical Ring + Inertial Scroll + Parallax loop
  useEffect(() => {
    let rafId = 0;
    const finePointerMq = window.matchMedia('(pointer: fine)');

    const tick = (now: number) => {
      const s = animState.current;
      const rawDtMs = s.lastTick ? now - s.lastTick : 16.67;
      s.lastTick = now;
      const dt = clamp(rawDtMs / 1000, 0.004, 0.033);
      const k = dt * 60;

      const targetE = s.hoveredCardIdx >= 0 ? 0.2 : 1;
      s.E += (targetE - s.E) * Math.min(1, 0.08 * k);

      const focusInsideWall =
        wallRef.current && document.activeElement && wallRef.current.contains(document.activeElement);

      if (!s.dragging && !focusInsideWall && !reducedMotion && !selectedCard) {
        const autoStep = s.introDone
          ? 0.25 * s.E * k
          : 0.25 * (0.5 + 0.5 * s.e) * clamp((78 - s.mTarget) / 20, 0, 1) * s.E * k;
        s.mTarget += autoStep;
      }

      if (reducedMotion) {
        s.m = s.mTarget;
        s.g = s.mTarget;
        s.gVel = 0;
      } else {
        const lerpAlpha = 1 - Math.exp(-10.5 * dt);
        s.m += (s.mTarget - s.m) * lerpAlpha;

        const gSpring: Spring1D = { value: s.g, velocity: s.gVel };
        stepSpring(gSpring, s.m, 110, 22, 1, dt);
        s.g = gSpring.value;
        s.gVel = gSpring.velocity;
      }

      const currentCards = cardsRef.current;
      const rotForMap = s.expansionDone ? s.g : 0;
      const { map: nextMap, maxSeq } = computeStableSlotMap(rotForMap, currentCards.length, seqToIdxRef.current);
      const nextStr = nextMap.join(',');
      if (nextStr !== s.slotMapStr) {
        s.slotMapStr = nextStr;
        startTransition(() => {
          setSlotMap(nextMap);
        });
      }

      if (maxSeq >= currentCards.length - 20) {
        void loadMoreMalAnime();
      }

      if (lensRef.current && centreRef.current) {
        const eVal = reducedMotion ? 1 : s.e;
        const fVal = reducedMotion ? 1 : s.f;
        const w = s.viewportW;
        const h = s.viewportH;

        const tilt = -22 * (1 - eVal);
        const radius = 480 + 1470 * eVal;
        const tiltRad = (tilt * Math.PI) / 180;
        const anchor = -radius * Math.sin(tiltRad) + 480 * Math.sin((-22 * Math.PI) / 180) * (1 - eVal);
        const perspective = 1000 + (1350 - 1000) * eVal;
        const roll = -20 * (1 - eVal);
        const cardScale = 0.42 + (1.85 - 0.42) * eVal * eVal;

        const wallScale = w <= 820 ? 0.92 : h <= 760 ? 1.08 : 1.32;
        const fit = Math.min(1.08, (w - 32) / 1240, (0.72 * h) / 800) / wallScale;
        const A = wallScale * (fit + (1 - fit) * eVal);
        const introOff = 0.46 * h - s.frameCenterY;

        lensRef.current.style.perspective = `${(perspective * A).toFixed(2)}px`;
        lensRef.current.style.perspectiveOrigin = `50% calc(50% + ${(introOff * (1 - eVal)).toFixed(2)}px)`;

        const cEl = centreRef.current;
        cEl.style.setProperty('--intro-offset', `${(introOff * (1 - eVal) + anchor * A).toFixed(2)}px`);
        cEl.style.setProperty('--intro-tilt', `${tilt.toFixed(3)}deg`);
        cEl.style.setProperty('--intro-roll', `${roll.toFixed(3)}deg`);
        cEl.style.setProperty('--intro-x', `${(160 * Math.sin((roll * Math.PI) / 180) * A).toFixed(2)}px`);
        cEl.style.setProperty('--intro-sz', `${A.toFixed(4)}`);
        cEl.style.setProperty('--intro-s', `${A.toFixed(4)}`);

        const cosTilt = Math.cos(tiltRad);
        const flipZ = (radius * radius) / perspective;
        const rotUsed = s.g;

        for (let slot = 0; slot < 16; slot++) {
          const cardEl = cardRefs.current[slot];
          const tiltEl = tiltRefs.current[slot];
          const faceEl = faceRefs.current[slot];
          if (!cardEl) continue;

          const r = normAngle((360 * slot) / 16 + rotUsed);
          const n = (((r + 180) % 360) + 360) % 360;
          const rBase = normAngle((360 * slot) / 16);
          const nBase = (((rBase + 180) % 360) + 360) % 360;
          const aFrac = fVal < 1 ? nBase / 360 : n / 360;
          const iFrac = clamp((fVal - 0.7 * aFrac) / 0.3, 0, 1);
          const sEase = 1 - Math.pow(1 - iFrac, 3);
          const yaw = -180 + n * sEase;
          const effR = radius - (1 - sEase) * aFrac * 24;
          const yawRad = (yaw * Math.PI) / 180;
          const x = -Math.sin(yawRad) * effR;
          const z = -Math.cos(yawRad) * effR;
          const appear = Math.min(1, 2.5 * iFrac);

          const behindCamera = z * cosTilt >= perspective - 70;
          const outsideArc = s.introDone && Math.abs(r) > 96;
          const hidden = behindCamera || outsideArc;

          cardEl.style.transform = `translate3d(${x.toFixed(2)}px, 0px, ${z.toFixed(2)}px) rotateY(${yaw.toFixed(
            2
          )}deg) scale(${cardScale.toFixed(4)})`;
          cardEl.style.opacity = hidden ? '0' : appear.toFixed(3);
          cardEl.style.pointerEvents = hidden || !s.introDone ? 'none' : 'auto';

          if (faceEl) {
            faceEl.style.transform = z > flipZ ? 'rotateY(180deg)' : 'rotateY(0deg)';
          }

          if (tiltEl) {
            const ct = s.cardTilts[slot];
            if (reducedMotion) {
              tiltEl.style.transform = 'none';
            } else {
              const rx = stepSpring(ct.rx, ct.tx, 180, 24, 1, dt);
              const ry = stepSpring(ct.ry, ct.ty, 180, 24, 1, dt);
              const tz = stepSpring(ct.tz, ct.ttz, 180, 24, 1, dt);
              tiltEl.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateZ(${tz.toFixed(
                2
              )}px)`;
            }
          }
        }
      }

      if (!reducedMotion && finePointerMq.matches) {
        const px = stepSpring(s.pxSpring, s.pointerX, 40, 18, 1, dt);
        const py = stepSpring(s.pySpring, s.pointerY, 40, 18, 1, dt);

        if (homeSceneRef.current)
          homeSceneRef.current.style.transform = `translate3d(${(-px * 10).toFixed(2)}px, ${(-py * 5).toFixed(2)}px, 0)`;
        if (homeBackPetalsRef.current)
          homeBackPetalsRef.current.style.transform = `translate3d(${(-px * 22).toFixed(2)}px, ${(-py * 11).toFixed(2)}px, 0)`;
        if (homeMistRef.current)
          homeMistRef.current.style.transform = `translate3d(${(-px * 34).toFixed(2)}px, ${(-py * 17).toFixed(2)}px, 0)`;
        if (homeMotesRef.current)
          homeMotesRef.current.style.transform = `translate3d(${(-px * 40).toFixed(2)}px, ${(-py * 20).toFixed(2)}px, 0)`;
        if (homeFrontPetalsRef.current)
          homeFrontPetalsRef.current.style.transform = `translate3d(${(-px * 48).toFixed(2)}px, ${(-py * 24).toFixed(2)}px, 0)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion, selectedCard, loadMoreMalAnime]);

  useEffect(() => {
    const onPointerMove = (e: MouseEvent) => {
      const s = animState.current;
      s.pointerX = (e.clientX / Math.max(1, s.viewportW)) * 2 - 1;
      s.pointerY = (e.clientY / Math.max(1, s.viewportH)) * 2 - 1;

      if (s.dragging) {
        const dx = e.clientX - s.dragStartX;
        const dy = e.clientY - s.dragStartY;
        const primary = Math.abs(dx) >= Math.abs(dy) ? dx : dy;
        s.mTarget = s.dragStartM + 0.24 * primary;
        if (Math.hypot(dx, dy) > 4) {
          s.dragMoved = true;
        }
      }
    };

    const onPointerUp = () => {
      const s = animState.current;
      if (s.dragging) {
        s.dragging = false;
        setIsDraggingUI(false);
        if (s.dragMoved) {
          s.lastDragEndTime = performance.now();
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (selectedCard) return;
      if (e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      const s = animState.current;
      if (!s.introDone) return;

      let delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (e.deltaMode === 1) delta *= 18;
      else if (e.deltaMode === 2) delta *= s.viewportH;
      s.mTarget += 0.28 * clamp(delta, -420, 420);
    };

    window.addEventListener('mousemove', onPointerMove, { passive: true });
    window.addEventListener('mouseup', onPointerUp, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: false });

    return () => {
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('mouseup', onPointerUp);
      window.removeEventListener('wheel', onWheel);
    };
  }, [selectedCard]);

  const handleWallMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const s = animState.current;
    if (!s.introDone) return;
    s.dragging = true;
    s.dragMoved = false;
    s.dragStartX = e.clientX;
    s.dragStartY = e.clientY;
    s.dragStartM = s.mTarget;
    setIsDraggingUI(true);
  };

  const handleWallTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return;
    const target = e.target as HTMLElement | null;
    if (target && target.closest('.ring-card')) return;
    const s = animState.current;
    if (!s.introDone) return;
    const touch = e.touches[0];
    s.dragging = true;
    s.dragMoved = false;
    s.dragStartX = touch.clientX;
    s.dragStartY = touch.clientY;
    s.dragStartM = s.mTarget;
  };

  const handleWallTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return;
    const s = animState.current;
    if (!s.dragging) return;
    const touch = e.touches[0];
    const dx = touch.clientX - s.dragStartX;
    const dy = touch.clientY - s.dragStartY;
    const primary = Math.abs(dx) >= Math.abs(dy) ? dx : dy;
    s.mTarget = s.dragStartM + 0.24 * primary;
    if (Math.hypot(dx, dy) > 4) {
      s.dragMoved = true;
    }
  };

  const handleWallTouchEnd = () => {
    const s = animState.current;
    if (s.dragging) {
      s.dragging = false;
      if (s.dragMoved) s.lastDragEndTime = performance.now();
    }
  };

  const handleSelectCard = (card: RingCharacterCard) => {
    setSelectedCard(card);
    setActiveBgCard(card);
  };

  const handleCardClick = (e: React.MouseEvent, card: RingCharacterCard) => {
    const s = animState.current;
    if (s.dragMoved || performance.now() - s.lastDragEndTime < 50) {
      e.preventDefault();
      return;
    }
    handleSelectCard(card);
  };

  const handleCardMouseEnter = (slot: number) => {
    animState.current.hoveredCardIdx = slot;
  };

  const handleCardMouseMove = (slot: number, e: React.MouseEvent<HTMLButtonElement>) => {
    const ct = animState.current.cardTilts[slot];
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = clamp((e.clientX - rect.left) / rect.width - 0.5, -0.5, 0.5);
    const y = clamp((e.clientY - rect.top) / rect.height - 0.5, -0.5, 0.5);
    ct.tx = -20 * y;
    ct.ty = 24 * x;
    ct.ttz = 45;
  };

  const handleCardMouseLeave = (slot: number) => {
    if (animState.current.hoveredCardIdx === slot) {
      animState.current.hoveredCardIdx = -1;
    }
    const ct = animState.current.cardTilts[slot];
    ct.tx = 0;
    ct.ty = 0;
    ct.ttz = 0;
  };

  const clampedPct = clamp(Math.round(percent), 0, 100);
  const dHundreds = Math.floor(clampedPct / 100) % 10;
  const dTens = Math.floor(clampedPct / 10) % 10;
  const dOnes = clampedPct % 10;

  const currentSceneBg = activeBgCard ? activeBgCard.sceneBg : SCENE_PLATE;
  const currentSceneAlt = activeBgCard
    ? `${activeBgCard.anime} themed backdrop`
    : 'Twilight Tokyo rooftop horizon';
  const currentAura = activeBgCard
    ? `radial-gradient(ellipse 80% 70% at 50% 48%, ${activeBgCard.auraColor} 0%, transparent 72%)`
    : 'none';

  return (
    <div>
      {/* OPENING LOADER */}
      {loaderVisible && (
        <div
          className={`loader${loaderFading ? ' is-fading' : ''}`}
          role="status"
          aria-label="Loading Anime World"
        >
          <div className="loader__wordmark">
            {'Anime.'.split('').map((ch, idx) => (
              <span className="loader__letter-mask" key={idx}>
                <span
                  className="loader__letter"
                  style={{ animationDelay: `${(0.1 + idx * 0.08).toFixed(2)}s` }}
                >
                  {ch}
                </span>
              </span>
            ))}
          </div>

          <button
            type="button"
            className="loader__skip"
            onClick={finishIntroImmediately}
            aria-label="Skip opening animation"
            title="Skip intro (Esc)"
          >
            ↗
          </button>

          <div className="loader__bottom-right">
            <div className="loader__caption">{typedCaption}</div>
            <div className={`loader__odo-mask${odoExiting ? ' is-exiting' : ''}`}>
              <span className={`odo-digit${clampedPct < 100 ? ' is-hidden' : ''}`}>
                <span
                  className="odo-digit__col"
                  style={{ transform: `translateY(-${dHundreds * 10}%)` }}
                >
                  {Array.from({ length: 10 }, (_, n) => (
                    <span key={n}>{n}</span>
                  ))}
                </span>
              </span>
              <span className={`odo-digit${clampedPct < 10 ? ' is-hidden' : ''}`}>
                <span
                  className="odo-digit__col"
                  style={{ transform: `translateY(-${dTens * 10}%)` }}
                >
                  {Array.from({ length: 10 }, (_, n) => (
                    <span key={n}>{n}</span>
                  ))}
                </span>
              </span>
              <span className="odo-digit">
                <span
                  className="odo-digit__col"
                  style={{ transform: `translateY(-${dOnes * 10}%)` }}
                >
                  {Array.from({ length: 10 }, (_, n) => (
                    <span key={n}>{n}</span>
                  ))}
                </span>
              </span>
              <span className="loader__percent">%</span>
            </div>
          </div>
        </div>
      )}

      {/* FULL-SCREEN 3D CHARACTER & SLOGAN RING STAGE */}
      <main className="home-stage">
        {/* TOP SEARCH BAR */}
        {!loaderVisible && (
          <div
            ref={searchDockRef}
            className={`search-dock${searchFocused ? ' is-focused' : ''}`}
            onMouseDown={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            onWheel={(e) => e.stopPropagation()}
          >
            <div className="search-bar">
              <Search className="search-bar__icon" aria-hidden="true" />
              <input
                ref={searchInputRef}
                type="search"
                className="search-bar__input"
                placeholder="Search anime, character, or slogan..."
                aria-label="Search anime, character, or slogan"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchFocused(true);
                }}
              />
              {searchingMal && (
                <Loader2 className="search-bar__spinner" aria-label="Searching MyAnimeList" />
              )}
              {searchQuery && (
                <button
                  type="button"
                  className="search-bar__clear"
                  onClick={() => {
                    setSearchQuery('');
                    setRemoteMatches([]);
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              {!searchQuery && !searchFocused && (
                <kbd className="search-bar__kbd" aria-hidden="true">
                  /
                </kbd>
              )}
            </div>

            {searchFocused && searchQuery.trim().length > 0 && (
              <div className="search-results" role="listbox" aria-label="Anime search results">
                {searchResults.length > 0 ? (
                  searchResults.map((item) => (
                    <button
                      key={item.malId}
                      type="button"
                      className="search-result-item"
                      role="option"
                      aria-selected={activeBgCard?.malId === item.malId}
                      onClick={() => {
                        handleSelectCard(item);
                        setSearchFocused(false);
                      }}
                    >
                      <img
                        className="search-result-item__avatar"
                        src={item.image}
                        alt={item.character}
                        onError={(e) => {
                          e.currentTarget.src = item.sceneBg || SCENE_PLATE;
                        }}
                      />
                      <div className="search-result-item__info">
                        <div className="search-result-item__top">
                          <span className="search-result-item__char">{item.character}</span>
                          <span className="search-result-item__anime">{item.anime}</span>
                        </div>
                        <div className="search-result-item__slogan">“{item.slogan}”</div>
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="search-results__empty">
                    {searchingMal
                      ? 'Searching MyAnimeList...'
                      : `No anime or character matched “${searchQuery.trim()}”.`}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <div
          ref={frameRef}
          className={`world-frame${frameOpen ? ' is-open' : ''}${frameRevealed ? ' is-revealed' : ''}`}
        >
          {/* Dynamic Anime Backdrop + Color Aura + Grain */}
          <div ref={homeSceneRef} className="scene-layer">
            <img
              key={currentSceneBg}
              className="scene-layer__img"
              src={currentSceneBg}
              alt={currentSceneAlt}
              onError={(e) => {
                if (e.currentTarget.src !== SCENE_PLATE) {
                  e.currentTarget.src = SCENE_PLATE;
                }
              }}
            />
            <div className="scene-layer__aura" style={{ background: currentAura }} />
            <div className="scene-layer__tint" />
            <div className="scene-layer__grain" />
          </div>

          {/* Back Petals */}
          <div ref={homeBackPetalsRef} className="petals-layer petals-layer--back" aria-hidden="true">
            {BACK_PETALS.map((p, idx) => (
              <span
                key={`bp-${idx}`}
                className={`petal petal--${p.tint}${p.mirrored ? ' petal--mirrored' : ''}`}
                style={{
                  left: `${p.left}%`,
                  top: `${p.top}%`,
                  width: `${p.width}px`,
                  height: `${(p.width * 0.62).toFixed(1)}px`,
                  animationDuration: `${p.duration}s`,
                  animationDelay: `${p.delay}s`,
                }}
              />
            ))}
          </div>

          {/* 3D Cylindrical Ring Wall */}
          <div
            ref={wallRef}
            className={`ring-wall${isDraggingUI ? ' is-dragging' : ''}`}
            onMouseDown={handleWallMouseDown}
            onTouchStart={handleWallTouchStart}
            onTouchMove={handleWallTouchMove}
            onTouchEnd={handleWallTouchEnd}
            onTouchCancel={handleWallTouchEnd}
          >
            <div ref={lensRef} className="ring-lens">
              <div ref={centreRef} className="ring-centre">
                {slotMap.map((siteIdx, slot) => {
                  const card = cards[siteIdx] || cards[0];
                  const world = WORLD_META[card.world];
                  const cardWidth = Math.round(200 * card.ratio);
                  const isCurrentBg = activeBgCard?.id === card.id;

                  return (
                    <button
                      key={slot}
                      ref={(el) => {
                        cardRefs.current[slot] = el;
                      }}
                      type="button"
                      data-slot={slot}
                      data-world={card.world}
                      className={`ring-card${isCurrentBg ? ' is-active-bg' : ''}`}
                      style={
                        {
                          width: `${cardWidth}px`,
                          left: `${-cardWidth / 2}px`,
                          '--world-color': world.worldColor,
                          '--on-color': world.onColor,
                        } as React.CSSProperties
                      }
                      aria-label={`${card.character} from ${card.anime}: ${card.slogan}`}
                      onMouseEnter={() => handleCardMouseEnter(slot)}
                      onMouseMove={(e) => handleCardMouseMove(slot, e)}
                      onMouseLeave={() => handleCardMouseLeave(slot)}
                      onClick={(e) => handleCardClick(e, card)}
                    >
                      <div
                        ref={(el) => {
                          tiltRefs.current[slot] = el;
                        }}
                        className="ring-card__tilt"
                      >
                        <div className="ring-card__frame" aria-hidden="true" />
                        <div
                          ref={(el) => {
                            faceRefs.current[slot] = el;
                          }}
                          className="ring-card__face"
                        >
                          {/* Anime poster backdrop */}
                          <img
                            className="ring-card__backdrop"
                            src={card.sceneBg}
                            alt=""
                            aria-hidden="true"
                            draggable={false}
                            onError={(e) => {
                              e.currentTarget.src = SCENE_PLATE;
                            }}
                          />
                          <div className="ring-card__scrim" aria-hidden="true" />

                          {/* Editorial split: uncropped MAL character portrait + famous slogan */}
                          <div className="ring-card__split">
                            <div className="ring-card__portrait-box">
                              <img
                                className="ring-card__img"
                                src={card.image}
                                alt={`${card.character} — ${card.anime}`}
                                draggable={false}
                                onError={(e) => {
                                  e.currentTarget.src = card.sceneBg || SCENE_PLATE;
                                }}
                              />
                            </div>

                            <div className="ring-card__copy">
                              <span className="ring-card__anime-mini">{card.anime}</span>
                              <div className="ring-card__character-name">{card.character}</div>
                              <p className="ring-card__slogan-line">“{card.slogan}”</p>
                            </div>
                          </div>

                          {/* Hover colored world + character + slogan bar */}
                          <div className="ring-card__label">
                            <div className="ring-card__label-head">
                              <span className="ring-card__label-world">
                                {world.label} · {card.anime}
                              </span>
                              <span className="ring-card__label-arrow" aria-hidden="true">
                                ↗
                              </span>
                            </div>
                            <div className="ring-card__label-title">{card.character}</div>
                            <div className="ring-card__label-slogan">“{card.slogan}”</div>
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Mist Layer */}
          <div ref={homeMistRef} className="mist-layer" aria-hidden="true" />

          {/* Front Petals */}
          <div ref={homeFrontPetalsRef} className="petals-layer petals-layer--front" aria-hidden="true">
            {FRONT_PETALS.map((p, idx) => (
              <span
                key={`fp-${idx}`}
                className={`petal petal--${p.tint}${p.mirrored ? ' petal--mirrored' : ''}`}
                style={{
                  left: `${p.left}%`,
                  top: `${p.top}%`,
                  width: `${p.width}px`,
                  height: `${(p.width * 0.62).toFixed(1)}px`,
                  animationDuration: `${p.duration}s`,
                  animationDelay: `${p.delay}s`,
                }}
              />
            ))}
          </div>

          {/* Light Motes */}
          <div ref={homeMotesRef} className="motes-layer" aria-hidden="true">
            {MOTES.map((m, idx) => (
              <span
                key={`mote-${idx}`}
                className="mote"
                style={{
                  left: `${m.left}%`,
                  top: `${m.top}%`,
                  width: `${m.size}px`,
                  height: `${m.size}px`,
                  animationDuration: `${m.duration}s`,
                  animationDelay: `${m.delay}s`,
                }}
              />
            ))}
          </div>
        </div>
      </main>

      {/* CHARACTER SLOGAN SPOTLIGHT MODAL */}
      <CharacterModal
        card={selectedCard}
        onClose={() => setSelectedCard(null)}
        onStep={(delta) => {
          if (!selectedCard) return;
          const idx = cards.findIndex((c) => c.id === selectedCard.id);
          const nextIdx = (idx + delta + cards.length) % cards.length;
          handleSelectCard(cards[nextIdx]);
        }}
      />
    </div>
  );
}
