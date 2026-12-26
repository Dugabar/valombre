// Données du jeu, communes au serveur et au client. Tout l'équilibrage est ici.
(function (V) {
  V.VERSION = 16;        // protocole entre le jeu et le serveur
  V.NOM_VERSION = '0.22';
  V.T = 16;            // taille d'une case en pixels
  V.VITESSE = 82;      // vitesse du joueur, pixels par seconde
  V.JOUR = 480;        // durée d'un cycle jour + nuit, en secondes
  V.NUIT = 330;        // début de la nuit dans le cycle

  V.RES = {
    bois: 'Bois', pierre: 'Pierre', vivres: 'Vivres', minerai: 'Minerai',
    lingot: 'Lingots', or: 'Or', savoir: 'Savoir', herbe: 'Herbes', charbon: 'Charbon', diamant: 'Diamants', laine: 'Laine',
  };
  V.OBJETS = {
    potion: 'Potion', repas: 'Repas', fleche: 'Flèches', force: 'Potion de force', vent: 'Potion de vent', ecorce: 'Potion d’écorce', seve: 'Potion de sève', lynx: 'Potion de lynx', elixir: 'Élixir de l’Aube',
    rage: 'Potion de rage', roc: 'Potion de roc', frimas: 'Potion de frimas', fortune: 'Potion de fortune', moisson: 'Potion de moisson', discret: 'Potion de discrétion',
  };

  V.METIERS = {
    bucheron: 'Bûcheron', mineur: 'Mineur', pecheur: 'Pêcheur', cueilleur: 'Cueilleur',
    epee: 'Épée', arc: 'Tir à l’arc', magie: 'Magie', lumiere: 'Lumière', artisan: 'Artisan',
  };
  V.titre = s => s >= 90 ? 'Maître' : s >= 70 ? 'Expert' : s >= 50 ? 'Compagnon' : s >= 30 ? 'Apprenti' : 'Novice';

  V.AGES = [null,
    { nom: 'Âge des Pionniers', plafond: 150 },
    { nom: 'Âge des Artisans', plafond: 300, cout: { bois: 60, pierre: 30, vivres: 30 }, batiments: 3 },
    { nom: 'Âge des Châteaux', plafond: 600, cout: { bois: 120, pierre: 120, lingot: 10, or: 50 }, relique: true },
  ];

  // l, h : emprise au sol en cases
  V.BATIMENTS = {
    foyer: { nom: 'Foyer', l: 3, h: 3, age: 1, cout: { bois: 20, pierre: 8 }, desc: 'Le cœur du village.' },
    maison: { nom: 'Maison', l: 2, h: 2, age: 1, cout: { bois: 20 }, desc: 'Loge 2 habitants, puis 4 et 6 en grandissant.' },
    camp: { nom: 'Camp de bûcherons', l: 2, h: 2, age: 1, cout: { bois: 15 }, poste: 'bois', desc: '2 postes. Rapporte du bois.' },
    ferme: { nom: 'Ferme', l: 3, h: 2, age: 1, cout: { bois: 20 }, poste: 'vivres', desc: '2 postes. Rapporte des vivres.' },
    carriere: { nom: 'Carrière', l: 2, h: 2, age: 1, cout: { bois: 25, pierre: 5 }, poste: 'pierre', desc: '2 postes. Pierre, puis minerai à l’âge des Artisans.' },
    forge: { nom: 'Forge', l: 2, h: 2, age: 2, cout: { bois: 30, pierre: 30 }, desc: 'Fond le minerai et forge les armes.' },
    ecole: { nom: 'École', l: 2, h: 2, age: 2, cout: { bois: 40, pierre: 20 }, poste: 'savoir', desc: '2 postes. Rapporte du savoir.' },
    marche: { nom: 'Marché', l: 3, h: 2, age: 2, cout: { bois: 40, or: 10 }, desc: 'Échange tes ressources contre de l’or.' },
    tour: { nom: 'Tour de guet', l: 1, h: 1, age: 2, cout: { bois: 15, pierre: 25 }, service: 'securite', desc: 'Protège les maisons à 9 pas. Tire sur les pillards et les monstres.' },
    fontaine: { nom: 'Fontaine', l: 1, h: 1, age: 1, cout: { pierre: 10 }, service: 'eau', desc: 'Donne de l’eau aux maisons à 9 pas.' },
    parc: { nom: 'Parc', l: 2, h: 2, age: 1, cout: { bois: 10, herbe: 2 }, service: 'loisirs', desc: 'Loisirs pour les maisons à 9 pas.' },
    taverne: { nom: 'Taverne', l: 2, h: 2, age: 2, cout: { bois: 30, pierre: 15 }, service: 'loisirs', rayon: 14, desc: 'Loisirs pour les maisons à 14 pas.' },
    poulailler: { nom: 'Poulailler', l: 2, h: 2, age: 1, cout: { bois: 25, vivres: 10 }, betail: 'vivres', desc: 'Des poules qui se multiplient et donnent des vivres.' },
    bergerie: { nom: 'Bergerie', l: 3, h: 2, age: 1, cout: { bois: 35, vivres: 20 }, betail: 'laine', desc: 'Des moutons qui se multiplient et donnent de la laine.' },
    chateau: { nom: 'Château', l: 4, h: 3, age: 3, cout: { bois: 150, pierre: 200, lingot: 15 }, desc: 'La fierté de tout le royaume.' },
  };
  V.POSTES = { bois: 'Bûcherons', vivres: 'Fermiers', pierre: 'Carriers', savoir: 'Savants' };

  V.SAVOIRS = {
    roue: { nom: 'La roue', cout: 8, desc: 'Les villageois rapportent 40 % de plus.' },
    outils: { nom: 'Outils affûtés', cout: 10, desc: '+1 à chaque récolte des membres.' },
    charrue: { nom: 'La charrue', cout: 10, desc: 'Les fermes rapportent le double.' },
    herboristerie: { nom: 'Herboristerie', cout: 12, desc: 'Une potion ne coûte plus que 2 herbes.' },
    fortification: { nom: 'Fortification', cout: 12, desc: 'Les tours tirent plus loin et plus fort.' },
    metallurgie: { nom: 'Métallurgie', cout: 15, desc: 'Permet de forger l’épée d’acier.' },
  };

  V.RECETTES = {
    repas: { nom: 'Repas chaud', cout: { vivres: 6 }, objet: 'repas', n: 1, desc: 'Rend 3 cœurs.' },
    potion: { nom: 'Potion de soin', cout: { herbe: 3 }, objet: 'potion', n: 1, desc: 'Rend tous les cœurs.' },
    fleche: { nom: '10 flèches', cout: { bois: 5 }, objet: 'fleche', n: 10, besoin: 'tir', desc: 'Il te faut un arc ou une arbalète.' },
    seve: { nom: 'Potion de sève', cout: { herbe: 2, vivres: 6 }, objet: 'seve', n: 1, desc: 'Rend un demi-cœur toutes les 2 secondes, pendant 30 secondes.' },
    vent: { nom: 'Potion de vent', cout: { herbe: 3, vivres: 4 }, objet: 'vent', n: 1, desc: 'Tu cours plus vite pendant une minute.' },
    ecorce: { nom: 'Potion d’écorce', cout: { herbe: 3, bois: 10 }, objet: 'ecorce', n: 1, desc: 'Les coups font moitié moins mal pendant une minute.' },
    force: { nom: 'Potion de force', cout: { herbe: 4, charbon: 2 }, objet: 'force', n: 1, desc: 'Tes coups portent un tiers de plus pendant une minute.' },
    lynx: { nom: 'Potion de lynx', cout: { herbe: 2, charbon: 2 }, objet: 'lynx', n: 1, desc: 'Tu vois dans le noir pendant 4 minutes.' },
    elixir: { nom: 'Élixir de l’Aube', cout: { herbe: 6, diamant: 1, or: 10 }, objet: 'elixir', n: 1, desc: 'Rend tous les cœurs. Force, vent et écorce pendant 45 secondes.' },
    lingot: { nom: 'Lingot', cout: { minerai: 2, bois: 1 }, res: 'lingot', n: 1, four: true, desc: 'Minerai fondu.' },
    hache: { nom: 'Hache de fer', cout: { lingot: 3, bois: 5 }, equip: 'hache', niv: 2, etabli: true, desc: 'Coupe deux fois plus vite.' },
    pioche: { nom: 'Pioche de fer', cout: { lingot: 3, bois: 5 }, equip: 'pioche', niv: 2, etabli: true, desc: 'Creuse deux fois plus vite. Entame l’or et le diamant.' },
    epee: { nom: 'Épée de fer', cout: { lingot: 5, bois: 5 }, equip: 'epee', niv: 2, etabli: true, desc: 'Dégâts doublés.' },
    bouclier: { nom: 'Bouclier', cout: { lingot: 2, bois: 15 }, equip: 'bouclier', niv: 1, etabli: true, desc: 'Bloque un coup sur trois.' },
    acier: { nom: 'Épée d’acier', cout: { lingot: 12, or: 30 }, equip: 'epee', niv: 3, forge: true, savoir: 'metallurgie', desc: 'Une lame redoutable.' },
    lance: { nom: 'Épieu', cout: { bois: 12, pierre: 6 }, equip: 'lance', niv: 1, desc: 'Touche de plus loin que l’épée, droit devant toi.' },
    lance2: { nom: 'Lance de fer', cout: { lingot: 5, bois: 10 }, equip: 'lance', niv: 2, etabli: true, desc: 'Une longue pointe de fer.' },
    lance3: { nom: 'Lance d’acier', cout: { lingot: 12, or: 30 }, equip: 'lance', niv: 3, forge: true, savoir: 'metallurgie', desc: 'Elle traverse les armures.' },
    lance4: { nom: 'Lance de diamant', cout: { diamant: 4, or: 20 }, equip: 'lance', niv: 4, etabli: true, desc: 'Une pointe qui ne s’use jamais.' },
    masse: { nom: 'Gourdin', cout: { bois: 18 }, equip: 'masse', niv: 1, desc: 'Lent, mais chaque coup est lourd et repousse.' },
    masse2: { nom: 'Masse de fer', cout: { lingot: 6, bois: 5 }, equip: 'masse', niv: 2, etabli: true, desc: 'Elle fend les carapaces.' },
    masse3: { nom: 'Masse d’acier', cout: { lingot: 13, or: 30 }, equip: 'masse', niv: 3, forge: true, savoir: 'metallurgie', desc: 'Le sol tremble un peu.' },
    masse4: { nom: 'Masse de diamant', cout: { diamant: 5, or: 20 }, equip: 'masse', niv: 4, etabli: true, desc: 'Peu de monstres y résistent.' },
    charbon: { nom: 'Charbon de bois', cout: { bois: 4 }, res: 'charbon', n: 1, four: true, desc: 'Pour les torches.' },
    arc2: { nom: 'Arc long', cout: { bois: 20, lingot: 4 }, equip: 'arc', niv: 2, besoin: 'arc', etabli: true, desc: 'Des flèches moitié plus fortes. Il te faut déjà un arc.' },
    arc3: { nom: 'Arc de cristal', cout: { diamant: 4, lingot: 4 }, equip: 'arc', niv: 3, besoin: 'arc', etabli: true, desc: 'Des flèches deux fois plus fortes. Il te faut déjà un arc.' },
    arc4: { nom: 'Arc d’aurore', cout: { diamant: 10, lingot: 12, or: 120 }, equip: 'arc', niv: 4, besoin: 'arc', forge: true, desc: 'Ses flèches laissent un trait de lumière.' },
    baton: { nom: 'Bâton de mage', cout: { bois: 15, herbe: 6, or: 15 }, equip: 'baton', niv: 1, etabli: true, desc: 'Ses boules de feu touchent plusieurs monstres à la fois.' },
    baton2: { nom: 'Bâton de cristal', cout: { diamant: 3, lingot: 4, or: 30 }, equip: 'baton', niv: 2, etabli: true, desc: 'Des boules plus fortes et plus larges.' },
    baton3: { nom: 'Bâton d’aurore', cout: { diamant: 10, lingot: 10, or: 120 }, equip: 'baton', niv: 3, forge: true, desc: 'Ses boules éclatent encore plus large.' },
    lanterne: { nom: 'Lanterne de veilleur', cout: { lingot: 3, charbon: 5, or: 10 }, equip: 'lanterne', niv: 1, etabli: true, desc: 'Ralentit les monstres et soigne les tiens.' },
    lanterne2: { nom: 'Lanterne d’aurore', cout: { diamant: 3, lingot: 4, or: 30 }, equip: 'lanterne', niv: 2, etabli: true, desc: 'Une lumière plus large, qui soigne davantage.' },
    lanterne3: { nom: 'Lanterne du phare', cout: { diamant: 10, lingot: 10, or: 120 }, equip: 'lanterne', niv: 3, forge: true, desc: 'Sa clarté couvre toute une place.' },
    armure: { nom: 'Armure de fer', cout: { lingot: 8 }, equip: 'armure', niv: 1, etabli: true, desc: 'Chaque coup fait moins mal.' },
    piochediam: { nom: 'Pioche de diamant', cout: { diamant: 3, bois: 5 }, equip: 'pioche', niv: 4, etabli: true, desc: 'La roche fond devant elle.' },
    hachediam: { nom: 'Hache de diamant', cout: { diamant: 3, bois: 5 }, equip: 'hache', niv: 4, etabli: true, desc: 'Un arbre en un coup.' },
    epeediam: { nom: 'Épée de diamant', cout: { diamant: 4, or: 20 }, equip: 'epee', niv: 4, etabli: true, desc: 'Une lame qui ne s’émousse pas.' },
    epee5: { nom: 'Épée d’aurore', cout: { diamant: 10, lingot: 15, or: 150 }, equip: 'epee', niv: 5, forge: true, desc: 'La meilleure lame du royaume.' },
    lance5: { nom: 'Lance d’aurore', cout: { diamant: 10, lingot: 15, or: 150 }, equip: 'lance', niv: 5, forge: true, desc: 'La plus longue portée du royaume.' },
    masse5: { nom: 'Masse d’aurore', cout: { diamant: 11, lingot: 15, or: 150 }, equip: 'masse', niv: 5, forge: true, desc: 'Le coup le plus lourd du royaume.' },
    armurediam: { nom: 'Armure de diamant', cout: { diamant: 6, lingot: 4 }, equip: 'armure', niv: 2, etabli: true, desc: 'La meilleure protection.' },
  };
  // Nom de chaque arme à chaque niveau, et niveau le plus haut
  V.NOMS_ARME = { epee: { 1: 'Épée rouillée' }, arc: { 1: 'Arc' } }; V.NIV_ARME = {};
  for (const r of Object.values(V.RECETTES)) if (['epee', 'lance', 'masse', 'arc', 'baton', 'lanterne'].includes(r.equip)) { (V.NOMS_ARME[r.equip] = V.NOMS_ARME[r.equip] || {})[r.niv] = r.nom; V.NIV_ARME[r.equip] = Math.max(V.NIV_ARME[r.equip] || 0, r.niv); }

  // Blocs à poser librement. dur : arrête tout le monde ; une porte n'arrête que les monstres
  V.BLOCS = {
    1: { nom: 'Mur de bois', cout: { bois: 2 }, dur: 1 },
    2: { nom: 'Mur de pierre', cout: { pierre: 2 }, dur: 1, solide: 1 },
    3: { nom: 'Porte', cout: { bois: 3 }, porte: 1 },
    4: { nom: 'Plancher ou pont', cout: { bois: 1 }, sol: 9 },
    5: { nom: 'Torche', cout: { bois: 1, charbon: 1 } },
    6: { nom: 'Établi', cout: { bois: 8 }, dur: 1 },
    7: { nom: 'Fourneau', cout: { pierre: 12 }, dur: 1 },
    8: { nom: 'Lit', cout: { bois: 10, vivres: 4 }, dur: 1 },
    9: { nom: 'Puits de mine', cout: { bois: 10, pierre: 5 }, puits: 1 },
    10: { nom: 'Clôture', cout: { bois: 1 }, dur: 1, bas: 1 },
    11: { nom: 'Route', cout: { pierre: 1 }, sol: 17 },
    12: { nom: 'Rempart', cout: { pierre: 3 }, dur: 1, solide: 1 },
    13: { nom: 'Porte fortifiée', cout: { pierre: 3, bois: 3 }, porte: 1, solide: 1 },
    14: { nom: 'Haie', cout: { bois: 2 }, dur: 1, bas: 1 },
    15: { nom: 'Parterre de fleurs', cout: { herbe: 1 } },
    16: { nom: 'Lampadaire', cout: { bois: 3, charbon: 1 }, dur: 1, bas: 1 },
    17: { nom: 'Banc', cout: { bois: 4 }, dur: 1, bas: 1 },
    18: { nom: 'Statue', cout: { pierre: 12 }, dur: 1 },
    19: { nom: 'Mât à fanions', cout: { bois: 5, or: 2 }, dur: 1, bas: 1 },
  };
  // Besoins des habitants : [nom, poids dans l'humeur, conseil quand ça manque]
  V.BESOINS = {
    vivres: ['Nourriture', 3, 'Bâtis une ferme et envoie des fermiers, ou dépose des vivres au Foyer.'],
    logis: ['Logement', 2, 'Les maisons sont pleines. Bâtis-en d’autres ou aide-les à grandir.'],
    travail: ['Travail', 2, 'Des habitants n’ont rien à faire. Bâtis des lieux de travail et ouvre des postes.'],
    route: ['Routes', 2, 'Relie les bâtiments au Foyer avec des routes (bouton Blocs).'],
    eau: ['Eau', 2, 'Pose une fontaine près des maisons.'],
    loisirs: ['Loisirs', 1, 'Un parc ou une taverne près des maisons ferait du bien.'],
    securite: ['Sécurité', 1, 'Bâtis une tour de guet, ou ferme ton village d’un rempart (Menu, Bâtir).'],
  };
  V.IMPOTS = ['Aucun', 'Légers', 'Normaux', 'Lourds'];
  V.DEFIS = {
    mur: 'Poser un premier mur', sous: 'Descendre sous terre', torche: 'Éclairer les ténèbres', lit: 'Dormir dans son lit', vesse: 'Vaincre une vesse avant qu’elle n’explose', armure: 'Porter une armure', diamant: 'Trouver un diamant',
    porte: 'Franchir une porte vers une autre carte', borne: 'Éveiller une borne de voyage', tresor: 'Ouvrir un trésor oublié', dix: 'Découvrir dix cartes', secret: 'Percer le secret d’une stèle', chef: 'Vaincre un gardien de donjon', trois: 'Vaincre les trois gardiens', cache: 'Ouvrir une cache scellée', esquive: 'Esquiver un coup au dernier moment', roles: 'Vaincre un monstre avec chacune des quatre armes',
  };

  // donne [ressource, quantité] contre reçoit [ressource, quantité]
  V.TROCS = [
    [['bois', 10], ['or', 4]], [['pierre', 10], ['or', 5]], [['vivres', 10], ['or', 4]], [['minerai', 5], ['or', 8]],
    [['or', 6], ['bois', 10]], [['or', 7], ['pierre', 10]], [['or', 6], ['vivres', 10]], [['or', 9], ['herbe', 3]],
    [['charbon', 6], ['or', 4]], [['diamant', 1], ['or', 15]], [['laine', 5], ['or', 6]], [['or', 9], ['laine', 5]],
  ];

  // Vendre souvent la même chose au même marché fait baisser son prix ; il remonte d'un cran toutes les 40 secondes
  V.vente = (n, cran) => Math.max(1, Math.round(n * Math.max(.4, 1 - .07 * cran)));

  // v : vitesse, vue : distance de poursuite, pv, deg en demi-cœurs
  /* elan : distance d'où il se jette, elanT : temps d'annonce ; tir : [projectile, vitesse, portée mini, portée maxi, repos] ;
     saute : bondit sur sa proie ; terre : s'enfouit et surgit ; lourd : ne recule pas ; carapace : dégâts retirés ; meute : ils viennent à plusieurs */
  V.MONSTRES = {
    gelee: { pv: 2, v: 26, vue: 80, deg: 1, r: 6, or: 1 },
    gobelin: { pv: 4, v: 46, vue: 105, deg: 2, r: 6, or: 3, elan: 30, elanT: .34 },
    pillard: { pv: 5, v: 40, vue: 70, deg: 2, r: 6, or: 4, elan: 30, elanT: .34 },
    sanglier: { pv: 5, v: 40, vue: 60, deg: 2, r: 7, or: 0, viande: 4, elan: 60, elanT: .5 },
    chauve: { pv: 1, v: 60, vue: 110, deg: 1, r: 5, or: 1, vole: true },
    squelette: { pv: 5, v: 36, vue: 115, deg: 2, r: 6, or: 4, tir: ['os', 95, 45, 110, 1.8] },
    cerf: { pv: 3, v: 66, vue: 70, deg: 0, r: 7, or: 0, viande: 5, fuit: true },
    vesse: { pv: 4, v: 34, vue: 110, deg: 0, r: 7, or: 2, charbon: 2 },
    araignee: { pv: 4, v: 54, vue: 90, deg: 1, r: 7, or: 2 },
    // Propres à une région
    souchot: { pv: 6, v: 30, vue: 46, deg: 2, r: 7, or: 4, elan: 34, elanT: .4, cache: true, lourd: true },
    guepe: { pv: 2, v: 74, vue: 100, deg: 1, r: 5, or: 2, vole: true, elan: 44, elanT: .3 },
    crapaud: { pv: 5, v: 20, vue: 105, deg: 2, r: 8, or: 3, saute: 95 },
    feufollet: { pv: 3, v: 34, vue: 125, deg: 1, r: 5, or: 3, vole: true, tir: ['flamme', 80, 34, 125, 2] },
    loup: { pv: 4, v: 72, vue: 135, deg: 2, r: 7, or: 3, viande: 2, elan: 52, elanT: .32, meute: 3 },
    givre: { pv: 6, v: 24, vue: 125, deg: 1, r: 7, or: 5, lourd: true, tir: ['glacon', 92, 26, 125, 2] },
    scorpion: { pv: 5, v: 52, vue: 95, deg: 2, r: 7, or: 4, terre: true },
    momie: { pv: 9, v: 27, vue: 100, deg: 3, r: 7, or: 7, lourd: true, elan: 26, elanT: .5 },
    bouc: { pv: 6, v: 34, vue: 115, deg: 2, r: 8, or: 3, viande: 3, elan: 100, elanT: .6, charge: .75 },
    crabe: { pv: 5, v: 40, vue: 85, deg: 2, r: 8, or: 4, carapace: 1, elan: 30, elanT: .4 },
    salamandre: { pv: 6, v: 40, vue: 120, deg: 2, r: 7, or: 6, feu: true, tir: ['flamme', 100, 30, 115, 1.7] },
    golem: { pv: 30, v: 26, vue: 130, deg: 3, r: 14, or: 40, chef: true },
    ronceroi: { pv: 28, v: 95, vue: 160, deg: 2, r: 13, or: 60, chef: true },
    murene: { pv: 32, v: 84, vue: 160, deg: 2, r: 12, or: 80, chef: true, nage: true },
    titan: { pv: 32, v: 30, vue: 160, deg: 3, r: 14, or: 100, chef: true },
  };
  // Qui vit où, le jour et la nuit
  V.FAUNE = {
    plaine: { jour: ['cerf', 'sanglier', 'gobelin', 'guepe', 'gelee', 'sanglier'], nuit: ['gobelin', 'loup', 'chauve', 'vesse', 'squelette'] },
    foret: { jour: ['cerf', 'souchot', 'gobelin', 'gobelin', 'sanglier', 'souchot'], nuit: ['souchot', 'araignee', 'gobelin', 'chauve', 'vesse'] },
    marais: { jour: ['crapaud', 'gelee', 'gelee', 'crapaud', 'cerf', 'araignee'], nuit: ['feufollet', 'feufollet', 'crapaud', 'gelee', 'vesse'] },
    neige: { jour: ['loup', 'cerf', 'givre', 'squelette', 'loup'], nuit: ['loup', 'givre', 'squelette', 'squelette', 'chauve'] },
    desert: { jour: ['scorpion', 'scorpion', 'gobelin', 'momie', 'gelee'], nuit: ['momie', 'scorpion', 'squelette', 'araignee', 'vesse'] },
    monts: { jour: ['bouc', 'bouc', 'gobelin', 'cerf', 'guepe'], nuit: ['bouc', 'loup', 'squelette', 'chauve', 'vesse'] },
    iles: { jour: ['crabe', 'crabe', 'gelee', 'cerf', 'gobelin'], nuit: ['crabe', 'feufollet', 'gelee', 'chauve', 'vesse'] },
    volcan: { jour: ['salamandre', 'salamandre', 'squelette', 'vesse', 'chauve'], nuit: ['salamandre', 'vesse', 'squelette', 'momie', 'chauve'] },
  };
  // Les histoires des villages lointains se tirent de cette liste : elle ne doit plus changer, des parties en dépendent
  V.FAUNE_CONTES = JSON.parse(JSON.stringify(V.FAUNE));
  /* Le rôle vient de l'arme en main. portee : jusqu'où le bouton rouge vise tout seul. */
  V.ARMES = {
    epee: { nom: 'Épée', role: 'Guerrier', portee: 34, desc: 'Trois coups de suite : le dernier est large et repousse.' },
    lance: { nom: 'Lance', role: 'Guerrier', portee: 50, desc: 'Elle touche de loin, droit devant, plusieurs monstres d’un coup.' },
    masse: { nom: 'Masse', role: 'Guerrier', portee: 34, desc: 'Des coups lents et lourds, qui repoussent tout autour.' },
    arc: { nom: 'Arc', role: 'Archer', portee: 165, desc: 'Vise tout seul. Plus fort de loin.' },
    baton: { nom: 'Bâton', role: 'Mage', portee: 130, desc: 'Une boule qui éclate et touche tout autour.' },
    lanterne: { nom: 'Lanterne', role: 'Veilleur', portee: 46, desc: 'Un cercle de lumière qui ralentit les monstres et soigne les tiens.' },
  };

  // Au corps à corps : portée et ouverture du coup, puis du troisième ; temps entre les coups ; dégâts ; recul
  V.CORPS = {
    epee: { r: [24, 30], a: [1.25, 1.9], t: [.27, .4], d: 1, f: [1, 1.7] },
    lance: { r: [40, 46], a: [.42, .5], t: [.34, .46], d: 1.05, f: [1.1, 1.6] },
    masse: { r: [27, 32], a: [1.5, 2.6], t: [.56, .7], d: 1.9, f: [1.8, 2.6] },
  };

  // Temps entre deux coups des autres armes, rayon de l'éclat du bâton et du cercle de la lanterne, par niveau
  V.CADENCE = { arc: .45, baton: .62, lanterne: .7 }; V.ECLAT = [26, 26, 34, 40]; V.CERCLE = [46, 46, 58, 66];

  V.QUETES = [
    'Parle à Maëlle, sur la place de Valombre',
    'Récolte 20 bois et 8 pierres',
    'Fonde ton village loin de la cité (Menu, Village)',
    'Bâtis une maison',
    'Bâtis un camp et confie-le à un villageois',
    'Fais passer le village à l’âge des Artisans',
    'Forge une épée de fer',
    'Entre dans la crypte, au nord',
    'Trouve l’arc, puis la clé, et vaincs le Gardien',
    'Fais passer le village à l’âge des Châteaux',
    'Bâtis le château',
    'Ton château domine le royaume. Le monde est à toi !',
  ];

  V.COULEURS = ['#c8452f', '#2f6fb5', '#3f8f4f', '#8a4fa3', '#d08a2a', '#4a5560'];
})(globalThis.V = globalThis.V || {});
