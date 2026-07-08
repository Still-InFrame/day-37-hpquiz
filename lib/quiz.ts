// Quiz engine: pure question generation from the baked JSON snapshots.
// No React here. Uses Math.random(), so quizzes are always built in the
// browser (on user action), never during SSR — avoids hydration mismatches.

import charactersData from "@/data/characters.json";
import spellsData from "@/data/spells.json";

export type Category = "spells" | "characters" | "mixed";

type QuestionType =
  | "spellEffect"
  | "spellName"
  | "portraitName"
  | "charHouse"
  | "charPatronus"
  | "charWand"
  | "charWandCore"
  | "charAncestry"
  | "charNickname"
  | "charActor";

export interface Question {
  id: string;
  category: "spells" | "characters";
  type: QuestionType;
  prompt: string;
  imageUrl?: string;
  options: string[];
  answer: string;
}

interface Spell {
  id: string;
  name: string;
  description: string;
}

interface Character {
  id: string;
  name: string;
  house: string;
  image: string;
  patronus: string;
  actor: string;
  wand: { wood: string; core: string };
  ancestry: string;
  species: string;
  alternateNames: string[];
}

const spells = spellsData as Spell[];
const characters = charactersData as Character[];

const HOUSES = ["Gryffindor", "Slytherin", "Ravenclaw", "Hufflepuff"];

// The dataset only contains 3 distinct wand cores, so we seed extra canonical
// wandlore cores as plausible distractors to always fill 4 options.
const EXTRA_WAND_CORES = ["veela hair", "thestral tail hair", "troll whisker", "kelpie hair"];

// A candidate pairs a question with the source entity it came from, so the
// selector can keep at most one question per entity for maximum variety.
interface Candidate {
  q: Question;
  group: string;
}

function shuffle<T>(arr: readonly T[]): T[] {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Up to `n` unique wrong values drawn from the same field domain.
function pickDistractors(pool: readonly string[], correct: string, n: number): string[] {
  const unique = [...new Set(pool)].filter((v) => v && v !== correct);
  return shuffle(unique).slice(0, n);
}

function buildOptions(correct: string, distractors: string[]): string[] {
  return shuffle([correct, ...distractors]);
}

function pickOne<T>(arr: readonly T[]): T {
  return shuffle(arr)[0];
}

function spellCandidates(): Candidate[] {
  const names = spells.map((s) => s.name);
  const descriptions = spells.map((s) => s.description);
  const out: Candidate[] = [];

  for (const s of spells) {
    const effectDistractors = pickDistractors(descriptions, s.description, 3);
    if (effectDistractors.length === 3) {
      out.push({
        group: s.id,
        q: {
          id: `spell-effect-${s.id}`,
          category: "spells",
          type: "spellEffect",
          prompt: `What does the spell “${s.name}” do?`,
          options: buildOptions(s.description, effectDistractors),
          answer: s.description,
        },
      });
    }

    const nameDistractors = pickDistractors(names, s.name, 3);
    if (nameDistractors.length === 3) {
      out.push({
        group: s.id,
        q: {
          id: `spell-name-${s.id}`,
          category: "spells",
          type: "spellName",
          prompt: `Which incantation has this effect: “${s.description}”?`,
          options: buildOptions(s.name, nameDistractors),
          answer: s.name,
        },
      });
    }
  }
  return out;
}

function characterCandidates(): Candidate[] {
  const names = characters.map((c) => c.name);
  const patronuses = characters.map((c) => c.patronus);
  const woods = characters.map((c) => c.wand.wood);
  const cores = [...characters.map((c) => c.wand.core), ...EXTRA_WAND_CORES];
  const ancestries = characters.map((c) => c.ancestry);
  const actors = characters.map((c) => c.actor);
  const out: Candidate[] = [];

  for (const c of characters) {
    const nameDistractors = pickDistractors(names, c.name, 3);
    if (nameDistractors.length === 3) {
      out.push({
        group: c.id,
        q: {
          id: `portrait-${c.id}`,
          category: "characters",
          type: "portraitName",
          prompt: "Which witch or wizard is this?",
          imageUrl: c.image,
          options: buildOptions(c.name, nameDistractors),
          answer: c.name,
        },
      });
    }

    if (c.house) {
      out.push({
        group: c.id,
        q: {
          id: `house-${c.id}`,
          category: "characters",
          type: "charHouse",
          prompt: `Which Hogwarts house does ${c.name} belong to?`,
          options: buildOptions(c.house, pickDistractors(HOUSES, c.house, 3)),
          answer: c.house,
        },
      });
    }

    if (c.patronus) {
      const distractors = pickDistractors(patronuses, c.patronus, 3);
      if (distractors.length === 3) {
        out.push({
          group: c.id,
          q: {
            id: `patronus-${c.id}`,
            category: "characters",
            type: "charPatronus",
            prompt: `What form does ${c.name}'s Patronus take?`,
            options: buildOptions(c.patronus, distractors),
            answer: c.patronus,
          },
        });
      }
    }

    if (c.wand.wood) {
      const distractors = pickDistractors(woods, c.wand.wood, 3);
      if (distractors.length === 3) {
        out.push({
          group: c.id,
          q: {
            id: `wand-${c.id}`,
            category: "characters",
            type: "charWand",
            prompt: `What wood is ${c.name}'s wand made from?`,
            options: buildOptions(c.wand.wood, distractors),
            answer: c.wand.wood,
          },
        });
      }
    }

    if (c.wand.core) {
      const distractors = pickDistractors(cores, c.wand.core, 3);
      if (distractors.length === 3) {
        out.push({
          group: c.id,
          q: {
            id: `core-${c.id}`,
            category: "characters",
            type: "charWandCore",
            prompt: `What is the core of ${c.name}'s wand?`,
            options: buildOptions(c.wand.core, distractors),
            answer: c.wand.core,
          },
        });
      }
    }

    if (c.ancestry) {
      const distractors = pickDistractors(ancestries, c.ancestry, 3);
      if (distractors.length === 3) {
        out.push({
          group: c.id,
          q: {
            id: `ancestry-${c.id}`,
            category: "characters",
            type: "charAncestry",
            prompt: `What is ${c.name}'s blood status?`,
            options: buildOptions(c.ancestry, distractors),
            answer: c.ancestry,
          },
        });
      }
    }

    if (c.alternateNames.length > 0) {
      const correct = pickOne(c.alternateNames);
      // Distractors must come from OTHER characters, so a different nickname of
      // this same character can never appear as a (also-correct) wrong option.
      const othersNicknames = characters
        .filter((o) => o.id !== c.id)
        .flatMap((o) => o.alternateNames);
      const distractors = pickDistractors(othersNicknames, correct, 3);
      if (distractors.length === 3) {
        out.push({
          group: c.id,
          q: {
            id: `nickname-${c.id}`,
            category: "characters",
            type: "charNickname",
            prompt: `Which of these is an alias or nickname for ${c.name}?`,
            options: buildOptions(correct, distractors),
            answer: correct,
          },
        });
      }
    }

    const actorDistractors = pickDistractors(actors, c.actor, 3);
    if (c.actor && actorDistractors.length === 3) {
      out.push({
        group: c.id,
        q: {
          id: `actor-${c.id}`,
          category: "characters",
          type: "charActor",
          prompt: `Which actor played ${c.name} in the films?`,
          options: buildOptions(c.actor, actorDistractors),
          answer: c.actor,
        },
      });
    }
  }
  return out;
}

// Pick `count` questions, preferring at most one per source entity for variety.
// Falls back to allowing multiple-per-entity only if the pool is too small.
function select(candidates: Candidate[], count: number): Question[] {
  const shuffled = shuffle(candidates);
  const usedGroups = new Set<string>();
  const usedIds = new Set<string>();
  const chosen: Question[] = [];

  for (const c of shuffled) {
    if (usedGroups.has(c.group)) continue;
    usedGroups.add(c.group);
    usedIds.add(c.q.id);
    chosen.push(c.q);
    if (chosen.length === count) return chosen;
  }
  for (const c of shuffled) {
    if (usedIds.has(c.q.id)) continue;
    usedIds.add(c.q.id);
    chosen.push(c.q);
    if (chosen.length === count) break;
  }
  return chosen;
}

export function buildQuiz(category: Category, count = 10): Question[] {
  if (category === "spells") return select(spellCandidates(), count);
  if (category === "characters") return select(characterCandidates(), count);

  const half = Math.ceil(count / 2);
  const spellQs = select(spellCandidates(), half);
  const charQs = select(characterCandidates(), count - half);
  return shuffle([...spellQs, ...charQs]);
}
