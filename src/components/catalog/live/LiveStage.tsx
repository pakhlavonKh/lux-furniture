// src/components/catalog/live/LiveStage.tsx — the live room behind the fields of the wall tool: the
// picture (scene.ts) and the two knobs that pull the place wider and higher. Loaded apart, with the 3D
// library, when somebody measures a wall.
import { useEffect, useRef, useState, type PointerEvent, type RefObject } from "react";
import { MoveHorizontal, MoveVertical } from "lucide-react";
import modelsUrl from "@/assets/live/cabinets.json?url";
import type { Pigment } from "@/data/furnitureTypes";
import { WALL_LIMITS, type WallSize } from "@/lib/wall";
import type { CabinetParts } from "./model";
import { LiveRoom, type LivePlace } from "./scene";

/** As far as the hand pulls; a longer wall can be typed. */
const LONGEST = 6000;

let models: Promise<Record<string, CabinetParts>> | undefined;
const loadModels = () =>
  (models ??= fetch(modelsUrl).then((answer) => {
    if (!answer.ok) throw new Error(`cabinets.json: ${answer.status}`);
    return answer.json();
  }));

interface LiveStageProps {
  pigment: Pigment;
  place: LivePlace;
  /** Finish of the body and of the fronts. */
  decor: [string, string];
  /** Numbers of the cabinets with open doors, and the one a tap has chosen. */
  opened: number[];
  chosen: number | null;
  /** The part of the section the niche is drawn in. */
  frame: RefObject<HTMLElement>;
  onPull: (size: Partial<WallSize>) => void;
  onTap: (index: number | null) => void;
  onReady: () => void;
  onFail: () => void;
}

export default function LiveStage({ pigment, place, decor, opened, chosen, frame, onPull, onTap, onReady, onFail }: LiveStageProps) {
  const host = useRef<HTMLDivElement>(null);
  const wide = useRef<HTMLButtonElement>(null);
  const high = useRef<HTMLButtonElement>(null);
  const [room, setRoom] = useState<LiveRoom>();
  /** The first picture is there. */
  const [ready, setReady] = useState(false);
  /** Grows when the page has another shape: the niche finds its part of the picture again. */
  const [shape, setShape] = useState(0);
  const tell = useRef({ onTap, onPull, onReady, onFail });
  tell.current = { onTap, onPull, onReady, onFail };

  useEffect(() => {
    const element = host.current!;
    let made: LiveRoom | undefined;
    let gone = false;
    let drawn = false;
    const observer = new ResizeObserver(() => {
      made?.resize(element.clientWidth, element.clientHeight);
      setShape((n) => n + 1);
    });
    loadModels()
      .then((parts) => {
        if (gone) return;
        const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const move = (knob: HTMLElement | null, [x, y]: [number, number]) => {
          if (knob) knob.style.transform = `translate(${x}px, ${y}px)`;
        };
        made = new LiveRoom(element, parts, pigment, calm, {
          onTap: (index) => tell.current.onTap(index),
          onPlace: (a, b) => {
            move(wide.current, a);
            move(high.current, b);
            if (drawn) return;
            drawn = true;
            setReady(true);
            tell.current.onReady();
          },
        });
        made.resize(element.clientWidth, element.clientHeight);
        observer.observe(element);
        setRoom(made);
      })
      .catch(() => {
        models = undefined;
        if (!gone) tell.current.onFail();
      });
    return () => {
      gone = true;
      observer.disconnect();
      made?.dispose();
    };
  }, [pigment]);

  useEffect(() => {
    const [outer, inner] = [host.current, frame.current].map((element) => element?.getBoundingClientRect());
    if (!room || !outer || !inner) return;
    room.set(place, decor, { x: inner.left - outer.left, y: inner.top - outer.top, w: inner.width, h: inner.height });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a new array with the same two words
  }, [room, place, decor[0], decor[1], shape, frame]);

  useEffect(() => room?.open(opened, chosen), [room, opened, chosen]);

  // ---------- the knobs ----------
  const from = useRef<number | null>(null);
  const asked = useRef(0);
  useEffect(() => () => cancelAnimationFrame(asked.current), []);
  const pull = (side: "width" | "height") => {
    /** What the finger points at, mm: the place grows to both sides of its middle. */
    const value = (e: PointerEvent) => {
      const [x, y] = room!.at(e.clientX, e.clientY);
      return side === "width" ? x * 2 : y;
    };
    const [least, most] = WALL_LIMITS[side];
    const end = () => {
      from.current = null;
      room?.hold(false);
    };
    return {
      onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
        if (!room) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        from.current = value(e) - place[side];
        room.hold(true);
      },
      onPointerMove: (e: PointerEvent<HTMLButtonElement>) => {
        if (from.current === null || !room) return;
        const next = Math.round((value(e) - from.current) / 10) * 10;
        const size = Math.min(Math.max(place[side], Math.min(most, LONGEST)), Math.max(least, next));
        cancelAnimationFrame(asked.current);
        asked.current = requestAnimationFrame(() => tell.current.onPull({ [side]: size }));
      },
      onPointerUp: end,
      onPointerCancel: end,
    };
  };

  // The same can be typed in the fields: a screen reader and the keyboard are sent there.
  return (
    <div className="live" data-ready={ready ? "true" : undefined} aria-hidden="true">
      <div ref={host} className="live__picture" />
      <button ref={wide} type="button" tabIndex={-1} className="live__knob live__knob--wide" {...pull("width")}>
        <span>
          <MoveHorizontal size={26} strokeWidth={2.6} />
        </span>
      </button>
      <button ref={high} type="button" tabIndex={-1} className="live__knob live__knob--high" {...pull("height")}>
        <span>
          <MoveVertical size={26} strokeWidth={2.6} />
        </span>
      </button>
    </div>
  );
}
