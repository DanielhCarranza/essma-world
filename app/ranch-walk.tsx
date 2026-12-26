"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Footprints,
  PartyPopper,
  RotateCcw,
  Shirt,
  Star,
  Droplets,
  Heart,
} from "lucide-react";
import {
  characters,
  ranchScenarios,
  type CharacterId,
} from "./lib/game-catalog";
import {
  bound,
  beside,
  stops,
  outings,
  type Point,
  type Trail,
} from "./lib/ranch-walk";
import s from "./ranch-walk.module.css";

type Props = {
  hue: number;
  id: CharacterId;
  scene: number;
  trail: Trail;
  reduced: boolean;
  renderFriend: (id: CharacterId) => ReactNode;
  dress: () => void;
  party: () => void;
  go: (index: number) => void;
  found: (index: number) => void;
  reset: () => void;
  chime: () => void;
};
const decor = (name: string) => "/assets/decor/v1/" + name + ".png";
function Pinwheel() {
  return (
    <svg viewBox="0 0 120 120" className={s.wheel} aria-hidden>
      {["#ef4466", "#2e95cc", "#ffa11e", "#14a38c"].map((c, i) => (
        <g key={c} transform={"rotate(" + i * 90 + " 60 60)"}>
          <path
            d="M60 60 Q27 58 11 12 Q54 -1 60 60"
            fill={c}
            stroke="#ffedaa"
            strokeWidth="3"
          />
          <path d="M60 60 Q59 22 11 12 Q44 2 60 21" fill="#ffffff66" />
        </g>
      ))}
      <circle
        cx="60"
        cy="60"
        r="10"
        fill="#ffc946"
        stroke="#fff5bd"
        strokeWidth="4"
      />
    </svg>
  );
}
function Butterfly({ hue = 0 }: { hue?: number }) {
  return (
    <svg
      viewBox="0 0 90 72"
      aria-hidden="true"
      style={{ filter: "hue-rotate(" + hue + "deg)" }}
    >
      {[0, 1].map((side) => (
        <g
          key={side}
          transform={side ? "translate(90 0) scale(-1 1)" : undefined}
        >
          <path
            d="M44 39Q26 3 6 6Q-3 33 22 40Q5 54 24 65Q42 62 44 39Z"
            fill="#ffb619"
            stroke="#632536"
            strokeWidth="4"
          />
          <path
            d="M42 40Q10 30 13 15Q26 15 42 40M41 44Q24 46 23 56Q36 54 41 44"
            fill="#ff7330"
          />
          <circle cx="15" cy="16" r="4" fill="white" />
          <circle cx="28" cy="54" r="3" fill="#fff9d4" />
          <path
            d="M45 40Q44 20 35 17"
            stroke="#632536"
            strokeWidth="3"
            fill="none"
          />
        </g>
      ))}
      <ellipse cx="45" cy="43" rx="4" ry="15" fill="#502139" />
    </svg>
  );
}
function Fruit() {
  return (
    <svg viewBox="0 0 110 118" aria-hidden>
      <path
        d="M55 44 Q47 19 20 9 Q53 0 55 44 M54 42 Q57 5 96 13 Q88 41 54 42"
        fill="#50802e"
        stroke="#2e581c"
        strokeWidth="4"
      />
      <circle
        cx="55"
        cy="72"
        r="41"
        fill="#f07611"
        stroke="#a84818"
        strokeWidth="4"
      />
      <circle cx="53" cy="65" r="34" fill="#ffac16" />
      <path
        d="M26 68 Q30 50 44 47"
        fill="none"
        stroke="#fff2b6"
        strokeWidth="7"
        strokeLinecap="round"
      />
    </svg>
  );
}
export default function RanchWalk({
  hue,
  id,
  scene,
  trail,
  reduced,
  renderFriend,
  dress,
  party,
  go,
  found,
  reset,
  chime,
}: Props) {
  const place = ranchScenarios[scene];
  const [title, verb, cheer] = outings[place.id];
  const seen = trail[place.id] ?? [];
  const complete = seen.length === stops.length;
  const finished = ranchScenarios.every(
    (p) => trail[p.id]?.length === stops.length,
  );
  const buddies = characters.filter((c) => c.id !== id);
  const ground = useRef<HTMLDivElement>(null);
  const actor = useRef<HTMLDivElement>(null);
  const position = useRef<Point>({ x: 34, y: 81 });
  const frame = useRef(0);
  const [target, aim] = useState<Point | null>(null);
  const [effect, celebrate] = useState<{ index: number; key: number } | null>(
    null,
  );
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  function walk(to: Point, index = -1) {
    const field = ground.current,
      hero = actor.current;
    if (!field || !hero) return;
    cancelAnimationFrame(frame.current);
    const from = position.current;
    const distance = Math.hypot(
      ((from.x - to.x) * field.clientWidth) / 100,
      ((from.y - to.y) * field.clientHeight) / 100,
    );
    const duration =
      reduced || matchMedia("(prefers-reduced-motion: reduce)").matches
        ? 0
        : Math.min(1250, distance * 1.85);
    const start = performance.now();
    aim(to);
    hero.style.setProperty("--face", to.x < from.x ? "-1" : "1");
    function step(now: number) {
      const t = duration
        ? Math.max(0, Math.min(1, (now - start) / duration))
        : 1;
      const p = {
        x: from.x + (to.x - from.x) * t,
        y: from.y + (to.y - from.y) * t,
      };
      position.current = p;
      if (!hero) return;
      hero.style.left = p.x + "%";
      hero.style.top = p.y + "%";
      hero.style.setProperty("--size", String(0.72 + (p.y - 58) / 100));
      if (t < 1) {
        frame.current = requestAnimationFrame(step);
        return;
      }
      aim(null);
      if (index >= 0) {
        found(index);
        celebrate((old) => ({ index, key: (old?.key ?? 0) + 1 }));
        chime();
      }
    }
    frame.current = requestAnimationFrame(step);
  }
  function next() {
    const offset = ranchScenarios.findIndex(
      (_, k) =>
        trail[ranchScenarios[(scene + k + 1) % ranchScenarios.length].id]
          ?.length !== stops.length,
    );
    go((scene + offset + 1) % ranchScenarios.length);
  }
  return (
    <section
      className={s.world}
      data-night={place.id === "la-terraza"}
      aria-label="Explorar el rancho"
      style={{ backgroundImage: 'url("' + place.asset.runtimePath + '")' }}
    >
      <header>
        <button onClick={dress}>
          <Shirt /> Vestir
        </button>
        <h1>{place.locale["es-MX"].name}</h1>
        <button onClick={party} aria-label="Fiesta">
          <PartyPopper />
          <span>Fiesta</span>
        </button>
      </header>
      <div ref={ground} className={s.ground}>
        <button
          className={s.floor}
          aria-label="Caminar"
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            walk(
              e.detail
                ? bound({
                    x: (100 * (e.clientX - r.left)) / r.width,
                    y: (100 * (e.clientY - r.top)) / r.height,
                  })
                : { x: 50, y: 75 },
            );
          }}
          onKeyDown={(e) => {
            const d: Record<string, number[]> = {
              ArrowLeft: [-10, 0],
              ArrowRight: [10, 0],
              ArrowUp: [0, -9],
              ArrowDown: [0, 9],
            };
            if (d[e.key]) {
              e.preventDefault();
              const [dx, dy] = d[e.key];
              walk(
                bound({
                  x: position.current.x + dx,
                  y: position.current.y + dy,
                }),
              );
            }
          }}
        />
        <div
          className={s.mission}
          role="status"
          aria-label={seen.length + " de " + stops.length}
        >
          <span>{complete ? (finished ? "¡Lo lograste!" : cheer) : title}</span>
          <div>
            {stops.map((_, i) => (
              <Star
                key={i}
                fill={seen.includes(i) ? "#ffbd22" : "#eddac2"}
                stroke={seen.includes(i) ? "#a45115" : "#b09272"}
              />
            ))}
          </div>
          {complete && (
            <button className={s.next} onClick={finished ? party : next}>
              {finished ? <PartyPopper /> : <ArrowRight />}
              {finished ? "Bailar" : "Vamos"}
            </button>
          )}
        </div>
        {target && (
          <Footprints
            className={s.print}
            style={{ left: target.x + "%", top: target.y + "%" }}
          />
        )}
        <div ref={actor} className={s.actor} data-moving={!!target}>
          <div className={s.step}>{renderFriend(id)}</div>
          {trail["jardin-de-flores"]?.length === 3 && (
            <div className={s.pet} role="img" aria-label="Mariposa compañera">
              <Butterfly hue={hue} />
            </div>
          )}
        </div>
        {stops.map((p, i) => {
          const done = seen.includes(i);
          const friend = buddies[i];
          const flash = effect?.index === i;
          return (
            <button
              key={i}
              aria-label={verb + " " + (i + 1)}
              aria-pressed={done}
              data-done={done}
              className={s.spot}
              style={{ left: p.x + "%", top: p.y + "%" }}
              onClick={() =>
                walk(
                  beside(p, matchMedia("(orientation: portrait)").matches),
                  i,
                )
              }
            >
              <div className={s.prop} key={flash ? effect.key : 0}>
                {place.id === "patio-central" && (
                  <>
                    <i className={s.stem} />
                    <Pinwheel />
                  </>
                )}
                {place.id === "jardin-de-flores" && (
                  <>
                    <img
                      className={s.flower}
                      alt=""
                      src={decor(
                        [
                          "maceta-girasol",
                          "macetas-talavera",
                          "maceta-corazon",
                        ][i],
                      )}
                    />
                    {done ? (
                      <span className={s.butterfly}>
                        <Butterfly hue={i * 95} />
                      </span>
                    ) : (
                      <Droplets className={s.water} fill="#58bfe6" />
                    )}
                  </>
                )}
                {place.id === "el-huerto" &&
                  (done ? (
                    <img alt="" src={decor("cajon-cosecha")} />
                  ) : (
                    <div className={s.fruit}>
                      <Fruit />
                    </div>
                  ))}
                {place.id === "el-corral" && (
                  <>
                    <div className={s.buddy}>{renderFriend(friend.id)}</div>
                    {!done && (
                      <img
                        className={s.hide}
                        alt=""
                        src={decor("macetas-talavera")}
                      />
                    )}
                  </>
                )}
                {place.id === "la-terraza" && (
                  <img className={s.light} alt="" src={decor("farol-papel")} />
                )}
              </div>
              <b>{done ? <Check /> : <Star fill="#ffd441" />}</b>
              {flash && (
                <span key={"pop" + effect.key} className={s.burst}>
                  {place.id === "el-corral" ? <Heart fill="#ff5481" /> : "✦"}
                </span>
              )}
            </button>
          );
        })}
        {complete && (
          <div className={s.shower} aria-hidden>
            {Array.from({ length: 18 }, (_, i) => (
              <span
                key={i}
                style={{
                  left: ((i * 37) % 100) + "%",
                  animationDelay: i * 0.065 + "s",
                }}
              >
                ✦
              </span>
            ))}
          </div>
        )}
      </div>
      <footer>
        <button
          aria-label="Lugar anterior"
          onClick={() =>
            go((scene + ranchScenarios.length - 1) % ranchScenarios.length)
          }
        >
          <ArrowLeft />
        </button>
        <nav aria-label="Lugares del rancho">
          {ranchScenarios.map((p, i) => (
            <button
              key={p.id}
              onClick={() => go(i)}
              aria-pressed={i === scene}
              aria-label={p.locale["es-MX"].name}
            >
              <img alt="" src={p.asset.thumbnailPath} />
              {trail[p.id]?.length === 3 && <Check />}
            </button>
          ))}
        </nav>
        <button
          aria-label={finished ? "Otra aventura" : "Siguiente lugar"}
          onClick={
            finished ? reset : () => go((scene + 1) % ranchScenarios.length)
          }
        >
          {finished ? <RotateCcw /> : <ArrowRight />}
        </button>
      </footer>
    </section>
  );
}
