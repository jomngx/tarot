// Complete 78-Card Rider-Waite-Smith Tarot Deck

export const MAJOR_ARCANA = [
  {
    id: 'major-0',
    number: 0,
    roman: '0',
    name: 'The Fool',
    arcana: 'Major',
    suit: 'Major',
    element: 'Air',
    motif: 'sun-cliff',
    uprightKeywords: ['New beginnings', 'Innocence', 'Spontaneity', 'Leap of faith'],
    reversedKeywords: ['Recklessness', 'Fear of the unknown', 'Naivety', 'Hesitation'],
    uprightMeaning: 'A fresh chapter awaits with boundless potential. Trust the journey even before the full path is visible.',
    reversedMeaning: 'Pause before leaping blindly, or notice where fear of looking foolish is holding you back.'
  },
  {
    id: 'major-1',
    number: 1,
    roman: 'I',
    name: 'The Magician',
    arcana: 'Major',
    suit: 'Major',
    element: 'Air',
    motif: 'lemniscate',
    uprightKeywords: ['Manifestation', 'Skill', 'Willpower', 'Resourcefulness'],
    reversedKeywords: ['Manipulation', 'Untapped potential', 'Illusion', 'Scattered focus'],
    uprightMeaning: 'You already hold every tool needed to turn intention into reality through focused action.',
    reversedMeaning: 'Check for self-doubt, scattered energy, or someone projecting confidence without substance.'
  },
  {
    id: 'major-2',
    number: 2,
    roman: 'II',
    name: 'The High Priestess',
    arcana: 'Major',
    suit: 'Major',
    element: 'Water',
    motif: 'crescent-veil',
    uprightKeywords: ['Intuition', 'Mystery', 'Inner voice', 'Sacred knowledge'],
    reversedKeywords: ['Secrets', 'Ignored intuition', 'Surface noise', 'Withdrawal'],
    uprightMeaning: 'The answer lies beneath the surface. Stillness and deep listening will reveal what logic misses.',
    reversedMeaning: 'You may be tuning out your gut feelings or hiding truths that need quiet acknowledgment.'
  },
  {
    id: 'major-3',
    number: 3,
    roman: 'III',
    name: 'The Empress',
    arcana: 'Major',
    suit: 'Major',
    element: 'Earth',
    motif: 'venus-wheat',
    uprightKeywords: ['Abundance', 'Creativity', 'Nurturing', 'Sensory warmth'],
    reversedKeywords: ['Creative block', 'Overgiving', 'Neglect', 'Stagnation'],
    uprightMeaning: 'Fertile growth, beauty, and gentle abundance surround this situation. Nurture what you want to bloom.',
    reversedMeaning: 'Replenish your own well before pouring into others; reconnect with your body and creative spark.'
  },
  {
    id: 'major-4',
    number: 4,
    roman: 'IV',
    name: 'The Emperor',
    arcana: 'Major',
    suit: 'Major',
    element: 'Fire',
    motif: 'throne-crown',
    uprightKeywords: ['Structure', 'Authority', 'Stability', 'Boundaries'],
    reversedKeywords: ['Rigidity', 'Control issues', 'Lack of discipline', 'Domination'],
    uprightMeaning: 'Clear boundaries, steady leadership, and disciplined strategy will anchor your goals.',
    reversedMeaning: 'Notice where stubborn control creates friction—or where firmer structure is overdue.'
  },
  {
    id: 'major-5',
    number: 5,
    roman: 'V',
    name: 'The Hierophant',
    arcana: 'Major',
    suit: 'Major',
    element: 'Earth',
    motif: 'crossed-keys',
    uprightKeywords: ['Tradition', 'Mentorship', 'Shared wisdom', 'Commitment'],
    reversedKeywords: ['Unconventional path', 'Rebellion', 'Dogma', 'Personal truth'],
    uprightMeaning: 'Time-tested wisdom, a trusted mentor, or shared values can guide your next step.',
    reversedMeaning: 'Outdated rules no longer fit. Give yourself permission to forge an authentic, unconventional path.'
  },
  {
    id: 'major-6',
    number: 6,
    roman: 'VI',
    name: 'The Lovers',
    arcana: 'Major',
    suit: 'Major',
    element: 'Air',
    motif: 'twin-flames',
    uprightKeywords: ['Alignment', 'Heartfelt choice', 'Union', 'Values'],
    reversedKeywords: ['Disharmony', 'Indecision', 'Misalignment', 'Avoidance'],
    uprightMeaning: 'A meaningful choice or deep connection asks you to choose from your truest values, not convenience.',
    reversedMeaning: 'Inner conflict or mixed priorities cloud the heart. Realign your actions with what you genuinely value.'
  },
  {
    id: 'major-7',
    number: 7,
    roman: 'VII',
    name: 'The Chariot',
    arcana: 'Major',
    suit: 'Major',
    element: 'Water',
    motif: 'star-chariot',
    uprightKeywords: ['Momentum', 'Determination', 'Victory', 'Self-mastery'],
    reversedKeywords: ['Lack of direction', 'Forcefulness', 'Burnout', 'Scattered reins'],
    uprightMeaning: 'Hold opposing forces in balance and drive forward with unwavering focus—breakthrough is within reach.',
    reversedMeaning: 'Pushing harder without clear direction drains your momentum. Pause to steer with intention.'
  },
  {
    id: 'major-8',
    number: 8,
    roman: 'VIII',
    name: 'Strength',
    arcana: 'Major',
    suit: 'Major',
    element: 'Fire',
    motif: 'lion-infinity',
    uprightKeywords: ['Gentle courage', 'Compassion', 'Inner resilience', 'Patience'],
    reversedKeywords: ['Self-doubt', 'Raw frustration', 'Vulnerability', 'Fatigue'],
    uprightMeaning: 'Quiet, compassionate courage accomplishes what brute force cannot. Meet fear with steady grace.',
    reversedMeaning: 'Be gentle with your tired spirit. Self-criticism weakens you; tenderness restores your power.'
  },
  {
    id: 'major-9',
    number: 9,
    roman: 'IX',
    name: 'The Hermit',
    arcana: 'Major',
    suit: 'Major',
    element: 'Earth',
    motif: 'lantern-star',
    uprightKeywords: ['Solitude', 'Wisdom', 'Soul-searching', 'Inner light'],
    reversedKeywords: ['Isolation', 'Loneliness', 'Avoiding reflection', 'Withdrawal'],
    uprightMeaning: 'Step back from the noise. Quiet solitude will illuminate the truth you have been seeking.',
    reversedMeaning: 'Solitude has tipped into isolation, or you are staying busy to avoid a quiet inner truth.'
  },
  {
    id: 'major-10',
    number: 10,
    roman: 'X',
    name: 'Wheel of Fortune',
    arcana: 'Major',
    suit: 'Major',
    element: 'Fire',
    motif: 'tarot-wheel',
    uprightKeywords: ['Turning point', 'Cycles', 'Destiny', 'Serendipity'],
    reversedKeywords: ['Resistance to change', 'Unexpected delay', 'Repeating patterns'],
    uprightMeaning: 'The wheel turns in a pivotal shift. Stay adaptable and welcome fortunate synchronicities.',
    reversedMeaning: 'Resisting an inevitable cycle creates friction. Look for the repeating pattern ready to be broken.'
  },
  {
    id: 'major-11',
    number: 11,
    roman: 'XI',
    name: 'Justice',
    arcana: 'Major',
    suit: 'Major',
    element: 'Air',
    motif: 'scales-sword',
    uprightKeywords: ['Fairness', 'Truth', 'Cause and effect', 'Clarity'],
    reversedKeywords: ['Bias', 'Unaccountability', 'Imbalance', 'Unfairness'],
    uprightMeaning: 'Honesty and balanced judgment prevail. What you sow with integrity now returns in kind.',
    reversedMeaning: 'Something is out of balance. Examine blind spots or unspoken biases before deciding.'
  },
  {
    id: 'major-12',
    number: 12,
    roman: 'XII',
    name: 'The Hanged Man',
    arcana: 'Major',
    suit: 'Major',
    element: 'Water',
    motif: 'halo-pendulum',
    uprightKeywords: ['New perspective', 'Surrender', 'Sacred pause', 'Letting go'],
    reversedKeywords: ['Stagnation', 'Martyrdom', 'Needless delay', 'Restlessness'],
    uprightMeaning: 'A voluntary pause shifts everything. Seeing the situation upside down unlocks a hidden insight.',
    reversedMeaning: 'You are waiting without purpose or sacrificing yourself unnecessarily. It is time to move or release.'
  },
  {
    id: 'major-13',
    number: 13,
    roman: 'XIII',
    name: 'Death',
    arcana: 'Major',
    suit: 'Major',
    element: 'Water',
    motif: 'eclipse-rose',
    uprightKeywords: ['Transformation', 'Endings', 'Rebirth', 'Release'],
    reversedKeywords: ['Clinging to the past', 'Fear of change', 'Slow transition'],
    uprightMeaning: 'An old chapter is naturally closing so a truer life can begin. Release what has completed its purpose.',
    reversedMeaning: 'Holding onto what has already ended only prolongs the transition. Trust the renewal ahead.'
  },
  {
    id: 'major-14',
    number: 14,
    roman: 'XIV',
    name: 'Temperance',
    arcana: 'Major',
    suit: 'Major',
    element: 'Fire',
    motif: 'alchemy-chalice',
    uprightKeywords: ['Balance', 'Alchemy', 'Patience', 'Healing flow'],
    reversedKeywords: ['Excess', 'Impatience', 'Disharmony', 'Rushing'],
    uprightMeaning: 'Blend patience with purpose. Calm moderation and steady healing bring lasting harmony.',
    reversedMeaning: 'Extremes or impatience are disrupting your peace. Restore middle ground one small habit at a time.'
  },
  {
    id: 'major-15',
    number: 15,
    roman: 'XV',
    name: 'The Devil',
    arcana: 'Major',
    suit: 'Major',
    element: 'Earth',
    motif: 'obsidian-chain',
    uprightKeywords: ['Attachment', 'Shadow self', 'Temptation', 'Materiality'],
    reversedKeywords: ['Liberation', 'Breaking chains', 'Reclaiming power', 'Awareness'],
    uprightMeaning: 'Notice where fear, habit, or desire holds invisible chains. The lock is looser than it appears.',
    reversedMeaning: 'A moment of awakening breaks an unhealthy attachment. Reclaim your freedom and agency.'
  },
  {
    id: 'major-16',
    number: 16,
    roman: 'XVI',
    name: 'The Tower',
    arcana: 'Major',
    suit: 'Major',
    element: 'Fire',
    motif: 'lightning-spire',
    uprightKeywords: ['Sudden revelation', 'Upheaval', 'Truth', 'Breakthrough'],
    reversedKeywords: ['Averted crisis', 'Delayed inevitability', 'Internal shake-up'],
    uprightMeaning: 'False structures fall away in a flash of truth. Though intense, this clears ground for solid truth.',
    reversedMeaning: 'You sense a shift coming and may be bracing against it. Let go gently before pressure builds.'
  },
  {
    id: 'major-17',
    number: 17,
    roman: 'XVII',
    name: 'The Star',
    arcana: 'Major',
    suit: 'Major',
    element: 'Air',
    motif: 'eight-star',
    uprightKeywords: ['Hope', 'Renewal', 'Inspiration', 'Serenity'],
    reversedKeywords: ['Discouragement', 'Disconnection', 'Faith tested'],
    uprightMeaning: 'After the storm comes luminous clarity. Hope, healing, and quiet inspiration guide you forward.',
    reversedMeaning: 'Exhaustion has dimmed your optimism. Rest and reconnect with what genuinely inspires your soul.'
  },
  {
    id: 'major-18',
    number: 18,
    roman: 'XVIII',
    name: 'The Moon',
    arcana: 'Major',
    suit: 'Major',
    element: 'Water',
    motif: 'lunar-path',
    uprightKeywords: ['Subconscious', 'Dreams', 'Uncertainty', 'Deep intuition'],
    reversedKeywords: ['Confusion clearing', 'Revealed illusion', 'Facing fears'],
    uprightMeaning: 'Not everything is clear yet in the moonlight. Walk carefully, honor your dreams, and avoid assumptions.',
    reversedMeaning: 'Fog is beginning to lift. Hidden truths surface, allowing you to separate fear from reality.'
  },
  {
    id: 'major-19',
    number: 19,
    roman: 'XIX',
    name: 'The Sun',
    arcana: 'Major',
    suit: 'Major',
    element: 'Fire',
    motif: 'radiant-sun',
    uprightKeywords: ['Joy', 'Clarity', 'Success', 'Vitality'],
    reversedKeywords: ['Temporary clouds', 'Overexposure', 'Delayed warmth'],
    uprightMeaning: 'Warmth, clarity, and wholehearted joy shine on your path. Step forward with radiant confidence.',
    reversedMeaning: 'Success is still present, though muted by fatigue or minor doubts. Reclaim simple joy.'
  },
  {
    id: 'major-20',
    number: 20,
    roman: 'XX',
    name: 'Judgement',
    arcana: 'Major',
    suit: 'Major',
    element: 'Fire',
    motif: 'awakening-horn',
    uprightKeywords: ['Awakening', 'Calling', 'Forgiveness', 'Absolution'],
    reversedKeywords: ['Self-judgment', 'Doubting the call', 'Unresolved past'],
    uprightMeaning: 'A higher calling invites you to rise renewed. Forgive the past and answer what truly calls you.',
    reversedMeaning: 'Harsh self-criticism keeps you tethered to yesterday. Offer yourself grace and listen anew.'
  },
  {
    id: 'major-21',
    number: 21,
    roman: 'XXI',
    name: 'The World',
    arcana: 'Major',
    suit: 'Major',
    element: 'Earth',
    motif: 'laurel-wreath',
    uprightKeywords: ['Completion', 'Wholeness', 'Integration', 'Achievement'],
    reversedKeywords: ['Unfinished business', 'Seeking closure', 'Almost there'],
    uprightMeaning: 'A major cycle reaches triumphant completion. Celebrate how far you have come before the next spiral.',
    reversedMeaning: 'One final thread remains to be tied up. Seek honest closure so you can step forward whole.'
  }
];

const SUIT_META = {
  Wands: {
    element: 'Fire',
    motif: 'suit-wands',
    domain: 'passion, creativity, ambition, and willpower'
  },
  Cups: {
    element: 'Water',
    motif: 'suit-cups',
    domain: 'emotion, love, intuition, and relationships'
  },
  Swords: {
    element: 'Air',
    motif: 'suit-swords',
    domain: 'mind, truth, clarity, and decisive conflict'
  },
  Pentacles: {
    element: 'Earth',
    motif: 'suit-pentacles',
    domain: 'work, craft, health, and material abundance'
  }
};

const MINOR_RANKS = [
  {
    rank: 1,
    label: 'Ace',
    Wands: { up: ['Creative spark', 'Bold inspiration', 'Fresh passion'], rev: ['Delayed start', 'Fizzled energy'], uText: 'A surge of inspired fire invites you to begin boldly.', rText: 'Your spark feels blocked; reconnect with what excites you.' },
    Cups: { up: ['Emotional renewal', 'Open heart', 'Deep affection'], rev: ['Guarded heart', 'Emotional drain'], uText: 'A pure wellspring of love, empathy, or creative feeling overflows.', rText: 'Tend to your own heart before trying to pour for others.' },
    Swords: { up: ['Mental breakthrough', 'Sharp truth', 'Clarity'], rev: ['Clouded thought', 'Harsh words'], uText: 'A piercing flash of clarity cuts straight through confusion.', rText: 'Pause before speaking; mental fog or overthinking clouds the truth.' },
    Pentacles: { up: ['New opportunity', 'Prosperity seed', 'Grounded start'], rev: ['Missed chance', 'Financial caution'], uText: 'A tangible seed of abundance, health, or career growth is offered.', rText: 'Check practical foundations before investing time or resources.' }
  },
  {
    rank: 2,
    label: 'Two',
    Wands: { up: ['Future planning', 'Vision', 'Bold horizon'], rev: ['Fear of stepping out', 'Narrow view'], uText: 'You stand at a vantage point, mapping ambitious next horizons.', rText: 'Playing it too safe limits your growth; widen your vision.' },
    Cups: { up: ['Mutual attraction', 'Partnership', 'Harmony'], rev: ['Misunderstanding', 'Imbalance'], uText: 'Two hearts or minds meet in genuine resonance and mutual respect.', rText: 'Clear up unspoken expectations to restore harmony.' },
    Swords: { up: ['Stalemate', 'Difficult choice', 'Guarded peace'], rev: ['Indecision breaking', 'Overwhelm'], uText: 'Two paths weigh evenly; avoiding the choice only extends the pause.', rText: 'The blindfold is slipping—face the facts so you can decide.' },
    Pentacles: { up: ['Juggling priorities', 'Adaptability', 'Flow'], rev: ['Overcommitted', 'Dropped balls'], uText: 'Graceful balance keeps work, energy, and commitments moving.', rText: 'Too many plates are spinning; simplify and drop what is nonessential.' }
  },
  {
    rank: 3,
    label: 'Three',
    Wands: { up: ['Expansion', 'Foresight', 'Momentum'], rev: ['Delays', 'Frustrated plans'], uText: 'Your earlier efforts are gaining reach; look outward with confidence.', rText: 'Expected progress is taking longer—refine your strategy patiently.' },
    Cups: { up: ['Celebration', 'Friendship', 'Community'], rev: ['Gossip', 'Social fatigue'], uText: 'Joy shared with kindred spirits multiplies your strength.', rText: 'Step back from draining social noise and nurture true friends.' },
    Swords: { up: ['Heartache', 'Painful truth', 'Release'], rev: ['Healing', 'Forgiveness', 'Recovery'], uText: 'A sharp truth stings, yet naming the pain begins real healing.', rText: 'Old sorrow is softening; let yourself release lingering hurt.' },
    Pentacles: { up: ['Craftsmanship', 'Collaboration', 'Skill'], rev: ['Misaligned team', 'Lack of recognition'], uText: 'Dedicated teamwork and mastery build something enduring.', rText: 'Clarify roles and standards so everyone builds toward the same goal.' }
  },
  {
    rank: 4,
    label: 'Four',
    Wands: { up: ['Homecoming', 'Stability', 'Milestone'], rev: ['Unsettled home', 'Delayed celebration'], uText: 'A joyful milestone brings warmth, belonging, and well-earned celebration.', rText: 'Celebrate small wins even while larger foundations are still settling.' },
    Cups: { up: ['Contemplation', 'Apathy', 'Re-evaluation'], rev: ['Renewed interest', 'Opening up'], uText: 'You may be overlooking a quiet gift right in front of you.', rText: 'Stagnation lifts as you notice fresh possibilities around you.' },
    Swords: { up: ['Rest', 'Sanctuary', 'Mental recovery'], rev: ['Burnout', 'Restlessness'], uText: 'Step away to rest and restore your mind before the next move.', rText: 'Running on empty harms clarity—schedule real rest now.' },
    Pentacles: { up: ['Security', 'Conservation', 'Boundaries'], rev: ['Scarcity mindset', 'Overspending'], uText: 'Wise stewardship protects your resources and peace of mind.', rText: 'Holding too tightly out of fear blocks healthy circulation.' }
  },
  {
    rank: 5,
    label: 'Five',
    Wands: { up: ['Healthy competition', 'Friction', 'Dynamic debate'], rev: ['Avoiding conflict', 'Inner tension'], uText: 'Clashing ideas spark growth if everyone stays respectful and focused.', rText: 'Unspoken tension simmers beneath the surface; address it constructively.' },
    Cups: { up: ['Grief', 'Regret', 'Perspective shift'], rev: ['Acceptance', 'Moving forward'], uText: 'Honor what was lost, then turn around to see what still stands.', rText: 'You are ready to lift your gaze from regret toward renewal.' },
    Swords: { up: ['Hollow victory', 'Ego clash', 'Self-interest'], rev: ['Making amends', 'Walking away'], uText: 'Winning an argument at the cost of trust leaves everyone poorer.', rText: 'Choose peace over pride; it is wise to lay down this battle.' },
    Pentacles: { up: ['Hardship', 'Feeling left out', 'Seeking help'], rev: ['Recovery', 'Help arriving'], uText: 'Warmth and support are closer than they seem—do not hesitate to ask.', rText: 'A lean season is turning; accept support as stability returns.' }
  },
  {
    rank: 6,
    label: 'Six',
    Wands: { up: ['Victory', 'Recognition', 'Pride'], rev: ['Ego check', 'Private win'], uText: 'Public recognition and hard-won confidence crown your efforts.', rText: 'Measure success by your own integrity rather than applause.' },
    Cups: { up: ['Nostalgia', 'Sweet memories', 'Innocence'], rev: ['Living in the past', 'Outgrowing old ties'], uText: 'Warm memories or an old connection bring comfort and gentle insight.', rText: 'Honor the past without letting it keep you from the present.' },
    Swords: { up: ['Transition', 'Calmer waters', 'Moving on'], rev: ['Unfinished baggage', 'Reluctance'], uText: 'You are leaving turbulent waters behind for steadier ground.', rText: 'Release old baggage so your crossing can feel truly lighter.' },
    Pentacles: { up: ['Generosity', 'Reciprocity', 'Fair exchange'], rev: ['Strings attached', 'One-sided giving'], uText: 'Balanced giving and receiving creates shared prosperity.', rText: 'Ensure generosity flows both ways without quiet resentment.' }
  },
  {
    rank: 7,
    label: 'Seven',
    Wands: { up: ['Perseverance', 'Standing ground', 'Courage'], rev: ['Exhaustion', 'Giving in'], uText: 'Hold your convictions steady; you have the higher ground.', rText: 'Pick which battles truly matter so you do not burn out defending everything.' },
    Cups: { up: ['Daydreams', 'Many choices', 'Illusion'], rev: ['Clarity', 'Grounded choice'], uText: 'Options shimmer before you—discern substance from fantasy.', rText: 'Mirages fade, leaving one clear, realistic path to choose.' },
    Swords: { up: ['Strategy', 'Discretion', 'Cleverness'], rev: ['Confession', 'Exposed secret'], uText: 'Act with quiet strategy and keep your plans close until ready.', rText: 'Half-truths or shortcuts unravel; honesty is the cleanest route.' },
    Pentacles: { up: ['Patience', 'Long-term harvest', 'Assessment'], rev: ['Impatience', 'Wasted effort'], uText: 'Seeds take time to mature. Tend your craft steadily and trust the harvest.', rText: 'Review where your effort goes; redirect energy toward higher yield.' }
  },
  {
    rank: 8,
    label: 'Eight',
    Wands: { up: ['Swift movement', 'Messages', 'Momentum'], rev: ['Delays', 'Miscommunication'], uText: 'Events accelerate rapidly—expect clear news and swift progress.', rText: 'Slow down and double-check details before sending things flying.' },
    Cups: { up: ['Walking away', 'Deeper search', 'Maturity'], rev: ['Fear of leaving', 'Lingering'], uText: 'Outgrowing what no longer fulfills you takes courage; seek deeper truth.', rText: 'Hesitating at the doorway keeps you stuck between worlds.' },
    Swords: { up: ['Mental trap', 'Limiting beliefs', 'Paralysis'], rev: ['Self-liberation', 'New perspective'], uText: 'The bindings are mostly thoughts. Look closely—you can step free.', rText: 'You are loosening self-imposed limits and reclaiming your voice.' },
    Pentacles: { up: ['Diligence', 'Mastery', 'Steady craft'], rev: ['Perfectionism', 'Monotony'], uText: 'Dedicated daily practice sharpens your skill into quiet mastery.', rText: 'Don’t lose sight of the bigger purpose in endless repetitive details.' }
  },
  {
    rank: 9,
    label: 'Nine',
    Wands: { up: ['Resilience', 'Last stretch', 'Vigilance'], rev: ['Fatigue', 'Defensive walls'], uText: 'Battle-tested and close to the finish—stay steady one step longer.', rText: 'Lowering rigid defenses lets trusted allies help carry the load.' },
    Cups: { up: ['Wish fulfilled', 'Contentment', 'Gratitude'], rev: ['Shallow pleasure', 'Unmet longing'], uText: 'Deep satisfaction and heartfelt gratitude mark this moment.', rText: 'Look beneath surface comforts for what truly nourishes your soul.' },
    Swords: { up: ['Worry', 'Sleepless mind', 'Anxiety'], rev: ['Relief', 'Perspective', 'Reaching out'], uText: 'Nighttime fears loom larger than daylight reality—share what weighs on you.', rText: 'Morning light dissolves heavy worry as you face things calmly.' },
    Pentacles: { up: ['Independence', 'Refinement', 'Self-sufficiency'], rev: ['Overwork', 'Financial dependence'], uText: 'Enjoy the fruits of your own discipline, grace, and independence.', rText: 'True luxury includes time to enjoy what you have built.' }
  },
  {
    rank: 10,
    label: 'Ten',
    Wands: { up: ['Heavy burden', 'Overload', 'Responsibility'], rev: ['Delegating', 'Setting down weight'], uText: 'You are carrying too much alone. Delegate or set down what isn’t yours.', rText: 'Relief comes as you release unnecessary obligations.' },
    Cups: { up: ['Lasting joy', 'Harmony', 'Emotional fullness'], rev: ['Family tension', 'Disconnected values'], uText: 'Deep belonging, peace, and shared joy bless your home and heart.', rText: 'Tend to small unspoken tensions so harmony can breathe.' },
    Swords: { up: ['Final ending', 'Rock bottom', 'Dawn ahead'], rev: ['Recovery', 'Resilience'], uText: 'The hardest part is over. Look toward the golden horizon rising behind it.', rText: 'Slowly rising from exhaustion—the worst has already passed.' },
    Pentacles: { up: ['Legacy', 'Generational wealth', 'Lasting security'], rev: ['Family dispute', 'Shaky foundation'], uText: 'Enduring stability, heritage, and shared abundance support your future.', rText: 'Tend carefully to long-term plans and shared agreements.' }
  },
  {
    rank: 11,
    label: 'Page',
    Wands: { up: ['Enthusiasm', 'Curiosity', 'Spark of news'], rev: ['Restless distraction', 'Hasty start'], uText: 'Playful curiosity and exciting news invite you to explore boldly.', rText: 'Channel scattered excitement into one concrete first step.' },
    Cups: { up: ['Gentle message', 'Creative wonder', 'Sensitivity'], rev: ['Moodiness', 'Shyness'], uText: 'An unexpected tender gesture or poetic intuition arrives.', rText: 'Protect your sensitivity while expressing feelings honestly.' },
    Swords: { up: ['Sharp curiosity', 'Vigilance', 'Quick wit'], rev: ['Gossip', 'Sharp tongue'], uText: 'Ask probing questions and gather facts with an alert, open mind.', rText: 'Use your quick wit to clarify rather than cut.' },
    Pentacles: { up: ['Study', 'Apprenticeship', 'Practical news'], rev: ['Procrastination', 'Short focus'], uText: 'A promising opportunity to learn a valuable, grounded skill appears.', rText: 'Commit to steady follow-through rather than daydreaming.' }
  },
  {
    rank: 12,
    label: 'Knight',
    Wands: { up: ['Bold action', 'Adventure', 'Charisma'], rev: ['Impulsiveness', 'Burnout'], uText: 'Charge ahead with fearless enthusiasm and magnetic energy.', rText: 'Temper speed with foresight so passion doesn’t scatter.' },
    Cups: { up: ['Romantic gesture', 'Idealist', 'Graceful pursuit'], rev: ['Unrealistic fantasy', 'Mixed signals'], uText: 'Follow your heart’s vision with poetic grace and sincerity.', rText: 'Ground romantic ideals in consistent, honest action.' },
    Swords: { up: ['Swift intellect', 'Directness', 'Decisive charge'], rev: ['Reckless haste', 'Bluntness'], uText: 'Cut through hesitation with swift, principled, decisive action.', rText: 'Slow down enough to hear others before charging forward.' },
    Pentacles: { up: ['Steady progress', 'Reliability', 'Methodical'], rev: ['Stubborn rut', 'Overcaution'], uText: 'Patient, unshakeable consistency guarantees lasting results.', rText: 'Don’t let routine turn into rigidity; welcome fresh air.' }
  },
  {
    rank: 13,
    label: 'Queen',
    Wands: { up: ['Radiant confidence', 'Warmth', 'Magnetism'], rev: ['Self-doubt', 'Jealousy'], uText: 'Lead with vibrant authenticity, warmth, and fearless self-belief.', rText: 'Reclaim your natural glow without comparing yourself to others.' },
    Cups: { up: ['Deep empathy', 'Psychic grace', 'Emotional wisdom'], rev: ['Absorbing others’ pain', 'Boundary blur'], uText: 'Your compassionate intuition sees straight into the heart of things.', rText: 'Keep gentle emotional boundaries so your empathy stays clear.' },
    Swords: { up: ['Clear boundaries', 'Honesty', 'Discerning mind'], rev: ['Coldness', 'Bitterness'], uText: 'Speak truth with poised clarity, independence, and grace.', rText: 'Pair sharp honesty with warmth so clarity doesn’t turn icy.' },
    Pentacles: { up: ['Nurturing abundance', 'Practical wisdom', 'Comfort'], rev: ['Neglecting self', 'Work-life imbalance'], uText: 'Create grounded comfort, abundance, and quiet care around you.', rText: 'Remember to nurture yourself with the same care you give your work.' }
  },
  {
    rank: 14,
    label: 'King',
    Wands: { up: ['Visionary leadership', 'Bold mastery', 'Inspiration'], rev: ['Domineering', 'Impatience'], uText: 'Lead with grand vision, decisive courage, and inspiring presence.', rText: 'Listen to collaborators rather than forcing every outcome alone.' },
    Cups: { up: ['Emotional mastery', 'Calm diplomacy', 'Wisdom'], rev: ['Suppressed feelings', 'Mood manipulation'], uText: 'Steady emotional maturity and quiet diplomacy guide stormy waters.', rText: 'Acknowledge hidden feelings honestly instead of bottling them.' },
    Swords: { up: ['Intellectual authority', 'Truth', 'Fair judgment'], rev: ['Overly critical', 'Cold detachment'], uText: 'Apply clear logic, ethical standards, and impartial wisdom.', rText: 'Balance incisive analysis with human understanding.' },
    Pentacles: { up: ['Prosperity', 'Stewardship', 'Grounded mastery'], rev: ['Material obsession', 'Rigidity'], uText: 'Wise, patient stewardship turns vision into enduring abundance.', rText: 'True wealth serves life and generosity, not mere accumulation.' }
  }
];

function buildMinorArcana() {
  const cards = [];
  const suits = ['Wands', 'Cups', 'Swords', 'Pentacles'];
  for (const suit of suits) {
    const meta = SUIT_META[suit];
    for (const r of MINOR_RANKS) {
      const data = r[suit];
      cards.push({
        id: `${suit.toLowerCase()}-${r.rank}`,
        number: r.rank,
        roman: r.rank <= 10 ? String(r.rank) : r.label[0],
        name: `${r.label} of ${suit}`,
        arcana: 'Minor',
        suit,
        element: meta.element,
        motif: meta.motif,
        uprightKeywords: data.up,
        reversedKeywords: data.rev,
        uprightMeaning: data.uText,
        reversedMeaning: data.rText
      });
    }
  }
  return cards;
}

export const FULL_DECK = [...MAJOR_ARCANA, ...buildMinorArcana()];
