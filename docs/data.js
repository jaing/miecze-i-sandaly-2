/* Dane gry: ekwipunek, zaklęcia, mikstury, turnieje i czempioni areny */
window.GAME_DATA = {
  RANDOM_NAMES: [
    'Maksymus', 'Spartakus', 'Kriksos', 'Tytus', 'Aureliusz',
    'Gromosław', 'Kassjusz', 'Waleriuz', 'Brutus', 'Drakon',
    'Żelaznoręki', 'Flawiusz', ' Oktawian', 'Magnus', 'Wulkan'
  ],

  SKIN_TONES: [
    { id: 'marble', name: 'Marmurowa', fill: '#f0ccb0', shade: '#cfa382' },
    { id: 'sand', name: 'Piaskowa', fill: '#dfb18b', shade: '#b9865f' },
    { id: 'bronze', name: 'Brązowa', fill: '#be8457', shade: '#925d36' },
    { id: 'obsidian', name: 'Hebanowa', fill: '#7a4f34', shade: '#52321e' },
    { id: 'orc', name: 'Orkowa', fill: '#7c9a59', shade: '#556e38' },
    { id: 'infernal', name: 'Piekielna', fill: '#b84b44', shade: '#832c27' }
  ],

  HAIR_STYLES: [
    { id: 'mohawk', name: 'Irokez Gladiatora' },
    { id: 'roman', name: 'Rzymski Krótki' },
    { id: 'mane', name: 'Grzywa Barbarzyńcy' },
    { id: 'topknot', name: 'Kucyk Wojownika' },
    { id: 'bald', name: 'Łysy Weteran' }
  ],

  BEARD_STYLES: [
    { id: 'none', name: 'Brak zarostu' },
    { id: 'goatee', name: 'Kozia bródka' },
    { id: 'gladiator', name: 'Pełna broda' },
    { id: 'mustache', name: 'Wąsy Centuriona' }
  ],

  HAIR_COLORS: [
    { id: 'black', name: 'Kruczoczarny', hex: '#231f20' },
    { id: 'brown', name: 'Kasztanowy', hex: '#5c3822' },
    { id: 'blonde', name: 'Złocisty', hex: '#d4a84f' },
    { id: 'red', name: 'Płomienny', hex: '#a63826' },
    { id: 'silver', name: 'Srebrzysty', hex: '#c8ccd0' }
  ],

  STATS: [
    { key: 'str', name: 'Siła', short: 'SIŁ', desc: 'Obrażenia w zwarciu, odrzut i muskulatura sylwetki.' },
    { key: 'agi', name: 'Zwinność', short: 'ZWI', desc: 'Długość kroku i skoku oraz celność broni dystansowej.' },
    { key: 'atk', name: 'Atak', short: 'ATK', desc: 'Szansa trafienia bronią białą w zwarciu.' },
    { key: 'def', name: 'Obrona', short: 'OBR', desc: 'Szansa na zablokowanie lub uniknięcie ciosu wroga.' },
    { key: 'vit', name: 'Witalność', short: 'WIT', desc: 'Zwiększa maksymalne punkty zdrowia (HP).' },
    { key: 'cha', name: 'Charyzma', short: 'CHA', desc: 'Moc krzyku bojowego, nagrody od tłumu i zniżki w sklepach.' },
    { key: 'sta', name: 'Wytrzymałość', short: 'WYT', desc: 'Maksymalna energia i szybkość regeneracji podczas odpoczynku.' },
    { key: 'mag', name: 'Magia', short: 'MAG', desc: 'Maksymalna mana, siła zaklęć i dostęp do wyższych arkanów.' }
  ],

  MELEE_WEAPONS: [
    { id: 'rusty_dagger', name: 'Zardzewiały Sztylet', type: 'dagger', minDmg: 4, maxDmg: 8, price: 0, reqLvl: 1, color: '#8d8882', bonusAtk: 2, desc: 'Skromna broń więźnia.' },
    { id: 'wooden_club', name: 'Dębowa Maczuga', type: 'mace', minDmg: 6, maxDmg: 12, price: 65, reqLvl: 1, color: '#8b5a2b', bonusAtk: 0, desc: 'Ciężki kawał drewna, potrafi ogłuszyć.' },
    { id: 'short_gladius', name: 'Rzymski Gladius', type: 'sword', minDmg: 9, maxDmg: 16, price: 160, reqLvl: 2, color: '#cfd6de', bonusAtk: 3, desc: 'Klasyczny miecz legionistów.' },
    { id: 'butcher_cleaver', name: 'Topór Rzeźnicki', type: 'axe', minDmg: 12, maxDmg: 22, price: 320, reqLvl: 3, color: '#b5bec8', bonusAtk: 1, desc: 'Brutalne ostrze rozcinające pancerz.' },
    { id: 'spiked_flail', name: 'Kolczasty Morgensztern', type: 'mace', minDmg: 16, maxDmg: 28, price: 540, reqLvl: 4, color: '#7e8791', bonusAtk: 2, desc: 'Żelazna głowica z kolcami.' },
    { id: 'broad_falchion', name: 'Kordelas Korsarza', type: 'sword', minDmg: 20, maxDmg: 34, price: 850, reqLvl: 5, color: '#dce4ec', bonusAtk: 4, desc: 'Szybka i zabójcza szabla.' },
    { id: 'dwarven_hammer', name: 'Młot Kuźni Żelaza', type: 'mace', minDmg: 25, maxDmg: 44, price: 1300, reqLvl: 6, color: '#c89b3c', bonusAtk: 2, desc: 'Miażdży tarcze i odrzuca przeciwnika.' },
    { id: 'northern_greataxe', name: 'Dwuręczny Topór Północy', type: 'axe', minDmg: 32, maxDmg: 54, price: 1950, reqLvl: 8, color: '#a8d5e5', bonusAtk: 3, desc: 'Wykuty w lodowych górach.' },
    { id: 'silver_claymore', name: 'Srebrny Miecz Rycerza', type: 'sword', minDmg: 40, maxDmg: 66, price: 2800, reqLvl: 10, color: '#f3f6f9', bonusAtk: 6, desc: 'Doskonale wyważone ostrze czempionów.' },
    { id: 'hellfire_blade', name: 'Piekielne Ostrze Otchłani', type: 'sword', minDmg: 50, maxDmg: 82, price: 4100, reqLvl: 12, color: '#ff5c39', bonusAtk: 7, glow: '#ff6e40', desc: 'Płonie żywym ogniem podziemi.' },
    { id: 'emperor_sword', name: 'Cesarskie Ostrze Antaresa', type: 'sword', minDmg: 64, maxDmg: 102, price: 6200, reqLvl: 14, color: '#ffd54f', bonusAtk: 10, glow: '#ffca28', desc: 'Legendarny miecz władcy Koloseum.' }
  ],

  RANGED_WEAPONS: [
    { id: 'none', name: 'Brak broni dystansowej', minDmg: 0, maxDmg: 0, ammo: 0, price: 0, reqLvl: 1, kind: 'none', desc: 'Walczysz wyłącznie w zwarciu.' },
    { id: 'throwing_javelins', name: 'Oszczepy Rzymskie (Pilum)', minDmg: 7, maxDmg: 13, ammo: 4, price: 140, reqLvl: 1, kind: 'javelin', color: '#c49a6c', desc: '4 ciężkie oszczepy do rzutu z dystansu.' },
    { id: 'hunting_bow', name: 'Łuk Myśliwski', minDmg: 10, maxDmg: 18, ammo: 7, price: 340, reqLvl: 2, kind: 'bow', color: '#8d5b34', desc: 'Lekki łuk o niezłej celności.' },
    { id: 'composite_bow', name: 'Łuk Kompozytowy Wschodu', minDmg: 16, maxDmg: 27, ammo: 9, price: 780, reqLvl: 5, kind: 'bow', color: '#b87b3e', desc: 'Daleki zasięg i mocne przebicie.' },
    { id: 'heavy_crossbow', name: 'Ciężka Kusza Oblężnicza', minDmg: 24, maxDmg: 40, ammo: 8, price: 1550, reqLvl: 7, kind: 'crossbow', color: '#788490', desc: 'Potężne bełty przebijające zbroję.' },
    { id: 'imperial_arbalest', name: 'Złoty Arbalest Imperium', minDmg: 35, maxDmg: 58, ammo: 10, price: 3100, reqLvl: 11, kind: 'crossbow', color: '#e2b24a', desc: 'Arcydzieło cesarskich inżynierów.' }
  ],

  ARMOR_ITEMS: [
    // Sandals / Greaves
    { id: 'rag_sandals', slot: 'boots', name: 'Więzienne Sandały', armor: 3, defBonus: 0, price: 0, reqLvl: 1, color: '#7a583b' },
    { id: 'leather_greaves', slot: 'boots', name: 'Skórzane Nagolenniki', armor: 10, defBonus: 1, price: 110, reqLvl: 1, color: '#8f5e36' },
    { id: 'bronze_greaves', slot: 'boots', name: 'Brązowe Nagolenniki', armor: 22, defBonus: 2, price: 380, reqLvl: 3, color: '#c48d46' },
    { id: 'steel_greaves', slot: 'boots', name: 'Stalowe Buty Legionu', armor: 38, defBonus: 3, price: 950, reqLvl: 6, color: '#aeb8c2' },
    { id: 'imperial_greaves', slot: 'boots', name: 'Złote Nagolenniki Cezara', armor: 62, defBonus: 5, price: 2200, reqLvl: 10, color: '#e6b84c' },

    // Chestplates
    { id: 'prison_tunic', slot: 'chest', name: 'Szorstka Tunika', armor: 5, defBonus: 0, price: 0, reqLvl: 1, color: '#8b7765' },
    { id: 'gladiator_harness', slot: 'chest', name: 'Pasy Gladiatora', armor: 18, defBonus: 1, price: 180, reqLvl: 2, color: '#8c532e' },
    { id: 'bronze_cuirass', slot: 'chest', name: 'Brązowy Kirys', armor: 36, defBonus: 2, price: 520, reqLvl: 4, color: '#c58b3c' },
    { id: 'legion_lorica', slot: 'chest', name: 'Lorica Segmentata', armor: 64, defBonus: 4, price: 1280, reqLvl: 7, color: '#bcc5ce' },
    { id: 'obsidian_plate', slot: 'chest', name: 'Pancerz Czarnej Stali', armor: 96, defBonus: 5, price: 2450, reqLvl: 9, color: '#3b424c' },
    { id: 'imperial_cuirass', slot: 'chest', name: 'Złota Zbroja Imperatora', armor: 140, defBonus: 7, price: 4200, reqLvl: 12, color: '#f0c14b' },

    // Helmets
    { id: 'no_helmet', slot: 'helm', name: 'Brak Hełmu', armor: 0, defBonus: 0, price: 0, reqLvl: 1, color: 'transparent', style: 'none' },
    { id: 'leather_cap', slot: 'helm', name: 'Skórzany Czepiec', armor: 12, defBonus: 1, price: 140, reqLvl: 1, color: '#875432', style: 'cap' },
    { id: 'murmillo_helm', slot: 'helm', name: 'Hełm Murmillo z Pióropuszem', armor: 28, defBonus: 2, price: 460, reqLvl: 3, color: '#c79347', style: 'crest', plume: '#c62828' },
    { id: 'horned_helm', slot: 'helm', name: 'Rogaty Hełm Północy', armor: 48, defBonus: 3, price: 1050, reqLvl: 6, color: '#9ea8b3', style: 'horns' },
    { id: 'knight_greathelm', slot: 'helm', name: 'Wielki Hełm Krzyżowca', armor: 74, defBonus: 5, price: 2100, reqLvl: 9, color: '#dce2e8', style: 'greathelm' },
    { id: 'imperial_crown_helm', slot: 'helm', name: 'Cesarski Hełm z Koroną', armor: 110, defBonus: 6, price: 3600, reqLvl: 12, color: '#f2c44d', style: 'crest', plume: '#7b1fa2' },

    // Shoulders
    { id: 'no_shoulders', slot: 'shoulders', name: 'Brak Naramienników', armor: 0, defBonus: 0, price: 0, reqLvl: 1, color: 'transparent' },
    { id: 'spiked_pauldron', slot: 'shoulders', name: 'Kolczasty Naramiennik', armor: 16, defBonus: 1, price: 220, reqLvl: 2, color: '#8e5b38', spikes: true },
    { id: 'bronze_pauldrons', slot: 'shoulders', name: 'Brązowe Naramienniki', armor: 32, defBonus: 2, price: 620, reqLvl: 5, color: '#c99141', spikes: false },
    { id: 'imperial_pauldrons', slot: 'shoulders', name: 'Lwia Zbroja Naramienna', armor: 68, defBonus: 4, price: 1900, reqLvl: 9, color: '#eab949', spikes: true },

    // Shields
    { id: 'no_shield', slot: 'shield', name: 'Brak Tarczy', armor: 0, defBonus: 0, price: 0, reqLvl: 1, color: 'transparent', size: 0 },
    { id: 'wooden_buckler', slot: 'shield', name: 'Drewniany Puklerz', armor: 14, defBonus: 2, price: 150, reqLvl: 1, color: '#8c5a32', rim: '#b89f80', size: 18 },
    { id: 'gladiator_parmula', slot: 'shield', name: 'Brązowa Parmula', armor: 30, defBonus: 4, price: 480, reqLvl: 3, color: '#c28b3e', rim: '#e6c37a', size: 22 },
    { id: 'roman_scutum', slot: 'shield', name: 'Rzymskie Scutum', armor: 58, defBonus: 6, price: 1180, reqLvl: 6, color: '#a3261f', rim: '#d9a946', size: 28 },
    { id: 'aegis_shield', slot: 'shield', name: 'Złota Egida Imperium', armor: 95, defBonus: 9, price: 2700, reqLvl: 10, color: '#e6b849', rim: '#fff2bd', size: 30 }
  ],

  SPELLS: [
    { id: 'fireball', name: 'Kula Ognia', manaCost: 14, reqMag: 2, price: 220, type: 'damage', baseDmg: 16, scaleMag: 3.6, color: '#ff6d3a', desc: 'Ciska ognistym pociskiem na dowolny dystans.' },
    { id: 'gale_push', name: 'Podmuch Wichru', manaCost: 12, reqMag: 2, price: 260, type: 'push', baseDmg: 9, scaleMag: 2.0, color: '#80deea', desc: 'Potężny podmuch odrzuca wroga daleko w tył.' },
    { id: 'divine_heal', name: 'Boskie Uzdrowienie', manaCost: 18, reqMag: 3, price: 420, type: 'heal', baseHeal: 28, scaleMag: 5.0, color: '#81c784', desc: 'Leczy rany gladiatora w trakcie walki.' },
    { id: 'iron_skin', name: 'Żelazna Skóra', manaCost: 16, reqMag: 4, price: 580, type: 'buff', armorGain: 35, defGain: 5, color: '#cfd8dc', desc: 'Odnawia pancerz i zwiększa obronę na 3 tury.' },
    { id: 'zeus_bolt', name: 'Piorun Jowisza', manaCost: 26, reqMag: 6, price: 1150, type: 'damage', baseDmg: 32, scaleMag: 5.2, color: '#ffd54f', desc: 'Grom z nieba omijający tarczę przeciwnika.' }
  ],

  POTIONS: [
    { id: 'hp_potion', name: 'Mikstura Zdrowia', price: 85, effect: 'hp', amount: 45, pct: 0.35, color: '#d32f2f', desc: 'Przywraca 45 HP + 35% maks. zdrowia.' },
    { id: 'sta_potion', name: 'Eliksir Wigoru', price: 70, effect: 'sta', amount: 50, pct: 0.45, color: '#fbc02d', desc: 'Natychmiast odnawia energię do ataków.' },
    { id: 'mana_potion', name: 'Nektar Arkana', price: 95, effect: 'mana', amount: 40, pct: 0.45, color: '#1976d2', desc: 'Przywraca manę na zaklęcia bojowe.' }
  ],

  TOURNAMENTS: [
    {
      id: 1,
      name: 'Lochy Więzienne',
      recLvl: 1,
      rounds: 2,
      rewardGold: 220,
      rewardXp: 120,
      boss: {
        name: 'Klawisz Krag',
        title: 'Strażnik Lochów',
        taunt: 'Wracać do celi, szczurze!',
        skin: 'orc',
        hair: 'bald',
        beard: 'gladiator',
        hairColor: 'black',
        lvl: 2,
        stats: { str: 4, agi: 2, atk: 3, def: 2, vit: 4, cha: 2, sta: 3, mag: 1 },
        melee: 'wooden_club',
        ranged: 'none',
        armor: { boots: 'leather_greaves', chest: 'gladiator_harness', helm: 'leather_cap', shoulders: 'spiked_pauldron', shield: 'no_shield' },
        spells: []
      }
    },
    {
      id: 2,
      name: 'Piaski Nowicjuszy',
      recLvl: 2,
      rounds: 2,
      rewardGold: 380,
      rewardXp: 210,
      boss: {
        name: 'Mały Cezar',
        title: 'Ulubieniec Plebsu',
        taunt: 'Tłum kocha tylko mnie!',
        skin: 'marble',
        hair: 'roman',
        beard: 'none',
        hairColor: 'blonde',
        lvl: 3,
        stats: { str: 4, agi: 4, atk: 5, def: 4, vit: 4, cha: 5, sta: 4, mag: 1 },
        melee: 'short_gladius',
        ranged: 'throwing_javelins',
        armor: { boots: 'leather_greaves', chest: 'gladiator_harness', helm: 'murmillo_helm', shoulders: 'no_shoulders', shield: 'wooden_buckler' },
        spells: []
      }
    },
    {
      id: 3,
      name: 'Krwawy Amfiteatr',
      recLvl: 4,
      rounds: 3,
      rewardGold: 640,
      rewardXp: 340,
      boss: {
        name: 'Rzeźnik z Kapui',
        title: 'Krwawy Topór',
        taunt: 'Posiekam cię na drobne kawałki!',
        skin: 'bronze',
        hair: 'mohawk',
        beard: 'mustache',
        hairColor: 'red',
        lvl: 5,
        stats: { str: 7, agi: 4, atk: 6, def: 4, vit: 6, cha: 3, sta: 5, mag: 1 },
        melee: 'butcher_cleaver',
        ranged: 'none',
        armor: { boots: 'bronze_greaves', chest: 'bronze_cuirass', helm: 'leather_cap', shoulders: 'spiked_pauldron', shield: 'gladiator_parmula' },
        spells: []
      }
    },
    {
      id: 4,
      name: 'Wybrzeże Korsarzy',
      recLvl: 5,
      rounds: 3,
      rewardGold: 960,
      rewardXp: 500,
      boss: {
        name: 'Kapitan Czarnobrody',
        title: 'Postrach Morza Śródziemnego',
        taunt: 'Na dno z tobą, szczurze lądowy!',
        skin: 'sand',
        hair: 'mane',
        beard: 'gladiator',
        hairColor: 'black',
        lvl: 6,
        stats: { str: 6, agi: 7, atk: 7, def: 6, vit: 7, cha: 6, sta: 6, mag: 2 },
        melee: 'broad_falchion',
        ranged: 'composite_bow',
        armor: { boots: 'bronze_greaves', chest: 'bronze_cuirass', helm: 'no_helmet', shoulders: 'bronze_pauldrons', shield: 'wooden_buckler' },
        spells: ['gale_push']
      }
    },
    {
      id: 5,
      name: 'Żelazna Kuźnia',
      recLvl: 7,
      rounds: 3,
      rewardGold: 1450,
      rewardXp: 720,
      boss: {
        name: 'Młotogłowy Borin',
        title: 'Kowal Wojny',
        taunt: 'Twój pancerz pęknie pod moim młotem!',
        skin: 'marble',
        hair: 'topknot',
        beard: 'gladiator',
        hairColor: 'brown',
        lvl: 8,
        stats: { str: 10, agi: 5, atk: 8, def: 8, vit: 9, cha: 4, sta: 8, mag: 2 },
        melee: 'dwarven_hammer',
        ranged: 'heavy_crossbow',
        armor: { boots: 'steel_greaves', chest: 'legion_lorica', helm: 'horned_helm', shoulders: 'bronze_pauldrons', shield: 'gladiator_parmula' },
        spells: ['iron_skin']
      }
    },
    {
      id: 6,
      name: 'Świątynia Arkana',
      recLvl: 8,
      rounds: 3,
      rewardGold: 2050,
      rewardXp: 980,
      boss: {
        name: 'Arcymag Malakor',
        title: 'Władca Błyskawic',
        taunt: 'Stal jest niczym wobec potęgi magii!',
        skin: 'obsidian',
        hair: 'mane',
        beard: 'goatee',
        hairColor: 'silver',
        lvl: 9,
        stats: { str: 6, agi: 8, atk: 8, def: 7, vit: 9, cha: 8, sta: 8, mag: 12 },
        melee: 'broad_falchion',
        ranged: 'composite_bow',
        armor: { boots: 'steel_greaves', chest: 'obsidian_plate', helm: 'murmillo_helm', shoulders: 'bronze_pauldrons', shield: 'roman_scutum' },
        spells: ['fireball', 'zeus_bolt', 'divine_heal', 'gale_push']
      }
    },
    {
      id: 7,
      name: 'Mroźne Szczyty',
      recLvl: 10,
      rounds: 3,
      rewardGold: 2800,
      rewardXp: 1300,
      boss: {
        name: 'Jarl Bjorn Krwawy',
        title: 'Wilk Północy',
        taunt: 'Walhalla wzywa twoją duszę!',
        skin: 'marble',
        hair: 'mane',
        beard: 'gladiator',
        hairColor: 'blonde',
        lvl: 11,
        stats: { str: 13, agi: 9, atk: 11, def: 9, vit: 12, cha: 8, sta: 11, mag: 3 },
        melee: 'northern_greataxe',
        ranged: 'throwing_javelins',
        armor: { boots: 'steel_greaves', chest: 'obsidian_plate', helm: 'horned_helm', shoulders: 'imperial_pauldrons', shield: 'roman_scutum' },
        spells: ['iron_skin']
      }
    },
    {
      id: 8,
      name: 'Srebrny Bastion',
      recLvl: 12,
      rounds: 3,
      rewardGold: 3800,
      rewardXp: 1750,
      boss: {
        name: 'Sir Galahad Upadły',
        title: 'Czarny Paladyn',
        taunt: 'Honor umarł na tych piaskach.',
        skin: 'sand',
        hair: 'roman',
        beard: 'goatee',
        hairColor: 'silver',
        lvl: 13,
        stats: { str: 14, agi: 10, atk: 14, def: 13, vit: 14, cha: 9, sta: 12, mag: 7 },
        melee: 'silver_claymore',
        ranged: 'heavy_crossbow',
        armor: { boots: 'imperial_greaves', chest: 'obsidian_plate', helm: 'knight_greathelm', shoulders: 'imperial_pauldrons', shield: 'aegis_shield' },
        spells: ['divine_heal', 'iron_skin']
      }
    },
    {
      id: 9,
      name: 'Ognista Otchłań',
      recLvl: 13,
      rounds: 3,
      rewardGold: 5200,
      rewardXp: 2300,
      boss: {
        name: 'Lord Płomieni Azazel',
        title: 'Herold Podziemi',
        taunt: 'Spłoniesz w popiół przed obliczem Imperatora!',
        skin: 'infernal',
        hair: 'mohawk',
        beard: 'goatee',
        hairColor: 'black',
        lvl: 14,
        stats: { str: 16, agi: 12, atk: 15, def: 13, vit: 16, cha: 11, sta: 14, mag: 12 },
        melee: 'hellfire_blade',
        ranged: 'imperial_arbalest',
        armor: { boots: 'imperial_greaves', chest: 'obsidian_plate', helm: 'horned_helm', shoulders: 'imperial_pauldrons', shield: 'aegis_shield' },
        spells: ['fireball', 'zeus_bolt', 'iron_skin']
      }
    },
    {
      id: 10,
      name: 'Tron Imperatora',
      recLvl: 15,
      rounds: 4,
      rewardGold: 10000,
      rewardXp: 5000,
      boss: {
        name: 'Imperator Antares',
        title: 'Nieśmiertelny Władca Koloseum',
        taunt: 'Uklęknij przed Imperatorem albo zgiń na wieki!',
        skin: 'bronze',
        hair: 'roman',
        beard: 'gladiator',
        hairColor: 'black',
        lvl: 17,
        stats: { str: 19, agi: 14, atk: 18, def: 17, vit: 20, cha: 16, sta: 17, mag: 14 },
        melee: 'emperor_sword',
        ranged: 'imperial_arbalest',
        armor: { boots: 'imperial_greaves', chest: 'imperial_cuirass', helm: 'imperial_crown_helm', shoulders: 'imperial_pauldrons', shield: 'aegis_shield' },
        spells: ['fireball', 'zeus_bolt', 'divine_heal', 'iron_skin', 'gale_push']
      }
    }
  ],

  TAUNTS_PLAYER: [
    'Tłum skanduje moje imię!',
    'To wszystko, na co cię stać?!',
    'Piasek wypije twoją krew!',
    'Drżyj przed moim ostrzem!',
    'Imperium należy do odważnych!'
  ],

  TAUNTS_ENEMY: [
    'Zmiotę cię jednym ciosem!',
    'Twoja tarcza cię nie uratuje!',
    'Pożałujesz wejścia na arenę!',
    'Słyszę strach w twoim oddechu!',
    'Koloseum pożre kolejnego głupca!'
  ]
};
