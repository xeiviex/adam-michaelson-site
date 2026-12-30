/* The shared core, one entry point. Built off to the side (2026-12-23): no live surface imports this yet; surfaces switch one at a time after full run-throughs.
   Steps and order, message meaning, and the knowledge base: persona-neutral. Voice, rendering and context live in each surface's own thin layer. */
export * from './steps.js?v=fdrtest20';
export * from './meaning.js?v=fdrtest20';
export * as knowledge from './knowledge.js?v=fdrtest20';
export * from './human.js?v=fdrtest20';
