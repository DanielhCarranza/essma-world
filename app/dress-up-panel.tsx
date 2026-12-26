"use client";
import { useState, useRef, type PointerEvent } from "react";
import {
  ArrowLeft,
  Footprints,
  Check,
  Dice5,
  Music2,
  RotateCcw,
  Sparkles,
  Undo2,
  X,
  MapPinned,
  PartyPopper,
  Heart,
} from "lucide-react";
import {
  characters,
  CharacterId,
  getWearable,
  inStudio,
  WearableDefinition as Item,
  WearableSlot as Slot,
  ranchScenarios,
  defaultLookFor,
} from "./lib/game-catalog";
import { Appearance } from "./lib/player-profile";
import { resolveAppearance } from "./lib/appearance";
import RanchWalk from "./ranch-walk";
import { discover, type Trail } from "./lib/ranch-walk";
import s from "./dress-up-panel.module.css";

type Look = Appearance[CharacterId];
type Props = {
  characterId: CharacterId;
  appearance: Appearance;
  unlockedItemIds: readonly string[];
  reduced: boolean;
  chime: () => void;
  onChange: (look: Look) => void;
  onDone: () => void;
  onBack: () => void;
  onChooseCharacter: (id: CharacterId) => void;
};
const labels: Record<Slot, string> = {
  outfit: "Vestidos",
  hair: "Pelo",
  shoes: "Zapatos",
  accessory: "Adornos",
  body: "Ropa",
  head: "Gorros",
  neck: "Cuello",
};
const dye = (item: Item) =>
  item.hue ? { filter: "hue-rotate(" + item.hue + "deg)" } : undefined;
function Thumb({ item }: { item: Item }) {
  return (
    <img
      draggable={false}
      alt=""
      src={item.asset.thumbnailPath}
      style={dye(item)}
    />
  );
}
function Doll({ appearance, id }: { appearance: Appearance; id: CharacterId }) {
  const { character, layers } = resolveAppearance(appearance, id);
  return (
    <div
      className={s.doll}
      role="img"
      aria-label={character.locale["es-MX"].name}
    >
      <img src={character.asset.runtimePath} alt="" style={{ zIndex: 20 }} />
      {layers.map((i) => (
        <img
          key={i.slot}
          alt=""
          src={i.asset.runtimePath}
          style={{ ...dye(i), zIndex: i.zIndex }}
        />
      ))}
    </div>
  );
}
function choice<T>(items: T[]) {
  return items[Math.floor(Math.random() * items.length)];
}
function Stars() {
  return (
    <div className={s.stars} aria-hidden>
      {Array.from({ length: 12 }, (_, i) => (
        <i key={i} style={{ transform: "rotate(" + i * 30 + "deg)" }}>
          <span>✦</span>
        </i>
      ))}
    </div>
  );
}
export default function DressUpPanel(props: Props) {
  const [trail, setTrail] = useState<Trail>({});
  const [scene, setScene] = useState(0);
  return (
    <Studio
      key={props.characterId}
      {...props}
      trail={trail}
      scene={scene}
      setScene={setScene}
      reset={() => setTrail({})}
      found={(index) =>
        setTrail((old) => discover(old, ranchScenarios[scene].id, index))
      }
    />
  );
}

function Studio({
  trail,
  scene,
  setScene,
  found,
  reset,
  reduced,
  chime,
  characterId: id,
  appearance,
  unlockedItemIds,
  onChange,
  onBack,
  onDone,
  onChooseCharacter,
}: Props & {
  trail: Trail;
  scene: number;
  setScene: (i: number) => void;
  found: (index: number) => void;
  reset: () => void;
}) {
  const items = unlockedItemIds
    .map(getWearable)
    .filter((i): i is Item => !!i && i.target === id && inStudio(i));
  const slots = (Object.keys(labels) as Slot[]).filter((slot) =>
    items.some((i) => i.slot === slot),
  );
  const [slot, select] = useState(slots[0]);
  const [history, setHistory] = useState<Look[]>([]);
  const [round, setRound] = useState<Item[]>([]);
  const [party, show] = useState(false);
  const [exploring, explore] = useState(false);
  const [pop, bounce] = useState(0);
  const [page, turn] = useState(0);
  const [ghost, move] = useState<{ item: Item; x: number; y: number } | null>(
    null,
  );
  const start = useRef<{
    id: number;
    x: number;
    y: number;
    drag: boolean;
  } | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const look = appearance[id];
  const worn = resolveAppearance(appearance, id).layers;
  const has = (i: Item) => worn.some((w) => w.id === i.id);
  const group = (k: Slot) => items.filter((i) => i.slot === k);
  const visible = group(slot);
  const won = !!round.length && round.every(has);
  function category(k: Slot, index = 0) {
    select(k);
    turn(Math.floor(index / 6));
  }
  function apply(next: Look) {
    setHistory((h) => [...h.slice(-19), look]);
    onChange(next);
    bounce((n) => n + 1);
  }
  function equip(i: Item) {
    if (has(i)) {
      bounce((n) => n + 1);
      return;
    }
    const next = { ...look, [i.slot]: i.id };
    if (id === "essma") {
      if (i.slot === "hair" && next.accessory?.endsWith("diademita-flor"))
        next.accessory = "";
      if (i.id.endsWith("diademita-flor")) next.hair = "";
    }
    apply(next);
    const nextClue = round.find((clue) => next[clue.slot] !== clue.id);
    if (round.some((clue) => clue.id === i.id) && nextClue) hint(nextClue);
  }
  function surprise() {
    const next: Look = {};
    for (const k of slots) {
      const all = group(k).filter(
        (i) => !(next.hair && i.id.endsWith("diademita-flor")),
      );
      const fresh = all.filter((i) => !has(i));
      next[k] = choice(fresh.length ? fresh : all)?.id || "";
    }
    apply(next);
  }
  function challenge() {
    const clues = slots
      .filter((k) => k !== "accessory")
      .map((k) => choice(group(k).filter((i) => !has(i))))
      .filter(Boolean)
      .slice(0, 3);
    setRound(clues);
    if (clues[0]) hint(clues[0]);
  }
  function hint(i: Item) {
    category(i.slot, group(i.slot).indexOf(i));
  }
  function drop(e: PointerEvent<HTMLButtonElement>, i: Item) {
    const a = start.current;
    if (!a || e.pointerId !== a.id) return;
    start.current = null;
    move(null);
    const r = stage.current?.getBoundingClientRect();
    if (
      !a.drag ||
      (r &&
        e.clientX >= r.left - 20 &&
        e.clientX <= r.right + 20 &&
        e.clientY >= r.top - 20 &&
        e.clientY <= r.bottom + 20)
    )
      equip(i);
  }
  if (exploring) {
    const dyeLayer =
      worn.find((item) => item.slot === "outfit" || item.slot === "body") ??
      worn[0];
    const hue = dyeLayer?.hue ?? (dyeLayer?.id.includes("conjunto") ? 190 : 0);
    return (
      <RanchWalk
        hue={hue}
        key={scene}
        id={id}
        scene={scene}
        trail={trail}
        reduced={reduced}
        chime={chime}
        renderFriend={(friend) => <Doll appearance={appearance} id={friend} />}
        dress={() => {
          explore(false);
          show(false);
        }}
        party={() => {
          explore(false);
          show(true);
        }}
        go={setScene}
        found={found}
        reset={() => {
          reset();
          setScene(0);
        }}
      />
    );
  }
  const backdrop = ranchScenarios[scene];
  return (
    <section
      className={s.panel}
      aria-label="Vestir"
      style={{ backgroundImage: 'url("' + backdrop.asset.runtimePath + '")' }}
    >
      <header className={s.header}>
        <button onClick={onBack} aria-label="Mapa">
          <ArrowLeft />
          <span>Mapa</span>
        </button>
        {!party ? (
          <nav aria-label="Amigos">
            {characters.map((f) => (
              <button
                aria-label={f.locale["es-MX"].name}
                key={f.id}
                aria-pressed={id === f.id}
                onClick={() => onChooseCharacter(f.id)}
              >
                <img alt="" src={f.asset.thumbnailPath} />
                <span>{f.locale["es-MX"].name.split(" ")[0]}</span>
              </button>
            ))}
          </nav>
        ) : (
          <h1>¡Fiesta en el rancho!</h1>
        )}
        <button
          className={s.primary}
          onClick={onDone}
          aria-label="Volver al rancho"
        >
          <Check />
          <span>Rancho</span>
        </button>
      </header>
      {party ? (
        <section className={s.party}>
          <div className={s.cast} key={pop}>
            {characters.map((f, i) => (
              <button
                key={f.id}
                aria-label={"Bailar con " + f.locale["es-MX"].name}
                onClick={() => bounce((n) => n + 1)}
                style={{ animationDelay: i * -0.24 + "s" }}
              >
                <Doll appearance={appearance} id={f.id} />
              </button>
            ))}
          </div>
          <Stars key={pop} />
          <footer>
            <button onClick={() => show(false)}>
              <ArrowLeft /> Vestir
            </button>
            <button onClick={() => explore(true)}>
              <Footprints />
              Explorar
            </button>
            <button onClick={() => bounce((n) => n + 1)}>
              <Music2 /> Bailar
            </button>
            <button
              onClick={() => setScene((scene + 1) % ranchScenarios.length)}
            >
              <MapPinned /> Pasear
            </button>
          </footer>
        </section>
      ) : (
        <div className={s.body}>
          <div ref={stage} className={s.stage} data-drag={!!ghost}>
            <button
              className={s.pose}
              aria-label="Bailar"
              onClick={() => bounce((n) => n + 1)}
            >
              <div className={s.platform} />
              <div className={s.figure} key={pop}>
                <Doll appearance={appearance} id={id} />
                {pop > 0 && <Stars />}
              </div>
            </button>
            {won && (
              <div role="status" className={s.win}>
                ¡Lo lograste! ★
              </div>
            )}
            <footer>
              <button
                aria-label="Deshacer"
                disabled={!history.length}
                onClick={() => {
                  onChange(history[history.length - 1]);
                  setHistory((h) => h.slice(0, -1));
                  bounce((n) => n + 1);
                }}
              >
                <Undo2 />
              </button>
              <button className={s.random} onClick={surprise}>
                <Dice5 /> Sorpresa
              </button>
              <button
                className={s.explore}
                onClick={() => {
                  chime();
                  explore(true);
                }}
                aria-label="Explorar"
              >
                <Footprints />
                Explorar
              </button>
              <button
                aria-label="Volver al estilo inicial"
                onClick={() => apply(defaultLookFor(id))}
              >
                <RotateCcw />
              </button>
            </footer>
          </div>
          <section className={s.closet} aria-label="Ropita">
            <div className={s.actions}>
              {round.length ? (
                <>
                  <button aria-label="Juego libre" onClick={() => setRound([])}>
                    <X />
                  </button>
                  {won ? (
                    <button className={s.again} onClick={challenge}>
                      <Heart fill="currentColor" /> ¡Otra vez!
                    </button>
                  ) : (
                    round.map((i) => (
                      <button
                        key={i.id}
                        className={s.clue}
                        aria-label={"Buscar " + i.locale["es-MX"].name}
                        aria-pressed={has(i)}
                        onClick={() => hint(i)}
                      >
                        <Thumb item={i} />
                        {has(i) && <Check />}
                      </button>
                    ))
                  )}
                </>
              ) : (
                <button onClick={challenge}>
                  <Sparkles /> ¡A combinar!
                </button>
              )}
              <button
                className={s.primary}
                aria-label="Fiesta"
                onClick={() => show(true)}
              >
                <PartyPopper />
                <span>Fiesta</span>
              </button>
            </div>
            <nav className={s.tabs} aria-label="Tipo de ropa">
              {slots.map((k) => (
                <button
                  key={k}
                  aria-pressed={slot === k}
                  onClick={() => category(k)}
                >
                  <Thumb item={group(k)[0]} />
                  {labels[k]}
                </button>
              ))}
            </nav>
            <div className={s.grid}>
              {visible.slice(page * 6, page * 6 + 6).map((i) => (
                <button
                  key={i.id}
                  aria-label={i.locale["es-MX"].name}
                  aria-pressed={has(i)}
                  className={s.tile}
                  onPointerDown={(e) => {
                    if (!e.isPrimary || e.button !== 0) return;
                    e.currentTarget.setPointerCapture(e.pointerId);
                    start.current = {
                      id: e.pointerId,
                      x: e.clientX,
                      y: e.clientY,
                      drag: false,
                    };
                  }}
                  onPointerMove={(e) => {
                    const a = start.current;
                    if (!a || a.id !== e.pointerId) return;
                    if (Math.hypot(a.x - e.clientX, a.y - e.clientY) > 10)
                      a.drag = true;
                    if (a.drag) move({ item: i, x: e.clientX, y: e.clientY });
                  }}
                  onPointerUp={(e) => drop(e, i)}
                  onPointerCancel={() => {
                    start.current = null;
                    move(null);
                  }}
                  onLostPointerCapture={() => {
                    start.current = null;
                    move(null);
                  }}
                  onClick={(e) => {
                    if (e.detail === 0) equip(i);
                  }}
                >
                  <Thumb item={i} />
                  {has(i) && (
                    <b>
                      <Check />
                    </b>
                  )}
                </button>
              ))}
            </div>
            <div className={s.tools}>
              {slot !== "outfit" && (
                <button
                  disabled={!worn.some((i) => i.slot === slot)}
                  onClick={() => apply({ ...look, [slot]: "" })}
                >
                  <X /> Quitar
                </button>
              )}
              {visible.length > 6 && (
                <button
                  onClick={() =>
                    turn((page + 1) % Math.ceil(visible.length / 6))
                  }
                >
                  Más {page + 1}/{Math.ceil(visible.length / 6)} →
                </button>
              )}
            </div>
          </section>
        </div>
      )}
      {ghost && (
        <div className={s.ghost} style={{ left: ghost.x, top: ghost.y }}>
          <Thumb item={ghost.item} />
        </div>
      )}
    </section>
  );
}
