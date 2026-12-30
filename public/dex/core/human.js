/* CORE: human hand-off ("Human in the loop"). Persona-neutral rules, states and wording that every surface shares.
   Surfaces render it their own way (web chat and call sheet today; phone mock and the ChatGPT version later).
   The person is SIMULATED in this prototype: in a real product it is an actual specialist, so the label below must stay true there too.
   Rules (Adam, 2026-12-23; spec 13A):
   - A person is brought in the moment someone asks, by typing or by voice. Never argued with, never delayed.
   - The AI is always labeled as an AI assistant, and the person is just as clearly labeled as a person, in every state.
   - The person arrives with the context (step, plan, what was said), so nobody repeats themselves.
   - Control always returns: the person hands back, the AI recaps what was agreed, and the journey resumes at the exact step left.
   - Never legal advice, and no promises about outcomes. The crisis helpline behaviour is separate and unchanged. */
export const HUMAN = {
  persona: { name: 'Dana', role: 'Debt specialist', initial: 'D' },
  label: 'Person',
  labelEs: 'Persona',
  states: ['ai', 'requested', 'connecting', 'person', 'handback', 'ai'],
  channels: ['chat', 'call'],
  ui: {
    connectingChat: 'Connecting you to a person…',
    connectingCall: 'Calling a specialist…',
    joined: (p) => `${p.name} joined the conversation`,
    backWithAi: 'Back with Liv, your AI assistant',
    bar: (p) => p.name,
    backButton: 'Hand back to Liv',
    placeholder: (p) => `Message ${p.name}…`,
    note: 'You are talking with a person. In this prototype the conversation is simulated.',
    callEnd: 'End call and go back to Liv',
  },
  /* What the person sees before they type: the AI's own words as it passes control. */
  aiHandsOff: (first, where, channel) => [
    `Of course, ${first}. I'm bringing in a person${channel === 'call' ? ' by phone' : ''}.`,
    `I'm passing along where we are (${where}) and what you've told me, so you won't have to repeat anything.`,
  ],
  hello: (p, c) => `Hi ${c.first}, I'm ${p.name}, a ${p.role.toLowerCase()}. You're talking with a real person now, not Liv. I can see you're at ${c.where}${c.plan ? ` and that your plan is ${c.plan}` : ''}, so I'm caught up. What's on your mind?`,
  /* Scripted lines for the auto-play moment (one believable worry during the honest part). */
  script: {
    chat: [
      { you: 'The credit part really worries me. Is it only a year or two, or could it be longer?',
        person: 'That is a fair thing to worry about, and I would rather be straight with you. Your score will drop, because payments stop. For many people it recovers in a year or two once their accounts are resolved. It varies, and I cannot promise a number.' },
      { you: 'Ok. And if I get overwhelmed, I can call someone?',
        person: 'Yes. You will always have a specialist to reach, and you can ask for a person here any time. Nothing about talking to me changes your plan or commits you to anything.' },
    ],
    call: [
      { person: 'Hi, this is Dana. I have your notes in front of me, so you do not have to repeat anything. You were looking at the credit part of the plan, right?' },
      { you: 'Yes. I just want to be sure it is not going to hurt me for years.' },
      { person: 'Totally fair. Your score will drop for a while, and for many people it recovers in a year or two once accounts are resolved. I cannot promise a number, but you will not be doing this alone.' },
      { you: 'Ok, that helps. I am ready to keep going.' },
      { person: 'Great. I am handing you back to Liv now. She has our notes and will pick up exactly where you left off.' },
    ],
  },
  /* Replies for people who actually type while the simulated person is on. Keyword matched; always honest, never a promise. */
  topics: [
    { id: 'credit', re: /credit|score|fico|report|cr[eé]dito|puntaje|puntuaci[oó]n/i, label: 'your credit score and how it recovers',
      reply: 'Your score will drop because payments stop, and for many people it recovers in a year or two once their accounts are resolved. It varies, and I cannot promise a number.' },
    { id: 'calls', re: /collect|call(s|ed)?\b|harass|letters?|texts?|cobrador|cobranza|llamadas?|acoso|cartas?/i, label: 'collector calls',
      reply: 'Expect some calls and letters, and for a while they can get more persistent. Each debt that settles goes quiet. Tell your specialist when it gets to be too much.' },
    { id: 'sued', re: /sue|lawsuit|legal|court|demanda|demandar|tribunal|corte/i, label: 'the chance of a lawsuit',
      reply: 'It is not the most common outcome, but it can happen. If it does you will not face it alone: legal assistance works with the creditor alongside the team.' },
    { id: 'cost', re: /fee|cost|price|afford|deposit|monthly|payment|total|cuota|costo|precio|pagar|dep[oó]sito|mensual|pago/i, label: 'cost and the monthly deposit',
      reply: 'The deposit in your plan already includes fees, and nothing is charged until a settlement is approved by you. If the number feels tight, say so and we can look at the term together.' },
    { id: 'time', re: /how long|months|years|timeline|when|cu[aá]nto tiempo|meses|a[nñ]os|cu[aá]ndo|plazo/i, label: 'how long the plan takes',
      reply: 'Plans typically run two to four years, and first settlements often come within the first few months. It depends on your deposits and balances.' },
    { id: 'loan', re: /loan|consolidat|bankrupt|pr[eé]stamo|consolidaci[oó]n|bancarrota|quiebra/i, label: 'other options like a loan',
      reply: 'Happy to talk it through. A loan swaps one debt for another, while this aims to settle for less than you owe. Which fits better depends on your numbers, and it is your call.' },
  ],
  fallback: 'Thanks for telling me that. I hear you. Tell me a bit more, and if you would like to keep going with your enrollment, you can hand back to Liv whenever you are ready. I am one tap away.',
  nudge: 'Whenever you are ready, tap “Hand back to Liv” and she will pick up exactly where we left off. I am still here if you want me.',
  handbackLine: 'I am handing you back to Liv now. She has everything we covered and will pick up right where you left off. I am a tap away whenever you want me.',
  recap: (c, topics) => [
    `I'm back, ${c.first}. Dana's notes: ${topics.length ? 'you wanted to talk through ' + topics.join(' and ') : 'you wanted to talk it through with a person'}, and that is handled. Nothing about your plan changed.`,
    `We are picking up at <b>${c.where}</b>${c.plan ? `, with your plan at ${c.plan}` : ''}. Whenever you are ready.`,
  ],
  /* Matches a typed request for a person. Honoured at once. */
  ask: /(talk|speak|chat|connect|transfer)\s+(to|with|me to)\s+(a |an |some )?(real |live )?(person|human|agent|someone|representative|consultant|specialist)|real person|live person|human being|\bhuman\b.*\b(please|now)\b|\b(agent|representative)\b|(quiero|necesito|puedo|podr[ií]a|me gustar[ií]a|favor de|por favor)[^.?!]{0,30}(hablar|comunicar|conectar|pasar)[^.?!]{0,20}(persona|humano|agente|alguien|especialista|representante|asesor)|(persona|humano)\s+(real|de verdad)|\b(un|una)\s+(agente|representante|especialista|asesor|asesora)\b|hablar con (una |un )?(persona|humano)/i,
};
export const humanTopics = (text) => HUMAN.topics.filter((t) => t.re.test(text));
export const humanReply = (text) => { const t = humanTopics(text)[0]; return t ? t.reply : HUMAN.fallback; };

/* The only place the word Person / Persona appears in a texting surface: the persistent header (R-043 v2, Adam 2026-12-23). */
export const personLabel = () => (typeof document !== 'undefined' && (document.body?.dataset.lang === 'es' || document.documentElement.lang === 'es') ? HUMAN.labelEs : HUMAN.label);
