/* Style recipe for generated custom mountains. PROVISIONAL: written from looking at the 20 delivered heroes.
   Replace with ChatGPT's recipe (Issue #2, R-041) when it arrives. Owner of the recipe: ChatGPT. Wiring: Claude. */
export const STYLE_VERSION = 'provisional-1';
export const paintPrompt = (m) => `Repaint the mountain in the reference photo as a soft, polished digital illustration for a financial-wellness app hero banner.
Subject: ${m.name}${m.region ? ', ' + m.region : ''}${m.country ? ', ' + m.country : ''}. Keep the real shape, ridges, glaciers and snow lines of this mountain as seen in the photo; do not invent a different peak.
Style: painterly but clean, gentle gradients, readable rock and snow detail, warm sunlit highlights on one side and cool blue shadows on the other, calm and aspirational. A smooth pale blue sky that lightens toward the horizon, no clouds covering the summit.
Composition: wide panoramic framing with the summit in the upper middle third and clear sky above it, the full mountain visible, foothills along the bottom. The bottom edge fades softly into a pale mist so the image blends into a light page background. A few tiny, simple conifers or low vegetation only if natural for this mountain.
Strict rules: no text, no letters, no logos, no watermarks, no people, no buildings, no signs, no trails or lines drawn on the mountain, no frame or border.`;
