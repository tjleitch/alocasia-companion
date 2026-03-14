import { useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "alocasia-companion-state-v1";

const initialCharacter = {
  name: "Alocasia",
  classLine: "Hybrid Druid / Seeker",
  race: "Elf",
  role: "Controller",
  level: 1,
  stats: {
    hpMax: 24,
    hpCurrent: 24,
    tempHp: 0,
    bloodied: 12,
    surgesMax: 8,
    surgesCurrent: 8,
    surgeValue: 6,
    ac: 15,
    fort: 11,
    ref: 15,
    will: 14,
    initiative: 3,
    speed: 7,
    actionPointAvailable: true,
    secondWindAvailable: true,
    deathSaves: 0
  },
  form: "humanoid",
  conditions: [],
  itemPowersUsed: [],
  powers: [
    {
      id: "wild-shape",
      name: "Wild Shape",
      usage: "at-will",
      category: "feature",
      actionType: "Minor",
      range: "Personal",
      formRequirement: "either",
      keywords: ["Polymorph", "Primal"],
      target: "",
      trigger: "",
      attack: "",
      hit: "",
      effect:
        "Change from humanoid form to beast form or vice versa. When you change from beast form back to humanoid form, you shift 1 square. Your beast form is your size, resembles a natural beast or fey beast, and normally doesn't change your game statistics.",
      special:
        "While in beast form, you cannot use attack, utility, or feat powers that lack the Beast Form keyword, though you can sustain them. Usable once per round.",
      trackUsage: false
    },
    {
      id: "savage-rend",
      name: "Savage Rend",
      usage: "at-will",
      category: "attack",
      actionType: "Standard",
      range: "Melee touch",
      formRequirement: "beast",
      keywords: ["Beast Form", "Implement", "Primal"],
      target: "One creature",
      trigger: "",
      attack: "Wisdom vs. Reflex",
      hit: "1d8 + Wisdom modifier damage, and slide the target 1 square.",
      effect: "",
      special: "Can be used as a melee basic attack.",
      trackUsage: false,
      basicAttack: "melee"
    },
    {
      id: "grappling-spirits",
      name: "Grappling Spirits",
      usage: "at-will",
      category: "attack",
      actionType: "Standard",
      range: "Ranged weapon (greatbow)",
      formRequirement: "humanoid",
      keywords: ["Primal", "Weapon"],
      target: "One creature",
      trigger: "",
      attack: "Wisdom vs. AC",
      hit: "1[W] + Wisdom modifier damage, and the target is slowed and cannot shift until the end of its next turn.",
      effect:
        "",
      special: "Can be used as a ranged basic attack.",
      trackUsage: false,
      basicAttack: "ranged"
    },
    {
      id: "elven-accuracy",
      name: "Elven Accuracy",
      usage: "encounter",
      category: "feature",
      actionType: "Free",
      range: "Personal",
      formRequirement: "either",
      keywords: ["Racial"],
      target: "",
      trigger: "",
      attack: "",
      hit: "",
      effect: "Reroll an attack roll. Use the second roll, even if it is lower.",
      special: "",
      trackUsage: true
    },
    {
      id: "inevitable-shot",
      name: "Inevitable Shot (Hybrid)",
      usage: "encounter",
      category: "feature",
      actionType: "Free",
      range: "Personal",
      formRequirement: "either",
      keywords: ["Primal", "Hybrid"],
      target: "",
      trigger: "You miss a creature with a ranged attack.",
      attack: "",
      hit: "",
      effect:
        "Make a ranged basic attack against an enemy within 5 squares of the creature you missed, using a square in that creature’s space as the attack’s origin square.",
      special:
        "Regain the use of this power when you spend an action point. Stored as Emma’s hybrid version.",
      trackUsage: true
    },
    {
      id: "spider-spirits",
      name: "Spider Spirits",
      usage: "encounter",
      category: "attack",
      actionType: "Standard",
      range: "Ranged weapon (greatbow)",
      formRequirement: "humanoid",
      keywords: ["Poison", "Primal", "Weapon"],
      target: "One creature",
      trigger: "",
      attack: "Wisdom vs. AC",
      hit: "1[W] + 1d8 + Wisdom modifier poison damage, and the target is slowed and takes a -2 penalty to all defenses until the end of your next turn.",
      effect:
        "",
      special: "",
      trackUsage: true
    },
    {
      id: "encaging-spirits",
      name: "Encaging Spirits (Hybrid)",
      usage: "daily",
      category: "feature",
      actionType: "Minor",
      range: "Close burst 1",
      formRequirement: "either",
      keywords: ["Primal", "Hybrid"],
      target: "Each enemy in burst",
      trigger: "",
      attack: "",
      hit: "",
      effect:
        "Push each target 1 square, and each target is slowed until the end of your next turn.",
      special:
        "Stored as Emma’s hybrid version. Hybrid seeker bond use is treated here as daily tracking.",
      trackUsage: true
    },
    {
      id: "summon-pack-wolf",
      name: "Summon Pack Wolf",
      usage: "daily",
      category: "attack",
      actionType: "Standard",
      range: "Ranged 5",
      formRequirement: "humanoid",
      keywords: ["Implement", "Primal", "Summoning"],
      target: "",
      trigger: "",
      attack: "",
      hit: "",
      effect:
        "Summon a Medium wolf in an unoccupied square within range. The wolf has speed 6. On the turn you summon it, you give its command as part of using this power. It has maximum health equal to half your maximum, and defenses equal to your defenses. As a standard action, you can command it to attack. As aminor action, you can command it to crawl, escape, open or close a door or container, pick up or drop an item, run, stand up, shift, squeeze, or walk.",
      special:
        "Wolf command: Standard Action, Melee 1, one creature, Wisdom vs. Reflex, 1d6 + Wisdom modifier damage; if the wolf has combat advantage, the target is knocked prone. Instinctive effect: if not commanded, it attacks an adjacent prone creature; otherwise an adjacent enemy; otherwise it moves adjacent to an enemy.",
      trackUsage: true
    }
  ]
};

const defaultConditions = [
  "Bloodied",
  "Marked",
  "Slowed",
  "Immobilized",
  "Dazed",
  "Stunned",
  "Weakened",
  "Prone",
  "Ongoing Damage",
  "Restrained"
];

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialCharacter;
    return JSON.parse(raw);
  } catch {
    return initialCharacter;
  }
}

function usageLabel(usage) {
  if (usage === "at-will") return "At-Will";
  if (usage === "encounter") return "Encounter";
  if (usage === "daily") return "Daily";
  return usage;
}

function formLabel(form) {
  if (form === "either") return "Any Form";
  if (form === "beast") return "Beast Form";
  return "Humanoid Form";
}

function matchesForm(power, currentForm) {
  if (power.formRequirement === "either") return true;
  return power.formRequirement === currentForm;
}

function App() {
  const [character, setCharacter] = useState(loadState);
  const [expandedPowerId, setExpandedPowerId] = useState(null);
  const [showUnavailableForForm, setShowUnavailableForForm] = useState(false);
  const [showUsedPowers, setShowUsedPowers] = useState(true);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(character));
  }, [character]);

  const availableNow = useMemo(() => {
    return character.powers.filter((power) => {
      const correctForm = matchesForm(power, character.form);
      const available = !power.trackUsage || !power.used;
      return correctForm && available;
    });
  }, [character]);

  const visiblePowers = useMemo(() => {
    return character.powers.filter((power) => {
      const correctForm = matchesForm(power, character.form);
      const available = !power.trackUsage || !power.used;

      if (!showUnavailableForForm && !correctForm) return false;
      if (!showUsedPowers && !available) return false;
      return true;
    });
  }, [character, showUnavailableForForm, showUsedPowers]);

  const grouped = useMemo(() => {
    const groups = {
      "Available Now": availableNow,
      "At-Will": [],
      Encounter: [],
      Daily: [],
      Features: []
    };

    for (const power of visiblePowers) {
      if (power.usage === "at-will" && power.category === "attack") {
        groups["At-Will"].push(power);
      } else if (power.usage === "encounter") {
        groups["Encounter"].push(power);
      } else if (power.usage === "daily") {
        groups["Daily"].push(power);
      } else {
        groups["Features"].push(power);
      }
    }

    return groups;
  }, [availableNow, visiblePowers]);

  function updateStats(updater) {
    setCharacter((prev) => ({
      ...prev,
      stats: updater(prev.stats)
    }));
  }

  function toggleForm() {
    setCharacter((prev) => ({
      ...prev,
      form: prev.form === "humanoid" ? "beast" : "humanoid"
    }));
  }

  function togglePowerUsed(powerId) {
    setCharacter((prev) => ({
      ...prev,
      powers: prev.powers.map((power) =>
        power.id === powerId ? { ...power, used: !power.used } : power
      )
    }));
  }

  function shortRest() {
    setCharacter((prev) => ({
      ...prev,
      powers: prev.powers.map((power) =>
        power.usage === "encounter" ? { ...power, used: false } : power
      ),
      stats: {
        ...prev.stats,
        secondWindAvailable: true
      }
    }));
  }

  function extendedRest() {
    setCharacter((prev) => ({
      ...prev,
      form: "humanoid",
      conditions: [],
      itemPowersUsed: [],
      powers: prev.powers.map((power) => ({ ...power, used: false })),
      stats: {
        ...prev.stats,
        hpCurrent: prev.stats.hpMax,
        tempHp: 0,
        surgesCurrent: prev.stats.surgesMax,
        actionPointAvailable: true,
        secondWindAvailable: true,
        deathSaves: 0
      }
    }));
  }

  function resetAll() {
    if (!window.confirm("Reset everything back to the starting state?")) return;
    setCharacter(initialCharacter);
  }

  function toggleCondition(condition) {
    setCharacter((prev) => {
      const exists = prev.conditions.includes(condition);
      return {
        ...prev,
        conditions: exists
          ? prev.conditions.filter((c) => c !== condition)
          : [...prev.conditions, condition]
      };
    });
  }

  function useActionPoint() {
    setCharacter((prev) => ({
      ...prev,
      stats: {
        ...prev.stats,
        actionPointAvailable: false
      },
      powers: prev.powers.map((power) =>
        power.id === "inevitable-shot" ? { ...power, used: false } : power
      )
    }));
  }

  return (
    <div className="app-shell">
      <header className="top-header">
        <div>
          <h1>{character.name}</h1>
          <p>
            {character.race} • {character.classLine} • Level {character.level}
          </p>
        </div>
        <button className="secondary-button" onClick={resetAll}>
          Reset App
        </button>
      </header>

      <section className="panel hero-panel">
        <div className="hero-row">
          <div>
            <div className="section-label">Current Form</div>
            <div className="big-form">
              {character.form === "humanoid" ? "Humanoid" : "Beast"}
            </div>
          </div>
          <button className="primary-button" onClick={toggleForm}>
            Use Wild Shape
          </button>
        </div>
        <p className="helper-text">
          Beast form hides powers that cannot be used in beast form unless you
          choose to show them.
        </p>
      </section>

      <section className="panel">
        <div className="section-title">Resources</div>
        <div className="stat-grid">
          <ResourceBox
            label="HP"
            value={`${character.stats.hpCurrent} / ${character.stats.hpMax}`}
            onMinus={() =>
              updateStats((s) => ({
                ...s,
                hpCurrent: Math.max(0, s.hpCurrent - 1)
              }))
            }
            onPlus={() =>
              updateStats((s) => ({
                ...s,
                hpCurrent: Math.min(s.hpMax, s.hpCurrent + 1)
              }))
            }
          />
          <ResourceBox
            label="Temp HP"
            value={character.stats.tempHp}
            onMinus={() =>
              updateStats((s) => ({
                ...s,
                tempHp: Math.max(0, s.tempHp - 1)
              }))
            }
            onPlus={() =>
              updateStats((s) => ({
                ...s,
                tempHp: s.tempHp + 1
              }))
            }
          />
          <ResourceBox
            label="Surges"
            value={`${character.stats.surgesCurrent} / ${character.stats.surgesMax}`}
            onMinus={() =>
              updateStats((s) => ({
                ...s,
                surgesCurrent: Math.max(0, s.surgesCurrent - 1)
              }))
            }
            onPlus={() =>
              updateStats((s) => ({
                ...s,
                surgesCurrent: Math.min(s.surgesMax, s.surgesCurrent + 1)
              }))
            }
          />
          <ResourceBox
            label="Death Saves"
            value={character.stats.deathSaves}
            onMinus={() =>
              updateStats((s) => ({
                ...s,
                deathSaves: Math.max(0, s.deathSaves - 1)
              }))
            }
            onPlus={() =>
              updateStats((s) => ({
                ...s,
                deathSaves: Math.min(3, s.deathSaves + 1)
              }))
            }
          />
        </div>

        <div className="pill-row">
          <TogglePill
            active={character.stats.actionPointAvailable}
            onClick={useActionPoint}
            activeText="Action Point Ready"
            inactiveText="Action Point Spent"
          />
          <TogglePill
            active={character.stats.secondWindAvailable}
            onClick={() =>
              updateStats((s) => ({
                ...s,
                secondWindAvailable: !s.secondWindAvailable
              }))
            }
            activeText="Second Wind Ready"
            inactiveText="Second Wind Spent"
          />
          <InfoPill text={`Bloodied ${character.stats.bloodied}`} />
          <InfoPill text={`Surge Value ${character.stats.surgeValue}`} />
          <InfoPill text={`AC ${character.stats.ac}`} />
          <InfoPill text={`Fort ${character.stats.fort}`} />
          <InfoPill text={`Ref ${character.stats.ref}`} />
          <InfoPill text={`Will ${character.stats.will}`} />
          <InfoPill text={`Init +${character.stats.initiative}`} />
          <InfoPill text={`Speed ${character.stats.speed}`} />
        </div>
      </section>

      <section className="panel">
        <div className="section-title">Conditions</div>
        <div className="pill-row">
          {defaultConditions.map((condition) => (
            <button
              key={condition}
              className={`condition-pill ${
                character.conditions.includes(condition) ? "active" : ""
              }`}
              onClick={() => toggleCondition(condition)}
            >
              {condition}
            </button>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="section-title">Rest & Display</div>
        <div className="button-row">
          <button className="primary-button" onClick={shortRest}>
            Short Rest
          </button>
          <button className="primary-button" onClick={extendedRest}>
            Extended Rest
          </button>
          <button
            className="secondary-button"
            onClick={() => setShowUnavailableForForm((v) => !v)}
          >
            {showUnavailableForForm
              ? "Hide Wrong-Form Powers"
              : "Show Wrong-Form Powers"}
          </button>
          <button
            className="secondary-button"
            onClick={() => setShowUsedPowers((v) => !v)}
          >
            {showUsedPowers ? "Hide Used Powers" : "Show Used Powers"}
          </button>
        </div>
      </section>

      {Object.entries(grouped).map(([groupName, powers]) => {
        if (!powers.length) return null;
        return (
          <section className="panel" key={groupName}>
            <div className="section-title">{groupName}</div>
            <div className="power-list">
              {powers.map((power) => (
                <PowerCard
                  key={power.id}
                  power={power}
                  expanded={expandedPowerId === power.id}
                  onExpand={() =>
                    setExpandedPowerId((prev) =>
                      prev === power.id ? null : power.id
                    )
                  }
                  onToggleUsed={
                    power.trackUsage ? () => togglePowerUsed(power.id) : null
                  }
                  currentForm={character.form}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function ResourceBox({ label, value, onMinus, onPlus }) {
  return (
    <div className="resource-box">
      <div className="resource-label">{label}</div>
      <div className="resource-value">{value}</div>
      <div className="resource-buttons">
        <button onClick={onMinus}>−</button>
        <button onClick={onPlus}>+</button>
      </div>
    </div>
  );
}

function TogglePill({ active, onClick, activeText, inactiveText }) {
  return (
    <button className={`toggle-pill ${active ? "active" : ""}`} onClick={onClick}>
      {active ? activeText : inactiveText}
    </button>
  );
}

function InfoPill({ text }) {
  return <div className="info-pill">{text}</div>;
}

function PowerCard({ power, expanded, onExpand, onToggleUsed, currentForm }) {
  const correctForm = matchesForm(power, currentForm);
  const available = !power.trackUsage || !power.used;

  return (
    <div
      className={`power-card usage-${power.usage} ${
        !correctForm ? "wrong-form" : ""
      } ${!available ? "used" : ""}`}
    >
      <button className="power-header" onClick={onExpand}>
        <div>
          <div className="power-name">{power.name}</div>
          <div className="power-meta">
            {usageLabel(power.usage)} • {power.actionType} • {formLabel(power.formRequirement)}
          </div>
        </div>
        <div className="power-status">
          {!correctForm && <span className="status-tag muted">Wrong Form</span>}
          {!available && <span className="status-tag spent">Spent</span>}
          {available && correctForm && <span className="status-tag ready">Ready</span>}
        </div>
      </button>

      {expanded && (
        <div className="power-body">
          {!!power.keywords?.length && (
            <DetailRow label="Keywords" value={power.keywords.join(", ")} />
          )}
          {power.target && <DetailRow label="Target" value={power.target} />}
          {power.trigger && <DetailRow label="Trigger" value={power.trigger} />}
          {power.range && <DetailRow label="Range" value={power.range} />}
          {power.attack && <DetailRow label="Attack" value={power.attack} />}
          {power.hit && <DetailRow label="Hit" value={power.hit} />}
          {power.effect && <DetailRow label="Effect" value={power.effect} />}
          {power.special && <DetailRow label="Special" value={power.special} />}

          {onToggleUsed && (
            <button className="primary-button power-action" onClick={onToggleUsed}>
              {power.used ? "Mark Available" : "Mark Used"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function DetailRow({ label, value }) {
  return (
    <div className="detail-row">
      <span className="detail-label">{label}:</span> {value}
    </div>
  );
}

export default App;