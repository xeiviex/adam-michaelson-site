/* "The honest part" (Dennis Harrison via Adam, 2026-12-23): just before signing, a friend gets real about the scary and counter-intuitive parts of
   debt settlement, one at a time, each as "this is the reality", "this is why it matters" and "this is why it is still better for you".
   One tap per item: "Ok, got it". Not a legal disclosure; it never replaces the agreement or the consents. Shared copy for /fdr, /achieve1,
   /achieve/mobile, the original /achieve and the ChatGPT version. Owner: Claude. Credit recovery uses Adam's wording ("a year or two"). */
export const REALITY = {
  intro: (first) => `Before you sign, I want to get real with you, ${first}. This program works, but a few parts feel backwards, and a couple of them are scary. I would rather you hear them from me now than be surprised later. There are four. We will take them one at a time.`,
  cta: 'Ok, got it',
  ctaLast: 'Ok, got it',
  labels: { reality: 'The reality', why: 'Why it matters', better: 'Why it is still better' },
  closing: (first) => `That is the real picture, ${first}. It is hard for a while, and that is exactly why it works. I will be with you through all of it. Ready to sign?`,
  items: [
    { id: 'stop', title: 'You will stop paying your creditors',
      reality: 'Starting now, you stop sending payments to the cards and bills you enrolled. That money goes into your own dedicated account instead.',
      why: 'That balance is what gives us something to negotiate with. Creditors settle when there is real money on the table, and every settlement comes out of your account, after you approve it.',
      better: 'If you keep paying minimums, most of each payment goes to interest and the balance barely moves. Here, your money builds toward paying less than you owe.' },
    { id: 'calls', title: 'Collectors will probably call',
      reality: 'Expect calls, letters and texts. Enrolling does not make them stop on its own, and for a while they may get more persistent.',
      why: 'To a creditor, a stopped payment looks like a problem. That pressure is part of what makes them willing to settle.',
      better: 'It is noisy, but it has an end: each debt that settles goes quiet. Staying on minimums keeps the calls going for years. You never have to face them alone, so tell your specialist whenever it gets to be too much.' },
    { id: 'credit', title: 'Your credit score will drop',
      reality: 'Because payments stop, your score will fall, and it will stay low for a while.',
      why: 'That drop is a big part of why creditors accept a settlement instead of waiting.',
      better: 'It comes back up. For many people that takes a year or two once their accounts are resolved. Staying stuck in high-interest debt keeps it down with no end in sight.' },
    { id: 'sued', title: 'A creditor could sue you',
      reality: 'It is not the most common outcome, but it can happen. Enrolling does not stop a lawsuit by itself.',
      why: 'Some creditors escalate when payments stop.',
      better: 'If it happens, you will not face it alone. Legal assistance works with the creditor alongside us, and your specialist walks you through what to do. Going it alone, with no plan, is a lot riskier.' }
  ]
};
