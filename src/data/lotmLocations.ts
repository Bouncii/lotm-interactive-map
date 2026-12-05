/**
 * ============================================================================
 *  LIEUX DE LA CARTE
 * ============================================================================
 *
 *  Pour AJOUTER un lieu, copiez ce modèle à la fin du tableau LOTM_LOCATIONS :
 *
 *    {
 *      id: 'mon-lieu',                      // unique, en kebab-case
 *      name: 'Mon Lieu',
 *      category: 'city',                    // city | occult | sea | organization | event
 *      volume: 1,                           // volume de première apparition (anti-spoiler)
 *      coords: [520, 480],                  // [y, x] en pixels sur l'image, origine en haut à gauche
 *      region: 'Royaume de Loen',
 *      affiliations: ['Royaume de Loen'],
 *      description: '…',
 *      characters: [{ name: 'Klein Moretti', volume: 1 }],   // optionnel
 *      events: [{ volume: 2, title: '…', description: '…' }], // optionnel
 *    },
 *
 *  Règles anti-spoiler :
 *   - `volume` du lieu : le lieu entier est caché ou mis sous brouillard au-delà de ce volume.
 *   - `volume` d'un événement ou d'un personnage : masqué tant que le lecteur n'a pas atteint ce volume.
 *   - Le nom, la description et les affiliations du lieu doivent donc être sans spoiler
 *     pour SON volume d'apparition. Tout ce qui arrive plus tard va dans `events`.
 *
 *  Coordonnées : la carte fait 2000 × 1400 px (voir src/config/map.ts). Si vous
 *  remplacez l'image, gardez les mêmes dimensions ou adaptez MAP_CONFIG.
 *  Astuce : en mode développement, Alt+clic sur la carte copie les coordonnées [y, x]
 *  du point cliqué dans le presse-papiers.
 * ============================================================================
 */
import type { LotmLocation } from './types';

export const LOTM_LOCATIONS: LotmLocation[] = [
  // ───────────────────────── Royaume de Loen ─────────────────────────
  {
    id: 'tingen',
    name: 'Tingen',
    aliases: ['Tingen City', 'Ville de Tingen'],
    category: 'city',
    volume: 1,
    coords: [520, 480],
    region: "Royaume de Loen — comté d'Awwa",
    affiliations: ['Royaume de Loen', 'Église de la Déesse de la Nuit Éternelle'],
    description:
      "Ville universitaire paisible du comté d'Awwa. C'est ici que vit la famille Moretti : Klein, jeune diplômé en histoire de l'Université de Khoy, son frère Benson et sa sœur Melissa. Sous sa surface tranquille, les Nighthawks de l'Église de la Nuit Éternelle y traquent les Beyonders et les phénomènes surnaturels.",
    characters: [
      { name: 'Klein Moretti', volume: 1 },
      { name: 'Benson Moretti', volume: 1 },
      { name: 'Melissa Moretti', volume: 1 },
      { name: 'Dunn Smith', role: 'Capitaine des Nighthawks', volume: 1 },
      { name: 'Leonard Mitchell', role: 'Nighthawk', volume: 1 },
      { name: 'Old Neil', role: 'Nighthawk', volume: 1 },
    ],
    events: [
      {
        volume: 1,
        title: 'Le réveil',
        description:
          'Zhou Mingrui se réveille dans le corps de Klein Moretti, une plaie de balle à la tempe, sans comprendre ce qui est arrivé au propriétaire précédent.',
      },
      {
        volume: 1,
        title: 'Entrée chez les Nighthawks',
        description:
          "Klein rejoint l'équipe des Nighthawks de Tingen et devient un Beyonder de la voie du Voyant.",
      },
      {
        volume: 1,
        title: 'Le départ',
        description:
          'Les événements dramatiques de la fin du Volume 1 poussent Klein à quitter Tingen pour toujours.',
      },
    ],
  },
  {
    id: 'chanis-gate',
    name: 'La Porte de Chanis',
    aliases: ['Chanis Gate'],
    category: 'occult',
    volume: 1,
    coords: [498, 508],
    region: "Royaume de Loen — Tingen",
    affiliations: ['Église de la Déesse de la Nuit Éternelle', 'Nighthawks'],
    description:
      "Porte gardée par les Nighthawks dans les profondeurs de la cathédrale de Tingen. Derrière elle sont scellés des Artefacts Scellés et des objets trop dangereux pour être laissés au monde. Les Nighthawks s'y relaient pour monter la garde.",
    characters: [{ name: 'Ince Zangwill', volume: 1 }],
    events: [
      {
        volume: 1,
        title: "Le vol de l'Artefact Scellé 0-08",
        description:
          "Avant le début du récit, l'ancien gardien Ince Zangwill a trahi l'Église et dérobé l'Artefact Scellé 0-08. Sa trace hante les Nighthawks de Tingen.",
      },
    ],
  },
  {
    id: 'blackthorn-security',
    name: 'Société de Sécurité Blackthorn',
    aliases: ['Blackthorn Security Company', 'Nighthawks', 'Rue Zouteland'],
    category: 'organization',
    volume: 1,
    coords: [496, 452],
    region: 'Royaume de Loen — Tingen, rue Zouteland',
    affiliations: ['Nighthawks', 'Église de la Déesse de la Nuit Éternelle'],
    description:
      "Façade civile de l'équipe des Nighthawks de Tingen. Derrière ce bureau de sécurité ordinaire se trouvent l'armurerie, les archives et l'accès menant à la Porte de Chanis.",
    characters: [
      { name: 'Dunn Smith', role: 'Capitaine', volume: 1 },
      { name: 'Leonard Mitchell', volume: 1 },
      { name: 'Klein Moretti', volume: 1 },
    ],
  },
  {
    id: 'klein-awakening',
    name: 'Le Réveil de Klein',
    aliases: ['Transmigration', 'Zhou Mingrui'],
    category: 'event',
    volume: 1,
    coords: [548, 466],
    region: 'Royaume de Loen — Tingen',
    affiliations: ['Famille Moretti'],
    description:
      "Un soir, Zhou Mingrui s'éveille dans une chambre inconnue, dans le corps de Klein Moretti. Sur le bureau : un revolver et un vieux carnet ayant appartenu à la famille Antigonus. Le point de départ de toute l'histoire.",
    characters: [{ name: 'Klein Moretti', volume: 1 }],
  },
  {
    id: 'enmat-harbor',
    name: "Port d'Enmat",
    aliases: ['Enmat Harbor'],
    category: 'city',
    volume: 1,
    coords: [648, 476],
    region: 'Royaume de Loen — côte sud',
    affiliations: ['Royaume de Loen'],
    description:
      "Port marchand du Royaume de Loen. Il apparaît dans le récit d'un marin dont le navire, après des tempêtes et une perte de cap, finit par y accoster.",
  },
  {
    id: 'backlund',
    name: 'Backlund',
    aliases: ['Capitale de Loen'],
    category: 'city',
    volume: 2,
    coords: [400, 362],
    region: 'Royaume de Loen — capitale',
    affiliations: [
      'Royaume de Loen',
      'Église de la Déesse de la Nuit Éternelle',
      'Église du Seigneur des Tempêtes',
      'Église du Dieu de la Vapeur et de la Machinerie',
    ],
    description:
      "Capitale du Royaume de Loen, traversée par la rivière Tussock. Métropole industrielle noyée de fumée, où se côtoient l'aristocratie des beaux quartiers et la misère des docks et de l'East Borough. Les trois grandes Églises de Loen y ont leurs cathédrales.",
    characters: [
      { name: 'Audrey Hall', role: 'Justice', volume: 1 },
      { name: 'Sherlock Moriarty', role: 'Identité de Klein', volume: 2 },
      { name: 'Dwayne Dantès', role: 'Identité de Klein', volume: 4 },
    ],
    events: [
      {
        volume: 2,
        title: 'Sherlock Moriarty, détective privé',
        description:
          'Klein s’installe dans la capitale sous l’identité de Sherlock Moriarty et ouvre un cabinet de détective privé.',
      },
      {
        volume: 4,
        title: 'Le retour de Dwayne Dantès',
        description:
          'Klein revient à Backlund sous l’identité d’un riche gentilhomme, Dwayne Dantès, et s’introduit dans la haute société.',
      },
      {
        volume: 4,
        title: 'Le Grand Smog',
        description:
          'Un brouillard mortel s’abat sur la capitale. Derrière la catastrophe se cache un rituel lié au plus haut niveau du royaume.',
      },
    ],
  },
  {
    id: 'great-smog',
    name: 'Le Grand Smog de Backlund',
    aliases: ['Great Smog'],
    category: 'event',
    volume: 4,
    coords: [372, 330],
    region: 'Royaume de Loen — Backlund',
    affiliations: ['Royaume de Loen'],
    description:
      "Un smog d'une ampleur inédite recouvre Backlund et fait un très grand nombre de victimes. Ce qui ressemble à une catastrophe industrielle cache en réalité une affaire bien plus sombre, que Klein, sous l'identité de Dwayne Dantès, cherche à percer.",
    characters: [{ name: 'Dwayne Dantès', role: 'Identité de Klein', volume: 4 }],
  },
  {
    id: 'pritz-harbor',
    name: 'Port de Pritz',
    aliases: ['Pritz Harbor'],
    category: 'city',
    volume: 2,
    coords: [606, 318],
    region: 'Royaume de Loen — côte sud',
    affiliations: ['Royaume de Loen', 'Marine royale de Loen'],
    description:
      'Grand port de la côte de Loen, proche de la capitale et ouvert sur la Mer de Sonia. Navires de guerre et navires marchands en partent vers les colonies du sud.',
  },

  // ───────────────────────── Le reste du Continent Nord ─────────────────────────
  {
    id: 'trier',
    name: 'Trier',
    aliases: ['Capitale d’Intis'],
    category: 'city',
    volume: 1,
    coords: [520, 900],
    region: "République d'Intis — capitale",
    affiliations: ["République d'Intis", 'Église du Soleil Éternel Flamboyant'],
    description:
      "Capitale de la République d'Intis, rivale historique de Loen. La ville reste marquée par l'empereur Roselle Gustav, dont les journaux intimes, écrits dans une langue que personne d'autre ne sait lire, intriguent Klein dès le début du récit.",
    characters: [{ name: 'Roselle Gustav', role: 'Empereur d’Intis (défunt)', volume: 1 }],
    events: [
      {
        volume: 5,
        title: 'Le Prêtre Rouge',
        description: 'Le cinquième volume conduit Klein dans la capitale d’Intis.',
      },
    ],
  },
  {
    id: 'feysac',
    name: 'Empire de Feysac',
    aliases: ['Feysac'],
    category: 'city',
    volume: 1,
    coords: [232, 1060],
    region: 'Continent Nord — nord-est',
    affiliations: ['Empire de Feysac', 'Église du Dieu du Combat'],
    description:
      "Empire septentrional au climat rude, puissance militaire du Continent Nord. Sa religion d'État est celle du Dieu du Combat. Ses rapports avec Loen et Intis oscillent entre rivalité et guerre ouverte.",
  },

  // ───────────────────────── Mers & îles ─────────────────────────
  {
    id: 'sonia-sea',
    name: 'Mer de Sonia',
    aliases: ['Sonia Sea'],
    category: 'sea',
    volume: 2,
    coords: [780, 380],
    region: 'Entre le Continent Nord et le Continent Sud',
    affiliations: ['Royaume de Loen', 'Pirates'],
    description:
      'Mer qui s’étend au sud de Loen. Routes coloniales, archipels, pirates et chasseurs de primes : c’est la porte des aventures en haute mer.',
  },
  {
    id: 'rorsted-archipelago',
    name: 'Archipel de Rorsted',
    aliases: ['Rorsted Archipelago', 'Île de la Montagne Bleue', 'Blue Mountain Island'],
    category: 'sea',
    volume: 3,
    coords: [905, 560],
    region: 'Mer de Sonia',
    affiliations: ['Royaume de Loen'],
    description:
      'Archipel de la Mer de Sonia sous domination de Loen. Son île principale, l’île de la Montagne Bleue, abrite la ville de Bayam.',
  },
  {
    id: 'bayam',
    name: 'Bayam',
    aliases: ['Cité de la Générosité', 'City of Generosity'],
    category: 'city',
    volume: 3,
    coords: [848, 505],
    region: 'Mer de Sonia — île de la Montagne Bleue',
    affiliations: ['Royaume de Loen (colonie)'],
    description:
      "Ville principale de l'île de la Montagne Bleue, surnommée « la Cité de la Générosité ». Port animé où se mêlent colons, indigènes, aventuriers, chasseurs de primes et marchands de passage.",
    characters: [
      { name: 'Gehrman Sparrow', role: 'Identité de Klein', volume: 3 },
      { name: 'Danitz', volume: 3 },
    ],
    events: [
      {
        volume: 3,
        title: 'Gehrman Sparrow',
        description:
          'Sous l’identité de l’aventurier Gehrman Sparrow, Klein fait de Bayam sa base et se forge une réputation de chasseur de pirates.',
      },
    ],
  },
  {
    id: 'bansy-harbor',
    name: 'Port de Bansy',
    aliases: ['Bansy Harbor', 'Binsy'],
    category: 'occult',
    volume: 3,
    coords: [800, 722],
    region: 'Mers du sud — île coloniale',
    affiliations: ['Église du Seigneur des Tempêtes'],
    description:
      "Petite ville portuaire coloniale aux coutumes étranges : on y ferme portes et volets les nuits de brouillard épais ou de brusque changement de temps. Son nom ancien, Binsy, cache une histoire bien plus vieille que la colonie.",
    characters: [{ name: 'Alger Wilson', role: 'Le Pendu', volume: 1 }],
    events: [
      {
        volume: 3,
        title: 'Un culte ancien',
        description:
          'Alger révèle qu’on y pratiquait des sacrifices vivants pour un esprit maléfique appelé le « Dieu du Climat », et que Binsy fut le refuge de descendants de Médicis, le Roi des Anges.',
      },
      {
        volume: 3,
        title: 'La chute de Bansy',
        description:
          "Un incident surnaturel coûte la vie à l'évêque Millet et au prêtre Jayce. L'Église des Tempêtes rase ensuite le port ; des rumeurs de trésors dans les ruines circulent parmi les marins.",
      },
    ],
  },
  {
    id: 'bansy-ruin',
    name: 'Les ruines de Bansy',
    aliases: ['Destruction de Bansy'],
    category: 'event',
    volume: 3,
    coords: [776, 752],
    region: 'Mers du sud',
    affiliations: ['Église du Seigneur des Tempêtes'],
    description:
      'Après l’incident surnaturel de Bansy, l’Église des Tempêtes a rasé le port. Pirates et marins affirment depuis avoir trouvé des objets de valeur dans les ruines.',
  },
  {
    id: 'berserk-sea',
    name: 'Mer de Berserk',
    aliases: ['Berserk Sea', 'Mer Furieuse'],
    category: 'sea',
    volume: 3,
    coords: [800, 1180],
    region: 'Entre le Continent Nord et le Continent Sud',
    affiliations: ['Pirates'],
    description:
      'Mer redoutée pour ses tempêtes soudaines et ses dangers surnaturels. Seuls les équipages les plus téméraires, ou les plus désespérés, s’y aventurent.',
  },

  // ───────────────────────── Terres Abandonnées des Dieux ─────────────────────────
  {
    id: 'silver-city',
    name: "Cité d'Argent",
    aliases: ['Silver City'],
    category: 'city',
    volume: 1,
    coords: [560, 1680],
    region: 'Terres Abandonnées des Dieux',
    affiliations: ["Conseil des Six de la Cité d'Argent"],
    description:
      "Cité-forteresse isolée dans les Terres Abandonnées des Dieux, plongées dans une obscurité permanente que seuls les éclairs déchirent. Ses habitants survivent en explorant les ruines et en combattant les monstres de l'ombre. Elle est gouvernée par un Conseil de six membres.",
    characters: [
      { name: 'Derrick Berg', role: 'Le Soleil', volume: 1 },
      { name: 'Colin Iliad', role: 'Chef de la cité', volume: 1 },
    ],
    events: [
      {
        volume: 1,
        title: 'Le Soleil rejoint le Club du Tarot',
        description:
          'Derrick Berg est attiré au-dessus du brouillard gris et devient « le Soleil », offrant au Club du Tarot une fenêtre sur ces terres oubliées.',
      },
    ],
  },

  // ───────────────────────── Au-delà du réel ─────────────────────────
  {
    id: 'sefirah-castle',
    name: 'Au-dessus du Brouillard Gris',
    aliases: ['Château de Sefirah', 'Sefirah Castle', 'Club du Tarot', 'Tarot Club'],
    category: 'organization',
    volume: 1,
    coords: [1195, 1690],
    region: 'Au-delà du réel',
    affiliations: ['Club du Tarot'],
    description:
      "Un palais antique flottant au-dessus d'un océan de brouillard gris, auquel Klein est le seul à pouvoir accéder librement. Sous l'identité du « Fou », il y convoque les membres du Club du Tarot, qui ignorent tout de sa véritable identité.",
    characters: [
      { name: 'Le Fou', role: 'Klein Moretti', volume: 1 },
      { name: 'Audrey Hall', role: 'Justice', volume: 1 },
      { name: 'Alger Wilson', role: 'Le Pendu', volume: 1 },
      { name: 'Derrick Berg', role: 'Le Soleil', volume: 1 },
    ],
    events: [
      {
        volume: 1,
        title: 'Première réunion du Club du Tarot',
        description:
          'Justice et le Pendu sont attirés par surprise au-dessus du brouillard gris. Le Fou improvise sa première réunion.',
      },
    ],
  },
  {
    id: 'calderon-city',
    name: 'Cité de Calderón',
    aliases: ['Calderon City', 'Calderón'],
    category: 'occult',
    volume: 4,
    coords: [1280, 1745],
    region: 'Monde des esprits',
    affiliations: [],
    description:
      "Cité légendaire d'origine inconnue, perdue dans le monde des esprits. Au lieu de s'élever, elle s'enfonce en spirale dans les profondeurs. On dit qu'un Saint y a déjà péri. Les théories s'opposent : cité engloutie par le monde des esprits lors du Cataclysme, ou lieu qui y aurait sombré de lui-même.",
    characters: [
      { name: 'Alger Wilson', role: 'Le Pendu', volume: 1 },
      { name: 'Klein Moretti', volume: 1 },
    ],
    events: [
      {
        volume: 4,
        title: 'Les coordonnées de Calderón',
        description:
          'Alger achète à Miss Magicienne les coordonnées de la cité dans le monde des esprits, malgré les avertissements sur ses dangers.',
      },
      {
        volume: 4,
        title: 'Expédition dans la cité en spirale',
        description: 'Klein pénètre dans Calderón et découvre son architecture vertigineuse.',
      },
    ],
  },
];
