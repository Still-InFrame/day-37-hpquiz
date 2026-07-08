// Maps a final score to a themed wizarding rank shown on the results card.

export interface Rank {
  title: string;
  blurb: string;
}

export function rankFor(score: number, total: number): Rank {
  const pct = total > 0 ? score / total : 0;

  if (pct >= 1) {
    return { title: "Order of Merlin, First Class", blurb: "Flawless. Dumbledore himself would be impressed." };
  }
  if (pct >= 0.8) {
    return { title: "Head Student", blurb: "Exceptional command of the wizarding world." };
  }
  if (pct >= 0.6) {
    return { title: "Prefect", blurb: "A capable and trusted student of magic." };
  }
  if (pct >= 0.4) {
    return { title: "Dedicated Student", blurb: "A solid showing — the library awaits." };
  }
  if (pct >= 0.2) {
    return { title: "First Year", blurb: "Fresh off the Hogwarts Express." };
  }
  return { title: "Squib", blurb: "Perhaps the Muggle world suits you... for now." };
}
