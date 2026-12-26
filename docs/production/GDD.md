# Game Design Document — Essma World

## Player experience

The player begins on the **Essma World map**. Rancho is the one bright open destination; five future regions are visibly locked. Inside the ranch, the player can choose a friend, dress them, decorate the patio, and see both choices saved. There is no score, currency, or wrong combination.

### First-session flow

```text
Mapa → Rancho → Elegir amigo → Vestir → Elegir artículo → “¡Listo!”
     → Decorar → Elegir objeto → Elegir lugar → “Listo” → Rancho
```

On return, each equipped character uses their saved appearance. The menu offers a large play button, a dress-up shortcut, settings, and a discreet parent entry point.

## Dress-up system

### Supported launch layers

| Target | Layers |
| --- | --- |
| Essma | hair, outfit, accessory, shoes |
| Juancito, Tori, Anita | head, neck, body |

Each item has an ID, thumbnail, full-size visual layers, allowed targets, layer slot, unlock rule, display name, and optional collection/set tag. Equipping an item replaces only its slot; a reset restores the approved base look. “Sorpresa” randomizes only compatible unlocked items.

### Starter catalog target

Twenty total wearables are available in the playable core: eight for Essma and four for each companion. Ten patio objects are also available through a validated decoration catalog. Exact visual choices come from versioned asset manifests, not ad hoc scene code.

## Ranch hub

The initial ranch is one friendly, readable 2D scene with the house, barn, corral, desert vegetation, and activity hotspots. It acts as a visual home—not a complex simulation. Tapping a character opens dress-up; tapping a locked cameo can show a short story card such as “¡Muy pronto conocerás a Loro Loco!”.

## Progression and rewards

The Playable Core has no compulsory economy. Later phases introduce **Ranch Coins** and **Friendship Hearts** only if they reward activity without purchase pressure. “Desert Stars” are not included while the game has no purchases.

Future unlock rules are transparent: a player sees what activity opens an item and never loses earned content. Daily-pressure systems, streaks, loot-box mechanics, and time-gated punishment are prohibited.

## Future systems

- **Decoration expansion:** more snap-safe zones and themed sets; the core already supports place, remove, undo, and reset with no irreversible layouts.
- **Animal care:** short feed/brush/bathe interactions with visible kindness, not neglect penalties.
- **Quests:** one clear goal, progress indicator, and cosmetic/story reward.
- **Mini-games:** short, optional, and declared as fun, nature/culture discovery, early math, or Spanish-literacy activities before production begins.
- **Essma Bros:** a future mini-game integrated only through the documented contract after the sample code is supplied and reviewed.

## Controls and accessibility

- Touch: large tap targets, drag only where it adds clear value, and no multi-touch requirement.
- Desktop: click; keyboard tab/enter/escape; arrows where spatial movement exists.
- Provide text label plus icon for primary actions, captions for important audio, audio mute, and reduced-motion mode.
- Never require reading a long paragraph to continue. Use short phrases such as “Vestir”, “Listo”, “Volver”, and “Sorpresa”.

## Screen inventory

| Screen | Primary action |
| --- | --- |
| Inicio | Enter ranch or dress-up. |
| Rancho | Choose a friend, hotspot, or future activity. |
| Vestir | Select target, category, and item; preview and confirm. |
| Colección | Browse unlocked looks; future phases. |
| Ajustes | Audio, reduced motion, and language display confirmation. |
| Parent backup | Export/import saved progress after an adult gate. |

### Dressing studio on tablets

Vestir on the map opens Essma directly. Tap or drag any tile onto the stage.
Sorpresa changes the current friend's look. Undo keeps 20 changes per visit.
¡A combinar! gives picture clues from the unlocked wardrobe. Tap a clue for
its drawer. Correct matches advance the drawer. There is no timer or penalty.
Fiesta brings all four friends together. Pasear cycles through five scenes
without changing ranch decor. Looks autosave on this browser, scenes and
challenges are temporary. Clothing dyes reuse the original transparent layer
with a hue rotation. Unfitted legacy IDs remain readable in backups.

### Explorar

From the studio or dance party, tap Explorar and tap the ground to walk.
A second tap redirects the character. Touch any starred object to approach
and play. The patio has pinwheels, the garden has flowers, the orchard has
oranges, the corral has friends and the terrace has lanterns. Find all three
flowers for a butterfly companion that inherits the clothing dye. Visit any
area with the picture strip. Clothes and friends can change during an outing.
Fifteen discoveries lead to the dance party and a replay button. No deadline,
penalty or purchase. Discovery progress belongs to the current studio visit.
The existing local profile continues to save outfits independently.
