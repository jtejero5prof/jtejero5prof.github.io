export type TimeGroupId = 'grup-1' | 'grup-2' | 'grup-3';

export type SortMode = 'carTime' | 'publicTransport';

export interface Alberg {
  id: string;
  shortCode: string;
  name: string;
  subtitle?: string;
  comarca: string;
  groupId: TimeGroupId;
  groupLabel: string;
  distanceKm: number;
  carTimeMinutes: number;
  publicTransportMinutes: number;
  carDisplay: string;
  carDurationShort: string;
  publicTransportDurationShort: string;
  publicTransportDisplay: string;
  hikingTitle: string;
  hikingDisplay: string;
  altitudeM: number;
  terrainProfile: number[];
  environmentTag: string;
  settingType?: 'Natura i bosc' | 'Poble amb encant' | 'Ciutat' | 'Costa i platja' | 'Estació de muntanya';
  nearbyWithoutCar?: string;
  hostelStyleNote: string;
  hostelImage: string;
  natureImage: string;
  hostelImageAlt: string;
  natureImageAlt: string;
  highlights: string[];
  mapsQuery: string;
  imagesQuery: string;
  officialUrl: string;
}

export interface TimeGroup {
  id: TimeGroupId | 'tots';
  label: string;
  shortLabel: string;
  rangeDescription: string;
}

const TIME_GROUP_DEFINITIONS: Record<
  TimeGroupId | 'tots',
  Omit<TimeGroup, 'rangeDescription'>
> = {
  tots: { id: 'tots', label: 'Tots els albergs', shortLabel: 'Tots' },
  'grup-1': { id: 'grup-1', label: "Menys d'1 hora", shortLabel: "Menys d'1 h" },
  'grup-2': { id: 'grup-2', label: 'Entre 1 i 2 hores', shortLabel: 'Entre 1 i 2 h' },
  'grup-3': { id: 'grup-3', label: 'Més de 2 hores', shortLabel: 'Més de 2 h' },
};

function getDurationMinutes(alberg: Alberg, mode: SortMode): number {
  return mode === 'publicTransport' ? alberg.publicTransportMinutes : alberg.carTimeMinutes;
}

function getDurationLabel(alberg: Alberg, mode: SortMode): string {
  return mode === 'publicTransport'
    ? alberg.publicTransportDurationShort
    : alberg.carDurationShort;
}

export function getAlbergTimeGroupId(alberg: Alberg, mode: SortMode): TimeGroupId {
  if (mode === 'carTime') return alberg.groupId;
  if (alberg.publicTransportMinutes <= 60) return 'grup-1';
  if (alberg.publicTransportMinutes <= 120) return 'grup-2';
  return 'grup-3';
}

export function getAlbergTimeGroupLabel(alberg: Alberg, mode: SortMode): string {
  if (mode === 'carTime') return alberg.groupLabel;
  const group = TIME_GROUP_DEFINITIONS[getAlbergTimeGroupId(alberg, mode)];
  return `${group.label} en transport públic`;
}

export function getTimeGroups(albergs: Alberg[], mode: SortMode): TimeGroup[] {
  const unit = mode === 'publicTransport' ? 'transport públic' : 'cotxe';

  return Object.values(TIME_GROUP_DEFINITIONS).map((group) => {
    const members =
      group.id === 'tots'
        ? albergs
        : albergs.filter((alberg) => getAlbergTimeGroupId(alberg, mode) === group.id);
    const orderedMembers = [...members].sort(
      (a, b) => getDurationMinutes(a, mode) - getDurationMinutes(b, mode),
    );
    const range =
      orderedMembers.length > 1
        ? `De ${getDurationLabel(orderedMembers[0], mode)} a ${getDurationLabel(orderedMembers[orderedMembers.length - 1], mode)}`
        : orderedMembers.length === 1
          ? getDurationLabel(orderedMembers[0], mode)
        : 'Cap alberg en aquest rang';
    const count = members.length;

    return {
      ...group,
      label:
        group.id === 'tots'
          ? group.label
          : `${group.label} en ${unit}`,
      rangeDescription: `${range} · ${count} ${count === 1 ? 'alberg' : 'albergs'}`,
    };
  });
}

export const ALBERGS: Alberg[] = [
  // GRUP 1: Menys d'1 hora en cotxe
  {
    id: 'viladoms-de-baix',
    shortCode: 'VB',
    name: 'Castellbell i el Vilar – Viladoms de Baix',
    subtitle: 'Alberg Viladoms de Baix',
    comarca: 'Bages',
    groupId: 'grup-1',
    groupLabel: "Menys d'1 h en cotxe",
    distanceKm: 65,
    carTimeMinutes: 52,
    publicTransportMinutes: 135,
    carDisplay: '~65 km (50 - 55 min)',
    carDurationShort: '50–55 min',
    publicTransportDurationShort: '~2 h 15 min',
    publicTransportDisplay: '~2 h 15 min (Rodalies R2S + R4 fins a Castellbell + a peu/taxi)',
    hikingTitle: 'Parc Natural de Montserrat',
    hikingDisplay:
      'Parc Natural de Montserrat (rutes a Sant Jeroni, Santa Cova i senders locals del Bages).',
    altitudeM: 295,
    terrainProfile: [22, 34, 48, 72, 92, 78, 56, 40, 28],
    environmentTag: 'Massís calcari i alzinars',
    settingType: 'Natura i bosc',
    nearbyWithoutCar: 'A peu: l’alberg és al medi natural, amb parcs i camins a l’entorn; Monistrol és a uns 4 km. Bus/tren: l’estació és a uns 3 km i no he pogut confirmar cap bus fins a la porta. Cal preveure taxi o trasllat.',
    hostelStyleNote: 'Masia rural catalana envoltada de vinyes i vistes directes a Montserrat.',
    hostelImage:
      'https://xanascat.gencat.cat/sites/default/files/styles/1000_x_567_node_slide/public/media/images/2019/Viladoms_Exterior_1.jpg?itok=ZUO5q8iJ',
    natureImage:
      'https://xanascat.gencat.cat/sites/default/files/styles/1000_x_567_node_slide/public/media/images/2025/viladoms-vista-de-montserrat_2.jpg?itok=Gitetb_3',
    hostelImageAlt: 'Façana real de l’Alberg Viladoms de Baix a Castellbell i el Vilar',
    natureImageAlt: 'Vista real del Parc Natural de Montserrat des de Viladoms de Baix',
    highlights: ['Sant Jeroni (1.236 m)', 'Camí de la Santa Cova', 'Senders del Bages'],
    mapsQuery: 'Alberg Viladoms de Baix Castellbell i el Vilar Xanascat',
    imagesQuery: 'Alberg Viladoms de Baix Castellbell i el Vilar Xanascat',
    officialUrl: 'https://xanascat.gencat.cat/ca/albergs/albergs/viladoms-de-baix',
  },
  {
    id: 'espluga-de-francoli',
    shortCode: 'EF',
    name: "L'Espluga de Francolí Xanascat",
    subtitle: 'Alberg Jaume I',
    comarca: 'Conca de Barberà',
    groupId: 'grup-1',
    groupLabel: "Menys d'1 h en cotxe",
    distanceKm: 75,
    carTimeMinutes: 58,
    publicTransportMinutes: 112,
    carDisplay: '~75 km (55 min - 1 h)',
    carDurationShort: '55 min–1 h',
    publicTransportDurationShort: '~1 h 45 min–2 h',
    publicTransportDisplay:
      '~1 h 45 min - 2 h (Tren Regional R13/R14 des de Sant Vicenç de Calders)',
    hikingTitle: 'Paratge Natural de Poblet i Prades',
    hikingDisplay:
      'Paratge Natural de Poblet i Muntanyes de Prades (rutes cap al Tossal de la Baltasana i boscos de Poblet).',
    altitudeM: 432,
    terrainProfile: [25, 38, 52, 68, 84, 74, 62, 46, 35],
    environmentTag: 'Boscos frondosos i serres mediterrànies',
    settingType: 'Poble amb encant',
    nearbyWithoutCar: 'A peu: l’alberg és a Les Masies, a 1 km del Monestir de Poblet, i té camins del Bosc de Poblet a prop. Bus: hi ha servei entre Poblet i l’Espluga, però no he confirmat una parada a l’alberg ni horaris adequats; comprova’ls abans.',
    hostelStyleNote: 'Alberg històric envoltat de jardins a un pas del Monestir de Poblet.',
    hostelImage:
      'https://xanascat.gencat.cat/sites/default/files/styles/1000_x_567_node_slide/public/media/images/2026/L%27Espluga%20F%20vista%20dron%20web.png?itok=Rg5trRpp',
    natureImage: '/src/assets/images/real/espluga_prades.jpg',
    hostelImageAlt: "Vista aèria real de l'Alberg Jaume I a L'Espluga de Francolí",
    natureImageAlt: 'Fotografia real de les Muntanyes de Prades i boscos de Poblet',
    highlights: ['Tossal de la Baltasana (1.203 m)', 'Bosc de Poblet', 'Ruta del Cister'],
    mapsQuery: "Alberg Jaume I L'Espluga de Francolí Xanascat",
    imagesQuery: "Alberg Xanascat L'Espluga de Francolí",
    officialUrl: 'https://xanascat.gencat.cat/ca/albergs/albergs/lEspluga-de-Francoli-Xanascat',
  },
  {
    id: 'manresa-carme',
    shortCode: 'MN',
    name: 'Manresa Xanascat',
    subtitle: 'Alberg del Carme',
    comarca: 'Bages',
    groupId: 'grup-1',
    groupLabel: "Menys d'1 h en cotxe",
    distanceKm: 80,
    carTimeMinutes: 60,
    publicTransportMinutes: 120,
    carDisplay: '~80 km (1 h)',
    carDurationShort: '1 h',
    publicTransportDurationShort: '~2 h',
    publicTransportDisplay:
      '~2 h (Rodalies R2S a Barcelona + R4 o FGC R5 fins a Manresa)',
    hikingTitle: 'Geoparc de la Catalunya Central',
    hikingDisplay:
      "Parc de l'Agulla, Serra de Castelltallat i cara nord de Montserrat (senders del Geoparc de la Catalunya Central).",
    altitudeM: 238,
    terrainProfile: [20, 28, 36, 52, 64, 58, 48, 36, 25],
    environmentTag: 'Geoparc, estanys i cara nord de Montserrat',
    settingType: 'Ciutat',
    nearbyWithoutCar: 'A peu: Xanascat situa l’alberg al centre històric, així que carrers, patrimoni i museus del centre són accessibles caminant. Parc de l’Agulla: no he verificat el trajecte a peu des de l’alberg; consulta el bus urbà i la parada més propera.',
    hostelStyleNote: 'Alberg urbà i cèntric molt ben comunicat per sortir en ruta pel Bages.',
    hostelImage:
      'https://xanascat.gencat.cat/sites/default/files/styles/1000_x_567_node_slide/public/media/images/2018/Vista-Alberg.jpg?itok=-hcfgxTU',
    natureImage:
      'https://xanascat.gencat.cat/sites/default/files/styles/1000_x_567_node_slide/public/media/images/2025/Manresa%20Parc%20Agulla%2C%20web.png?itok=JHOH5atA',
    hostelImageAlt: "Edifici real de l'Alberg del Carme a Manresa",
    natureImageAlt: "Fotografia real del Parc de l'Agulla a Manresa amb Montserrat al fons",
    highlights: ["Parc de l'Agulla", 'Serra de Castelltallat', 'Cara nord de Montserrat'],
    mapsQuery: 'Alberg del Carme Manresa Xanascat',
    imagesQuery: 'Alberg del Carme Manresa Xanascat',
    officialUrl: 'https://xanascat.gencat.cat/ca/albergs/albergs/manresa-xanascat',
  },

  // GRUP 2: Entre 1 i 2 hores en cotxe
  {
    id: 'cabrera-de-mar',
    shortCode: 'CM',
    name: 'Cabrera de Mar Xanascat',
    subtitle: 'Alberg Torre Ametller',
    comarca: 'Maresme',
    groupId: 'grup-2',
    groupLabel: 'Entre 1 i 2 h en cotxe',
    distanceKm: 75,
    carTimeMinutes: 65,
    publicTransportMinutes: 105,
    carDisplay: '~75 km (1 h - 1 h 10 min)',
    carDurationShort: '1 h–1 h 10 min',
    publicTransportDurationShort: '~1 h 45 min',
    publicTransportDisplay:
      '~1 h 45 min (Rodalies R2S + R1 fins a Vilassar de Mar/Cabrera + bus/a peu)',
    hikingTitle: 'Serralada Litoral i Castell de Burriac',
    hikingDisplay:
      'Parc de la Serralada Litoral i Castell de Burriac (rutes de mitja muntanya amb vistes al mar).',
    altitudeM: 110,
    terrainProfile: [14, 24, 42, 64, 58, 45, 30, 18, 12],
    environmentTag: 'Mitja muntanya mediterrània amb vistes al mar',
    settingType: 'Costa i platja',
    nearbyWithoutCar: 'A peu: es pot iniciar una ruta de muntanya cap al Castell de Burriac des de la zona de l’alberg; té trams costeruts i no és un passeig fàcil. El nucli urbà és a 5 min en cotxe. Bus fins a l’alberg: no n’he pogut confirmar cap; no comptis amb anar caminant a la platja o al poble sense planificar el trajecte.',
    hostelStyleNote: 'Casa senyorial mediterrània amb jardí i pineda entre el mar i la serralada.',
    hostelImage:
      'https://xanascat.gencat.cat/sites/default/files/styles/1000_x_567_node_slide/public/media/images/2026/Cabrera%20web%201_1.png?itok=o1RUgY9a',
    natureImage:
      'https://xanascat.gencat.cat/sites/default/files/styles/1000_x_567_node_slide/public/media/images/2019/Castell-de-Burriac2_0.jpg?itok=F2pk9q9H',
    hostelImageAlt: "Façana real de l'Alberg Torre Ametller a Cabrera de Mar",
    natureImageAlt: 'Fotografia real del Castell de Burriac i la Serralada Litoral',
    highlights: ['Castell de Burriac', 'Parc de la Serralada Litoral', 'Poblat ibèric de Burriac'],
    mapsQuery: 'Alberg Cabrera de Mar Xanascat Torre Ametller',
    imagesQuery: 'Alberg Cabrera de Mar Xanascat',
    officialUrl: 'https://xanascat.gencat.cat/ca/albergs/albergs/Cabrera-de-Mar-Xanascat',
  },
  {
    id: 'tivissa',
    shortCode: 'TV',
    name: 'Tivissa – Càmping Alberg Municipal de Tivissa',
    subtitle: 'Alberg Municipal de Tivissa',
    comarca: "Ribera d'Ebre",
    groupId: 'grup-2',
    groupLabel: 'Entre 1 i 2 h en cotxe',
    distanceKm: 105,
    carTimeMinutes: 75,
    publicTransportMinutes: 165,
    carDisplay: '~105 km (1 h 15 min)',
    carDurationShort: '1 h 15 min',
    publicTransportDurationShort: '~2 h 30 min–3 h',
    publicTransportDisplay:
      '~2 h 30 min - 3 h (Tren R15 fins a Móra la Nova + bus local)',
    hikingTitle: 'Serra de Tivissa i Muntanyes de Vandellòs',
    hikingDisplay:
      "Serra de Tivissa i Muntanyes de Tivissa-Vandellòs (rutes amb vistes a l'Ebre i via ferrada de la Foig).",
    altitudeM: 309,
    terrainProfile: [24, 42, 66, 78, 70, 56, 68, 44, 28],
    environmentTag: 'Serres escarpades i barrancs mediterranis',
    settingType: 'Poble amb encant',
    nearbyWithoutCar: 'A peu: l’alberg és al costat del poble de Tivissa; el nucli i, a l’estiu, la piscina municipal són les opcions properes. Via ferrada i jaciment de Castellet de Banyoles: no he verificat un bus ni la distància caminable; organitza el desplaçament amb el centre o amb un taxi.',
    hostelStyleNote: 'Càmping-alberg en plena muntanya, ideal per a senderisme i escalada.',
    hostelImage:
      'https://xanascat.gencat.cat/sites/default/files/styles/1000_x_567_node_slide/public/media/images/2025/piscina%201.JPG?itok=3lRHvpTT',
    natureImage: '/src/assets/images/real/tivissa_serra.jpg',
    hostelImageAlt: 'Fotografia real del Càmping Alberg Municipal de Tivissa',
    natureImageAlt: 'Fotografia real de les Muntanyes de Tivissa-Vandellòs',
    highlights: ['Via ferrada de la Foig', 'Cim de la Tossa', "Miradors de la Ribera d'Ebre"],
    mapsQuery: 'Camping Alberg Municipal de Tivissa',
    imagesQuery: 'Alberg Municipal de Tivissa Xanascat',
    officialUrl: 'https://xanascat.gencat.cat/ca/albergs/camping-alberg-tivissa',
  },
  {
    id: 'vic-xanascat',
    shortCode: 'VC',
    name: 'Vic Xanascat',
    subtitle: 'Alberg Canonge Collell',
    comarca: 'Osona',
    groupId: 'grup-2',
    groupLabel: 'Entre 1 i 2 h en cotxe',
    distanceKm: 115,
    carTimeMinutes: 80,
    publicTransportMinutes: 135,
    carDisplay: '~115 km (1 h 20 min)',
    carDurationShort: '1 h 20 min',
    publicTransportDurationShort: '~2 h 15 min',
    publicTransportDisplay: '~2 h 15 min (Rodalies R2S + R3 directa a Vic)',
    hikingTitle: 'Guilleries-Savassona i Collsacabra',
    hikingDisplay:
      'Espai Natural de les Guilleries-Savassona i Collsacabra (rutes al Pantà de Sau i Tavertet).',
    altitudeM: 485,
    terrainProfile: [30, 44, 62, 76, 74, 72, 58, 42, 34],
    environmentTag: 'Cingles, fagedes i pantà de Sau',
    settingType: 'Ciutat',
    nearbyWithoutCar: 'A peu: l’alberg és a uns 15 min caminant de la plaça Major de Vic; el mercat, el centre històric i museus es poden visitar a peu. Hi ha una parada de bus a prop de l’alberg, però comprova la línia i l’horari per a Sau o Tavertet.',
    hostelStyleNote: 'Alberg ampli amb zones verdes a un pas del centre històric de Vic.',
    hostelImage:
      'https://xanascat.gencat.cat/sites/default/files/styles/1000_x_567_node_slide/public/media/images/2026/Vic%20NNGG%20web_0.png?itok=OIbaUPpK',
    natureImage:
      'https://xanascat.gencat.cat/sites/default/files/styles/1000_x_567_node_slide/public/media/images/2019/26286517166_11c695eb8b_b_0.jpg?itok=Z958Yc_o',
    hostelImageAlt: "Façana real de l'Alberg Canonge Collell a Vic",
    natureImageAlt: 'Fotografia real del Pantà de Sau i els cingles de les Guilleries',
    highlights: ['Cingles de Tavertet', 'Pantà de Sau', 'Espai Natural Guilleries-Savassona'],
    mapsQuery: 'Alberg Canonge Collell Vic Xanascat',
    imagesQuery: 'Alberg Vic Xanascat Canonge Collell',
    officialUrl: 'https://xanascat.gencat.cat/ca/albergs/albergs/Vic-Xanascat',
  },
  {
    id: 'mora-la-nova',
    shortCode: 'ML',
    name: 'Móra la Nova – Mas de la Coixa',
    subtitle: 'Alberg Mas de la Coixa',
    comarca: "Ribera d'Ebre",
    groupId: 'grup-2',
    groupLabel: 'Entre 1 i 2 h en cotxe',
    distanceKm: 115,
    carTimeMinutes: 80,
    publicTransportMinutes: 120,
    carDisplay: '~115 km (1 h 20 min)',
    carDurationShort: '1 h 20 min',
    publicTransportDurationShort: '~2 h',
    publicTransportDisplay:
      '~2 h (Tren Regional R15 directe des de Sant Vicenç de Calders)',
    hikingTitle: "Serra de Cavalls, Pàndols i Ribera d'Ebre",
    hikingDisplay:
      "Serra de Cavalls, Serra de Pàndols i Ribera d'Ebre (senders històrics de la Batalla de l'Ebre i Camí de Sirga).",
    altitudeM: 42,
    terrainProfile: [12, 18, 34, 58, 68, 52, 38, 22, 14],
    environmentTag: 'Riu Ebre i serres històriques',
    settingType: 'Poble amb encant',
    nearbyWithoutCar: 'A peu: l’alberg és a la vora de l’Ebre i funciona com a punt d’informació turística; no he confirmat la distància fins al Camí de Sirga. Transport: la parada de bus del poble és a uns 5 min, però l’estació R15 és a uns 38 min a peu; preveu bus o taxi per a l’últim tram i comprova horaris.',
    hostelStyleNote: "Masia tradicional restaurada vora l'Ebre, amb connexió directa en tren R15.",
    hostelImage:
      'https://xanascat.gencat.cat/sites/default/files/styles/1000_x_567_node_slide/public/media/images/2019/fa%C3%A7ana%20ok.jpg?itok=mG4K7fVt',
    natureImage: '/src/assets/images/real/mora_cavalls.jpg',
    hostelImageAlt: "Façana real de l'Alberg Mas de la Coixa a Móra la Nova",
    natureImageAlt: 'Fotografia real de la Serra de Cavalls i entorn de la Ribera d’Ebre',
    highlights: ['Camí de Sirga (GR-99)', 'Serra de Pàndols', "Espais de la Batalla de l'Ebre"],
    mapsQuery: 'Alberg Mas de la Coixa Mora la Nova',
    imagesQuery: 'Alberg Mas de la Coixa Mora la Nova',
    officialUrl: 'https://xanascat.gencat.cat/ca/albergs/albergs/alberg-mas-de-la-coixa',
  },
  {
    id: 'deltebre',
    shortCode: 'DT',
    name: 'Deltebre Xanascat',
    subtitle: 'Alberg Mn. Antoni Batlle',
    comarca: 'Baix Ebre',
    groupId: 'grup-2',
    groupLabel: 'Entre 1 i 2 h en cotxe',
    distanceKm: 135,
    carTimeMinutes: 85,
    publicTransportMinutes: 165,
    carDisplay: '~135 km (1 h 25 min)',
    carDurationShort: '1 h 25 min',
    publicTransportDurationShort: '~2 h 30 min–3 h',
    publicTransportDisplay:
      "~2 h 30 min - 3 h (Tren R16 fins a L'Aldea + bus a Deltebre)",
    hikingTitle: "Parc Natural del Delta de l'Ebre",
    hikingDisplay:
      "Parc Natural del Delta de l'Ebre (rutes planes entre arrossars, llacunes i desembocadura; a prop de la Serra del Montsià).",
    altitudeM: 6,
    terrainProfile: [8, 10, 9, 11, 14, 10, 9, 10, 8],
    environmentTag: 'Arrossars, llacunes i desembocadura',
    settingType: 'Poble amb encant',
    nearbyWithoutCar: 'A peu/bici: Xanascat descriu el Delta com a pla i recomana la bicicleta per explorar l’entorn, els arrossars i els miradors. Bus: es pot arribar a Deltebre des de l’estació de l’Aldea amb servei local, però no he confirmat parada ni distància des de l’alberg a cada atractiu; verifica horaris i recorregut.',
    hostelStyleNote: 'Alberg lluminós i tranquil al cor del Delta, perfecte per moure’s en bicicleta.',
    hostelImage:
      'https://xanascat.gencat.cat/sites/default/files/styles/1000_x_567_node_slide/public/media/images/2023/fa%C3%A7ana%20principal.jpg?itok=Iy-73mLL',
    natureImage:
      'https://xanascat.gencat.cat/sites/default/files/styles/1000_x_567_node_slide/public/media/images/2019/plantada3.jpg?itok=7IpebPXu',
    hostelImageAlt: "Façana real de l'Alberg Xanascat de Deltebre",
    natureImageAlt: "Fotografia real dels arrossars del Parc Natural del Delta de l'Ebre",
    highlights: ['Desembocadura del Riumar', 'Rutes planes en bici', 'Serra del Montsià'],
    mapsQuery: 'Alberg Deltebre Xanascat',
    imagesQuery: 'Alberg Deltebre Xanascat',
    officialUrl: 'https://xanascat.gencat.cat/ca/albergs/albergs/Deltebre-Xanascat',
  },
  {
    id: 'poblenou-del-delta',
    shortCode: 'PD',
    name: 'Poblenou del Delta Xanascat',
    subtitle: 'Alberg Encanyissada',
    comarca: 'Montsià',
    groupId: 'grup-2',
    groupLabel: 'Entre 1 i 2 h en cotxe',
    distanceKm: 145,
    carTimeMinutes: 95,
    publicTransportMinutes: 180,
    carDisplay: '~145 km (1 h 35 min)',
    carDurationShort: '1 h 35 min',
    publicTransportDurationShort: '~3 h',
    publicTransportDisplay: "~3 h (Tren R16 fins a L'Aldea/Amposta + bus)",
    hikingTitle: "Llacuna de l'Encanyissada i Delta de l'Ebre",
    hikingDisplay:
      "Llacuna de l'Encanyissada i Parc Natural del Delta de l'Ebre (rutes de senderisme i cicloturisme vora aiguamolls i aus).",
    altitudeM: 4,
    terrainProfile: [7, 8, 10, 8, 9, 12, 9, 8, 7],
    environmentTag: 'Aiguamolls, observació d’aus i platges verges',
    settingType: 'Costa i platja',
    nearbyWithoutCar: 'A peu: es pot recórrer el nucli de Poblenou del Delta. Per aiguamolls i altres punts del Delta, la bici és més pràctica; les platges no les dono per accessibles a peu des de l’alberg. Bus: s’indica servei des d’Amposta cap al poble només entre setmana; confirma horaris i servei de tornada abans de reservar.',
    hostelStyleNote: "Alberg envoltat de palmeres i casetes blanques al costat de l'Encanyissada.",
    hostelImage:
      'https://xanascat.gencat.cat/sites/default/files/styles/1000_x_567_node_slide/public/media/images/2022/fa%C3%A7ana%20NOVA.jpg?itok=5t9wNfFa',
    natureImage:
      'https://xanascat.gencat.cat/sites/default/files/styles/1000_x_567_node_slide/public/media/images/2019/Delta%20vista.jpg?itok=TbWh3nap',
    hostelImageAlt: "Façana real de l'Alberg Encanyissada a Poblenou del Delta",
    natureImageAlt: "Vista real dels aiguamolls i llacunes del Delta de l'Ebre a Poblenou",
    highlights: ["Llacuna de l'Encanyissada", 'Observació de flamencs', 'Platja del Trabucador'],
    mapsQuery: 'Alberg Encanyissada Poblenou del Delta Xanascat',
    imagesQuery: 'Alberg Encanyissada Poblenou del Delta Xanascat',
    officialUrl: 'https://xanascat.gencat.cat/ca/albergs/albergs/Poblenou-del-Delta-Xanascat',
  },
  {
    id: 'pobla-de-lillet',
    shortCode: 'PL',
    name: 'La Pobla de Lillet – La Sala',
    subtitle: 'Alberg La Sala',
    comarca: 'Berguedà',
    groupId: 'grup-2',
    groupLabel: 'Entre 1 i 2 h en cotxe',
    distanceKm: 155,
    carTimeMinutes: 110,
    publicTransportMinutes: 195,
    carDisplay: '~155 km (1 h 50 min)',
    carDurationShort: '1 h 50 min',
    publicTransportDurationShort: '~3 h 15 min',
    publicTransportDisplay:
      '~3 h 15 min (Rodalies + Bus ALSA cap a Guardiola/La Pobla de Lillet)',
    hikingTitle: 'Parc Natural del Cadí-Moixeró i Catllaràs',
    hikingDisplay:
      'Parc Natural del Cadí-Moixeró i Serra del Catllaràs (rutes cap a les Fonts del Llobregat i el Pedraforca).',
    altitudeM: 843,
    terrainProfile: [36, 48, 66, 82, 94, 80, 68, 52, 40],
    environmentTag: 'Prepirineu, fagedes i fonts del Llobregat',
    settingType: 'Poble amb encant',
    nearbyWithoutCar: 'A peu: l’alberg és en una zona forestal i hi ha entorn per fer excursions des de la casa. Important: és a la carretera Guardiola–La Pobla, km 6; el poble és a uns 6 km. Bus fins a l’alberg: no n’he pogut confirmar cap, així que cal acordar trasllat o taxi. No és pràctic anar-hi caminant per carretera.',
    hostelStyleNote: 'Casa de muntanya amb encant al Berguedà, envoltada de boscos i rius.',
    hostelImage:
      'https://xanascat.gencat.cat/sites/default/files/styles/1000_x_567_node_slide/public/media/images/2019/exterior.jpg?itok=MlMjS_JE',
    natureImage: '/src/assets/images/real/lillet_llobregat.jpg',
    hostelImageAlt: "Exterior real de l'Alberg La Sala a La Pobla de Lillet",
    natureImageAlt: 'Fotografia real de les Fonts del Llobregat al Parc Natural del Cadí-Moixeró',
    highlights: ['Fonts del Llobregat', 'Serra del Catllaràs', 'Massís del Pedraforca'],
    mapsQuery: 'Alberg La Sala La Pobla de Lillet',
    imagesQuery: 'Alberg La Sala La Pobla de Lillet',
    officialUrl: 'https://xanascat.gencat.cat/ca/albergs/albergs/la-sala',
  },
  {
    id: 'sant-joan-abadesses',
    shortCode: 'SJ',
    name: 'Sant Joan de les Abadesses Xanascat',
    subtitle: 'Alberg Ruta del Ferro',
    comarca: 'Ripollès',
    groupId: 'grup-2',
    groupLabel: 'Entre 1 i 2 h en cotxe',
    distanceKm: 155,
    carTimeMinutes: 110,
    publicTransportMinutes: 180,
    carDisplay: '~155 km (1 h 50 min)',
    carDurationShort: '1 h 50 min',
    publicTransportDurationShort: '~3 h',
    publicTransportDisplay: '~3 h (Rodalies R2S + R3 fins a Ripoll + bus local)',
    hikingTitle: 'Ruta del Ferro i Serra Cavallera',
    hikingDisplay:
      'Ruta del Ferro i del Carbó i Serra Cavallera (senders verds cap a Ogassa i el pic del Taga).',
    altitudeM: 775,
    terrainProfile: [32, 45, 58, 76, 88, 79, 64, 48, 36],
    environmentTag: 'Via verda i cims verds del Ripollès',
    settingType: 'Poble amb encant',
    nearbyWithoutCar: 'A peu: l’alberg és al Parc de l’Estació, just al costat de la Via Verda del Ferro i del Carbó; el nucli antic és a uns 10 min caminant. El tram fins a Ogassa és una excursió més llarga. Bus/arribada: confirma els horaris locals; no hi ha tren de passatgers fins a l’alberg.',
    hostelStyleNote: "Antiga estació de tren rehabilitada directament sobre la Via Verda del Ferro.",
    hostelImage:
      'https://xanascat.gencat.cat/sites/default/files/styles/1000_x_567_node_slide/public/media/images/2023/fa%C3%A7ana.jpg?itok=pJbhqeTS',
    natureImage: '/src/assets/images/real/santjoan_taga.jpg',
    hostelImageAlt: "Façana real de l'Alberg Ruta del Ferro a Sant Joan de les Abadesses",
    natureImageAlt: 'Fotografia real del pic del Taga i la Serra Cavallera al Ripollès',
    highlights: ['Via Verda del Ferro i del Carbó', 'Pic del Taga (2.040 m)', 'Camí cap a Ogassa'],
    mapsQuery: 'Alberg Ruta del Ferro Sant Joan de les Abadesses Xanascat',
    imagesQuery: 'Alberg Ruta del Ferro Sant Joan de les Abadesses Xanascat',
    officialUrl: 'https://xanascat.gencat.cat/ca/albergs/albergs/Sant-Joan-de-les-Abadesses-Xanascat',
  },
  {
    id: 'planoles',
    shortCode: 'PN',
    name: 'Planoles Xanascat',
    subtitle: 'Alberg Pere Figuera',
    comarca: 'Ripollès',
    groupId: 'grup-2',
    groupLabel: 'Entre 1 i 2 h en cotxe',
    distanceKm: 160,
    carTimeMinutes: 120,
    publicTransportMinutes: 180,
    carDisplay: '~160 km (2 h)',
    carDurationShort: '2 h',
    publicTransportDurationShort: '~3 h',
    publicTransportDisplay:
      "~3 h (Rodalies R2S + R3 directa fins a l'estació de Planoles)",
    hikingTitle: 'Vall de Ribes i Capçaleres del Ter i del Freser',
    hikingDisplay:
      'Vall de Ribes i Parc Natural de les Capçaleres del Ter i del Freser (ascensions al Puigmal i boscos de ribera).',
    altitudeM: 1136,
    terrainProfile: [42, 56, 70, 86, 95, 84, 72, 58, 46],
    environmentTag: 'Alta vall pirinenca amb estació de tren pròpia',
    settingType: 'Poble amb encant',
    nearbyWithoutCar: 'A peu: Xanascat situa l’alberg al costat del poble de Planoles, amb boscos, camins i el riu Rigard a l’entorn. Tren: Planoles té estació de la línia R3, però no he confirmat el temps exacte caminant des de l’estació fins a l’alberg; consulta el trajecte i horaris abans de viatjar.',
    hostelStyleNote: 'Clàssic alberg de muntanya amb arquitectura pirinenca i accés directe en R3.',
    hostelImage:
      'https://xanascat.gencat.cat/sites/default/files/styles/1000_x_567_node_slide/public/media/images/2018/016-albergplanoles.jpg?itok=H4sIFqBg',
    natureImage:
      'https://xanascat.gencat.cat/sites/default/files/styles/1000_x_567_node_slide/public/media/images/2019/045-PlanolesExteriors_Freser.jpg?itok=To016vgh',
    hostelImageAlt: "Edifici real de l'Alberg Pere Figuera a Planoles",
    natureImageAlt: 'Entorn natural real de Planoles i les Capçaleres del Ter i del Freser',
    highlights: ['Puigmal (2.910 m)', 'Boscos de ribera del Rigard', 'Estació R3 directa'],
    mapsQuery: 'Alberg Pere Figuera Planoles Xanascat',
    imagesQuery: 'Alberg Pere Figuera Planoles Xanascat',
    officialUrl: 'https://xanascat.gencat.cat/ca/albergs/albergs/Planoles-Xanascat',
  },
  {
    id: 'tremp',
    shortCode: 'TR',
    name: 'Tremp Xanascat',
    subtitle: 'Alberg del Pallars',
    comarca: 'Pallars Jussà',
    groupId: 'grup-2',
    groupLabel: 'Entre 1 i 2 h en cotxe',
    distanceKm: 175,
    carTimeMinutes: 120,
    publicTransportMinutes: 225,
    carDisplay: '~175 km (2 h)',
    carDurationShort: '2 h',
    publicTransportDurationShort: '~3 h 30 min–4 h',
    publicTransportDisplay:
      '~3 h 30 min - 4 h (AVE/Regional a Lleida + Tren dels Llacs FGC fins a Tremp)',
    hikingTitle: 'Conca Dellà i Serra del Montsec',
    hikingDisplay:
      'Conca Dellà i Serra del Montsec (rutes cap al Congost de Mont-rebei i miradors geològics).',
    altitudeM: 468,
    terrainProfile: [28, 42, 68, 84, 72, 86, 62, 46, 32],
    environmentTag: 'Congostos, miradors geològics i cel Starlight',
    settingType: 'Ciutat',
    nearbyWithoutCar: 'A peu: Xanascat confirma rutes senyalitzades per caminar o anar en BTT a l’entorn de l’alberg; no indica el temps fins al centre de Tremp. Congost de Mont-rebei i castells: són sortides fora del nucli i no he confirmat bus directe; cal excursió organitzada o transport local verificat.',
    hostelStyleNote: 'Base còmoda al Pallars Jussà per explorar el Montsec i els embassaments.',
    hostelImage:
      'https://xanascat.gencat.cat/sites/default/files/styles/1000_x_567_node_slide/public/media/images/2026/Tremp%20dron%202%20web.png?itok=5olPRdOL',
    natureImage: '/src/assets/images/real/tremp_montrebei.jpg',
    hostelImageAlt: "Vista aèria real de l'Alberg del Pallars a Tremp",
    natureImageAlt: 'Fotografia real del Congost de Mont-rebei a la Serra del Montsec',
    highlights: ['Congost de Mont-rebei', 'Miradors geològics', 'Tren dels Llacs FGC'],
    mapsQuery: 'Alberg del Pallars Tremp Xanascat',
    imagesQuery: 'Alberg del Pallars Tremp Xanascat',
    officialUrl: 'https://xanascat.gencat.cat/ca/albergs/albergs/Tremp-Xanascat',
  },
  {
    id: 'guardia-de-noguera',
    shortCode: 'GN',
    name: 'Guàrdia de Noguera – Montsec-Mur',
    subtitle: 'Alberg Montsec-Mur',
    comarca: 'Pallars Jussà',
    groupId: 'grup-2',
    groupLabel: 'Entre 1 i 2 h en cotxe',
    distanceKm: 175,
    carTimeMinutes: 120,
    publicTransportMinutes: 225,
    carDisplay: '~175 km (2 h)',
    carDurationShort: '2 h',
    publicTransportDurationShort: '~3 h 45 min',
    publicTransportDisplay:
      '~3 h 45 min (Tren a Lleida + FGC línia Lleida-La Pobla fins a Guàrdia de Tremp)',
    hikingTitle: 'Serra del Montsec, Castell de Mur i Mont-rebei',
    hikingDisplay:
      'Serra del Montsec, Castell de Mur i Congost de Mont-rebei (rutes espectaculars per congostos i passarel·les).',
    altitudeM: 420,
    terrainProfile: [26, 48, 74, 88, 68, 90, 64, 42, 30],
    environmentTag: 'Congostos verticals, passarel·les i castells',
    settingType: 'Natura i bosc',
    nearbyWithoutCar: 'A peu: l’alberg és dins del poble de Guàrdia de Noguera; hi ha una ruta circular publicada des de l’alberg fins al Castell de Mur, d’uns 9,3 km i 430 m de desnivell, no és un passeig curt. Bus fins al castell: no n’he pogut confirmar cap; consulta l’alberg per trasllat o visita guiada.',
    hostelStyleNote: 'Alberg tranquil als peus del Montsec i del conjunt medieval de Mur.',
    hostelImage:
      'https://xanascat.gencat.cat/sites/default/files/styles/1000_x_567_node_slide/public/media/images/2019/piscina.jpg?itok=uyDjql5T',
    natureImage: '/src/assets/images/real/guardia_montsec.jpg',
    hostelImageAlt: "Exterior i piscina reals de l'Alberg Montsec-Mur a Guàrdia de Noguera",
    natureImageAlt: 'Fotografia real de la Serra del Montsec i les muntanyes del Pallars Jussà',
    highlights: ['Castell de Mur', 'Passarel·les de Montfalcó', 'Congost de Mont-rebei'],
    mapsQuery: 'Alberg Montsec-Mur Guardia de Noguera',
    imagesQuery: 'Alberg Montsec-Mur Guardia de Noguera',
    officialUrl: 'https://xanascat.gencat.cat/ca/albergs/albergs/montsec-mur',
  },

  // GRUP 3: Més de 2 hores en cotxe
  {
    id: 'la-molina',
    shortCode: 'LM',
    name: 'La Molina Xanascat',
    subtitle: 'Alberg Mare de Déu de les Neus',
    comarca: 'Cerdanya',
    groupId: 'grup-3',
    groupLabel: 'Més de 2 h en cotxe',
    distanceKm: 170,
    carTimeMinutes: 125,
    publicTransportMinutes: 195,
    carDisplay: '~170 km (2 h 5 min)',
    carDurationShort: '2 h 5 min',
    publicTransportDurationShort: '~3 h 15 min',
    publicTransportDisplay:
      "~3 h 15 min (Rodalies R2S + R3 directa fins a l'estació de La Molina)",
    hikingTitle: 'La Cerdanya i Parc Natural del Cadí-Moixeró',
    hikingDisplay:
      "La Cerdanya i Parc Natural del Cadí-Moixeró (rutes d'alta muntanya cap a la Tosa d'Alp i Niu de l'Àliga).",
    altitudeM: 1470,
    terrainProfile: [48, 60, 74, 88, 96, 86, 76, 64, 52],
    environmentTag: 'Alta muntanya, boscos de pi negre i Cerdanya',
    settingType: 'Estació de muntanya',
    nearbyWithoutCar: 'A peu: Xanascat confirma rutes de muntanya i activitats a l’entorn de l’alberg. Tren: la línia R3 arriba a La Molina, però no he confirmat la distància ni un bus llançadora de l’estació a la porta; comprova el darrer tram i els horaris de temporada.',
    hostelStyleNote: 'Gran alberg de muntanya envoltat de pinedes subalpines a tocar de les pistes i senders.',
    hostelImage:
      'https://xanascat.gencat.cat/sites/default/files/styles/1000_x_567_node_slide/public/media/images/2023/facana%201.JPG?itok=wSsmY3_t',
    natureImage:
      'https://xanascat.gencat.cat/sites/default/files/styles/1000_x_567_node_slide/public/media/images/2019/cerdanya.jpg?itok=5mDGw80T',
    hostelImageAlt: "Façana real de l'Alberg Mare de Déu de les Neus a La Molina",
    natureImageAlt: 'Paisatge real de la Cerdanya i el Parc Natural del Cadí-Moixeró',
    highlights: ["Tosa d'Alp (2.537 m)", "Refugi Niu de l'Àliga", 'Tren R3 directe'],
    mapsQuery: 'Alberg Mare de Deu de les Neus La Molina Xanascat',
    imagesQuery: 'Alberg La Molina Xanascat Mare de Deu de les Neus',
    officialUrl: 'https://xanascat.gencat.cat/ca/albergs/albergs/la-molina-xanascat',
  },
  {
    id: 'lescala-empuries',
    shortCode: 'ES',
    name: "L'Escala Xanascat",
    subtitle: 'Alberg Empúries',
    comarca: 'Alt Empordà',
    groupId: 'grup-3',
    groupLabel: 'Més de 2 h en cotxe',
    distanceKm: 195,
    carTimeMinutes: 130,
    publicTransportMinutes: 180,
    carDisplay: '~195 km (2 h 10 min)',
    carDurationShort: '2 h 10 min',
    publicTransportDurationShort: '~3 h',
    publicTransportDisplay:
      "~3 h (Tren a Girona/Figueres + bus Sarfa a L'Escala)",
    hikingTitle: 'Montgrí, Illes Medes i Baix Ter',
    hikingDisplay:
      'Parc Natural del Montgrí, les Illes Medes i el Baix Ter (Camí de Ronda per cales i senders pel massís del Montgrí).',
    altitudeM: 18,
    terrainProfile: [10, 16, 32, 48, 56, 44, 28, 14, 10],
    environmentTag: 'Camí de Ronda, cales i massís costaner',
    settingType: 'Costa i platja',
    nearbyWithoutCar: 'A peu/bici: Xanascat assenyala excursions a peu i en bicicleta, el poble de pescadors i l’accés als jaciments d’Empúries; no publica el temps exacte des de l’alberg. Bus: no he verificat una línia fins a l’alberg ni les parades dels jaciments; consulta el servei local abans.',
    hostelStyleNote: 'Alberg icònic davant del mar, a tocar de les ruïnes grecoromanes d’Empúries.',
    hostelImage:
      'https://xanascat.gencat.cat/sites/default/files/styles/1000_x_567_node_slide/public/media/images/2026/Escala%20web%201_1.png?itok=JLfe1aED',
    natureImage:
      'https://xanascat.gencat.cat/sites/default/files/styles/1000_x_567_node_slide/public/media/images/2019/33-camino_de_ronda.jpg?itok=aKM4AFz9',
    hostelImageAlt: "Vista aèria real de l'Alberg Empúries a L'Escala",
    natureImageAlt: "Fotografia real del Camí de Ronda i cales de L'Escala i el Montgrí",
    highlights: ['Camí de Ronda', 'Massís del Montgrí', "Ruïnes d'Empúries"],
    mapsQuery: "Alberg Empuries L'Escala Xanascat",
    imagesQuery: "Alberg Empuries L'Escala Xanascat",
    officialUrl: 'https://xanascat.gencat.cat/ca/albergs/albergs/LEscala-Xanascat',
  },
  {
    id: 'la-seu-durgell',
    shortCode: 'SU',
    name: "La Seu d'Urgell Xanascat",
    subtitle: "Alberg La Seu d'Urgell",
    comarca: 'Alt Urgell',
    groupId: 'grup-3',
    groupLabel: 'Més de 2 h en cotxe',
    distanceKm: 185,
    carTimeMinutes: 135,
    publicTransportMinutes: 232,
    carDisplay: '~185 km (2 h 15 min)',
    carDurationShort: '2 h 15 min',
    publicTransportDurationShort: '~3 h 45 min–4 h',
    publicTransportDisplay:
      '~3 h 45 min - 4 h (Rodalies + Bus ALSA des de Barcelona)',
    hikingTitle: 'Alt Pirineu i Cadí-Moixeró',
    hikingDisplay:
      "Parc Natural de l'Alt Pirineu i Parc Natural del Cadí-Moixeró (senders per la Vall de la Vansa i boscos pirinencs).",
    altitudeM: 691,
    terrainProfile: [34, 48, 68, 84, 92, 82, 70, 52, 38],
    environmentTag: 'Valls pirinenques i porta de dos parcs naturals',
    settingType: 'Ciutat',
    nearbyWithoutCar: 'A peu: l’alberg és a uns 10 min del centre i al costat dels parcs dels Enamorats i del Valira. El nucli històric i el Parc del Segre són opcions a peu des de la ciutat. Per excursions al Cadí, comprova busos o activitats organitzades; no he verificat una línia directa des de l’alberg.',
    hostelStyleNote: "Alberg cèntric i modern a la capital de l'Alt Urgell, ideal per a grans rutes.",
    hostelImage:
      'https://xanascat.gencat.cat/sites/default/files/styles/1000_x_567_node_slide/public/media/images/2022/EXTERIOR%20%2815%29.JPG?itok=miR1AT3d',
    natureImage:
      'https://xanascat.gencat.cat/sites/default/files/styles/1000_x_567_node_slide/public/media/images/2025/La%20Seu%20Cad%C3%AD%202%2C%20web.png?itok=jDuzUAEZ',
    hostelImageAlt: "Edifici real de l'Alberg Xanascat de La Seu d'Urgell",
    natureImageAlt: "Vista real de la Serra del Cadí des de La Seu d'Urgell",
    highlights: ['Vall de la Vansa', "Parc Natural de l'Alt Pirineu", 'Parc del Segre'],
    mapsQuery: "Alberg La Seu d'Urgell Xanascat",
    imagesQuery: "Alberg La Seu d'Urgell Xanascat",
    officialUrl: 'https://xanascat.gencat.cat/ca/albergs/albergs/la-Seu-dUrgell-Xanascat',
  },
  {
    id: 'llivia',
    shortCode: 'LL',
    name: 'Llívia – Anna Maria Janer',
    subtitle: 'Alberg Anna Maria Janer',
    comarca: 'Cerdanya',
    groupId: 'grup-3',
    groupLabel: 'Més de 2 h en cotxe',
    distanceKm: 185,
    carTimeMinutes: 135,
    publicTransportMinutes: 240,
    carDisplay: '~185 km (2 h 15 min)',
    carDurationShort: '2 h 15 min',
    publicTransportDurationShort: '~4 h',
    publicTransportDisplay:
      '~4 h (Rodalies R3 fins a Puigcerdà + bus local/taxi a Llívia)',
    hikingTitle: 'Alta Cerdanya i Vall del Segre',
    hikingDisplay:
      'Alta Cerdanya i Vall del Segre (rutes cap al Castell de Llívia, Estanys de la Pera i Pirineu francès).',
    altitudeM: 1224,
    terrainProfile: [44, 54, 68, 80, 90, 84, 72, 60, 48],
    environmentTag: 'Altiplà assolellat, estanys i Pirineu obert',
    settingType: 'Poble amb encant',
    nearbyWithoutCar: 'A peu: l’alberg és dins del poble; la Farmàcia Esteve és al costat i el nucli antic, el museu i el castell es poden visitar caminant. Per als estanys i excursions de muntanya, no he confirmat bus directe: cal revisar el servei local o contractar una sortida.',
    hostelStyleNote: 'Alberg de muntanya en una vila històrica envoltada de prats i cims cerdans.',
    hostelImage:
      'https://xanascat.gencat.cat/sites/default/files/styles/1000_x_567_node_slide/public/media/images/2019/fa%C3%A7ana1.jpg?itok=t9FtArE1',
    natureImage: '/src/assets/images/real/llivia_pera.jpg',
    hostelImageAlt: "Façana real de l'Alberg Anna Maria Janer a Llívia",
    natureImageAlt: 'Fotografia real dels Estanys de la Pera a la Cerdanya',
    highlights: ['Castell de Llívia', 'Estanys de la Pera', 'Valls del Pirineu francès'],
    mapsQuery: 'Alberg Anna Maria Janer Llivia',
    imagesQuery: 'Alberg Anna Maria Janer Llivia',
    officialUrl: 'https://xanascat.gencat.cat/ca/albergs/albergs/anna-maria-janer',
  },
  {
    id: 'nuria',
    shortCode: 'NR',
    name: 'Núria Xanascat',
    subtitle: "Alberg Pic de l'Àliga",
    comarca: 'Ripollès',
    groupId: 'grup-3',
    groupLabel: 'Més de 2 h en cotxe',
    distanceKm: 165,
    carTimeMinutes: 140,
    publicTransportMinutes: 210,
    carDisplay: '~165 km fins a Ribes/Queralbs (2 h) + 20 min cremallera',
    carDurationShort: '2 h + 20 min crem.',
    publicTransportDurationShort: '~3 h 30 min',
    publicTransportDisplay:
      '~3 h 30 min (Rodalies R2S + R3 a Ribes de Freser + Tren Cremallera)',
    hikingTitle: 'Vall de Núria i Alta Muntanya',
    hikingDisplay:
      'Vall de Núria i Parc Natural de les Capçaleres del Ter i del Freser (alta muntanya: Puigmal, Noucreus, Camí Vell de Queralbs).',
    altitudeM: 2120,
    terrainProfile: [55, 68, 82, 96, 100, 92, 84, 70, 58],
    environmentTag: 'Alta muntanya a 2.120 m sense cotxes',
    settingType: 'Natura i bosc',
    nearbyWithoutCar: 'A peu: el santuari, el llac i serveis són a la zona de la vall. L’alberg Pic de l’Àliga és costa amunt des de l’estació del cremallera: una ruta publicada indica uns 700 m, 200 m de pujada i 30 min a peu. No hi ha accés amb cotxe; comprova si el funicular funciona en les dates del viatge.',
    hostelStyleNote: "Alberg d'alta muntanya accessible només amb cremallera i telefèric, vistes espectaculars.",
    hostelImage:
      'https://xanascat.gencat.cat/sites/default/files/styles/768_x_435_tour/public/hostel/tour/2025-03/Visita%20virtual%20Nuria.jpg?itok=WVteXlGK',
    natureImage:
      'https://xanascat.gencat.cat/sites/default/files/styles/1000_x_567_node_slide/public/media/images/2019/03_llac.jpg?itok=SGjatbwm',
    hostelImageAlt: "Vista real de l'Alberg Pic de l'Àliga a la Vall de Núria",
    natureImageAlt: 'Fotografia real del llac i les muntanyes verdes de la Vall de Núria',
    highlights: ['Puigmal i Noucreus', 'Camí Vell de Queralbs', 'Accés amb Tren Cremallera'],
    mapsQuery: "Alberg Pic de l'Aliga Nuria Xanascat",
    imagesQuery: "Alberg Pic de l'Aliga Vall de Nuria Xanascat",
    officialUrl: 'https://xanascat.gencat.cat/ca/albergs/albergs/Nuria-Xanascat',
  },
  {
    id: 'rialp',
    shortCode: 'RL',
    name: 'Rialp – Les Estades',
    subtitle: 'Alberg Les Estades',
    comarca: 'Pallars Sobirà',
    groupId: 'grup-3',
    groupLabel: 'Més de 2 h en cotxe',
    distanceKm: 225,
    carTimeMinutes: 160,
    publicTransportMinutes: 270,
    carDisplay: '~225 km (2 h 40 min)',
    carDurationShort: '2 h 40 min',
    publicTransportDurationShort: '~4 h 30 min',
    publicTransportDisplay:
      '~4 h 30 min (Tren a Lleida + Bus ALSA cap a Sort/Rialp)',
    hikingTitle: "Aigüestortes i Parc Natural de l'Alt Pirineu",
    hikingDisplay:
      "Parc Nacional d'Aigüestortes i Estany de Sant Maurici i Parc Natural de l'Alt Pirineu (rutes pel Pallars Sobirà).",
    altitudeM: 725,
    terrainProfile: [38, 54, 72, 88, 98, 90, 78, 60, 44],
    environmentTag: 'Alta muntanya salvatge i rius pirinencs',
    settingType: 'Poble amb encant',
    nearbyWithoutCar: 'A peu: l’alberg és a la carretera C-13 entre Sort i Rialp, no al centre del poble; no he confirmat un recorregut segur a peu fins a cap dels dos. Bus: hi ha servei entre Rialp i Sort, però no he confirmat parada a l’alberg ni l’últim tram; cal coordinar taxi o trasllat. Per Aigüestortes, reserva transport o excursió.',
    hostelStyleNote: 'Gran casa de pedra i fusta al Pallars Sobirà, base immillorable per a Aigüestortes.',
    hostelImage:
      'https://xanascat.gencat.cat/sites/default/files/images/headers/2020-01/Port%20Aine_2.jpg',
    natureImage: '/src/assets/images/real/rialp_santmaurici.jpg',
    hostelImageAlt: "Fotografia oficial de l'Alberg Les Estades a Rialp",
    natureImageAlt: "Fotografia real de l'Estany de Sant Maurici al Parc Nacional d'Aigüestortes",
    highlights: ['Estany de Sant Maurici', 'Vall d’Àssua', "Parc Natural de l'Alt Pirineu"],
    mapsQuery: 'Alberg Les Estades Rialp',
    imagesQuery: 'Alberg Les Estades Rialp Pallars Sobira',
    officialUrl: 'https://xanascat.gencat.cat/ca/albergs/les-estades',
  },
  {
    id: 'salardu',
    shortCode: 'SL',
    name: 'Salardú – Era Garona',
    subtitle: 'Alberg Era Garona',
    comarca: "Val d'Aran",
    groupId: 'grup-3',
    groupLabel: 'Més de 2 h en cotxe',
    distanceKm: 285,
    carTimeMinutes: 210,
    publicTransportMinutes: 330,
    carDisplay: '~285 km (3 h 30 min)',
    carDurationShort: '3 h 30 min',
    publicTransportDurationShort: '~5 h 30 min',
    publicTransportDisplay:
      '~5 h 30 min (Tren a Lleida + Bus ALSA cap a Vielha/Salardú)',
    hikingTitle: "Val d'Aran i Parc Nacional d'Aigüestortes",
    hikingDisplay:
      "Val d'Aran i Parc Nacional d'Aigüestortes (rutes als llacs de Colomèrs, Montgarri i Circ de Saboredo).",
    altitudeM: 1268,
    terrainProfile: [50, 64, 78, 92, 100, 94, 86, 72, 56],
    environmentTag: 'Circs glacials, llacs alpins i pobles aranesos',
    settingType: 'Poble amb encant',
    nearbyWithoutCar: 'A peu: l’alberg és a Salardú; el poble i la piscina municipal (davant de l’alberg) són accessibles caminant. Baqueira és a 4 km i no la considero un passeig curt. Bus: comprova el servei estacional cap a Baqueira i les rutes de muntanya; no n’he confirmat horaris actuals.',
    hostelStyleNote: "Alberg tradicional aranès de pedra i fusta al cor de l'Alt Aran.",
    hostelImage:
      'https://xanascat.gencat.cat/sites/default/files/images/headers/2019-05/fa%C3%A7ana.jpg',
    natureImage: '/src/assets/images/real/salardu_colomers.jpg',
    hostelImageAlt: "Façana real de l'Alberg Era Garona a Salardú",
    natureImageAlt: "Fotografia real del Circ de Colomèrs a la Val d'Aran",
    highlights: ['Circ dels Llacs de Colomèrs', 'Santuari de Montgarri', 'Circ de Saboredo'],
    mapsQuery: 'Alberg Era Garona Salardu Xanascat',
    imagesQuery: 'Alberg Era Garona Salardu Xanascat',
    officialUrl: 'https://xanascat.gencat.cat/ca/albergs/albergs/era-garona',
  },
];

export function getMapsDirectionsUrl(alberg: Alberg): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(alberg.mapsQuery)}&travelmode=driving`;
}

export function sortAlbergs(list: Alberg[], mode: SortMode): Alberg[] {
  return [...list].sort((a, b) => {
    if (mode === 'publicTransport') {
      if (a.publicTransportMinutes !== b.publicTransportMinutes) {
        return a.publicTransportMinutes - b.publicTransportMinutes;
      }
      return a.carTimeMinutes - b.carTimeMinutes;
    }
    if (a.carTimeMinutes !== b.carTimeMinutes) return a.carTimeMinutes - b.carTimeMinutes;
    return a.publicTransportMinutes - b.publicTransportMinutes;
  });
}
