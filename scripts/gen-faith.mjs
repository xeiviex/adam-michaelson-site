// Builds /me/faith/ (the concentric circles) and one detail page per circle.
// Run: node scripts/gen-faith.mjs
// The wording of each detail page is Adam's "Concentric Circles" document, kept as he wrote it.
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
const ROOT = new URL('../public/me/faith', import.meta.url).pathname;

// Innermost first. body: a string is a paragraph; { p, refs } is a paragraph with references in the margin beside it
// refs is { secular, other, bible, lds }, each a list of [label, link]. They always print in that order:
// the secular ones, then the non-Christian one, then the Bible one, with the Latter-day Saint one last.
// (scripture and general conference links go to churchofjesuschrist.org); { lead, items } is a labeled list.
const SCR = 'https://www.churchofjesuschrist.org/study/scriptures/';
const GC = 'https://www.churchofjesuschrist.org/study/general-conference/';
const C = [
  { slug: 'core', bg: 'sky', pos: '50% 46%', kicker: 'My core', title: 'Goodness and light', hook: 'Step inside', alt: 'A nebula in deep space with one large bright star among many small ones',
    line: 'I believe there’s a force of goodness and light in the universe, and that it overcomes the darkness.',
    body: [
      { p: 'There is a force of goodness and light that transcends (and brings meaning to) the universe. There is also a force of darkness that exists opposite to the light. The force of goodness and light overcomes the force of evil and darkness.',
        refs: {
          secular: [['Leonardo da Vinci, Notebooks: “Darkness is absence of light.”', 'https://sacred-texts.com/aor/dv/0123.htm'],
            ['Plato, Republic, Book VI: the sun as “the child of the good”', 'https://classics.mit.edu/Plato/republic.7.vi.html'],
            ['Niels Bohr, physicist: “Opposites are complementary” (Contraria sunt complementa)', 'https://nbarchive.ku.dk/outreach/bohr-quotations/']],
          other: [['The Buddha, Dhammapada 146: shrouded in darkness, why not look for a light?', 'https://www.wisdomlib.org/buddhism/book/dhammapada-illustrated/d/doc1084368.html']],
          bible: [['John 1:5', SCR + 'nt/john/1?lang=eng&id=p5#p5']],
          lds: [['2 Nephi 2:11', SCR + 'bofm/2-ne/2?lang=eng&id=p11#p11']] } },
      { p: 'All elements and aspects of the universe (including the striving within humanity) are representations and/or manifestations of these forces.',
        refs: {
          secular: [['Carl Sagan, Cosmos: “We’re made of star stuff.”', 'https://quoteinvestigator.com/2013/06/22/starstuff/'],
            ['Albert Einstein, 1905: “The mass of a body is a measure of its energy-content.”', 'https://www.fourmilab.ch/etexts/einstein/E_mc2/www/'],
            ['Marcus Aurelius, Meditations 4.40: “Constantly regard the universe as one living being, having one substance and one soul.”', 'https://lexundria.com/m_aur_med/4.40/lg']],
          other: [['Lao Tzu, Tao Te Ching 42: all things carry yin and embrace yang', 'https://sacred-texts.com/tao/ltw2/tao42.htm']],
          bible: [['Psalm 19:1', SCR + 'ot/ps/19?lang=eng&id=p1#p1']],
          lds: [['Doctrine and Covenants 88:13', SCR + 'dc-testament/dc/88?lang=eng&id=p13#p13']] } },
      { p: 'Choice is essential to human existence. Somehow and for some reason, I am able to choose how I feel, what I believe, and how I act. I do not believe that I am some puppet on a string. I believe that I am truly free to choose.',
        refs: { secular: [['Viktor Frankl, Man’s Search for Meaning: the last human freedom is to choose one’s attitude in any circumstances', 'https://en.wikiquote.org/wiki/Man%27s_Search_for_Meaning'],
            ['William James, diary, 1870: “My first act of free will shall be to believe in free will.”', 'https://en.wikiquote.org/wiki/William_James'],
            ['Epictetus, Enchiridion 1: our opinions, desires and actions are within our own control', 'https://classics.mit.edu/Epictetus/epicench.html']],
          other: [['Quran 18:29: “Whoever wills, let him believe; and whoever wills, let him disbelieve.”', 'https://corpus.quran.com/translation.jsp?chapter=18&verse=29']],
          bible: [['Joshua 24:15', SCR + 'ot/josh/24?lang=eng&id=p15#p15']], lds: [['2 Nephi 2:27', SCR + 'bofm/2-ne/2?lang=eng&id=p27#p27']] } },
      { p: 'I recognize and discern goodness and light by virtue of my conscience. To my knowledge, the essence of my conscience (my ability to discern the most basic factors of good and evil) has not changed since I was born. These essentials are as follows:',
        refs: { secular: [['Immanuel Kant, Critique of Practical Reason: awe at the starry heavens above and the moral law within', 'https://gutenberg.org/files/5683/5683-h/5683-h.htm'],
            ['Charles Darwin, The Descent of Man, chapter 4: the moral sense, or conscience, as the most important difference between man and the lower animals', 'https://psychclassics.yorku.ca/Darwin/Descent/descent4.htm'],
            ['Paul Bloom and colleagues, Nature, 2007: babies a few months old prefer a helper to a hinderer', 'https://pubmed.ncbi.nlm.nih.gov/18033298/']],
          other: [['Mencius 2A:6: every person has a sense of right and wrong, as they have four limbs', 'https://ctext.org/mengzi/gong-sun-chou-i']],
          bible: [['Romans 2:15', SCR + 'nt/rom/2?lang=eng&id=p15#p15']],
          lds: [['Moroni 7:16', SCR + 'bofm/moro/7?lang=eng&id=p16#p16']] } },
      { lead: 'Goodness and light are', items: ['Honor', 'Peace', 'Love'] },
      { lead: 'Evil and darkness are', items: ['Fear', 'Conflict', 'Selfishness'] },
      { p: 'I choose to seek, follow and promote goodness and light, wherever it comes from. I choose to avoid or dispel darkness and evil.',
        refs: { secular: [['Aristotle, Nicomachean Ethics, Book II: we become just by doing just acts, and brave by doing brave acts', 'https://classics.mit.edu/Aristotle/nicomachaen.2.ii.html'],
            ['Bertrand Russell, What I Believe, 1925: the good life is inspired by love and guided by knowledge', 'https://en.wikiquote.org/wiki/Bertrand_Russell'],
            ['Albert Camus, Return to Tipasa: in the depth of winter, an invincible summer within', 'https://en.wikiquote.org/wiki/Albert_Camus']],
          other: [['Zoroastrian creed: good thoughts, good words, good deeds (Humata, Hukhta, Hvarshta)', 'https://en.wikipedia.org/wiki/Humata,_Hukhta,_Hvarshta']],
          bible: [['Philippians 4:8', SCR + 'nt/philip/4?lang=eng&id=p8#p8']],
          lds: [['Articles of Faith 1:13', SCR + 'pgp/a-of-f/1?lang=eng&id=p13#p13']] } },
      { p: 'At my core is a belief that there is more to this universe and existence than meets the mortal eye. All things are eternal from state to state. Therefore, I will continue to exist in some form beyond this life.',
        refs: { secular: [['First law of thermodynamics: energy is neither created nor destroyed, only changed from one form to another', 'https://en.wikipedia.org/wiki/First_law_of_thermodynamics'],
            ['Socrates, in Plato’s Phaedo: the soul is deathless and goes on after the body', 'https://classics.mit.edu/Plato/phaedo.html'],
            ['William James, Human Immortality, 1898: the brain may pass consciousness along, as a prism passes light, rather than create it', 'https://en.wikiquote.org/wiki/William_James']],
          other: [['Bhagavad Gita 2:20: the soul is never born and never dies, and is not slain when the body is slain', 'https://www.holy-bhagavad-gita.org/chapter/2/verse/20']],
          bible: [['1 Corinthians 15:22', SCR + 'nt/1-cor/15?lang=eng&id=p22#p22']],
          lds: [['Doctrine and Covenants 93:29', SCR + 'dc-testament/dc/93?lang=eng&id=p29#p29']] } },
      { p: 'If all else fails, I fall back on these core beliefs which can never be taken from me.',
        refs: { secular: [['René Descartes, Discourse on the Method: “I think, therefore I am,” the one thing he could not doubt', 'https://www.gutenberg.org/ebooks/59'],
            ['Boethius, The Consolation of Philosophy: Fortune can take everything except what is truly your own within', 'https://www.gutenberg.org/ebooks/14328'],
            ['William Ernest Henley, Invictus: “I am the master of my fate, I am the captain of my soul.”', 'https://www.poetryfoundation.org/poems/51642/invictus']],
          other: [['Quran 2:256: no compulsion in religion; whoever believes has grasped the most trustworthy handhold, which never breaks', 'https://corpus.quran.com/translation.jsp?chapter=2&verse=256']],
          bible: [['Deuteronomy 30:19', SCR + 'ot/deut/30?lang=eng&id=p19#p19']],
          lds: [['2 Nephi 10:23', SCR + 'bofm/2-ne/10?lang=eng&id=p23#p23']] } },
    ] },
  { slug: 'god', bg: 'dawn', order: ['other', 'bible', 'lds', 'secular'], pos: '50% 58%', kicker: 'Circle 1', title: 'God and Spirit', hook: 'Look up', alt: 'Adam seen from behind, sitting on a mountainside at night and looking toward a mountain under a sky full of stars',
    line: 'I choose to believe that goodness and light come from a God who created me, loves me, and speaks to me through the Spirit.',
    body: [
      { p: 'Influenced by my upbringing and my conscience, I choose to believe that the force of goodness and light comes from a God who is actually the creator of all things including me.',
        refs: { other: [['Quran 24:35: God is the Light of the heavens and the earth', 'https://corpus.quran.com/translation.jsp?chapter=24&verse=35']],
          bible: [['James 1:17', SCR + 'nt/james/1?lang=eng&id=p17#p17']],
          lds: [['Moroni 7:12', SCR + 'bofm/moro/7?lang=eng&id=p12#p12']],
          secular: [['Aristotle, Metaphysics, Book XII: everything in motion traces back to a first, unmoved mover', 'https://classics.mit.edu/Aristotle/metaphysics.12.xii.html']] } },
      { p: 'Further, I believe that I am a child of God (in some way) and that I am loved and cherished as an intended heir to something more than I now understand.',
        refs: { other: [['Shvetashvatara Upanishad 2:5: all people addressed as children of immortality', 'https://en.wikipedia.org/wiki/Shvetashvatara_Upanishad']],
          bible: [['Romans 8:16–17', SCR + 'nt/rom/8?lang=eng&id=p16-p17#p16']],
          lds: [['Doctrine and Covenants 84:38', SCR + 'dc-testament/dc/84?lang=eng&id=p38#p38']],
          secular: [['Pico della Mirandola, Oration on the Dignity of Man: humans made unfinished by design, free to rise toward the divine', 'https://en.wikipedia.org/wiki/Oration_on_the_Dignity_of_Man']] } },
      { p: 'I believe that I am able to connect with God through a sixth sense that I call “the Spirit”. This is an extension to or amplification of my conscience. I am able to perceive truths about God and I am able to receive revelation from God by virtue of this Spirit. I choose to tune my mind and heart to this Spirit and I choose to follow the promptings I receive.',
        refs: { other: [['Kena Upanishad: that which the eye cannot see, but by which the eye sees', 'https://en.wikipedia.org/wiki/Kena_Upanishad']],
          bible: [['John 14:26', SCR + 'nt/john/14?lang=eng&id=p26#p26']],
          lds: [['Moroni 10:5', SCR + 'bofm/moro/10?lang=eng&id=p5#p5']],
          secular: [['William James, The Varieties of Religious Experience, 1902: such experiences feel like real knowing, insight into truth the intellect alone cannot reach', 'https://www.gutenberg.org/ebooks/621']] } },
    ] },
  { slug: 'jesus-christ', bg: 'easter', order: ['bible', 'bom', 'dcpgp', 'prophet'], pos: '50% 64%', kicker: 'Circle 2', title: 'Jesus Christ', hook: 'Come and see', alt: 'A stable seen from a distance at night, light coming from inside, with a bright star in the sky above it',
    line: 'I believe Jesus Christ is the Son of God and the Savior of the world, and that he shows us the way to become like our heavenly parents.',
    body: [
      { p: 'Because of my upbringing and as validated through the Spirit, I believe in the teachings of Jesus: that we are children of heavenly parents who are “perfect” and who sent Jesus to show us the way to become like them. I believe Jesus is the divine Son of God. He came into the world as a mortal, born of Mary. He gave his life for us, and he rose again. Because of what he did for us, we can all live again.',
        refs: { bible: [['John 3:16', SCR + 'nt/john/3?lang=eng&id=p16#p16']],
          bom: [['Mosiah 3:8', SCR + 'bofm/mosiah/3?lang=eng&id=p8#p8']],
          dcpgp: [['Doctrine and Covenants 76:22–24', SCR + 'dc-testament/dc/76?lang=eng&id=p22-p24#p22']],
          prophet: [['“The Living Christ: The Testimony of the Apostles,” 2000', SCR + 'the-living-christ-the-testimony-of-the-apostles?lang=eng']] } },
      { p: 'Sin and mortality are essential obstacles that require intervention on my behalf. I believe that Jesus Christ was not only a great teacher of valuable principles, but that he truly was the Son (or chosen vessel) of God, the Savior and Redeemer of the world. Only through him will I be able to receive my inheritance that God intends for me. Jesus Christ is the central figure in God’s plan. With this belief comes the concepts of atonement, repentance, forgiveness, renewal, and resurrection. By extension, I believe in the scriptures as testaments of Christ and his gospel.',
        refs: { bible: [['John 1:29', SCR + 'nt/john/1?lang=eng&id=p29#p29']],
          bom: [['2 Nephi 2:8', SCR + 'bofm/2-ne/2?lang=eng&id=p8#p8']],
          dcpgp: [['Doctrine and Covenants 19:16', SCR + 'dc-testament/dc/19?lang=eng&id=p16#p16']],
          prophet: [['Joseph Smith, 1838: the fundamental principles of our religion are the testimony of Christ’s death, burial and resurrection; all else is an appendage to it', 'https://www.churchofjesuschrist.org/study/manual/teachings-of-presidents-of-the-church-joseph-smith/chapter-3?lang=eng']] } },
      { more: ['A closer look at the Atonement', '/me/faith/atonement/'] },
    ] },
  { slug: 'restoration', bg: 'grove', order: ['bom', 'pgp', 'prophet', 'bible'], pos: '50% 42%', kicker: 'Circle 3', title: 'Restoration', hook: 'Hear the story', alt: 'A boy kneeling in a grove, seen from behind, raising a hand against a pillar of light above him',
    line: 'I believe God calls prophets to reveal God’s nature and guide us, that Joseph Smith was called to restore the fullness of the gospel of Jesus Christ, and that revelation continues today.',
    body: [
      { p: 'Because of my upbringing and as validated by the Spirit, I choose to believe that Joseph Smith was called by God to initiate the restoration of the fullness of the gospel. I believe the Book of Mormon to be of God. And I believe that The Church of Jesus Christ of Latter-day Saints is literally the Kingdom of God on Earth today.',
        refs: { bom: [['2 Nephi 3:15', SCR + 'bofm/2-ne/3?lang=eng&id=p15#p15']],
          pgp: [['Joseph Smith—History 1:33', SCR + 'pgp/js-h/1?lang=eng&id=p33#p33']],
          bible: [['Acts 3:21', SCR + 'nt/acts/3?lang=eng&id=p21#p21']],
          prophet: [['“The Restoration of the Fulness of the Gospel of Jesus Christ: A Bicentennial Proclamation to the World,” 2020', 'https://www.churchofjesuschrist.org/study/scriptures/the-restoration-of-the-fulness-of-the-gospel-of-jesus-christ?lang=eng']] } },
      { p: 'I believe that Joseph and all prophets both ancient and subsequent to him, although thoroughly flawed, were and are guided (sometimes unknowingly) toward goodness and light. Moreover, the church that exists today is the result of God’s guidance. I believe that God allows humans to be significantly independent even in endeavors as critical and impactful as this restoration; therefore, much of the history and decisions have been made unilaterally by human choice as allowed by God, but the ultimate direction and unfolding of the kingdom of God in the past 200 years has been under the guidance of God and Jesus Christ.',
        refs: { bible: [['2 Corinthians 4:7', SCR + 'nt/2-cor/4?lang=eng&id=p7#p7']],
          bom: [['Book of Mormon, title page: “if there are faults they are the mistakes of men”', SCR + 'bofm/bofm-title?lang=eng']],
          pgp: [['Doctrine and Covenants 1:24', SCR + 'dc-testament/dc/1?lang=eng&id=p24#p24']],
          prophet: [['Dieter F. Uchtdorf, “Come, Join with Us,” October 2013', GC + '2013/10/come-join-with-us?lang=eng']] } },
    ] },
  { slug: 'expansion', order: ['secular', 'bible', 'restoration', 'prophet'], pos: '50% 36%', kicker: 'Circle 4', title: 'Expansion', hook: 'Keep exploring', alt: 'A wide view from a high ridge at first light, range after range rolling out to the horizon',
    line: 'I want to stay open to goodness wherever it comes from, and patient with what I don’t yet understand.',
    body: [
      { p: 'I hope that I am open to goodness wherever it comes from. I do not want to be closed off to new ideas or revealed truth. I want to be a good listener and an appreciator of all that is good, beautiful, and uplifting.',
        refs: { secular: [['John Stuart Mill, On Liberty: we only truly know our own view when we have honestly heard the other side', 'https://www.gutenberg.org/files/34901/34901-h/34901-h.htm']],
          bible: [['1 Thessalonians 5:21: Prove all things; hold fast that which is good', SCR + 'nt/1-thes/5?lang=eng&id=p21#p21']],
          restoration: [['Doctrine and Covenants 88:118: seek ye out of the best books words of wisdom', SCR + 'dc-testament/dc/88?lang=eng&id=p118#p118']],
          prophet: [['Brigham Young: our religion embraces all truth, wherever it may be found', 'https://www.churchofjesuschrist.org/study/manual/teachings-brigham-young?lang=eng']] } },
      { p: 'I believe that goodness can be found all over the world in virtually all people, cultures, and throughout the annals of history. The same is true for lies, evil, and darkness.',
        refs: { secular: [['Aleksandr Solzhenitsyn, The Gulag Archipelago: the line dividing good and evil cuts through the heart of every human being', 'https://en.wikiquote.org/wiki/Aleksandr_Solzhenitsyn']],
          bible: [['Acts 10:34–35: God is no respecter of persons, but in every nation he that feareth him, and worketh righteousness, is accepted with him', SCR + 'nt/acts/10?lang=eng&id=p34-p35#p34']],
          restoration: [['Alma 29:8: the Lord doth grant unto all nations, of their own nation and tongue, to teach his word', SCR + 'bofm/alma/29?lang=eng&id=p8#p8']],
          prophet: [['First Presidency statement on God’s love for all mankind (1978): great religious leaders such as Muhammad, Confucius, and the Reformers received a portion of God’s light', 'https://www.churchofjesuschrist.org/study/ensign/1978/06/news-of-the-church/statement-of-the-first-presidency?lang=eng']] } },
      { p: 'While I do believe that Jesus Christ is the only way and that the restored Church is true, I also believe that God manifests himself in many ways and through all his children. That being the case, I am inclined to listen for and seek out the beauty and truth in all things.',
        refs: { secular: [['John Keats, Ode on a Grecian Urn: Beauty is truth, truth beauty', 'https://www.poetryfoundation.org/poems/44477/ode-on-a-grecian-urn']],
          bible: [['John 14:6: I am the way, the truth, and the life', SCR + 'nt/john/14?lang=eng&id=p6#p6'],
            ['Acts 17:27–28: he be not far from every one of us: for in him we live, and move, and have our being; as certain also of your own poets have said', SCR + 'nt/acts/17?lang=eng&id=p27-p28#p27']],
          restoration: [['2 Nephi 29:12: I shall speak unto all nations of the earth and they shall write it', SCR + 'bofm/2-ne/29?lang=eng&id=p12#p12']],
          prophet: [['Gordon B. Hinckley: bring all the good that you have, and let us see if we can add to it', 'https://www.churchofjesuschrist.org/study/manual/teachings-of-presidents-of-the-church-gordon-b-hinckley?lang=eng']] } },
      { p: 'Also, I reserve the right to choose to believe that some things are not right. I do not believe that everything is true and good. In fact, I believe in balance to the extent that there is probably (at least) as much falsehood as there is truth in the world. There is probably as much evil and darkness as there is goodness and light. Therefore, I am careful to listen to my conscience, to the Spirit, as I consider what I hear, learn and experience in the world. I trust my conscience and the Spirit to confirm the truth.',
        refs: { secular: [['Richard Feynman, Cargo Cult Science (1974): the first principle is that you must not fool yourself, and you are the easiest person to fool', 'https://calteches.library.caltech.edu/51/2/CargoCult.htm']],
          bible: [['1 John 4:1: Believe not every spirit, but try the spirits whether they are of God', SCR + 'nt/1-jn/4?lang=eng&id=p1#p1']],
          restoration: [['Doctrine and Covenants 9:8–9: if it is right your bosom shall burn within you; if not, ye shall have a stupor of thought', SCR + 'dc-testament/dc/9?lang=eng&id=p8-p9#p8']],
          prophet: [['Russell M. Nelson, Revelation for the Church, Revelation for Our Lives (April 2018): it will not be possible to survive spiritually without the guiding, directing, comforting, and constant influence of the Holy Ghost', GC + '2018/04/revelation-for-the-church-revelation-for-our-lives?lang=eng']] } },

      { p: 'Finally, I am patient. I believe that sometimes I need to wait to know if something is right or wrong, truth or error. Sometimes I must withhold judgment until I can get more information or wisdom or for when the Spirit can more clearly tell me whether something is right. Until I have absolute certainty, I will put it on a shelf. And from time to time, I will take it off the shelf and review, analyze and ponder it again. If I still cannot get certainty, I will put it back on the shelf for later review.',
        refs: { secular: [['Rainer Maria Rilke, Letters to a Young Poet: be patient toward all that is unsolved in your heart and try to love the questions themselves', 'https://www.gutenberg.org/ebooks/author/1209']],
          bible: [['Psalm 27:14: Wait on the Lord: be of good courage, and he shall strengthen thine heart', SCR + 'ot/ps/27?lang=eng&id=p14#p14']],
          restoration: [['2 Nephi 28:30: line upon line, precept upon precept, here a little and there a little', SCR + 'bofm/2-ne/28?lang=eng&id=p30#p30']],
          prophet: [['Jeffrey R. Holland, Lord, I Believe (April 2013): hold fast to what you already know and stand strong until additional knowledge comes', GC + '2013/04/lord-i-believe?lang=eng']] } },

    ] },
];

const R = [58, 116, 174, 232, 290]; // ring radii in a 600 x 600 box
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const rings = (active = -1) => R.map((r, i) => ({ r, i })).reverse()
  .map(({ r, i }) => `<circle class="ring${i === active ? ' hot' : ''}" data-i="${i}" cx="300" cy="300" r="${r}" pathLength="1"/>`).join('');

const head = (title, desc, trail) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)} | Adam Michaelson</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#000000">
<meta property="og:title" content="${esc(title)} | Adam Michaelson">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="https://adam-michaelson.com/home-portrait.jpg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400..800;1,400..800&family=Inter:wght@300;400;500;600&family=Montserrat:wght@500;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/me/me.css?v=8">
<link rel="stylesheet" href="/me/faith/faith.css?v=14">
<script>document.documentElement.classList.add('js');</script>
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="stylesheet" href="/site-bar.css?v=2">
</head>
<body data-accent="purple">
<header class="sbar"><div class="in">
  <a class="nm" href="/">Adam Michaelson</a>
  <nav class="trail" aria-label="Breadcrumb">${trail}</nav>
</div></header>
<div class="wrap">
`;
const foot = (script) => `  <footer><span>Adam Michaelson · Eagle Mountain, Utah</span><span><a href="/">Home</a> · <a href="/bio/">Work with me</a> · <a href="/me/">Get to know me</a></span></footer>
</div>
<script src="${script}"></script>
</body>
</html>
`;

// ---- the circles
const DESC = 'I’m a member of The Church of Jesus Christ of Latter-day Saints. What I believe builds outward from a core, one circle at a time.';
const INTRO = 'What I believe builds outward from a core, one circle at a time. Start at the center and go as far out as you’re curious.';
// Two arrangements of the pictures, both live while the owner chooses:
//   1 (/me/faith/)           a banner across the top that changes with the circles and fades to black below
//   2 (/me/faith/option-2/)  the pictures faint behind the circles
const pics = (on) => C.map((c, i) => `<img data-i="${i}"${on && i === 0 ? ' class="on"' : ''} src="/me/faith/photos/${c.slug}.jpg" alt="" decoding="async" style="object-position:${c.pos}" onerror="this.remove()">`).join('');
const landing = (opt) => head('My core beliefs: concentric circles', DESC, '<a href="/me/">Get to know me</a>') + (opt === 1 ? `
  <header class="hero rv">
    <div class="pics" data-keep aria-hidden="true">${pics(true)}</div>
    <div class="hero-txt">
      <span class="eyebrow">Faith</span>
      <h1>My core beliefs: concentric circles</h1>
      <p class="intro">${INTRO}</p>
    </div>
  </header>` : `
  <header class="page-head circles-head rv">
    <span class="eyebrow">Faith</span>
    <h1>My core beliefs: concentric circles</h1>
    <p class="intro">${INTRO}</p>
  </header>`) + `
  <section class="circles" id="circles" aria-label="My core beliefs, from the center out">${opt === 2 ? `
    <div class="bg pics" aria-hidden="true">${pics(false)}</div>` : ''}
    <div class="rings"><svg viewBox="0 0 600 600" aria-hidden="true" focusable="false">${rings()}</svg></div>
    <ol class="beliefs">
${C.map((c, i) => `      <li data-i="${i}">
        <span class="k">${c.kicker}</span>
        <h2 aria-label="${esc(c.title)}"><span class="t">${c.title}</span></h2>
        <p>${c.line}</p>
        <a class="more" href="/me/faith/${c.slug}/" aria-label="${c.hook}: ${esc(c.title)}">${c.hook} &rarr;</a>
      </li>`).join('\n')}
    </ol>
    <svg class="leaders" aria-hidden="true" focusable="false"></svg>
    <button class="skip" type="button" hidden>Show all</button>
  </section>
  <nav class="pager" aria-label="More about me">
    <a class="prev" href="/me/family/"><small>&lsaquo; Previous</small><b>Family</b></a>
    <a class="next" href="/me/music/"><small>Next &rsaquo;</small><b>Music</b></a>
  </nav>
  <nav class="opt" aria-label="Compare the two layouts">${opt === 1 ? '<b>Option 1: banner</b><a href="/me/faith/option-2/">Option 2: behind the circles</a>' : '<a href="/me/faith/">Option 1: banner</a><b>Option 2: behind the circles</b>'}</nav>
` + foot('/me/faith/faith.js?v=5');
writeFileSync(`${ROOT}/index.html`, landing(1));
mkdirSync(`${ROOT}/option-2`, { recursive: true });
writeFileSync(`${ROOT}/option-2/index.html`, landing(2));

// ---- one page per circle
C.forEach((c, i) => {
  const prev = C[i - 1], next = C[i + 1];
  // each block is a row: the text on the left, its references in the margin on the right of a vertical rule
  // each page can set its own reference order; the default is the core page's
  const ORDER = c.order || ['secular', 'other', 'bible', 'lds'];
  const flat = (r) => Array.isArray(r) ? r : r ? ORDER.flatMap((k) => r[k] || []) : [];
  const refs = (x, r = flat(x)) => `<aside class="refs"${r.length ? ' aria-label="References"' : ' aria-hidden="true"'}>${r.map(([t, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${t}</a>`).join('')}</aside>`;
  const body = c.body.map((b) => typeof b === 'string' ? `      <div class="txt"><p>${b}</p></div>${refs()}`
    : b.p ? `      <div class="txt"><p>${b.p}</p></div>${refs(b.refs)}`
    : b.more ? `      <div class="txt"><a class="deeper" href="${b.more[1]}">${b.more[0]} &rarr;</a></div>${refs()}`
    : `      <div class="txt list"><p>${b.lead}</p><ul>${b.items.map((x) => `<li>${x}</li>`).join('')}</ul></div>${refs()}`).join('\n');
  const p = head(c.title, c.line, '<a href="/me/">Get to know me</a><a href="/me/faith/">Faith</a>') + `
  <header class="page-head belief-head rv">
    <div>
      <span class="eyebrow">${c.kicker}</span>
      <h1>${c.title}</h1>
      <p class="intro">${c.line}</p>
    </div>
    <a class="mini" href="/me/faith/" aria-label="Back to all the circles"><svg viewBox="0 0 600 600" aria-hidden="true" focusable="false">${rings(i)}</svg></a>
  </header>
  <figure class="belief-hero rv"><img src="/me/faith/photos/${c.slug}.jpg" alt="${esc(c.alt)}" decoding="async" style="object-position:${c.pos}" onerror="this.parentNode.remove()"></figure>
  <section class="belief rv">
    <div class="prose">
${body}
    </div>
  </section>
  <nav class="pager" aria-label="More circles">
    ${prev ? `<a class="prev" href="/me/faith/${prev.slug}/"><small>&lsaquo; One circle in</small><b>${prev.title}</b></a>` : `<a class="prev" href="/me/faith/"><small>&lsaquo; Back to</small><b>All the circles</b></a>`}
    ${next ? `<a class="next" href="/me/faith/${next.slug}/"><small>One circle out &rsaquo;</small><b>${next.title}</b></a>` : `<a class="next" href="/me/faith/"><small>Back to &rsaquo;</small><b>All the circles</b></a>`}
  </nav>
` + foot('/me/me.js?v=1');
  // Some circle pages sit on a moving background: a tall panorama (photos/<bg>.jpg) that scrolls from its top to its
  // bottom as the page does, with a canvas animation over it (<bg>.js): the night sky on the core page, dawn on God and Spirit.
  const page = !c.bg ? p : p
    .replace('<body data-accent="purple">', `<body data-accent="purple" class="sky bg-${c.bg}">\n<div class="skybg" aria-hidden="true"><img src="/me/faith/photos/${c.bg}.jpg" alt="" decoding="async"><canvas></canvas></div>`)
    .replace('<script src="/me/me.js?v=1"></script>', `<script src="/me/me.js?v=1"></script>\n<script src="/me/faith/${c.bg}.js?v=2"></script>`);
  mkdirSync(`${ROOT}/${c.slug}`, { recursive: true });
  writeFileSync(`${ROOT}/${c.slug}/index.html`, page);
});
// ---- /me/faith/atonement: Adam's exposition, word for word from scripts/faith-content/atonement.txt.
// Scripture references in the text become links to churchofjesuschrist.org; nothing else is changed.
{
  const BOOKS = { '1 John': 'nt/1-jn', '1 Peter': 'nt/1-pet', '2 Nephi': 'bofm/2-ne', '3 Nephi': 'bofm/3-ne', Moses: 'pgp/moses',
    Matthew: 'nt/matt', Alma: 'bofm/alma', Isaiah: 'ot/isa', Hebrews: 'nt/heb', Abraham: 'pgp/abr', Ephesians: 'nt/eph', Luke: 'nt/luke',
    Philippians: 'nt/philip', Revelation: 'nt/rev', 'D&amp;C': 'dc-testament/dc', Ether: 'bofm/ether', John: 'nt/john', Romans: 'nt/rom' };
  const names = Object.keys(BOOKS).sort((a, b) => b.length - a.length).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  const refRe = new RegExp('(' + names + ') (\\d+)(?::(\\d+)(?:-(\\d+))?)?', 'g');
  const link = (t) => t.replace(refRe, (m, book, ch, v1, v2) => {
    const id = v1 ? `&id=p${v1}${v2 ? '-p' + v2 : ''}#p${v1}` : '';
    return `<a href="${SCR}${BOOKS[book]}/${ch}?lang=eng${id}" target="_blank" rel="noopener">${m}</a>`;
  });
  const enc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const lines = readFileSync(new URL('./faith-content/atonement.txt', import.meta.url), 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !/^_+$/.test(l));
  const [title, subtitle, ...rest] = lines;
  const paras = rest.filter((l) => !l.startsWith('•')).map((l) => `      <p>${link(enc(l))}</p>`).join('\n');
  const points = rest.filter((l) => l.startsWith('•')).map((l) => `        <li><p>${link(enc(l.replace(/^•\s*/, '')))}</p></li>`).join('\n');
  const desc = 'Adam Michaelson on the Atonement of Jesus Christ: at-one-ment, and how it makes us one with him and with God.';
  const page = head(title, desc, '<a href="/me/">Get to know me</a><a href="/me/faith/">Faith</a><a href="/me/faith/jesus-christ/">Jesus Christ</a>') + `
  <header class="page-head atone-head rv">
    <span class="eyebrow">Jesus Christ · A closer look</span>
    <h1>${enc(title)}</h1>
    <p class="intro atone-sub">${enc(subtitle)}</p>
  </header>
  <figure class="belief-hero rv"><img src="/me/faith/photos/atonement.jpg" alt="An ancient stone olive press among old olive trees at night, lit by a single oil lamp" decoding="async" style="object-position:50% 62%"></figure>
  <article class="atone">
${paras}
      <ol class="atone-points">
${points}
      </ol>
  </article>
  <nav class="pager" aria-label="More">
    <a class="prev" href="/me/faith/jesus-christ/"><small>&lsaquo; Back to</small><b>Jesus Christ</b></a>
    <a class="next" href="/me/faith/"><small>Back to &rsaquo;</small><b>All the circles</b></a>
  </nav>
` + foot('/me/me.js?v=1');
  mkdirSync(`${ROOT}/atonement`, { recursive: true });
  writeFileSync(`${ROOT}/atonement/index.html`, page);
}
console.log('faith: wrote the circles page,', C.length, 'detail pages and the atonement page');
