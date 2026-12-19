export const POPULAR_SEARCH_SUGGESTIONS = [
  'Chicken biryani',
  'Mutton biryani',
  'Egg biryani',
  'Pressure cooker',
  'Paneer biryani',
  'Easy biryani',
  'Prawn biryani',
  'Kolkata biryani',
  'Mirchi ka salan',
  'Raita',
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

function ing(name, amount, unit, group) {
  return { name, amount, unit, group };
}

const GROUP_MARINADE = 'Protein & marinade';
const GROUP_RICE = 'Rice & dum';
const GROUP_FINISH = 'Finish & garnish';

// Title and description only: the labels 'Ambur / Dindigul' and 'Vegetarian / Jackfruit' each name two things
function videoText(video) {
  return `${video?.title || ''} ${video?.description || ''}`.toLowerCase();
}

function detectRecipeStyle(video) {
  const text = videoText(video);
  const region = video?.region || '';

  if (/\b(donne|military hotel|nati)\b/.test(text) || region === 'Donne') return 'donne';
  if (/\b(dindigul|kalpasi|thalappakatti|stone flower|marathi moggu)\b/.test(text)) return 'dindigul';
  if (/\b(ambur|vaniyambadi|guntur red)\b/.test(text)) return 'ambur';
  if (region === 'Ambur / Dindigul') return 'ambur';
  if (/\b(malabar|thalassery|kaima|jeerakasala|kozhikode|chemmeen)\b/.test(text) || region === 'Malabar') {
    return 'malabar';
  }
  if (/\b(kolkata|calcutta|chandramukhi|metiabruz|wajid)\b/.test(text) || region === 'Kolkata') {
    return 'kolkata';
  }
  if (/\b(matka|clay pot|earthen)\b/.test(text)) return 'matka';
  if (/\b(kathal|jackfruit)\b/.test(text)) return 'kathal';
  if (/\b(subz|paneer handi|vegetable dum|veg dum)\b/.test(text) || video?.protein === 'Vegetarian / Jackfruit') {
    return 'subz';
  }
  if (
    /\b(lucknow|lucknowi|awadhi|awadh|pukki|pakki|yakhni|potli)\b/.test(text) ||
    region === 'Lucknowi'
  ) {
    return 'lucknowi';
  }
  if (/\b(hyderab|kachchi|kache gosht|nizami|bawarchi)\b/.test(text) || region === 'Hyderabadi') {
    return 'hyderabadi';
  }
  if (region === 'Mughlai') return 'mughlai';
  return 'hyderabadi';
}

function proteinKind(video, style) {
  const text = videoText(video);
  if (style === 'kathal') return 'kathal';
  if (style === 'subz') return 'subz';
  if (video?.protein === 'Seafood' || /\b(prawn|shrimp|chemmeen|fish)\b/.test(text)) return 'seafood';
  if (video?.protein === 'Beef / Buff' || /\b(beef|buff|erachi)\b/.test(text)) return 'beef';
  if (video?.protein === 'Vegetarian / Jackfruit') {
    return /\bkathal|jackfruit\b/.test(text) ? 'kathal' : 'subz';
  }
  if (video?.protein === 'Egg' && /\bchicken\b/.test(text)) return 'egg-chicken';
  if (video?.protein === 'Egg' || /\begg biryani|anda\b/.test(text)) return 'egg';
  if (video?.protein === 'Mutton' || /\b(mutton|gosht|goat|lamb)\b/.test(text)) return 'mutton';
  return 'chicken';
}

function proteinLine(kind, style) {
  const heavy = style === 'hyderabadi' || style === 'lucknowi' || style === 'mughlai';
  if (kind === 'mutton') {
    return ing(
      heavy ? 'Bone-in goat or mutton, 1-inch pieces' : 'Bone-in mutton, medium pieces',
      style === 'kolkata' ? 700 : 750,
      'g',
      GROUP_MARINADE
    );
  }
  if (kind === 'seafood') {
    return ing('Cleaned tiger prawns, deveined', 500, 'g', GROUP_MARINADE);
  }
  if (kind === 'beef') {
    return ing('Beef or buff chuck, cubed for a slow braise', 800, 'g', GROUP_MARINADE);
  }
  if (kind === 'kathal') {
    return ing('Young jackfruit, cored and cut like meat', 600, 'g', GROUP_MARINADE);
  }
  if (kind === 'subz') {
    return ing('Mixed vegetables (carrot, beans, peas, potato)', 450, 'g', GROUP_MARINADE);
  }
  if (kind === 'egg') {
    return ing('Eggs, hard-boiled and scored', 6, 'pcs', GROUP_MARINADE);
  }
  if (kind === 'egg-chicken') {
    return ing('Curry-cut chicken, plus 4 scored boiled eggs', 500, 'g', GROUP_MARINADE);
  }
  return ing(
    'Curry-cut chicken, bone-in thighs and drumsticks',
    style === 'malabar' || style === 'donne' ? 700 : 800,
    'g',
    GROUP_MARINADE
  );
}

function basmatiPot(saltTbsp = 1.5) {
  return [
    ing('Aged long-grain basmati, soaked 40 minutes', 400, 'g', GROUP_RICE),
    ing('Water, for par-boiling the rice', 2000, 'ml', GROUP_RICE),
    ing('Salt, for the rice water', saltTbsp, 'tbsp', GROUP_RICE),
    ing('Green cardamom', 4, 'pcs', GROUP_RICE),
    ing('Cloves', 4, 'pcs', GROUP_RICE),
    ing('Cinnamon stick', 1, 'pc', GROUP_RICE),
    ing('Bay leaves', 2, 'pcs', GROUP_RICE),
  ];
}

function shortGrainPot(riceName, riceG, waterMl) {
  return [
    ing(riceName, riceG, 'g', GROUP_RICE),
    ing('Water, to cook the rice', waterMl, 'ml', GROUP_RICE),
    ing('Salt', 2, 'tsp', GROUP_RICE),
  ];
}

function saffronFinish(milkTbsp = 3, strands = 15) {
  return [
    ing('Saffron strands', strands, 'pcs', GROUP_FINISH),
    ing('Warm milk, to steep the saffron', milkTbsp, 'tbsp', GROUP_FINISH),
  ];
}

function buildIngredients(style, kind) {
  const protein = proteinLine(kind, style);
  const isMutton = kind === 'mutton';

  if (style === 'hyderabadi') {
    return [
      protein,
      ...(isMutton ? [ing('Raw papaya paste, to tenderize', 1, 'tsp', GROUP_MARINADE)] : []),
      ing('Thick hung curd, whisked', isMutton ? 220 : 200, 'g', GROUP_MARINADE),
      ing('Ginger-garlic paste', isMutton ? 2.5 : 2, 'tbsp', GROUP_MARINADE),
      ing('Green chillies, slit', isMutton ? 6 : 5, 'pcs', GROUP_MARINADE),
      ing('Kashmiri red chilli powder', isMutton ? 2 : 1.5, 'tsp', GROUP_MARINADE),
      ing('Turmeric powder', 0.5, 'tsp', GROUP_MARINADE),
      ing('Lemon juice', 1.5, 'tbsp', GROUP_MARINADE),
      ing('Salt, for the marinade', 2, 'tsp', GROUP_MARINADE),
      ing('Mint leaves, chopped', 0.5, 'cup', GROUP_MARINADE),
      ing('Coriander leaves, chopped', 0.5, 'cup', GROUP_MARINADE),
      ing('Onions, thinly sliced for birista', 3, 'pcs', GROUP_MARINADE),
      ing('Oil, to fry the onions', 60, 'ml', GROUP_MARINADE),
      ...basmatiPot(),
      ing('Shahi jeera', 0.75, 'tsp', GROUP_RICE),
      ing('Desi ghee', 3, 'tbsp', GROUP_RICE),
      ing('Crispy birista, for layering', 1, 'cup', GROUP_FINISH),
      ...saffronFinish(),
      ing('Kewra water', 0.5, 'tsp', GROUP_FINISH),
    ];
  }

  if (style === 'lucknowi') {
    return [
      protein,
      ing('Thick curd', 150, 'g', GROUP_MARINADE),
      ing('Ginger-garlic paste', 1.5, 'tbsp', GROUP_MARINADE),
      ing('Yellow chilli powder', 1, 'tsp', GROUP_MARINADE),
      ing('Salt', 1.75, 'tsp', GROUP_MARINADE),
      ing('Water, for the yakhni', isMutton ? 900 : 750, 'ml', GROUP_MARINADE),
      ing('Black peppercorns, for the potli', 8, 'pcs', GROUP_MARINADE),
      ing('Mace blade', 1, 'pc', GROUP_MARINADE),
      ing('Nutmeg, freshly grated', 0.25, 'tsp', GROUP_MARINADE),
      ...basmatiPot(1.25),
      ing('Desi ghee', 4, 'tbsp', GROUP_RICE),
      ing('Fried onions, pale gold', 0.75, 'cup', GROUP_FINISH),
      ...saffronFinish(3, 12),
      ing('Rose water', 1, 'tsp', GROUP_FINISH),
      ing('Kewra water', 0.5, 'tsp', GROUP_FINISH),
      ing('Mint leaves', 0.25, 'cup', GROUP_FINISH),
    ];
  }

  if (style === 'kolkata') {
    return [
      protein,
      ing('Potatoes, peeled and halved (Chandramukhi or similar)', 2, 'pcs', GROUP_MARINADE),
      ing('Eggs, hard-boiled', 2, 'pcs', GROUP_MARINADE),
      ing('Hung curd', 100, 'g', GROUP_MARINADE),
      ing('Ginger-garlic paste', 1.5, 'tbsp', GROUP_MARINADE),
      ing('Mild red chilli powder', 1, 'tsp', GROUP_MARINADE),
      ing('Salt', 1.75, 'tsp', GROUP_MARINADE),
      ing('Sugar', 0.25, 'tsp', GROUP_MARINADE),
      ing('Nutmeg, grated', 0.25, 'tsp', GROUP_MARINADE),
      ...basmatiPot(1.25),
      ing('Desi ghee', 3, 'tbsp', GROUP_RICE),
      ing('Fried onions', 0.75, 'cup', GROUP_FINISH),
      ...saffronFinish(2, 10),
      ing('Kewra water', 1, 'tsp', GROUP_FINISH),
      ing('Rose water', 1, 'tsp', GROUP_FINISH),
      ing('Meetha ittar', 2, 'drops', GROUP_FINISH),
    ];
  }

  if (style === 'malabar') {
    const rice = shortGrainPot('Kaima or Jeerakasala rice, rinsed', 400, kind === 'seafood' ? 620 : 700);
    return [
      protein,
      ing(kind === 'beef' ? 'Shallots, sliced' : 'Onions, thinly sliced', kind === 'beef' ? 200 : 250, 'g', GROUP_MARINADE),
      ing('Ginger-garlic paste', 1.5, 'tbsp', GROUP_MARINADE),
      ing('Green chillies, slit', kind === 'seafood' ? 4 : 5, 'pcs', GROUP_MARINADE),
      ing('Fennel seeds, lightly crushed', kind === 'beef' ? 1.5 : 1, 'tsp', GROUP_MARINADE),
      ing('Turmeric powder', 0.5, 'tsp', GROUP_MARINADE),
      ing('Garam masala', 1, 'tsp', GROUP_MARINADE),
      ...(kind === 'beef' ? [ing('Coarsely crushed black pepper', 1.5, 'tsp', GROUP_MARINADE)] : []),
      ing('Thick curd', 80, 'g', GROUP_MARINADE),
      ing('Salt', 2, 'tsp', GROUP_MARINADE),
      ing('Green cardamom', 4, 'pcs', GROUP_MARINADE),
      ing('Cloves', 4, 'pcs', GROUP_MARINADE),
      ing('Cinnamon stick', 1, 'pc', GROUP_MARINADE),
      ...rice,
      ing('Ghee', kind === 'seafood' ? 4 : 5, 'tbsp', GROUP_RICE),
      ing('Cashews', 12, 'pcs', GROUP_FINISH),
      ing('Raisins', 1, 'tbsp', GROUP_FINISH),
      ing('Mint leaves', 0.5, 'cup', GROUP_FINISH),
      ing('Coriander leaves', 0.5, 'cup', GROUP_FINISH),
    ];
  }

  if (style === 'donne') {
    return [
      protein,
      ing('Onions, roughly chopped', 2, 'pcs', GROUP_MARINADE),
      ing('Fresh coriander, stems included', 2, 'cups', GROUP_MARINADE),
      ing('Mint leaves', 1, 'cup', GROUP_MARINADE),
      ing('Green chillies', 8, 'pcs', GROUP_MARINADE),
      ing('Ginger, crushed', 1.5, 'tbsp', GROUP_MARINADE),
      ing('Garlic, crushed', 1, 'tbsp', GROUP_MARINADE),
      ing('Methi (fenugreek) seeds', 0.5, 'tsp', GROUP_MARINADE),
      ing('Black pepper, crushed', 1, 'tsp', GROUP_MARINADE),
      ing('Garam masala', 1, 'tsp', GROUP_MARINADE),
      ing('Salt', 2, 'tsp', GROUP_MARINADE),
      ing('Oil', 3, 'tbsp', GROUP_MARINADE),
      ...shortGrainPot('Seeraga Samba rice, rinsed', 350, 700),
      ing('Coriander leaves, to finish', 0.25, 'cup', GROUP_FINISH),
    ];
  }

  if (style === 'ambur') {
    return [
      protein,
      ing('Dried red chillies, soaked and ground to a paste', 8, 'pcs', GROUP_MARINADE),
      ing('Sour curd', 200, 'g', GROUP_MARINADE),
      ing('Ginger-garlic paste', 2, 'tbsp', GROUP_MARINADE),
      ing('Onions, sliced', 3, 'pcs', GROUP_MARINADE),
      ing('Tomato, chopped', 1, 'pc', GROUP_MARINADE),
      ing('Mint leaves', 0.5, 'cup', GROUP_MARINADE),
      ing('Salt', 2, 'tsp', GROUP_MARINADE),
      ing('Cinnamon stick', 1, 'pc', GROUP_MARINADE),
      ing('Cloves', 4, 'pcs', GROUP_MARINADE),
      ing('Green cardamom', 3, 'pcs', GROUP_MARINADE),
      ing('Oil', 4, 'tbsp', GROUP_MARINADE),
      ...shortGrainPot('Aged Seeraga Samba rice', 400, 800),
      ing('Coriander leaves', 0.25, 'cup', GROUP_FINISH),
    ];
  }

  if (style === 'dindigul') {
    return [
      protein,
      ing('Sambar shallots, crushed', 200, 'g', GROUP_MARINADE),
      ing('Sour curd', 150, 'g', GROUP_MARINADE),
      ing('Ginger-garlic paste', 2, 'tbsp', GROUP_MARINADE),
      ing('Red chilli powder', 1.5, 'tsp', GROUP_MARINADE),
      ing('Black pepper, crushed', 1, 'tsp', GROUP_MARINADE),
      ing('Kalpasi (black stone flower)', 1, 'pc', GROUP_MARINADE),
      ing('Marathi moggu', 1, 'pc', GROUP_MARINADE),
      ing('Salt', 2, 'tsp', GROUP_MARINADE),
      ing('Oil', 3, 'tbsp', GROUP_MARINADE),
      ...shortGrainPot('Seeraga Samba rice', 400, 780),
      ing('Coriander leaves', 0.5, 'cup', GROUP_FINISH),
    ];
  }

  if (style === 'matka') {
    return [
      protein,
      ing('Thick curd', 150, 'g', GROUP_MARINADE),
      ing('Ginger-garlic paste', 1.5, 'tbsp', GROUP_MARINADE),
      ing('Kashmiri chilli powder', 2, 'tsp', GROUP_MARINADE),
      ing('Garam masala', 1, 'tsp', GROUP_MARINADE),
      ing('Lemon juice', 1, 'tbsp', GROUP_MARINADE),
      ing('Salt', 1.75, 'tsp', GROUP_MARINADE),
      ing('Onions, sliced for birista', 2, 'pcs', GROUP_MARINADE),
      ...basmatiPot(1.25),
      ing('Desi ghee', 2, 'tbsp', GROUP_RICE),
      ing('Crispy birista', 1, 'cup', GROUP_FINISH),
      ing('Kewra water', 0.5, 'tsp', GROUP_FINISH),
      ...saffronFinish(2, 10),
    ];
  }

  if (style === 'kathal') {
    return [
      protein,
      ing('Mustard oil or ghee, to sear the jackfruit', 2, 'tbsp', GROUP_MARINADE),
      ing('Thick curd', 150, 'g', GROUP_MARINADE),
      ing('Ginger-garlic paste', 1.5, 'tbsp', GROUP_MARINADE),
      ing('Kashmiri chilli powder', 1.5, 'tsp', GROUP_MARINADE),
      ing('Turmeric', 0.5, 'tsp', GROUP_MARINADE),
      ing('Garam masala', 1, 'tsp', GROUP_MARINADE),
      ing('Salt', 1.75, 'tsp', GROUP_MARINADE),
      ing('Mint leaves', 0.5, 'cup', GROUP_MARINADE),
      ...basmatiPot(),
      ing('Desi ghee', 3, 'tbsp', GROUP_RICE),
      ing('Fried onions', 1, 'cup', GROUP_FINISH),
      ...saffronFinish(),
      ing('Kewra water', 0.5, 'tsp', GROUP_FINISH),
    ];
  }

  if (style === 'subz') {
    return [
      protein,
      ing('Paneer, cubed', 200, 'g', GROUP_MARINADE),
      ing('Thick curd', 150, 'g', GROUP_MARINADE),
      ing('Ginger-garlic paste', 1.5, 'tbsp', GROUP_MARINADE),
      ing('Kashmiri chilli powder', 1.5, 'tsp', GROUP_MARINADE),
      ing('Turmeric', 0.5, 'tsp', GROUP_MARINADE),
      ing('Salt', 1.75, 'tsp', GROUP_MARINADE),
      ing('Onions, for birista', 3, 'pcs', GROUP_MARINADE),
      ...basmatiPot(),
      ing('Desi ghee', 3, 'tbsp', GROUP_RICE),
      ing('Crispy birista', 1.25, 'cups', GROUP_FINISH),
      ing('Mint and coriander, mixed', 0.75, 'cup', GROUP_FINISH),
      ...saffronFinish(),
    ];
  }

  if (style === 'mughlai') {
    return [
      protein,
      ing('Thick curd', 180, 'g', GROUP_MARINADE),
      ing('Ginger-garlic paste', 2, 'tbsp', GROUP_MARINADE),
      ing('Kashmiri chilli powder', 1.5, 'tsp', GROUP_MARINADE),
      ing('Green chillies, slit', 4, 'pcs', GROUP_MARINADE),
      ing('Salt', 2, 'tsp', GROUP_MARINADE),
      ing('Onions, for birista', 3, 'pcs', GROUP_MARINADE),
      ...basmatiPot(),
      ing('Shahi jeera', 0.5, 'tsp', GROUP_RICE),
      ing('Desi ghee', 3, 'tbsp', GROUP_RICE),
      ing('Crispy birista', 1, 'cup', GROUP_FINISH),
      ing('Mint leaves', 0.5, 'cup', GROUP_FINISH),
      ...saffronFinish(3, 12),
      ing('Kewra water', 0.5, 'tsp', GROUP_FINISH),
    ];
  }

  return [
    protein,
    ing('Thick curd', 180, 'g', GROUP_MARINADE),
    ing('Ginger-garlic paste', 2, 'tbsp', GROUP_MARINADE),
    ...basmatiPot(),
    ing('Desi ghee', 3, 'tbsp', GROUP_RICE),
    ing('Fried onions', 1, 'cup', GROUP_FINISH),
    ...saffronFinish(),
  ];
}

const RECIPE_COPY = {
  hyderabadi: {
    name: 'Hyderabadi Kachchi Dum Biryani',
    note: 'Raw marinade under 70% par-boiled basmati. Hung curd, birista, and a short kewra finish.',
  },
  lucknowi: {
    name: 'Lucknowi Pukki Yakhni Biryani',
    note: 'Meat cooked in a strained potli yakhni, then layered with lightly boiled basmati, rose, and kewra.',
  },
  kolkata: {
    name: 'Kolkata Aloo Biryani',
    note: 'Light Awadhi gravy with saffron potatoes, egg, kewra, and a few drops of meetha ittar.',
  },
  malabar: {
    name: 'Thalassery Malabar Biryani',
    note: 'Ghee-toasted Kaima rice with fennel, fried shallots, cashews, and raisins. No saffron.',
  },
  donne: {
    name: 'Bengaluru Donne Biryani',
    note: 'Emerald coriander-mint-chilli paste and Seeraga Samba. No curd and no saffron.',
  },
  ambur: {
    name: 'Ambur Star Chicken Biryani',
    note: 'Soaked red-chilli paste and sour curd on Seeraga Samba. Turmeric is left out.',
  },
  dindigul: {
    name: 'Dindigul Biryani',
    note: 'Crushed sambar shallots, kalpasi, pepper, and tangy curd with Seeraga Samba.',
  },
  matka: {
    name: 'Matka Chicken Dum Biryani',
    note: 'Tikka-spiced chicken sealed in a clay pot with kewra basmati and birista.',
  },
  kathal: {
    name: 'Kathal Dum Biryani',
    note: 'Seared young jackfruit treated like meat, finished with saffron milk and fried onions.',
  },
  subz: {
    name: 'Subz Dum Biryani',
    note: 'Charred vegetables and paneer layered with extra birista and saffron milk.',
  },
  mughlai: {
    name: 'Mughlai Deg Biryani',
    note: 'Home-scale deg biryani: curd marinade, shahi jeera, birista, and kewra basmati.',
  },
};

function timersFor(style, kind) {
  const slowMeat = kind === 'mutton' || kind === 'beef';
  if (style === 'donne' || style === 'ambur' || style === 'dindigul' || style === 'malabar') {
    return [
      { id: 'soak', label: 'Short-Grain Soak', seconds: 20 * 60, tip: 'Soak Seeraga Samba or Kaima until the grain softens' },
      { id: 'dum', label: 'Low-Heat Dum', seconds: slowMeat ? 25 * 60 : 15 * 60, tip: 'Cover and steam on a preheated tawa' },
      { id: 'rest', label: 'Resting Phase', seconds: 10 * 60, tip: 'Let the steam settle before you open the pot' },
    ];
  }
  return [
    { id: 'parboil', label: 'Rice Par-Boil (70%)', seconds: 6 * 60, tip: 'Rolling salted water until a grain snaps clean' },
    { id: 'high', label: 'Initial High Steam', seconds: 5 * 60, tip: 'Build pressure inside the sealed handi' },
    {
      id: 'dum',
      label: 'Slow Tawa Dum',
      seconds: slowMeat ? 40 * 60 : kind === 'seafood' ? 12 * 60 : 25 * 60,
      tip: 'Lowest flame over a heavy cast-iron tawa',
    },
    { id: 'rest', label: 'Off-Heat Rest', seconds: 12 * 60, tip: 'Keep the seal on after the flame goes off' },
  ];
}

/** The video says the meat is cooked before layering (pakke gosht), not put in raw (kachchi). */
export function usesCookedMeat(video) {
  const text = videoText(video);
  return /\b(pakk[ei]|cooked meat)\b/.test(text) && !/\bka[ck]?chch?i\b/.test(text);
}

export function getCookAlongForVideo(video) {
  const style = detectRecipeStyle(video);
  const kind = proteinKind(video, style);
  const copy =
    style === 'hyderabadi' && usesCookedMeat(video)
      ? {
          name: 'Hyderabadi Dum Biryani (cooked meat)',
          note: 'The meat is cooked first, then layered with half-cooked rice and kept on low heat.',
        }
      : RECIPE_COPY[style] || RECIPE_COPY.hyderabadi;
  const isHomeRecipe = video?.category === 'Recipes' || video?.category === 'Cooking Techniques';

  return {
    baseServings: 4,
    recipeName: copy.name,
    recipeNote: copy.note,
    generatedFor: isHomeRecipe
      ? 'Usual home amounts for this style of biryani'
      : 'Home-kitchen amounts for the biryani in this video',
    ingredients: buildIngredients(style, kind),
    timers: timersFor(style, kind),
  };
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
    { ratio: 0.0, label: 'Start & masala' },
    { ratio: 0.22, label: 'Meat / gravy' },
    { ratio: 0.52, label: 'Boiling the rice' },
    { ratio: 0.78, label: 'Layering & low heat' },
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

/** Which cooking style and protein the cook-along uses for a video. */
export function getRecipeProfile(video) {
  const style = detectRecipeStyle(video);
  return { style, kind: proteinKind(video, style) };
}
