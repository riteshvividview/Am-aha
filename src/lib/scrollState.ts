/** Mutable scroll progress shared between GSAP (DOM) and the R3F render loop without React re-renders. */
export const scrollState = {
  /** 0 → 1 across the pinned Matka story */
  matka: 0,
  /** 0 → 1 hero entrance (turn-in of the pot + camera settle), tweened by GSAP after the loader */
  intro: 0,
  /** pointer in normalised device coords, eased in the scene */
  pointer: { x: 0, y: 0 },
};
