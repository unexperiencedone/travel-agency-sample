import type { Destination } from "../lib/types.ts";

/** Demo catalogue. All rates are invented sample values, not real fares. */
export const destinations: Destination[] = [
  {
    "slug": "kerala",
    "name": "Kerala",
    "region": "india",
    "area": "South India",
    "blurb": "Backwaters, tea hills and long, easy lunches.",
    "moods": [
      "slow",
      "romantic"
    ],
    "goodFor": [
      "couple",
      "family",
      "seniors"
    ],
    "nights": 6,
    "stayPerRoomNight": 3400,
    "transportPerPerson": 9000,
    "highlights": [
      "Alleppey houseboat",
      "Munnar tea estates",
      "Fort Kochi walk"
    ]
  },
  {
    "slug": "rajasthan",
    "name": "Rajasthan",
    "region": "india",
    "area": "West India",
    "blurb": "Forts, painted old towns and desert evenings.",
    "moods": [
      "soulful",
      "city"
    ],
    "goodFor": [
      "family",
      "friends",
      "seniors"
    ],
    "nights": 7,
    "stayPerRoomNight": 3600,
    "transportPerPerson": 8000,
    "highlights": [
      "Amber Fort in Jaipur",
      "Mehrangarh in Jodhpur",
      "Udaipur lake evening"
    ]
  },
  {
    "slug": "goa",
    "name": "Goa",
    "region": "india",
    "area": "West coast",
    "blurb": "Beaches by day, long dinners by night.",
    "moods": [
      "beach",
      "wild"
    ],
    "goodFor": [
      "friends",
      "couple",
      "solo"
    ],
    "nights": 4,
    "stayPerRoomNight": 3200,
    "transportPerPerson": 8500,
    "highlights": [
      "North Goa beaches",
      "Old Goa churches",
      "Spice farm lunch"
    ]
  },
  {
    "slug": "himachal",
    "name": "Himachal",
    "region": "india",
    "area": "North India",
    "blurb": "Pine valleys, mountain roads and cold clear air.",
    "moods": [
      "wild",
      "romantic"
    ],
    "goodFor": [
      "couple",
      "friends",
      "family"
    ],
    "nights": 6,
    "stayPerRoomNight": 2900,
    "transportPerPerson": 7500,
    "highlights": [
      "Manali old town",
      "Solang valley",
      "Spiti viewpoints"
    ]
  },
  {
    "slug": "kashmir",
    "name": "Kashmir",
    "region": "india",
    "area": "North India",
    "blurb": "Shikaras, gardens and snow-lined valleys.",
    "moods": [
      "romantic",
      "slow"
    ],
    "goodFor": [
      "couple",
      "family"
    ],
    "nights": 6,
    "stayPerRoomNight": 3800,
    "transportPerPerson": 11000,
    "highlights": [
      "Dal Lake shikara",
      "Gulmarg gondola",
      "Pahalgam meadows"
    ]
  },
  {
    "slug": "ladakh",
    "name": "Ladakh",
    "region": "india",
    "area": "Himalaya",
    "blurb": "High passes, blue lakes and quiet monasteries.",
    "moods": [
      "wild",
      "soulful"
    ],
    "goodFor": [
      "friends",
      "solo"
    ],
    "nights": 7,
    "stayPerRoomNight": 3300,
    "transportPerPerson": 13000,
    "highlights": [
      "Pangong lake",
      "Nubra valley",
      "Thiksey monastery"
    ]
  },
  {
    "slug": "varanasi",
    "name": "Varanasi",
    "region": "india",
    "area": "North India",
    "blurb": "Dawn on the ghats and lanes full of music.",
    "moods": [
      "soulful",
      "city"
    ],
    "goodFor": [
      "seniors",
      "solo",
      "family"
    ],
    "nights": 3,
    "stayPerRoomNight": 2600,
    "transportPerPerson": 7000,
    "highlights": [
      "Sunrise boat ride",
      "Evening Ganga aarti",
      "Sarnath"
    ]
  },
  {
    "slug": "rishikesh",
    "name": "Rishikesh",
    "region": "india",
    "area": "Uttarakhand",
    "blurb": "River rafting in the morning, yoga by evening.",
    "moods": [
      "soulful",
      "wild"
    ],
    "goodFor": [
      "solo",
      "friends"
    ],
    "nights": 4,
    "stayPerRoomNight": 2500,
    "transportPerPerson": 6500,
    "highlights": [
      "Ganga rafting",
      "Lakshman Jhula walk",
      "Riverside aarti"
    ]
  },
  {
    "slug": "agra",
    "name": "Agra",
    "region": "india",
    "area": "North India",
    "blurb": "The Taj at first light and Mughal craft.",
    "moods": [
      "romantic",
      "city"
    ],
    "goodFor": [
      "couple",
      "family",
      "seniors"
    ],
    "nights": 2,
    "stayPerRoomNight": 3100,
    "transportPerPerson": 5000,
    "highlights": [
      "Taj Mahal at sunrise",
      "Agra Fort",
      "Fatehpur Sikri"
    ]
  },
  {
    "slug": "amritsar",
    "name": "Amritsar",
    "region": "india",
    "area": "Punjab",
    "blurb": "The Golden Temple and food worth the trip.",
    "moods": [
      "soulful",
      "city"
    ],
    "goodFor": [
      "family",
      "seniors"
    ],
    "nights": 3,
    "stayPerRoomNight": 2700,
    "transportPerPerson": 6500,
    "highlights": [
      "Golden Temple",
      "Wagah border ceremony",
      "Old city food trail"
    ]
  },
  {
    "slug": "andaman",
    "name": "Andaman",
    "region": "india",
    "area": "Bay of Bengal",
    "blurb": "White sand, clear water and island ferries.",
    "moods": [
      "beach",
      "romantic"
    ],
    "goodFor": [
      "couple",
      "family"
    ],
    "nights": 5,
    "stayPerRoomNight": 4600,
    "transportPerPerson": 16000,
    "highlights": [
      "Radhanagar beach",
      "Havelock snorkelling",
      "Cellular Jail"
    ]
  },
  {
    "slug": "lakshadweep",
    "name": "Lakshadweep",
    "region": "india",
    "area": "Arabian Sea",
    "blurb": "Small coral islands with lagoon water.",
    "moods": [
      "beach",
      "slow"
    ],
    "goodFor": [
      "couple",
      "solo"
    ],
    "nights": 4,
    "stayPerRoomNight": 6200,
    "transportPerPerson": 18000,
    "highlights": [
      "Lagoon kayaking",
      "Reef snorkelling",
      "Island walks"
    ]
  },
  {
    "slug": "sikkim",
    "name": "Sikkim",
    "region": "india",
    "area": "North East",
    "blurb": "Prayer flags, high lakes and mountain views.",
    "moods": [
      "soulful",
      "wild"
    ],
    "goodFor": [
      "couple",
      "friends"
    ],
    "nights": 6,
    "stayPerRoomNight": 3000,
    "transportPerPerson": 12000,
    "highlights": [
      "Gangtok monasteries",
      "Gurudongmar lake",
      "Tsomgo lake"
    ]
  },
  {
    "slug": "darjeeling",
    "name": "Darjeeling",
    "region": "india",
    "area": "West Bengal",
    "blurb": "Toy train, tea gardens and Himalayan mornings.",
    "moods": [
      "slow",
      "romantic"
    ],
    "goodFor": [
      "couple",
      "family",
      "seniors"
    ],
    "nights": 4,
    "stayPerRoomNight": 2900,
    "transportPerPerson": 9500,
    "highlights": [
      "Toy train ride",
      "Tiger Hill sunrise",
      "Tea estate tasting"
    ]
  },
  {
    "slug": "meghalaya",
    "name": "Meghalaya",
    "region": "india",
    "area": "North East",
    "blurb": "Living root bridges, waterfalls and misty hills.",
    "moods": [
      "wild",
      "slow"
    ],
    "goodFor": [
      "friends",
      "solo"
    ],
    "nights": 5,
    "stayPerRoomNight": 2800,
    "transportPerPerson": 11500,
    "highlights": [
      "Root bridge trek",
      "Cherrapunji falls",
      "Dawki river"
    ]
  },
  {
    "slug": "ooty",
    "name": "Ooty",
    "region": "india",
    "area": "Nilgiris",
    "blurb": "Cool hill air, tea slopes and gentle walks.",
    "moods": [
      "slow",
      "romantic"
    ],
    "goodFor": [
      "family",
      "seniors"
    ],
    "nights": 4,
    "stayPerRoomNight": 2800,
    "transportPerPerson": 7000,
    "highlights": [
      "Nilgiri toy train",
      "Tea gardens",
      "Botanical garden"
    ]
  },
  {
    "slug": "coorg",
    "name": "Coorg",
    "region": "india",
    "area": "Karnataka",
    "blurb": "Coffee estates, rain and slow weekends.",
    "moods": [
      "slow",
      "romantic"
    ],
    "goodFor": [
      "couple",
      "family"
    ],
    "nights": 3,
    "stayPerRoomNight": 3300,
    "transportPerPerson": 6000,
    "highlights": [
      "Coffee estate stay",
      "Abbey Falls",
      "Dubare camp"
    ]
  },
  {
    "slug": "thailand",
    "name": "Thailand",
    "region": "world",
    "area": "Southeast Asia",
    "blurb": "Island boats, night markets and easy fun.",
    "moods": [
      "beach",
      "wild"
    ],
    "goodFor": [
      "friends",
      "couple",
      "family"
    ],
    "nights": 5,
    "stayPerRoomNight": 3600,
    "transportPerPerson": 19000,
    "highlights": [
      "Phi Phi boat day",
      "Krabi beaches",
      "Bangkok night markets"
    ]
  },
  {
    "slug": "vietnam",
    "name": "Vietnam",
    "region": "world",
    "area": "Southeast Asia",
    "blurb": "Limestone bays, lantern towns and great coffee.",
    "moods": [
      "slow",
      "wild"
    ],
    "goodFor": [
      "friends",
      "couple",
      "solo"
    ],
    "nights": 6,
    "stayPerRoomNight": 3400,
    "transportPerPerson": 23000,
    "highlights": [
      "Ha Long Bay cruise",
      "Hoi An old town",
      "Hanoi food walk"
    ]
  },
  {
    "slug": "bali",
    "name": "Bali",
    "region": "world",
    "area": "Indonesia",
    "blurb": "Rice terraces, temples and warm sea.",
    "moods": [
      "romantic",
      "beach"
    ],
    "goodFor": [
      "couple",
      "friends"
    ],
    "nights": 6,
    "stayPerRoomNight": 4000,
    "transportPerPerson": 28000,
    "highlights": [
      "Ubud rice terraces",
      "Uluwatu temple",
      "Nusa Penida day"
    ]
  },
  {
    "slug": "singapore",
    "name": "Singapore",
    "region": "world",
    "area": "Southeast Asia",
    "blurb": "A clean, bright city that families love.",
    "moods": [
      "city"
    ],
    "goodFor": [
      "family",
      "seniors"
    ],
    "nights": 4,
    "stayPerRoomNight": 8500,
    "transportPerPerson": 22000,
    "highlights": [
      "Marina Bay",
      "Sentosa",
      "Gardens by the Bay"
    ]
  },
  {
    "slug": "malaysia",
    "name": "Malaysia",
    "region": "world",
    "area": "Southeast Asia",
    "blurb": "City towers, island beaches and big flavours.",
    "moods": [
      "city",
      "beach"
    ],
    "goodFor": [
      "family",
      "friends"
    ],
    "nights": 5,
    "stayPerRoomNight": 3900,
    "transportPerPerson": 20000,
    "highlights": [
      "Petronas Towers",
      "Langkawi",
      "Penang food streets"
    ]
  },
  {
    "slug": "dubai",
    "name": "Dubai",
    "region": "world",
    "area": "Middle East",
    "blurb": "Skyline, desert drives and winter sun.",
    "moods": [
      "city",
      "wild"
    ],
    "goodFor": [
      "family",
      "friends",
      "couple"
    ],
    "nights": 4,
    "stayPerRoomNight": 7200,
    "transportPerPerson": 21000,
    "highlights": [
      "Burj Khalifa",
      "Desert safari",
      "Old Dubai creek"
    ]
  },
  {
    "slug": "abu-dhabi",
    "name": "Abu Dhabi",
    "region": "world",
    "area": "Middle East",
    "blurb": "Grand architecture and calm waterfronts.",
    "moods": [
      "city",
      "soulful"
    ],
    "goodFor": [
      "family",
      "seniors"
    ],
    "nights": 3,
    "stayPerRoomNight": 6800,
    "transportPerPerson": 22000,
    "highlights": [
      "Sheikh Zayed Mosque",
      "Louvre Abu Dhabi",
      "Corniche"
    ]
  },
  {
    "slug": "oman",
    "name": "Oman",
    "region": "world",
    "area": "Middle East",
    "blurb": "Mountains, wadis and an unhurried coast.",
    "moods": [
      "slow",
      "wild"
    ],
    "goodFor": [
      "couple",
      "family"
    ],
    "nights": 5,
    "stayPerRoomNight": 6500,
    "transportPerPerson": 23000,
    "highlights": [
      "Mutrah corniche",
      "Wadi swim",
      "Nizwa fort"
    ]
  },
  {
    "slug": "maldives",
    "name": "Maldives",
    "region": "world",
    "area": "Indian Ocean",
    "blurb": "One island, one resort, very blue water.",
    "moods": [
      "romantic",
      "beach"
    ],
    "goodFor": [
      "couple"
    ],
    "nights": 4,
    "stayPerRoomNight": 16000,
    "transportPerPerson": 27000,
    "highlights": [
      "Lagoon villa",
      "Sandbank lunch",
      "House reef snorkelling"
    ]
  },
  {
    "slug": "sri-lanka",
    "name": "Sri Lanka",
    "region": "world",
    "area": "South Asia",
    "blurb": "Rock fortresses, tea trains and surf towns.",
    "moods": [
      "slow",
      "beach"
    ],
    "goodFor": [
      "family",
      "couple",
      "friends"
    ],
    "nights": 6,
    "stayPerRoomNight": 3600,
    "transportPerPerson": 17000,
    "highlights": [
      "Sigiriya climb",
      "Ella train",
      "South coast beaches"
    ]
  },
  {
    "slug": "nepal",
    "name": "Nepal",
    "region": "world",
    "area": "Himalaya",
    "blurb": "Lakeside Pokhara and temple squares.",
    "moods": [
      "soulful",
      "wild"
    ],
    "goodFor": [
      "friends",
      "solo",
      "seniors"
    ],
    "nights": 5,
    "stayPerRoomNight": 2600,
    "transportPerPerson": 14000,
    "highlights": [
      "Phewa lake",
      "Kathmandu squares",
      "Sarangkot sunrise"
    ]
  },
  {
    "slug": "bhutan",
    "name": "Bhutan",
    "region": "world",
    "area": "Himalaya",
    "blurb": "Cliff monasteries and unspoilt valleys.",
    "moods": [
      "soulful",
      "slow"
    ],
    "goodFor": [
      "couple",
      "seniors",
      "solo"
    ],
    "nights": 5,
    "stayPerRoomNight": 7800,
    "transportPerPerson": 19000,
    "highlights": [
      "Tiger's Nest hike",
      "Punakha Dzong",
      "Thimphu markets"
    ]
  },
  {
    "slug": "japan",
    "name": "Japan",
    "region": "world",
    "area": "East Asia",
    "blurb": "Temple gardens, fast trains and careful food.",
    "moods": [
      "city",
      "soulful"
    ],
    "goodFor": [
      "couple",
      "solo",
      "friends"
    ],
    "nights": 7,
    "stayPerRoomNight": 8800,
    "transportPerPerson": 52000,
    "highlights": [
      "Kyoto temples",
      "Tokyo neighbourhoods",
      "Bullet train"
    ]
  },
  {
    "slug": "south-korea",
    "name": "South Korea",
    "region": "world",
    "area": "East Asia",
    "blurb": "Palaces, street food and late-night cities.",
    "moods": [
      "city",
      "wild"
    ],
    "goodFor": [
      "friends",
      "solo"
    ],
    "nights": 6,
    "stayPerRoomNight": 6200,
    "transportPerPerson": 42000,
    "highlights": [
      "Gyeongbokgung palace",
      "Seoul markets",
      "Busan coast"
    ]
  },
  {
    "slug": "hong-kong",
    "name": "Hong Kong",
    "region": "world",
    "area": "East Asia",
    "blurb": "Harbour lights, hill trails and dim sum.",
    "moods": [
      "city"
    ],
    "goodFor": [
      "family",
      "friends"
    ],
    "nights": 4,
    "stayPerRoomNight": 8600,
    "transportPerPerson": 30000,
    "highlights": [
      "Victoria Peak",
      "Star Ferry",
      "Lantau island"
    ]
  },
  {
    "slug": "philippines",
    "name": "Philippines",
    "region": "world",
    "area": "Southeast Asia",
    "blurb": "Lagoon hopping between limestone cliffs.",
    "moods": [
      "beach",
      "wild"
    ],
    "goodFor": [
      "friends",
      "couple"
    ],
    "nights": 6,
    "stayPerRoomNight": 4200,
    "transportPerPerson": 34000,
    "highlights": [
      "El Nido lagoons",
      "Island hopping",
      "Manila old walls"
    ]
  },
  {
    "slug": "mauritius",
    "name": "Mauritius",
    "region": "world",
    "area": "Indian Ocean",
    "blurb": "Reef beaches under a lone mountain.",
    "moods": [
      "beach",
      "romantic"
    ],
    "goodFor": [
      "couple",
      "family"
    ],
    "nights": 6,
    "stayPerRoomNight": 9500,
    "transportPerPerson": 36000,
    "highlights": [
      "Le Morne",
      "Catamaran day",
      "Chamarel"
    ]
  },
  {
    "slug": "seychelles",
    "name": "Seychelles",
    "region": "world",
    "area": "Indian Ocean",
    "blurb": "Granite boulders on very quiet sand.",
    "moods": [
      "beach",
      "romantic"
    ],
    "goodFor": [
      "couple"
    ],
    "nights": 6,
    "stayPerRoomNight": 14000,
    "transportPerPerson": 38000,
    "highlights": [
      "Anse Source d'Argent",
      "Praslin forest",
      "Island ferry"
    ]
  },
  {
    "slug": "turkey",
    "name": "Turkey",
    "region": "world",
    "area": "Europe and Asia",
    "blurb": "Balloons over Cappadocia, ferries in Istanbul.",
    "moods": [
      "romantic",
      "city"
    ],
    "goodFor": [
      "couple",
      "friends",
      "family"
    ],
    "nights": 7,
    "stayPerRoomNight": 5600,
    "transportPerPerson": 41000,
    "highlights": [
      "Cappadocia balloons",
      "Istanbul old city",
      "Bosphorus ferry"
    ]
  },
  {
    "slug": "georgia",
    "name": "Georgia",
    "region": "world",
    "area": "Caucasus",
    "blurb": "Old towns, wine valleys and mountain drives.",
    "moods": [
      "slow",
      "wild"
    ],
    "goodFor": [
      "friends",
      "couple"
    ],
    "nights": 6,
    "stayPerRoomNight": 3900,
    "transportPerPerson": 29000,
    "highlights": [
      "Tbilisi old town",
      "Kazbegi drive",
      "Kakheti wine day"
    ]
  },
  {
    "slug": "azerbaijan",
    "name": "Azerbaijan",
    "region": "world",
    "area": "Caucasus",
    "blurb": "A bold skyline beside a walled old city.",
    "moods": [
      "city"
    ],
    "goodFor": [
      "friends",
      "family"
    ],
    "nights": 5,
    "stayPerRoomNight": 4300,
    "transportPerPerson": 28000,
    "highlights": [
      "Baku old city",
      "Flame Towers",
      "Gobustan"
    ]
  },
  {
    "slug": "kazakhstan",
    "name": "Kazakhstan",
    "region": "world",
    "area": "Central Asia",
    "blurb": "Blue mountain lakes a short drive from town.",
    "moods": [
      "wild"
    ],
    "goodFor": [
      "friends",
      "solo"
    ],
    "nights": 5,
    "stayPerRoomNight": 3800,
    "transportPerPerson": 27000,
    "highlights": [
      "Big Almaty lake",
      "Shymbulak",
      "Charyn canyon"
    ]
  },
  {
    "slug": "paris",
    "name": "Paris",
    "region": "world",
    "area": "France",
    "blurb": "Boulevards, museums and slow cafe mornings.",
    "moods": [
      "romantic",
      "city"
    ],
    "goodFor": [
      "couple",
      "family"
    ],
    "nights": 5,
    "stayPerRoomNight": 13500,
    "transportPerPerson": 52000,
    "highlights": [
      "Eiffel Tower",
      "Louvre",
      "Seine evening"
    ]
  },
  {
    "slug": "switzerland",
    "name": "Switzerland",
    "region": "world",
    "area": "Europe",
    "blurb": "Snow peaks, lake towns and scenic trains.",
    "moods": [
      "romantic",
      "wild"
    ],
    "goodFor": [
      "couple",
      "family"
    ],
    "nights": 7,
    "stayPerRoomNight": 16000,
    "transportPerPerson": 58000,
    "highlights": [
      "Mountain railway",
      "Lucerne lake",
      "Interlaken"
    ]
  },
  {
    "slug": "italy",
    "name": "Italy",
    "region": "world",
    "area": "Europe",
    "blurb": "Canals, ruins and long dinners.",
    "moods": [
      "romantic",
      "city"
    ],
    "goodFor": [
      "couple",
      "family",
      "friends"
    ],
    "nights": 7,
    "stayPerRoomNight": 11000,
    "transportPerPerson": 50000,
    "highlights": [
      "Venice canals",
      "Rome ancient sites",
      "Florence art"
    ]
  },
  {
    "slug": "greece",
    "name": "Greece",
    "region": "world",
    "area": "Europe",
    "blurb": "White villages above a deep blue sea.",
    "moods": [
      "romantic",
      "beach"
    ],
    "goodFor": [
      "couple",
      "friends"
    ],
    "nights": 7,
    "stayPerRoomNight": 10500,
    "transportPerPerson": 48000,
    "highlights": [
      "Santorini sunset",
      "Athens Acropolis",
      "Island ferry"
    ]
  },
  {
    "slug": "london",
    "name": "London",
    "region": "world",
    "area": "United Kingdom",
    "blurb": "Theatre, parks and landmarks on every corner.",
    "moods": [
      "city"
    ],
    "goodFor": [
      "family",
      "friends",
      "solo"
    ],
    "nights": 6,
    "stayPerRoomNight": 14500,
    "transportPerPerson": 54000,
    "highlights": [
      "Tower Bridge",
      "West End show",
      "Royal parks"
    ]
  },
  {
    "slug": "egypt",
    "name": "Egypt",
    "region": "world",
    "area": "North Africa",
    "blurb": "Pyramids, river days and old bazaars.",
    "moods": [
      "soulful",
      "wild"
    ],
    "goodFor": [
      "family",
      "friends",
      "seniors"
    ],
    "nights": 7,
    "stayPerRoomNight": 5200,
    "transportPerPerson": 38000,
    "highlights": [
      "Giza pyramids",
      "Nile cruise",
      "Cairo bazaar"
    ]
  },
  {
    "slug": "kenya",
    "name": "Kenya",
    "region": "world",
    "area": "East Africa",
    "blurb": "Open savanna and early-morning game drives.",
    "moods": [
      "wild"
    ],
    "goodFor": [
      "family",
      "couple",
      "friends"
    ],
    "nights": 6,
    "stayPerRoomNight": 12500,
    "transportPerPerson": 42000,
    "highlights": [
      "Maasai Mara drives",
      "Rift Valley lakes",
      "Nairobi park"
    ]
  },
  {
    "slug": "australia",
    "name": "Australia",
    "region": "world",
    "area": "Oceania",
    "blurb": "Harbour cities, reef water and coast roads.",
    "moods": [
      "city",
      "beach"
    ],
    "goodFor": [
      "family",
      "friends"
    ],
    "nights": 9,
    "stayPerRoomNight": 11500,
    "transportPerPerson": 68000,
    "highlights": [
      "Sydney Harbour",
      "Great Ocean Road",
      "Reef day"
    ]
  },
  {
    "slug": "new-zealand",
    "name": "New Zealand",
    "region": "world",
    "area": "Oceania",
    "blurb": "Fjords, lakes and road-trip country.",
    "moods": [
      "wild",
      "romantic"
    ],
    "goodFor": [
      "couple",
      "friends"
    ],
    "nights": 10,
    "stayPerRoomNight": 11000,
    "transportPerPerson": 82000,
    "highlights": [
      "Milford Sound",
      "Queenstown",
      "Glacier country"
    ]
  },
  {
    "slug": "usa",
    "name": "New York",
    "region": "world",
    "area": "United States",
    "blurb": "A week of skyline, shows and neighbourhoods.",
    "moods": [
      "city"
    ],
    "goodFor": [
      "family",
      "friends",
      "solo"
    ],
    "nights": 7,
    "stayPerRoomNight": 17000,
    "transportPerPerson": 88000,
    "highlights": [
      "Manhattan skyline",
      "Broadway",
      "Central Park"
    ]
  }
];
