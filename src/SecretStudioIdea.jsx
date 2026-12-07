import { useMemo, useState } from "react";

const EVENT_TYPES = [
  { value: "wedding", label: "Wedding celebration" },
  { value: "brand", label: "Brand launch" },
  { value: "festival", label: "Music festival" },
  { value: "product", label: "Product reveal" },
  { value: "cultural", label: "Cultural celebration" },
];

const VENUES = [
  { value: "palace", label: "Heritage palace" },
  { value: "facade", label: "City facade" },
  { value: "stage", label: "Live event stage" },
  { value: "interior", label: "Immersive interior" },
  { value: "openair", label: "Open-air landscape" },
];

const MOODS = [
  { value: "dreamlike", label: "Dreamlike" },
  { value: "dramatic", label: "Dramatic" },
  { value: "playful", label: "Playful" },
  { value: "minimal", label: "Quietly minimal" },
  { value: "otherworldly", label: "Otherworldly" },
];

const PALETTES = [
  { value: "embers", label: "Signal flare", colors: ["#ff7087", "#f4d28c", "#612c54"], tone: "coral signal light, pale gold and deep plum" },
  { value: "moon", label: "Orbit blue", colors: ["#70dfff", "#898bff", "#202d61"], tone: "phosphor blue, soft violet and midnight indigo" },
  { value: "garden", label: "Analog garden", colors: ["#d9f36a", "#61c99a", "#1a4c55"], tone: "acid lime, warm botanical green and deep teal" },
  { value: "rose", label: "Afterimage", colors: ["#ff7087", "#c276d8", "#462b68"], tone: "coral pink, spectral violet and ink-dark plum" },
  { value: "ice", label: "Phosphor ice", colors: ["#61f2dc", "#70dfff", "#263f68"], tone: "phosphor mint, electric cyan and deep blue" },
];

const MOOD_LANGUAGE = {
  dreamlike: ["A softer kind of impossible", "Where the night learns to bloom", "A dream, built in light"],
  dramatic: ["A moment made monumental", "The architecture of anticipation", "Light with a grand entrance"],
  playful: ["A little unexpected, entirely alive", "Colour finds its own way", "A brighter kind of wonder"],
  minimal: ["Less, made unforgettable", "A quiet shift in the familiar", "Only what the moment needs"],
  otherworldly: ["A signal from somewhere else", "Beyond the edge of the ordinary", "An arrival from another world"],
};

const VENUE_DETAILS = {
  palace: "Architectural details become the canvas: carved edges catch the light while the facade unfolds in measured layers.",
  facade: "A single, continuous visual journey travels across the building, using its geometry as part of the story.",
  stage: "A responsive scenic environment wraps the stage and carries the energy of the room into the performance.",
  interior: "Walls, ceiling, and thresholds dissolve into one enveloping world that guests can move through.",
  openair: "A wide-format light experience draws the landscape into the scene and gives the night a new horizon.",
};

const EVENT_ACTIONS = {
  wedding: "The story opens with a personal detail, then grows into a shared moment before the celebration begins.",
  brand: "The visual language introduces the brand in fragments, bringing its signature form and message into focus.",
  festival: "The sequence moves with the crowd: atmospheric build, a colour-rich release, then a final pulse in time with sound.",
  product: "A precise reveal turns the product silhouette into the centrepiece, with each material detail arriving in light.",
  cultural: "Patterns and motifs take inspiration from the occasion, treated with care and shaped into a contemporary visual narrative.",
};

function choose(items, key) {
  let hash = 0;
  for (let index = 0; index < key.length; index += 1) {
    hash = (hash * 31 + key.charCodeAt(index)) >>> 0;
  }
  return items[hash % items.length];
}

function createConcept(selections, generation) {
  const mood = MOOD_LANGUAGE[selections.mood];
  const palette = PALETTES.find((item) => item.value === selections.palette);
  const venue = VENUES.find((item) => item.value === selections.venue);
  const event = EVENT_TYPES.find((item) => item.value === selections.event);
  const title = choose(mood, `${selections.event}-${selections.venue}-${selections.mood}-${generation}`);
  return {
    title,
    palette,
    venue,
    description: `${title} is a bespoke ${event.label.toLowerCase()} projection concept for a ${venue.label.toLowerCase()}.`,
    direction: `${VENUE_DETAILS[selections.venue]} ${EVENT_ACTIONS[selections.event]} The visual palette brings together ${palette.tone}, shifting in response to the selected ${selections.mood} mood.`,
  };
}

export default function SecretStudioIdea({ onClose }) {
  const [selections, setSelections] = useState({
    event: EVENT_TYPES[0].value,
    venue: VENUES[0].value,
    mood: MOODS[0].value,
    palette: PALETTES[0].value,
  });
  const [generation, setGeneration] = useState(0);
  const concept = useMemo(() => createConcept(selections, generation), [generation, selections]);

  const updateSelection = (key) => (event) => {
    setSelections((current) => ({ ...current, [key]: event.target.value }));
  };

  return (
    <div className="ss-exp-layout ss-exp-idea">
      <section className="ss-exp-idea-form" aria-label="Concept preferences">
        <div className="ss-exp-control-kicker">CREATIVE BRIEF / 05</div>
        <h2>Start with a feeling.</h2>
        <p>Choose the ingredients. We’ll shape them into a direction for your next moment.</p>
        <label className="ss-exp-idea-field">
          <span>WHAT ARE WE CELEBRATING?</span>
          <select value={selections.event} onChange={updateSelection("event")}>
            {EVENT_TYPES.map((event) => <option key={event.value} value={event.value}>{event.label}</option>)}
          </select>
        </label>
        <label className="ss-exp-idea-field">
          <span>WHERE WILL IT HAPPEN?</span>
          <select value={selections.venue} onChange={updateSelection("venue")}>
            {VENUES.map((venue) => <option key={venue.value} value={venue.value}>{venue.label}</option>)}
          </select>
        </label>
        <label className="ss-exp-idea-field">
          <span>WHAT SHOULD IT FEEL LIKE?</span>
          <select value={selections.mood} onChange={updateSelection("mood")}>
            {MOODS.map((mood) => <option key={mood.value} value={mood.value}>{mood.label}</option>)}
          </select>
        </label>
        <label className="ss-exp-idea-field">
          <span>CHOOSE A COLOUR WORLD</span>
          <select value={selections.palette} onChange={updateSelection("palette")}>
            {PALETTES.map((palette) => <option key={palette.value} value={palette.value}>{palette.label}</option>)}
          </select>
        </label>
        <button type="button" className="ss-exp-control-button" onClick={() => setGeneration((current) => current + 1)}>
          GENERATE A NEW DIRECTION <span aria-hidden="true">↗</span>
        </button>
      </section>

      <section className="ss-exp-idea-preview" aria-live="polite">
        <div className="ss-exp-control-kicker">YOUR CREATIVE DIRECTION</div>
        <h2 className="ss-exp-concept-title">{concept.title}</h2>
        <p className="ss-exp-concept-description">{concept.description}</p>
        <div className="ss-exp-concept-direction">{concept.direction}</div>
        <div className="ss-exp-concept-colors" aria-label={`${concept.palette.label} palette`}>
          {concept.palette.colors.map((color) => (
            <span key={color} style={{ backgroundColor: color }} title={color} />
          ))}
        </div>
        <a
          className="ss-exp-idea-cta"
          href="#contact"
          onClick={() => onClose?.()}
        >
          LET’S CREATE SOMETHING EXTRAORDINARY <span aria-hidden="true">↗</span>
        </a>
      </section>
    </div>
  );
}
