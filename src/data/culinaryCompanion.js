export const POPULAR_SEARCH_SUGGESTIONS = [
  'Kachchi Mutton',
  'Seeraga Samba',
  'Kathal Biryani',
  'Mirchi ka Salan',
  'Kolkata Aloo',
  'Donne Biryani',
  'Lucknowi Yakhni',
  'Malabar Prawn',
];

export const ATLAS_REGIONS = [
  {
    id: 'old-delhi',
    city: 'Old Delhi',
    regionKey: 'Mughlai',
    topicFilter: 'Mughlai',
    x: 162,
    y: 122,
    rice: 'Golden Sella Basmati',
    route: 'Mughal Imperial Court → Matia Mahal Bazaars',
    summary:
      'Hearty Purani Dilli degs pairing sturdy Golden Sella grains with green-chilli pickle (mirch ka achar) and aromatic kewra.',
    streetSpots: ['Al Jawahar', 'Babu Shahi Bawarchi', 'Karim’s Jama Masjid'],
  },
  {
    id: 'lucknow',
    city: 'Lucknow',
    regionKey: 'Lucknowi',
    topicFilter: 'Lucknowi',
    x: 205,
    y: 145,
    rice: 'Dehraduni / Aged Basmati',
    route: 'Awadhi Rakabdar Kitchens (Chowk)',
    summary:
      'Whisper-soft Pakki yakhni steeped with muslin potli spices, yellow chilli, mace, rose water, and meetha ittar.',
    streetSpots: ['Idris Ki Biryani', 'Wahid Biryani', 'Tunday Kababi'],
  },
  {
    id: 'kolkata',
    city: 'Kolkata',
    regionKey: 'Kolkata',
    topicFilter: 'Kolkata',
    x: 292,
    y: 196,
    rice: 'Extra-Long Aged Basmati',
    route: 'Nawab Wajid Ali Shah Exile (1856) → Metiabruz',
    summary:
      'Subtle Awadhi-inspired mutton crowned with saffron-braised Chandramukhi potatoes, boiled egg, and delicate sweet ittar.',
    streetSpots: ['Arsalan Park Circus', 'Royal Indian Hotel', 'Oudh 1590'],
  },
  {
    id: 'karachi-sindh',
    city: 'Sindh / Karachi',
    regionKey: 'Mughlai',
    topicFilter: 'Sindhi',
    x: 68,
    y: 168,
    rice: 'Aged Sella / Basmati',
    route: 'Indus Delta Spice & Dried Plum Route',
    summary:
      'High-contrast sweet-tart-fiery layering bursting with aloo bukhara (dried plums), crisp potato wedges, tomatoes, and mint.',
    streetSpots: ['Student Biryani', 'Al-Rehman Biryani', 'Ghausia'],
  },
  {
    id: 'hyderabad',
    city: 'Hyderabad',
    regionKey: 'Hyderabadi',
    topicFilter: 'Hyderabadi',
    x: 178,
    y: 274,
    rice: '2-Year Aged Basmati',
    route: 'Persian Pilaf × Deccani Spice Synthesis',
    summary:
      'Raw papaya & hung-curd marinated Kachchi gosht sealed beneath 70%-boiled basmati, crispy birista, and Kashmiri saffron.',
    streetSpots: ['Hotel Shadab', 'Original Bawarchi', 'Shah Ghouse'],
  },
  {
    id: 'bhatkal',
    city: 'Bhatkal',
    regionKey: 'Other',
    topicFilter: 'Bhatkali',
    x: 132,
    y: 332,
    rice: 'Basmati or Jeerakasala',
    route: 'Uttara Kannada Navayath Maritime Coast',
    summary:
      'Fiery onion-chilli-curry-leaf bhuna layered beneath stark snow-white rice—famously skipping yogurt and saffron.',
    streetSpots: ['Navayath Home Kitchens', 'Mangalore Coastal Inns'],
  },
  {
    id: 'bengaluru',
    city: 'Bengaluru',
    regionKey: 'Donne',
    topicFilter: 'Donne',
    x: 168,
    y: 356,
    rice: 'Seeraga Samba',
    route: 'Old Bengaluru Military Hotel Lineage',
    summary:
      'Emerald coriander-mint-green chilli paste with methi and black pepper served steaming in dried areca-palm leaf bowls.',
    streetSpots: ['Shivaji Military Hotel', 'Ranganna Military Hotel'],
  },
  {
    id: 'ambur',
    city: 'Ambur',
    regionKey: 'Ambur / Dindigul',
    topicFilter: 'Ambur',
    x: 196,
    y: 365,
    rice: 'Aged Seeraga Samba',
    route: 'Arcot Nawabi Palar River Trail',
    summary:
      'Coral-hued Seeraga Samba infused with soaked dried red chilli paste and sour curd—no turmeric, always paired with brinjal khatta.',
    streetSpots: ['Ambur Star Briyani (Est. 1890)', 'Rahmania'],
  },
  {
    id: 'thalassery',
    city: 'Thalassery',
    regionKey: 'Malabar',
    topicFilter: 'Malabar',
    x: 146,
    y: 390,
    rice: 'Wayanad Kaima / Jeerakasala',
    route: 'Arab Maritime Spice Coast (Malabar)',
    summary:
      'Ghee-toasted short-grain Kaima rice, caramelized shallots, roasted cashews, plump raisins, and fragrant fennel.',
    streetSpots: ['Paragon Kozhikode', 'Paris Presidency', 'Rahmath'],
  },
  {
    id: 'dindigul',
    city: 'Dindigul',
    regionKey: 'Ambur / Dindigul',
    topicFilter: 'Dindigul',
    x: 178,
    y: 404,
    rice: 'Seeraga Samba',
    route: 'Kongunadu Stone-Flower & Shallot Craft',
    summary:
      'Peppery mutton cooked with crushed sambar shallots, kalpasi (black stone flower), marathi moggu, and tangy curd.',
    streetSpots: ['Dindigul Thalappakatti (Est. 1957)', 'Venu Biriyani'],
  },
];

export const REGIONAL_PAIRINGS = {
  Hyderabadi: [
    { name: 'Mirchi ka Salan', note: 'Roasted peanut, sesame & tamarind chilli gravy', query: 'Mirchi ka Salan recipe' },
    { name: 'Burani Raita', note: 'Whipped yogurt tempered with garlic & roasted cumin', query: 'Burani Raita recipe' },
    { name: 'Double Ka Meetha', note: 'Saffron-milk bread pudding with khoya & pistachios', query: 'Double Ka Meetha recipe' },
  ],
  Lucknowi: [
    { name: 'Galouti Kebab', note: 'Melt-in-mouth smoked minced kebabs', query: 'Lucknowi Galouti Kebab recipe' },
    { name: 'Sheermal', note: 'Saffron-brushed sweet flatbread from the tandoor', query: 'Lucknowi Sheermal recipe' },
    { name: 'Mint-Garlic Raita', note: 'Cooling yogurt balancing kewra & rose aroma', query: 'Mint raita recipe' },
  ],
  Kolkata: [
    { name: 'Mutton Chaap', note: 'Slow-braised ribs in rich poppy-cashew gravy', query: 'Kolkata Mutton Chaap recipe' },
    { name: 'Firni', note: 'Chilled ground-rice pudding set in earthen matkas', query: 'Kolkata Phirni recipe' },
    { name: 'Cucumber-Onion Raita', note: 'Crisp salted yogurt relish', query: 'Biryani raita recipe' },
  ],
  Malabar: [
    { name: 'Date & Lime Pickle', note: 'Sweet-tangy coastal condiment cutting ghee richness', query: 'Malabar date pickle biryani recipe' },
    { name: 'Sulaimani Black Tea', note: 'Spiced cardamom-lemon digestif after biryani', query: 'Malabar Sulaimani chai recipe' },
    { name: 'Crispy Pappadam & Chammanthi', note: 'Crunchy contrast & grated coconut chutney', query: 'Malabar chammanthi raita' },
  ],
  Donne: [
    { name: 'Mutton Chops / Kheema Vada', note: 'Peppery Bengaluru military hotel starter', query: 'Bengaluru mutton chops military hotel' },
    { name: 'Kheema Gojju', note: 'Spicy minced mutton gravy drizzled over rice', query: 'Donne biryani gravy sherva recipe' },
    { name: 'Boiled Egg & Onion Pachadi', note: 'Classic side pairing on the palm-leaf donne', query: 'Onion raita pachadi recipe' },
  ],
  'Ambur / Dindigul': [
    { name: 'Ennai Kathirikai (Brinjal Khatta)', note: 'Tangy roasted-sesame tamarind eggplant curry', query: 'Ennai Kathirikai biryani brinjal recipe' },
    { name: 'Mutton Dalcha', note: 'Bottle-gourd & chana dal lentil stew', query: 'Mutton dalcha biryani side recipe' },
    { name: 'Thayir Pachadi', note: 'Crisp shallot & green chilli curd salad', query: 'Onion thayir pachadi recipe' },
  ],
  Mughlai: [
    { name: 'Red Chilli-Garlic Chutney', note: 'Fiery Old Delhi deg condiment', query: 'Delhi biryani red garlic chutney' },
    { name: 'Shahi Tukda', note: 'Ghee-fried crisp bread in saffron rabri', query: 'Old Delhi Shahi Tukda recipe' },
    { name: 'Boondi Raita', note: 'Crisp spiced chickpea pearls in chilled curd', query: 'Boondi raita recipe' },
  ],
  Other: [
    { name: 'Mirchi ka Salan', note: 'Nutty Hyderabadi peanut-sesame gravy', query: 'Mirchi ka Salan recipe' },
    { name: 'Burani Raita', note: 'Garlic-cumin whipped yogurt', query: 'Burani Raita recipe' },
    { name: 'Shorba / Sherva', note: 'Aromatic spiced biryani bone broth', query: 'Biryani sherva gravy recipe' },
  ],
};

export function getCookAlongForVideo(video) {
  const region = video?.region || 'Hyderabadi';
  const protein = video?.protein || 'Chicken';

  const proteinItem =
    protein === 'Mutton'
      ? { name: 'Bone-in goat / mutton', amount: 750, unit: 'g', group: 'Marinade & Base' }
      : protein === 'Vegetarian / Jackfruit'
        ? { name: 'Young jackfruit (kathal) or paneer & mixed veg', amount: 650, unit: 'g', group: 'Marinade & Base' }
        : protein === 'Seafood'
          ? { name: 'Cleaned tiger prawns / firm coastal fish', amount: 600, unit: 'g', group: 'Marinade & Base' }
          : protein === 'Beef / Buff'
            ? { name: 'Slow-braised beef / buff chuck cubes', amount: 750, unit: 'g', group: 'Marinade & Base' }
            : protein === 'Egg'
              ? { name: 'Hard-boiled eggs, scored', amount: 6, unit: 'pcs', group: 'Marinade & Base' }
              : { name: 'Curry-cut chicken (thighs & drumsticks)', amount: 750, unit: 'g', group: 'Marinade & Base' };

  const riceItem =
    region === 'Donne' || region === 'Ambur / Dindigul'
      ? { name: 'Aged Seeraga Samba rice, soaked 20m', amount: 500, unit: 'g', group: 'Rice & Aromatics' }
      : region === 'Malabar'
        ? { name: 'Kaima / Jeerakasala short-grain rice', amount: 500, unit: 'g', group: 'Rice & Aromatics' }
        : { name: 'Aged long-grain basmati rice, soaked 40m', amount: 500, unit: 'g', group: 'Rice & Aromatics' };

  const khadaSpice =
    region === 'Donne'
      ? { name: 'Coriander, mint, green chillies & methi paste', amount: 2, unit: 'cups', group: 'Marinade & Base' }
      : region === 'Ambur / Dindigul'
        ? { name: 'Soaked Guntur red chillies / kalpasi spice paste', amount: 2.5, unit: 'tbsp', group: 'Marinade & Base' }
        : { name: 'Khada masala (shahi jeera, cardamom, cloves, cinnamon)', amount: 1.5, unit: 'tbsp', group: 'Rice & Aromatics' };

  const ingredients = [
    proteinItem,
    { name: 'Thick curd (yogurt), whisked', amount: 180, unit: 'g', group: 'Marinade & Base' },
    { name: 'Crispy golden birista (fried onions)', amount: 1.5, unit: 'cups', group: 'Marinade & Base' },
    { name: 'Fresh ginger-garlic paste', amount: 3, unit: 'tbsp', group: 'Marinade & Base' },
    khadaSpice,
    riceItem,
    { name: 'Desi ghee & birista oil', amount: 4, unit: 'tbsp', group: 'Rice & Aromatics' },
    { name: 'Saffron strands steeped in warm milk', amount: 0.25, unit: 'cup', group: 'Rice & Aromatics' },
    { name: 'Fresh mint (pudina) & coriander leaves', amount: 1, unit: 'cup', group: 'Rice & Aromatics' },
  ];

  const isShortGrain = region === 'Donne' || region === 'Ambur / Dindigul' || region === 'Malabar';
  const timers = isShortGrain
    ? [
        { id: 'soak', label: 'Short-Grain Soak', seconds: 20 * 60, tip: 'Soak Seeraga Samba / Kaima gently' },
        { id: 'dum', label: 'Low-Heat Dum', seconds: 15 * 60, tip: 'Steam covered on preheated tawa' },
        { id: 'rest', label: 'Resting Phase', seconds: 10 * 60, tip: 'Let moisture settle before fluffing' },
      ]
    : [
        { id: 'parboil', label: 'Rice Par-Boil (70%)', seconds: 6 * 60, tip: 'Rolling salted water until clean snap' },
        { id: 'high', label: 'Initial High Steam', seconds: 5 * 60, tip: 'Build pressure inside sealed handi' },
        { id: 'dum', label: 'Slow Tawa Dum', seconds: protein === 'Mutton' ? 35 * 60 : 25 * 60, tip: 'Lowest flame over heavy cast-iron tawa' },
        { id: 'rest', label: 'Off-Heat Rest', seconds: 12 * 60, tip: 'Never open immediately after flame off' },
      ];

  return { baseServings: 4, ingredients, timers };
}

export function extractChaptersFromVideo(video) {
  const desc = video?.description || '';
  const regex = /\b(?:(\d{1,2}):)?(\d{1,2}):(\d{2})\s*[-–•]?\s*([^\n\r]+)/g;
  const parsed = [];
  let m;
  while ((m = regex.exec(desc)) !== null && parsed.length < 6) {
    const hrs = m[1] ? Number(m[1]) : 0;
    const mins = Number(m[2]);
    const secs = Number(m[3]);
    const totalSec = hrs * 3600 + mins * 60 + secs;
    const label = m[4].trim().slice(0, 32);
    if (label) {
      parsed.push({
        seconds: totalSec,
        timeLabel: m[1] ? `${m[1]}:${m[2]}:${m[3]}` : `${m[2]}:${m[3]}`,
        label,
      });
    }
  }

  if (parsed.length >= 2) return parsed;

  // Provide helpful proportional recipe stage markers based on total duration
  const dur = Math.max(180, Number(video?.durationSeconds) || 600);
  const stages = [
    { ratio: 0.0, label: 'Intro & Spices' },
    { ratio: 0.22, label: 'Marinade / Base' },
    { ratio: 0.52, label: 'Rice Par-Boil' },
    { ratio: 0.78, label: 'Layering & Dum' },
  ];

  return stages.map((st) => {
    const sec = Math.floor(dur * st.ratio);
    const mm = Math.floor(sec / 60);
    const ss = String(sec % 60).padStart(2, '0');
    return {
      seconds: sec,
      timeLabel: `${mm}:${ss}`,
      label: st.label,
    };
  });
}
