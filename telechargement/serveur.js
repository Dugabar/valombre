// Valombre, serveur pour PC. Fichier assemblé par outils/moteur.js : ne pas le modifier.
// www/js/shared/data.js
(function () {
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

}).call(globalThis);
// www/js/shared/world.js
(function () {
// Génération du monde et collisions. Même graine = même monde, côté serveur comme côté client.
(function (V) {
  const T = V.T, N = 256;
  V.N = N;
  // Cases
  const C = V.C = { MER: 0, EAU: 1, SABLE: 2, PRE: 3, FORET: 4, CHEMIN: 5, FALAISE: 6, ROCHE: 7, MARAIS: 8, PONT: 9, DALLE: 10, MUR: 11, FOSSE: 12, PLACE: 13, ROC: 14, GROTTE: 15, LAVE: 16, ROUTE: 17, NEIGE: 18, CENDRE: 19 };
  // Objets naturels
  const O = V.O = { RIEN: 0, ARBRE: 1, SAPIN: 2, ROCHER: 3, FILON: 4, BUISSON: 5, HERBE: 6, POT: 7, TORCHE: 8, COFFRE_ARC: 9, COFFRE_CLE: 10, OEIL: 11, GRILLE: 12, PORTE: 13, SORTIE: 14, CRYPTE: 15, CHARBON: 16, OR: 17, DIAMANT: 18, TROU: 19, PORTAIL: 20, BORNE: 21, CACTUS: 22, SAPINEIGE: 23, PALMIER: 24, TRESOR: 25, ARBREMORT: 26, PILIER: 27, LUEUR: 28, MONUMENT: 29, ANTRE: 30, COFFRE: 31, FISSURE: 32, LEVIER: 33, TABLETTE: 34 };
  const casesDures = new Set([C.MER, C.EAU, C.FALAISE, C.MUR, C.FOSSE, C.ROC]);
  const casesVol = new Set([C.FALAISE, C.MUR, C.ROC]);
  const objDurs = new Set([O.ARBRE, O.SAPIN, O.ROCHER, O.FILON, O.BUISSON, O.POT, O.TORCHE, O.COFFRE_ARC, O.COFFRE_CLE, O.OEIL, O.CHARBON, O.OR, O.DIAMANT, O.BORNE, O.CACTUS, O.SAPINEIGE, O.PALMIER, O.TRESOR, O.ARBREMORT, O.PILIER, O.MONUMENT, O.COFFRE, O.FISSURE, O.LEVIER, O.TABLETTE]);
  V.BOISES = new Set([O.ARBRE, O.SAPIN, O.SAPINEIGE, O.PALMIER, O.ARBREMORT]);
  V.MINERAIS = new Set([O.FILON, O.CHARBON, O.OR, O.DIAMANT]);
  V.RECOLTE = { 1: ['bois', 'bucheron', 4], 2: ['bois', 'bucheron', 5], 3: ['pierre', 'mineur', 4], 4: ['minerai', 'mineur', 6], 5: ['vivres', 'cueilleur', 1], 6: ['herbe', 'cueilleur', 1], 16: ['charbon', 'mineur', 4], 17: ['or', 'mineur', 7, 2], 18: ['diamant', 'mineur', 10, 2], 22: ['vivres', 'cueilleur', 2], 23: ['bois', 'bucheron', 5], 24: ['bois', 'bucheron', 4], 26: ['bois', 'bucheron', 3] };

  // Ce qui s'enlève tout seul quand on bâtit : la végétation et les rochers, jamais les filons
  V.DEGAGE = new Set(Object.keys(V.RECOLTE).map(Number).filter(o => !V.MINERAIS.has(o)));
  V.ZONE = 16;   // en cases autour du Foyer : tout ce qu'un village peut bâtir y tient, et rien n'y repousse
  V.dansZone = (v, x, y) => Math.hypot(x + .5 - v.x - 1.5, y + .5 - v.y - 1.5) < V.ZONE;

  V.CITE = { x: 128, y: 150 };
  V.PNJ = [
    { id: 'maelle', nom: 'Maëlle', x: 130.5, y: 152.6, look: 3 },
    { id: 'ysolde', nom: 'Ysolde la marchande', x: 137.5, y: 149.6, look: 4 },
    { id: 'osric', nom: 'Osric l’ermite', x: 62.5, y: 141.5, look: 5 },
  ];

  V.rng = function (a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const hash = V.hash = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  function bruit(x, y, s) {
    const X = Math.floor(x), Y = Math.floor(y), f = x - X, g = y - Y, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
    return (hash(X, Y, s) * (1 - u) + hash(X + 1, Y, s) * u) * (1 - v) + (hash(X, Y + 1, s) * (1 - u) + hash(X + 1, Y + 1, s) * u) * v;
  }
  V.bruit = bruit;
  const fbm = (x, y, s) => bruit(x, y, s) * .55 + bruit(x * 2.1, y * 2.1, s + 1) * .28 + bruit(x * 4.3, y * 4.3, s + 2) * .17;

  // ---- Univers ----------------------------------------------------------
  // Une grille de cartes, chacune avec son sous-sol. La carte d'origine est au centre et garde ses numéros :
  // 0 la surface, 1 la crypte, 2 le sous-sol. Ailleurs, la surface est impaire et son sous-sol la suit.
  // Les donjons ont des numéros à partir de 1001.
  const R = V.RAYON = 10, U = R * 2 + 1;
  V.NB_CARTES = U * U;
  // Au-delà : 2001 et plus, le reflet d'ombre de quelques cartes ; puis l'intérieur des maisons, et les étages de la tour.
  V.sombre = m => m > 2000 && m < 3000; V.chez = m => m >= 1e8 && m < 1e9; V.tour = m => m >= 1e9;
  V.interieur = m => m === 1 || m > 1000 && !V.sombre(m);
  V.surf = m => m === 0 || m > 2 && m < 1000 && m % 2 === 1 || V.sombre(m);
  V.sous = m => m > 0 && m < 1000 && m % 2 === 0;
  V.base = m => V.sombre(m) ? m - 2000 : V.DONJONS[m] ? V.DONJONS[m].m : 0;   // la carte du monde d'où l'on vient
  V.jumelle = m => m > 1000 ? V.base(m) : m === 0 ? 2 : m === 2 ? 0 : m % 2 ? m + 1 : m - 1;
  V.larg = m => V.interieur(m) ? 46 : N;
  V.carteDe = (rx, ry) => Math.abs(rx) > R || Math.abs(ry) > R ? -1 : rx || ry ? ((ry + R) * U + rx + R) * 2 + 3 : 0;
  V.region = m => { if (m > 1000) m = V.base(m); if (m < 3) return [0, 0]; const n = (m - 3) >> 1; return [n % U - R, Math.floor(n / U) - R]; };
  V.carteValable = m => Number.isInteger(m) && (m >= 0 && m <= U * U * 2 + 2 || !!V.DONJONS[m] || !!V.REFLETS && V.sombre(m) && m - 2000 in V.REFLETS || V.chez(m) || V.tour(m) && m < 9e9);
  V.niveau = m => { if (V.tour(m)) return Math.floor(V.etageDe(m) / 2); const [x, y] = V.region(m); return Math.max(Math.abs(x), Math.abs(y)) + (V.sombre(m) ? 2 : 0); };
  V.BIOMES = {
    royaume: { nom: 'Royaume', col: '#f0b429' }, plaine: { nom: 'Plaines', col: '#8dc763' }, foret: { nom: 'Forêt', col: '#3f8a4c' }, neige: { nom: 'Neige', col: '#e6eef6' },
    desert: { nom: 'Désert', col: '#e8cf86' }, marais: { nom: 'Marais', col: '#6a905b' }, monts: { nom: 'Montagnes', col: '#99938a' }, iles: { nom: 'Archipel', col: '#47a5c1' }, volcan: { nom: 'Terres de feu', col: '#c8502a' },
  };
  V.biome = m => {
    const [x, y] = V.region(m); if (!x && !y) return 'royaume';
    const chaud = y / R * .5 + (bruit(x / 2.3 + 40, y / 2.3 + 40, 700) - .5) * .7, h = hash(x, y, 701);
    if (V.niveau(m) > 3 && hash(x, y, 702) < .1) return 'volcan';
    if (chaud < -.24) return 'neige'; if (chaud > .26) return 'desert';
    return h < .28 ? 'plaine' : h < .52 ? 'foret' : h < .68 ? 'marais' : h < .85 ? 'monts' : 'iles';
  };
  const NOMS = { plaine: ['Plaines', 'Prés', 'Landes'], foret: ['Forêt', 'Bois', 'Futaie'], neige: ['Neiges', 'Toundra', 'Glaces'], desert: ['Désert', 'Dunes', 'Sables'], marais: ['Marais', 'Tourbières', 'Brumes'], monts: ['Monts', 'Crêtes', 'Hauteurs'], iles: ['Îles', 'Archipel', 'Récifs'], volcan: ['Braises', 'Cendres', 'Terres de feu'] };
  const DEB = ['Mor', 'Val', 'Bel', 'Tor', 'Cor', 'Ner', 'Gal', 'Fan', 'Ros', 'Lun', 'Sar', 'Bran', 'Dor', 'Kel', 'Mir', 'Pel'], MIL = ['', 'a', 'e', 'i', 'o', 'an', 'en', 'our'], FIN = ['vent', 'mont', 'gard', 'lac', 'brume', 'val', 'dour', 'mir', 'rac', 'nac', 'ville', 'fer', 'sel', 'lune', 'roc', 'bois'];
  V.nomCarte = m => {
    if (V.interieur(m)) return m === 1 ? 'Crypte de l’Aube' : V.chez(m) ? 'La maison du village' : V.tour(m) ? 'Tour sans fin, étage ' + V.etageDe(m) : V.DONJONS[m].nom; if (V.sombre(m)) return 'Reflet : ' + V.nomCarte(m - 2000);
    const [x, y] = V.region(m); if (!x && !y) return 'Royaume de Valombre'; const a = (l, n) => l[Math.floor(hash(x, y, n) * l.length)];
    return a(NOMS[V.biome(m)], 710) + ' de ' + a(DEB, 711) + a(MIL, 712) + a(FIN, 713);
  };
  // Les portes : au milieu de nulle part sur un bord, mais face à face d'une carte à l'autre
  const bordE = (x, y) => y === 0 && x === 0 ? 150 : y === 0 && x === -1 ? 143 : 50 + Math.floor(hash(x, y, 720) * 156);
  const bordS = (x, y) => x === 0 && y === 0 ? 128 : x === 0 && y === -1 ? 88 : 50 + Math.floor(hash(x, y, 721) * 156);
  // Case à la profondeur d et au décalage l devant une porte
  const devant = (q, d, l) => q.c === 'e' ? [N - 5 - d, q.p + l] : q.c === 'o' ? [4 + d, q.p + l] : q.c === 's' ? [q.p + l, N - 5 - d] : [q.p + l, 4 + d];
  V.devant = devant;
  const memoPortes = new Map();
  V.portes = m => {
    if (!V.surf(m) || V.sombre(m)) return []; let l = memoPortes.get(m); if (l) return l; const [x, y] = V.region(m); l = [];
    for (const [c, dx, dy, p] of [['e', 1, 0, bordE(x, y)], ['o', -1, 0, bordE(x - 1, y)], ['s', 0, 1, bordS(x, y)], ['n', 0, -1, bordS(x, y - 1)]]) { const vers = V.carteDe(x + dx, y + dy); if (vers >= 0) { const q = { c, p, vers }; [q.x, q.y] = devant(q, 0, 0); l.push(q); } }
    memoPortes.set(m, l); return l;
  };
  V.sortiePorte = q => V.portes(q.vers).find(o => o.c === { e: 'o', o: 'e', s: 'n', n: 's' }[q.c]);
  // La borne de voyage, au cœur de chaque carte
  V.borne = m => { const [x, y] = V.region(m); return x || y ? [108 + Math.floor(hash(x, y, 730) * 40), 108 + Math.floor(hash(x, y, 731) * 40)] : [124, 154]; };
  V.tresors = m => { const [x, y] = V.region(m); if (!x && !y || !V.surf(m)) return []; const [bx, by] = V.borne(m); return [0, 1].map(n => { const a = hash(x, y, 740 + n) * 3 + n * 3.14, d = 58 + hash(x, y, 744 + n) * 34; return [Math.round(bx + Math.cos(a) * d), Math.round(by + Math.sin(a) * d)]; }); };

  const disque = (cx, cy, r, f) => { for (let y = Math.ceil(cy - r); y <= cy + r; y++) for (let x = Math.ceil(cx - r); x <= cx + r; x++) if (x > 1 && y > 1 && x < N - 2 && y < N - 2) { const d = Math.hypot(x - cx, y - cy); if (d <= r) f(x, y, d); } };
  function chemin(s, ax, ay, bx, by, n, seed) {
    const L = Math.hypot(bx - ax, by - ay);
    for (let q = 0; q <= L; q += .4) {
      const t = q / L, w = Math.sin(t * Math.PI) * (bruit(q / 14, n * 9, seed + 60) - .5) * 26;
      disque(ax + (bx - ax) * t - (by - ay) / L * w, ay + (by - ay) * t + (bx - ax) / L * w, 1.3, (x, y) => { const k = y * N + x, c = s.cases[k]; if (s.obj[k] === O.TROU) return; if (c === C.PLACE) return; s.cases[k] = c <= C.EAU || c === C.PONT || c === C.LAVE ? C.PONT : C.CHEMIN; s.obj[k] = 0; });
    }
  }
  function percerPortes(s, m) {
    for (const q of V.portes(m)) for (let d = -4; d <= 6; d++) for (let l = -4; l <= 4; l++) {
      if (d > 3 && Math.abs(l) > 1) continue; const [x, y] = devant(q, d, l), k = y * N + x, passe = d >= 0 && Math.abs(l) < 2, pil = d === 1 && Math.abs(l) === 2;
      s.cases[k] = passe ? (d > 3 && (s.cases[k] <= C.EAU || s.cases[k] === C.PONT || s.cases[k] === C.LAVE) ? C.PONT : C.CHEMIN) : pil ? C.CHEMIN : C.FALAISE; s.obj[k] = passe ? (d ? 0 : O.PORTAIL) : pil ? O.PILIER : 0;
    }
  }

  // Une carte lointaine. Écrite en générateur pour être préparée peu à peu pendant que l'on joue.
  function* lointaine(seed0, m) {
    const [rx, ry] = V.region(m), bio = V.biome(m), seed = Math.floor(hash(rx, ry, seed0 + 750) * 1e6) + 1000, cases = new Uint8Array(N * N), obj = new Uint8Array(N * N), s = { w: N, h: N, cases, obj };
    const iles = bio === 'iles', base = { neige: C.NEIGE, desert: C.SABLE, volcan: C.CENDRE }[bio] ?? C.PRE, vert = base === C.PRE;
    const eau = { iles: .43, marais: .25, desert: .13, volcan: .1, neige: .22 }[bio] ?? .2, fal = { monts: .56, volcan: .62, plaine: .74, iles: .72, desert: .7 }[bio] ?? .67, bois = { foret: .4, plaine: .58, marais: .56, neige: .5 }[bio] ?? .54;
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const k = y * N + x, bord = Math.min(x, y, N - 1 - x, N - 1 - y), r = hash(x, y, seed + 50); let c, o = 0;
        if (bord < 24 && bord < 4 + bruit(x / 7, y / 7, seed + 5) * (iles ? 14 : 8)) { cases[k] = iles ? C.MER : C.FALAISE; continue; }
        const e = fbm(x / 34, y / 34, seed), mont = fbm(x / 22, y / 22, seed + 10), b = fbm(x / 17, y / 17, seed + 20);
        if (e < eau) c = C.MER; else if (e < eau + .045) c = C.EAU; else if (e < eau + .08) c = bio === 'neige' ? C.NEIGE : bio === 'volcan' ? C.CENDRE : C.SABLE;
        else if (mont > fal) c = C.FALAISE; else if (mont > fal - .08) c = C.ROCHE;
        else if (fbm(x / 13, y / 13, seed + 40) < (bio === 'volcan' ? .36 : bio === 'desert' ? .2 : .285)) c = bio === 'volcan' ? C.LAVE : C.EAU;
        else if (vert && fbm(x / 26, y / 26, seed + 30) > (bio === 'marais' ? .42 : .68)) c = C.MARAIS; else if (vert && b > bois) c = C.FORET; else c = base;
        cases[k] = c;
        if (c === C.PRE) o = r < .035 ? O.ARBRE : r < .043 ? O.BUISSON : r < .05 ? O.ROCHER : r < .055 ? O.HERBE : 0;
        else if (c === C.FORET) o = r < .2 ? (hash(rx, ry, 760) < .4 ? O.SAPIN : O.ARBRE) : r < .23 ? O.BUISSON : r < .25 ? O.HERBE : 0;
        else if (c === C.ROCHE) o = r < .1 ? O.ROCHER : r < .16 ? O.FILON : r < .175 ? O.CHARBON : r < .19 && vert ? O.SAPIN : 0;
        else if (c === C.MARAIS) o = r < .05 ? O.ARBRE : r < .12 ? O.HERBE : r < .135 ? O.ARBREMORT : 0;
        else if (c === C.NEIGE) o = r < (b > bois ? .2 : .025) ? O.SAPINEIGE : r > .99 ? O.ROCHER : 0;
        else if (c === C.CENDRE) o = r < .03 ? O.ARBREMORT : r < .06 ? O.ROCHER : r < .075 ? O.CHARBON : r < .083 ? O.FILON : r < .086 ? O.OR : 0;
        else if (c === C.SABLE) { const rive = e < eau + .08 && bio !== 'desert'; o = rive ? (r < (iles ? .08 : .02) ? O.PALMIER : 0) : r < .022 ? O.CACTUS : r < .032 ? O.ROCHER : r < .034 ? O.PALMIER : r < .037 ? O.HERBE : 0; }
        obj[k] = o;
      }
      if (y % 4 === 3) yield;
    }
    const ham = V.hameau(m) || V.fort && V.fort(m); if (ham) disque(...V.borne(m), 14, (x, y, d) => { const k = y * N + x; if (d < 12.5 || cases[k] <= C.EAU || cases[k] === C.FALAISE || cases[k] === C.LAVE) { cases[k] = base; obj[k] = 0; } });
    s.entrees = entrees(s, seed, m); creuserEntrees(s);
    const [hx, hy] = V.borne(m); let n = 1; for (const q of V.portes(m)) chemin(s, hx, hy, ...devant(q, 5, 0), n++, seed);
    // Ruines : la première est au bout d'un chemin, la seconde se mérite
    V.tresors(m).forEach(([x, y], i) => {
      if (!i) chemin(s, hx, hy, x, y, 7, seed);
      disque(x, y, 3.6, (a, b, d) => { const k = b * N + a; cases[k] = C.PLACE; obj[k] = d > 2.9 && hash(a, b, seed + 61) < .55 ? (i ? O.ROCHER : O.POT) : 0; }); obj[y * N + x] = O.TRESOR;
    });
    disque(hx, hy, 3.6, (x, y) => { cases[y * N + x] = C.PLACE; obj[y * N + x] = 0; }); obj[hy * N + hx] = O.BORNE;
    for (const l of V.lieux(m)) disque(l.x, l.y, l.vue === 'stele' ? 4.6 : 1.6, (x, y, d) => { const k = y * N + x; if (cases[k] <= C.EAU || cases[k] === C.FALAISE || cases[k] === C.LAVE) cases[k] = base; if (l.vue === 'stele' && d < 2.2) cases[k] = C.PLACE; if (obj[k] !== O.MONUMENT && obj[k] !== O.LUEUR) obj[k] = 0; });
    for (const l of V.lieux(m)) obj[l.y * N + l.x] = l.vue === 'lueur' ? O.LUEUR : O.MONUMENT;
    V.creuserSites(s, m, base, disque); percerPortes(s, m); return s;
  }
  function royaume(seed) {
    const s = surface(seed); s.entrees = entrees(s, seed, 0); creuserEntrees(s);
    const dep = { o: [62, 143], e: [200, 150], s: [128, 214], n: [113, 137] }; let n = 20; for (const q of V.portes(0)) chemin(s, ...dep[q.c], ...devant(q, 5, 0), n++, seed);
    percerPortes(s, 0); const [x, y] = V.borne(0); s.obj[y * N + x] = O.BORNE; return s;
  }

  // Terrain naturel, gardé en mémoire pour quelques cartes seulement
  const naturels = new Map(), chantiers = new Map();
  function* fabrique(seed, m) {
    if (m === 1) return crypte(); if (V.chez(m)) return V.planMaison(m); if (V.tour(m)) return V.planTour(m); if (V.epreuve(m)) return V.planEpreuve(m); if (V.sombre(m)) return V.planReflet(yield* lointaine(seed, m - 2000), m); if (m > 1000) return V.planDonjon(m); if (m === 0) return royaume(seed); if (V.surf(m)) return yield* lointaine(seed, m);
    const h = V.jumelle(m), k = seed + ':' + h; let s = naturels.get(k); if (!s) { s = yield* fabrique(seed, h); ranger(k, s); } yield; return yield* souterrain(s, seed, m);
  }
  const ranger = (k, s) => { naturels.delete(k); naturels.set(k, s); if (naturels.size > 5) naturels.delete(naturels.keys().next().value); chantiers.delete(k); };
  V.naturel = (seed, m) => { const k = seed + ':' + m; let s = naturels.get(k); if (!s) { const g = chantiers.get(k) || fabrique(seed, m); let r; do r = g.next(); while (!r.done); s = r.value; } ranger(k, s); return s; };
  // Avance un peu la fabrication d'une carte voisine, sans gêner l'affichage
  V.preparer = (seed, m, ms = 3) => {
    const k = seed + ':' + m; if (naturels.has(k)) return true; let g = chantiers.get(k); if (!g) { if (chantiers.size > 3) chantiers.clear(); chantiers.set(k, g = fabrique(seed, m)); }
    const fin = performance.now() + ms; let r; do r = g.next(); while (!r.done && performance.now() < fin); if (r.done) ranger(k, r.value); return r.done;
  };

  // La carte d'origine, inchangée depuis la première version pour ne pas déplacer les parties commencées
  function surface(seed) {
    const cases = new Uint8Array(N * N), obj = new Uint8Array(N * N), i = (x, y) => y * N + x;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const dx = x / N * 2 - 1, dy = y / N * 2 - 1;
      const bord = Math.pow(Math.max(Math.abs(dx), Math.abs(dy)) * .6 + Math.hypot(dx, dy) * .4, 4);
      const e = fbm(x / 34, y / 34, seed) - bord * .75;
      const mont = fbm(x / 22, y / 22, seed + 10) + Math.max(0, (105 - y) / 420);
      const bois = fbm(x / 17, y / 17, seed + 20) + (x - 128) / 1300;
      const hum = fbm(x / 26, y / 26, seed + 30) + (128 - x) / 700;
      let c = C.PRE;
      if (e < .2) c = C.MER; else if (e < .245) c = C.EAU; else if (e < .29) c = C.SABLE;
      else if (mont > .69) c = C.FALAISE; else if (mont > .6) c = C.ROCHE;
      else if (fbm(x / 13, y / 13, seed + 40) < .285) c = C.EAU;
      else if (hum > .64) c = C.MARAIS; else if (bois > .53) c = C.FORET;
      cases[i(x, y)] = c;
      const r = hash(x, y, seed + 50);
      let o = 0;
      if (c === C.PRE) o = r < .035 ? O.ARBRE : r < .043 ? O.BUISSON : r < .05 ? O.ROCHER : r < .055 ? O.HERBE : 0;
      else if (c === C.FORET) o = r < .2 ? (y < 110 ? O.SAPIN : O.ARBRE) : r < .23 ? O.BUISSON : r < .25 ? O.HERBE : 0;
      else if (c === C.ROCHE) o = r < .1 ? O.ROCHER : r < .16 ? O.FILON : r < .19 ? O.SAPIN : 0;
      else if (c === C.MARAIS) o = r < .05 ? O.ARBRE : r < .12 ? O.HERBE : 0;
      obj[i(x, y)] = o;
    }
    // Lieux fixes
    const { x: vx, y: vy } = V.CITE;
    disque(vx, vy, 17, (x, y, d) => { const k = i(x, y); if (d < 14 || cases[k] !== C.PRE && cases[k] !== C.FORET) cases[k] = C.PRE; if (d < 14) obj[k] = 0; });
    disque(vx + 15, vy + 9, 4.4, (x, y) => { cases[i(x, y)] = C.EAU; obj[i(x, y)] = 0; });
    const lieux = [[128, 70], [62, 143], [200, 150], [128, 214]];
    for (const [x, y] of lieux) disque(x, y, 5, (a, b) => { cases[i(a, b)] = y === 70 ? C.ROCHE : C.PRE; obj[i(a, b)] = 0; });
    // Chemins : ils garantissent l'accès aux lieux, avec des ponts sur l'eau
    lieux.forEach(([bx, by], n) => {
      const L = Math.hypot(bx - vx, by - vy);
      for (let s = 0; s <= L; s += .4) {
        const t = s / L, w = Math.sin(t * Math.PI) * (bruit(s / 14, n * 9, seed + 60) - .5) * 26;
        const px = vx + (bx - vx) * t - (by - vy) / L * w, py = vy + (by - vy) * t + (bx - vx) / L * w;
        disque(px, py, 1.3, (x, y) => { const k = i(x, y), c = cases[k]; cases[k] = c <= C.EAU || c === C.PONT ? C.PONT : C.CHEMIN; obj[k] = 0; });
      }
    });
    disque(vx + .5, vy + 1.5, 4.6, (x, y) => { cases[i(x, y)] = C.PLACE; });
    // Entrée de la crypte, adossée à la falaise
    for (let x = 123; x <= 133; x++) for (let y = 64; y <= 67; y++) { cases[i(x, y)] = C.FALAISE; obj[i(x, y)] = 0; }
    cases[i(128, 67)] = C.ROCHE; obj[i(128, 67)] = O.CRYPTE;
    return { w: N, h: N, cases, obj };
  }

  // Entrées naturelles du monde souterrain : une près de la cité, les autres au hasard des montagnes
  function entrees(s, seed, m) {
    const l = m ? [] : [[108, 143]], [hx, hy] = V.borne(m), libre = (x, y) => m ? Math.hypot(x - hx, y - hy) > (V.hameau(m) ? 17 : 9) && V.lieux(m).every(l => Math.hypot(x - l.x, y - l.y) > 9) && V.tresors(m).every(([a, b]) => Math.hypot(x - a, y - b) > 9) && V.portes(m).every(q => Math.hypot(x - q.x, y - q.y) > 14) : Math.hypot(x - V.CITE.x, y - V.CITE.y) > 24 && Math.hypot(x - 128, y - 66) > 12;
    for (let gy = 1; gy < 8; gy++) for (let gx = 1; gx < 8; gx++) {
      const x = gx * 32 + Math.floor(hash(gx, gy, seed + 70) * 20) - 10, y = gy * 32 + Math.floor(hash(gx, gy, seed + 71) * 20) - 10, c = s.cases[y * N + x];
      if ((c === C.ROCHE || c === C.PRE || m && (c === C.NEIGE || c === C.CENDRE || c === C.SABLE || c === C.FORET) && hash(gx, gy, seed + 72) < .6) && libre(x, y)) l.push([x, y]);
    }
    return l;
  }
  function creuserEntrees(s) {
    for (const [x, y] of s.entrees) { for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) if (a * a + b * b < 5) { const k = (y + b) * N + x + a; s.cases[k] = C.ROCHE; s.obj[k] = 0; } s.obj[y * N + x] = O.TROU; }
  }
  function* souterrain(surf, seed0, m) {
    const [rx, ry] = V.region(m), chez = m === 2, seed = chez ? seed0 : Math.floor(hash(rx, ry, seed0 + 751) * 1e6) + 1000, niv = V.niveau(m);
    const cases = new Uint8Array(N * N).fill(C.ROC), obj = new Uint8Array(N * N);
    for (let y = 4; y < N - 4; y++) {
      for (let x = 4; x < N - 4; x++) {
        const k = y * N + x, loin = chez ? Math.hypot(x - V.CITE.x, y - V.CITE.y) : 63 + niv * 6, a = fbm(x / 15, y / 15, seed + 80), b = fbm(x / 21, y / 21, seed + 90), r = hash(x, y, seed + 95);
        if (Math.abs(a - .5) < .032 || b < .33) cases[k] = loin > 26 && fbm(x / 9, y / 9, seed + 100) < .34 ? C.LAVE : C.GROTTE;
        else { const o = r < .035 ? O.CHARBON : r < .068 ? O.FILON : r < .077 ? O.OR : r < .08 + Math.min(chez ? .007 : .014, loin / 9000) && loin > 22 ? O.DIAMANT : 0; if (o) { obj[k] = o; cases[k] = C.GROTTE; } }
      }
      if (y % 4 === 3) yield;
    }
    for (const [x, y] of surf.entrees) {
      for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) if (a * a + b * b < 11) { const k = (y + b) * N + x + a; cases[k] = C.GROTTE; obj[k] = 0; }
      obj[y * N + x] = O.TROU;
    }
    return { w: N, h: N, cases, obj };
  }

  // Crypte : salles de 11 x 9 reliées par des couloirs
  function crypte() {
    const w = 46, h = 40, cases = new Uint8Array(w * h).fill(C.MUR), obj = new Uint8Array(w * h), i = (x, y) => y * w + x;
    const S = V.SALLES = {};
    const salle = (nom, gx, gy) => {
      const x = 2 + gx * 14, y = 2 + gy * 12; S[nom] = { x, y, cx: x + 5, cy: y + 4 };
      for (let b = 0; b < 9; b++) for (let a = 0; a < 11; a++) cases[i(x + a, y + b)] = C.DALLE;
      for (const [a, b] of [[0, 0], [10, 0], [0, 8], [10, 8]]) obj[i(x + a, y + b)] = O.TORCHE;
    };
    salle('entree', 1, 2); salle('centre', 1, 1); salle('arc', 2, 1); salle('cle', 0, 1); salle('gardien', 1, 0);
    const c = S.centre;
    for (let k = 0; k < 3; k++) {
      cases[i(c.x + 5, c.y + 9 + k)] = C.DALLE; cases[i(c.x + 5, c.y - 1 - k)] = C.DALLE;
      cases[i(c.x + 11 + k, c.cy)] = C.DALLE; cases[i(c.x - 1 - k, c.cy)] = C.DALLE;
    }
    obj[i(c.x - 1, c.cy)] = O.GRILLE; obj[i(c.x + 5, c.y - 1)] = O.PORTE;
    const e = S.entree; cases[i(e.cx, e.y + 9)] = C.DALLE; obj[i(e.cx, e.y + 9)] = O.SORTIE;
    // L'œil, entouré d'un fossé : il faut une flèche
    for (let a = 1; a <= 3; a++) for (let b = 1; b <= 3; b++) cases[i(c.x + 6 + a, c.y + b - 1)] = C.FOSSE;
    cases[i(c.x + 8, c.y + 1)] = C.DALLE; obj[i(c.x + 8, c.y + 1)] = O.OEIL; obj[i(c.x + 10, c.y)] = 0;
    obj[i(S.arc.cx, S.arc.cy)] = O.COFFRE_ARC; obj[i(S.cle.cx, S.cle.cy)] = O.COFFRE_CLE;
    for (const [s, a, b] of [['entree', 1, 3], ['entree', 9, 3], ['entree', 1, 5], ['centre', 1, 7], ['centre', 9, 7], ['arc', 9, 2], ['arc', 9, 6], ['cle', 1, 2], ['cle', 1, 6]]) obj[i(S[s].x + a, S[s].y + b)] = O.POT;
    return { w, h, cases, obj };
  }

  // Table rangée carte par carte : clé = carte * 1e6 + index
  class ParCarte {
    constructor() { this.t = new Map(); }
    de(m) { return this.t.get(m) || VIDE; }
    has(c) { const t = this.t.get(Math.floor(c / 1e6)); return !!t && t.has(c); }
    get(c) { const t = this.t.get(Math.floor(c / 1e6)); return t && t.get(c); }
    set(c, v) { const m = Math.floor(c / 1e6); let t = this.t.get(m); if (!t) this.t.set(m, t = new Map()); t.set(c, v); return this; }
    add(c) { return this.set(c, 1); }
    delete(c) { const m = Math.floor(c / 1e6), t = this.t.get(m); if (!t) return false; const r = t.delete(c); if (!t.size) this.t.delete(m); return r; }
    get size() { let n = 0; for (const t of this.t.values()) n += t.size; return n; }
    *[Symbol.iterator]() { for (const t of this.t.values()) yield* t; }
  }
  const VIDE = new Map();

  class Espace {
    constructor(seed) {
      this.seed = seed; this.cartes = new Map();   // seulement les cartes utiles, voir purger
      this.blocs = new ParCarte(); this.sols = new ParCarte(); this.orig = new ParCarte();   // ce que les joueurs ont posé ou creusé
      this.coupes = new ParCarte();     // objets récoltés ou cassés
      this.occ = new ParCarte(); this.bats = new Map(); this.md = -1; this.kd = null;
      this.meubles = new Map();   // dans les maisons : case -> meuble
      this.gel = new Set();   // cartes dont les lacs sont gelés en ce moment
      this.dursPnj = new Set(V.PNJ.map(p => p.m * 1e6 + Math.floor(p.y) * N + Math.floor(p.x)));
      if (V.MERV) for (let b = 0; b < V.MERV.h; b++) for (let a = 0; a < V.MERV.l; a++) this.dursPnj.add((V.MERV.y + b) * N + V.MERV.x + a);
    }
    carte(m) {
      if (m === this.md) return this.kd; let k = this.cartes.get(m);
      if (!k) { const n = V.naturel(this.seed, m); k = { w: n.w, h: n.h, cases: n.cases.slice(), obj: n.obj }; for (const [c, v] of this.sols.de(m)) { const i = c - m * 1e6; this.orig.set(c, k.cases[i]); k.cases[i] = v; } this.cartes.set(m, k); }
      this.md = m; this.kd = k; return k;
    }
    purger(garder) { for (const m of [...this.cartes.keys()]) if (!garder.has(m)) { this.cartes.delete(m); this.orig.t.delete(m); } this.md = -1; this.kd = null; }
    c(m, x, y) { const k = this.carte(m); return x < 0 || y < 0 || x >= k.w || y >= k.h ? (V.interieur(m) ? C.MUR : V.sous(m) ? C.ROC : m && V.biome(m) !== 'iles' ? C.FALAISE : C.MER) : k.cases[y * k.w + x]; }
    cle(m, x, y) { return m * 1e6 + y * V.larg(m) + x; }
    o(m, x, y) { const k = this.carte(m); if (x < 0 || y < 0 || x >= k.w || y >= k.h) return 0; const j = y * k.w + x, o = k.obj[j]; return o && this.coupes.has(m * 1e6 + j) ? 0 : o; }
    bloc(m, x, y) { return V.interieur(m) ? 0 : this.blocs.get(m * 1e6 + y * N + x) || 0; }
    sol(cle, v) { const m = Math.floor(cle / 1e6), i = cle - m * 1e6, k = this.carte(m).cases; if (!this.orig.has(cle)) this.orig.set(cle, k[i]); k[i] = v; if (v === this.orig.get(cle)) this.sols.delete(cle); else this.sols.set(cle, v); }
    passage(m, x, y) { return !V.interieur(m) && (this.o(m, x, y) === O.TROU || this.bloc(m, x, y) === 9); }
    // Les abords des portes et des bornes restent libres pour tout le monde
    reserve(m, x, y) { if (!V.surf(m)) return false; if (V.pleinSite(m, x, y)) return true; for (const q of V.portes(m)) if (Math.hypot(x - q.x, y - q.y) < 8) return true; for (const l of V.lieux(m)) if (Math.hypot(x - l.x, y - l.y) < 3) return true; const [a, b] = V.borne(m); return m !== 0 && Math.hypot(x - a, y - b) < 6; }
    creusable(m, x, y) { const c = this.c(m, x, y); return !V.sombre(m) && x > 3 && y > 3 && x < N - 4 && y < N - 4 && (V.sous(m) && c === C.ROC || V.surf(m) && c === C.FALAISE && !(m === 0 && x > 119 && x < 137 && y > 59 && y < 71) && !this.reserve(m, x, y)); }
    // Peut-on poser le bloc b ici ? 0 : casser ce qui a été posé. Renvoie null si oui, sinon la raison.
    refusBloc(b, m, x, y) {
      const cle = m * 1e6 + y * N + x, c = this.c(m, x, y), o = this.o(m, x, y);
      if (V.interieur(m)) return V.chez(m) ? 'Ici, on pose des meubles : Menu, Maison.' : 'Rien ne tient sur ces vieilles dalles.'; if (V.sombre(m)) return 'Rien ne tient dans ce reflet.'; if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return 'C’est le bout du monde.';
      if (!b) return this.blocs.has(cle) || this.sols.get(cle) === C.PONT || this.sols.get(cle) === C.ROUTE ? null : 'Rien à casser ici.';
      if (m === 0 && Math.hypot(x - V.CITE.x, y - V.CITE.y) < 19) return 'On ne bâtit pas dans la cité.';
      if (this.reserve(m, x, y)) return 'Ce passage doit rester libre.';
      if (this.blocs.has(cle) || this.bat(m, x, y) || this.dursPnj.has(m * 1e6 + y * N + x) || o && !(V.surf(m) ? V.DEGAGE.has(o) : o === O.HERBE)) return 'La place est prise.';
      if (V.BLOCS[b].sol === C.ROUTE && casesDures.has(c)) return 'Une route se pose sur la terre ferme.';
      if (V.BLOCS[b].sol) return c === C.FALAISE || c === C.ROC || c === C.PONT || c === C.ROUTE ? 'Pas de plancher ici.' : null;
      if (casesDures.has(c) || c === C.LAVE) return 'Pose d’abord un plancher.';
      if (V.BLOCS[b].puits && (!V.surf(m) || c === C.PONT)) return 'Un puits se creuse depuis la terre ferme.';
      return null;
    }
    casesBat(b, f) { const d = V.BATIMENTS[b.t]; for (let y = 0; y < d.h; y++) for (let x = 0; x < d.l; x++) f(b.m * 1e6 + (b.y + y) * N + b.x + x); }
    poser(b) { b.m = b.m || 0; this.bats.set(b.id, b); this.casesBat(b, c => this.occ.set(c, b.id)); }
    oter(b) { this.bats.delete(b.id); this.casesBat(b, c => this.occ.delete(c)); }
    bat(m, x, y) { return !V.surf(m) || x < 0 || y < 0 || x >= N || y >= N ? null : this.bats.get(this.occ.get(m * 1e6 + y * N + x)) || null; }
    dur(m, x, y, drap, vol) {
      if (drap && drap.vogue && !vol) {   // en bateau, seule l'eau porte ; on passe sous les ponts
        const c = this.c(m, x, y); return x < 1 || y < 1 || x > N - 2 || y > N - 2 || c !== C.EAU && c !== C.MER && c !== C.PONT || !!this.blocs.get(m * 1e6 + y * N + x) || c === C.PONT && this.o(m, x, y) > 0;
      }
      if (V.chez(m)) { const t = V.MEUBLES[this.meubles.get(this.cle(m, x, y))]; if (t && t.dur) return true; }
      const c = this.c(m, x, y); if ((vol ? casesVol : casesDures).has(c) && !(c === C.EAU && (drap && drap.palmes || this.gel.has(m) && !V.pleinSite(m, x, y)))) return true;
      if (c === C.LAVE && !vol && !(drap && drap.manteau) && (V.interieur(m) || V.pleinSite(m, x, y))) return true;   // là, courir ne suffit pas
      if (!vol && (this.occ.has(m * 1e6 + y * N + x) || this.dursPnj.has(m * 1e6 + y * N + x))) return true;
      if (!V.interieur(m)) { const b = V.BLOCS[this.blocs.get(m * 1e6 + y * N + x)]; if (b && (b.porte && !drap || b.dur && !(vol && b.bas))) return true; }
      const o = this.o(m, x, y); if (!o) return false;
      if (o === O.GRILLE) return !(drap && drap[m === 1 ? 'oeil' : 'g' + m]);
      if (o === O.PORTE) return !(drap && drap[m === 1 ? 'cle' : 'k' + m]);
      return vol ? o !== O.HERBE && o !== O.POT && objDurs.has(o) : objDurs.has(o);
    }
    libre(m, px, py, drap, r = 5, vol) {
      const a = Math.floor((px - r) / T), b = Math.floor((px + r) / T), c = Math.floor((py - 4) / T), d = Math.floor((py + 3) / T);
      return !(this.dur(m, a, c, drap, vol) || this.dur(m, b, c, drap, vol) || this.dur(m, a, d, drap, vol) || this.dur(m, b, d, drap, vol));
    }
    // Déplace e axe par axe ; un joueur bute doucement contre les coins, comme dans les vieux Zelda
    bouger(e, dx, dy, drap, r = 5, glisse, vol) {
      let ok = true;
      if (dx) { if (this.libre(e.m, e.x + dx, e.y, drap, r, vol)) e.x += dx; else { ok = false; if (glisse && !dy) for (const s of [-1, 1]) if (this.libre(e.m, e.x + dx, e.y + s * 7, drap, r) && this.libre(e.m, e.x, e.y + s, drap, r)) { e.y += s * Math.min(1, Math.abs(dx)); break; } } }
      if (dy) { if (this.libre(e.m, e.x, e.y + dy, drap, r, vol)) e.y += dy; else { ok = false; if (glisse && !dx) for (const s of [-1, 1]) if (this.libre(e.m, e.x + s * 7, e.y + dy, drap, r) && this.libre(e.m, e.x + s, e.y, drap, r)) { e.x += s * Math.min(1, Math.abs(dy)); break; } } }
      return ok;
    }
    // Peut-on poser le bâtiment t ici ? Renvoie null si oui, sinon la raison.
    refus(m, t, x, y, sauf) {   // sauf : le bâtiment qu'on déplace, dont la place compte comme libre
      if (V.sombre(m)) return 'Rien ne tient dans ce reflet.';
      const d = V.BATIMENTS[t];
      for (let b = 0; b < d.h; b++) for (let a = 0; a < d.l; a++) {
        const c = this.c(m, x + a, y + b), o = this.o(m, x + a, y + b);
        if (this.reserve(m, x + a, y + b)) return 'Ce passage doit rester libre.';
        if (casesDures.has(c) || c === C.LAVE || c === C.PONT || c === C.PLACE || c === C.ROUTE) return 'Le terrain ne convient pas.';
        const q = this.bat(m, x + a, y + b); if (q && q.id !== sauf || this.bloc(m, x + a, y + b) || this.dursPnj.has(m * 1e6 + (y + b) * N + x + a)) return 'La place est déjà prise.';
        if (o && !V.DEGAGE.has(o)) return V.MINERAIS.has(o) ? 'Il y a un filon ici. Mine-le d’abord.' : 'La place est déjà prise.';
      }
      return null;
    }
  }
  crypte();   // remplit V.SALLES
  V.Espace = Espace;
})(globalThis.V = globalThis.V || {});

}).call(globalThis);
// www/js/shared/recits.js
(function () {
// Villages, personnages, histoires et secrets des cartes proches de la cité. Tout le texte est ici.
(function (V) {
  // Bâtiments d'un hameau, en cases depuis la borne. On garde libres les six cases autour d'elle.
  const PLANS = [
    [['maison', -6, -7], ['maison', 3, -8], ['taverne', 4, 5], ['maison', -7, 5], ['ferme', -3, 9], ['tour', -8, -2]],
    [['maison', -7, -6], ['forge', 3, -7], ['maison', 4, 5], ['maison', -6, 6], ['fontaine', 0, 7], ['maison', -3, -10], ['tour', 7, 0]],
    [['marche', -7, -6], ['maison', -2, -9], ['maison', 4, -7], ['maison', 4, 5], ['ferme', -7, 5], ['fontaine', 0, 6], ['tour', 7, -1]],
  ];
  const P = V.PNJ;
  P.forEach(p => { p.m = 0; });
  // m : carte ; pnj : [id, nom, tenue, décalage x, y, paroles, paroles une fois l'histoire finie]
  V.HAMEAUX = [
    { m: 445, nom: 'Pelville', plan: 1, age: 2, pnj: [
      ['garance', 'Garance la bûcheronne', 10, -3, 2, 'Ici, on parle aux arbres avant de les couper. Ils répondent rarement.', 'La hache de grand-père chante à nouveau. Pelville te doit son hiver.'],
      ['odon', 'Le vieil Odon', 11, 3, 1, 'J’ai planté le chêne derrière la forge. Il est plus grand que moi. Tout est plus grand que moi.', 'Tu as rendu son sourire à Garance. Le mien aussi, tiens.'],
    ] },
    { m: 441, nom: 'Morourval', plan: 0, age: 1, pnj: [
      ['brunehaut', 'Brunehaut l’herboriste', 12, -3, 1, 'Ne marche pas sur les bulles. Ce ne sont pas toujours des bulles.', 'Le petit court partout depuis hier. Je regrette presque la fièvre.'],
      ['colin', 'Le petit Colin', 13, 3, 2, 'Atchoum ! Maman dit que je dois rester assis.', 'Regarde comme je saute loin ! Tu as vu ? Regarde encore !'],
    ] },
    { m: 401, nom: 'Corbois', plan: 2, age: 1, pnj: [
      ['anselme', 'Le père Anselme', 11, -3, 2, 'Le blé pousse, les sangliers mangent, et moi je compte.', 'Écoute la cloche ! Même les sangliers se tiennent droit.'],
      ['lise', 'Lise la fermière', 14, 3, 1, 'On entendait la cloche jusqu’à la cité, avant.', 'La cloche sonne juste. Enfin, presque juste. C’est la nôtre.'],
    ] },
    { m: 485, nom: 'Saraval', plan: 0, age: 2, pnj: [
      ['aube', 'Aube, l’aînée', 15, -3, 2, 'Nous sommes trois sœurs. L’une ne ment jamais. Devine laquelle.', 'Trois sœurs, une seule table. Enfin.'],
      ['brune', 'Brune, la cadette', 16, 3, 2, 'Aube ment. Ou alors c’est moi.', 'Je ne mens plus que le mardi.'],
      ['celeste', 'Céleste, la benjamine', 17, 0, -4, 'Mes sœurs ne se parlent plus depuis l’histoire du coffret.', 'Le coffret est ouvert à tout le monde, maintenant. Sers-toi en noix.'],
    ] },
    { m: 487, nom: 'Miranlac', plan: 1, age: 1, pnj: [
      ['hugon', 'Hugon le garde', 18, -3, 1, 'Le cerf blanc ne se montre qu’à ceux qui ne le cherchent pas.', 'Ma fille parle au cerf. Le cerf, lui, écoute. C’est déjà beaucoup.'],
      ['perrine', 'Perrine la tisserande', 12, 3, 2, 'Mes fils viennent des ronces. Ça gratte, mais c’est solide.', 'J’ai tissé le cerf sur la grande toile. Tu es dans le coin, en petit.'],
    ] },
    { m: 483, nom: 'Fandour', plan: 2, age: 2, pnj: [
      ['florian', 'Florian le barde', 13, -3, 2, 'Un barde sans luth, c’est juste un homme qui parle trop.', 'J’ai écrit une chanson sur toi. Elle a quarante couplets. Tu as le temps ?'],
      ['ursule', 'Ursule l’aubergiste', 14, 3, 1, 'La taverne est bien calme sans musique. Beaucoup trop calme.', 'Plus personne ne dort, avec ce luth. Merci quand même.'],
    ] },
    { m: 399, nom: 'Port-Toremir', plan: 0, age: 2, pnj: [
      ['yanna', 'Capitaine Yanna', 15, -3, 1, 'La mer prend, la mer rend. Elle oublie souvent la deuxième partie.', 'Avec le phare, trois barques sont rentrées cette nuit. Trois !'],
      ['tibo', 'Tibo le mousse', 13, 3, 2, 'Un jour je serai capitaine. Pour l’instant je suis de corvée de moules.', 'C’est moi qui garde le phare, maintenant ! Enfin, un jour sur deux.'],
    ] },
    { m: 403, nom: 'Dorinac', plan: 1, age: 1, pnj: [
      ['mahaut', 'La vieille Mahaut', 16, -3, 2, 'J’attends une lettre. Ça fait quarante ans, elle ne devrait plus tarder.', 'Il m’a répondu. Quarante ans, et il écrit toujours aussi mal.'],
      ['ronan', 'Ronan le pêcheur', 18, 3, 1, 'Les courants ramènent tout ici. Des planches, des bottes, des souvenirs.', 'Mahaut chante le matin. Les poissons s’en vont, mais tant pis.'],
    ] },
    { m: 447, nom: 'Bransel', plan: 2, age: 2, pnj: [
      ['gaspard', 'Gaspard le marchand', 10, -3, 2, 'Tout s’achète, sauf ma bonne humeur, qui se loue.', 'La caisse est revenue, et la foire aussi. Pour toi, le bonjour est gratuit.'],
      ['clothilde', 'Clothilde la boulangère', 14, 3, 1, 'Mon pain sort du four au lever du soleil. J’ai les mains pleines de farine jusqu’à midi.', 'J’ai mis de côté une brioche. Enfin, j’avais mis de côté une brioche.'],
      ['renaud', 'Renaud le charretier', 18, 0, -4, 'Ma charrette a perdu une roue. Je n’ai pas bougé d’ici depuis trois jours.', 'La roue est réparée. Je reste quand même, le pain est bon.'],
    ] },
    { m: 439, nom: 'Saribrume', plan: 0, age: 3, pnj: [
      ['sigrid', 'Sigrid la veilleuse', 17, -3, 1, 'Entre, enfin, façon de parler. Ici, dedans et dehors, c’est pareil.', 'Le grand feu tient bon. On a même fondu un peu de neige. Pas beaucoup.'],
      ['bjarn', 'Bjarn le forgeron', 11, 3, 2, 'Le froid mord le fer. Moi, je mords le froid.', 'Les os ont cessé de marcher. On dort mieux.'],
    ] },
  ];
  // Un village par carte, avec ses personnages autour de la borne
  for (const h of V.HAMEAUX) {
    const [bx, by] = V.borne(h.m); h.bats = PLANS[h.plan]; h.x = bx - 1; h.y = by - 1;
    for (const [id, nom, look, dx, dy, bla, fin] of h.pnj) P.push({ id, nom, look, m: h.m, x: bx + dx + .5, y: by + dy + .6, bla, fin });
  }
  V.PLANS_HAMEAU = PLANS; const parM = new Map(); V.hameau = m => { if (parM.size !== V.HAMEAUX.length) for (const h of V.HAMEAUX) parM.set(h.m, h); return parM.get(m); };

  /* Une histoire : qui la donne, puis des étapes.
     parler : aller voir pnj ; donner : apporter cout à pnj ; tuer : n monstres k sur la carte m ;
     trouver : toucher les lieux l ; choix : répondre à pnj. « dit » vient quand l'étape est réussie. */
  V.RECITS = {
    hache: { m: 445, nom: 'La hache de grand-père', de: 'garance', intro: 'Des gobelins ont pris la hache de mon grand-père ! Elle a bâti chaque maison d’ici. Chasse-les de la forêt, ils finiront bien par la lâcher.', etapes: [
      { t: 'tuer', k: ['gobelin'], n: 4, but: 'Chasse 4 gobelins dans la forêt de Pelville', dit: 'Un gobelin s’enfuit en criant : « Trop lourde ! Jetée près des vieilles pierres ! »' },
      { t: 'trouver', l: ['hache1'], but: 'Retrouve la hache, abandonnée dans la forêt', dit: 'La hache est là, plantée dans une souche. Le manche porte un nom gravé : « Odon ».' },
      { t: 'parler', pnj: 'odon', but: 'Montre la hache au vieil Odon', dit: 'Mon nom ? Oui… C’est moi, le grand-père. Je n’ai jamais osé lui dire que je l’avais posée exprès, pour qu’elle coupe moins d’arbres. Rends-la-lui. Et dis-lui de replanter.' },
      { t: 'parler', pnj: 'garance', but: 'Rapporte la hache à Garance', dit: 'Replanter ? Il a dit ça ? … D’accord. Un arbre coupé, deux plantés. Tiens, elle avait ceci caché dans le manche.' },
    ], gain: { bois: 40, or: 20 } },
    remede: { m: 441, nom: 'La fièvre des marais', de: 'brunehaut', intro: 'Mon petit Colin a la fièvre bleue. Il me faut des herbes fraîches, et je ne peux pas le laisser seul. Tu m’en rapporterais ?', etapes: [
      { t: 'donner', pnj: 'brunehaut', cout: { herbe: 5 }, but: 'Apporte 5 herbes à Brunehaut', attente: 'Il me faut cinq herbes. Elles poussent dans les marais, avec une fleur violette.', dit: 'Parfait. Il manque le plus difficile : la gelée des gelées. Oui, ces choses qui rebondissent. Il m’en faut plusieurs.' },
      { t: 'tuer', k: ['gelee'], n: 4, but: 'Vaincs 4 gelées dans le marais', dit: 'Voilà assez de gelée pour le remède. Brunehaut doit t’attendre.' },
      { t: 'parler', pnj: 'brunehaut', but: 'Rapporte la gelée à Brunehaut', dit: 'Elle remue encore, c’est bon signe. Voilà le remède. Fais-le-lui boire, toi : quand c’est moi, il crache.' },
      { t: 'parler', pnj: 'colin', but: 'Donne le remède à Colin', dit: 'Beurk ! … Oh. Oh ! J’ai plus chaud ! Tiens, c’est mon caillou qui brille. Je l’ai trouvé dans la vase. Il est à toi.' },
    ], gain: { herbe: 6, potion: 2 } },
    cloche: { m: 401, nom: 'La cloche de Corbois', de: 'anselme', intro: 'Une nuit, les sangliers ont chargé le clocher. La cloche a roulé jusque dans les prés. Sans elle, plus personne ne sait quand rentrer. Éloigne ces bêtes, d’abord.', etapes: [
      { t: 'tuer', k: ['sanglier', 'gobelin', 'cerf'], n: 4, but: 'Éloigne 4 bêtes des prés de Corbois', dit: 'Les prés sont calmes. Au loin, le vent fait tinter quelque chose.' },
      { t: 'trouver', l: ['cloche1'], but: 'Suis le tintement jusqu’à la cloche', dit: 'La cloche est à moitié enterrée, et fendue. Il faudra du métal pour la réparer.' },
      { t: 'donner', pnj: 'lise', cout: { lingot: 2, bois: 10 }, but: 'Apporte 2 lingots et 10 bois à Lise', attente: 'Fendue ? Ma mère était fondeuse. Donne-moi deux lingots et dix bois, et je te la répare.', dit: 'Un coup ici, un coup là… Écoute ! Elle sonne un peu faux, mais c’est une cloche de campagne, pas une cantatrice.' },
      { t: 'parler', pnj: 'anselme', but: 'Annonce la nouvelle au père Anselme', dit: 'Je l’ai entendue de mon champ ! Regarde ce qui est tombé du battant quand elle a sonné.' },
    ], gain: { vivres: 40, or: 25 } },
    soeurs: { m: 485, nom: 'Les trois sœurs', de: 'celeste', intro: 'Quelqu’un a caché le coffret de maman. Aube accuse Brune. Brune accuse Aube. Écoute-les toutes les deux, puis reviens me dire ce que tu en penses.', etapes: [
      { t: 'parler', pnj: 'aube', but: 'Écoute Aube', dit: 'Ce soir-là, j’étais au puits. J’ai vu de la lumière dans la chambre de Céleste. Brune dormait déjà, elle ronflait. Mais c’est sûrement elle quand même !' },
      { t: 'parler', pnj: 'brune', but: 'Écoute Brune', dit: 'Moi, je dormais ! Aube est rentrée du puits, je l’ai entendue poser le seau. C’est elle, c’est évident. Qui veut de l’eau à minuit ?' },
      { t: 'choix', pnj: 'celeste', but: 'Dis à Céleste qui a caché le coffret', q: 'Alors, qui a caché le coffret de maman ?', r: ['Aube', 'Brune', 'Toi, Céleste'], bon: 2, non: 'Tu crois ? Réécoute bien. L’une était au puits, l’autre ronflait. Et la lumière, elle était où ?', dit: 'La lumière… Oui, c’est moi. Elles allaient le vendre. Je l’ai enterré dans la forêt. Va le chercher, je leur dirai tout.' },
      { t: 'trouver', l: ['coffret1'], but: 'Déterre le coffret dans la forêt', dit: 'Dans le coffret, il n’y a pas d’or. Il y a trois dessins d’enfants, et une pierre qui luit.' },
      { t: 'parler', pnj: 'celeste', but: 'Rapporte le coffret à Céleste', dit: 'Elles pleurent, elles rient, elles se disputent déjà pour les dessins. La pierre est pour toi. Maman disait qu’elle portait la chance.' },
    ], gain: { or: 40, diamant: 1 } },
    cerf: { m: 487, nom: 'L’enfant et le cerf blanc', de: 'hugon', intro: 'Ma fille Lou a suivi le cerf blanc dans les bois. Elle laisse toujours des rubans derrière elle. Suis-les, je t’en prie. Et ne touche pas au cerf !', etapes: [
      { t: 'trouver', l: ['ruban1'], but: 'Trouve le premier ruban de Lou', dit: 'Un ruban rouge, noué à une branche. Il pointe vers le suivant.' },
      { t: 'trouver', l: ['ruban2'], but: 'Trouve le deuxième ruban', dit: 'Un autre ruban, et des petites traces à côté de grandes traces. Elles marchent ensemble.' },
      { t: 'trouver', l: ['ruban3'], but: 'Trouve Lou', dit: 'Lou dort contre le cerf blanc. Il te regarde, se lève sans un bruit, et disparaît. « Il me gardait au chaud », dit Lou. « Il m’a donné ça. »' },
      { t: 'parler', pnj: 'hugon', but: 'Ramène Lou à Hugon', dit: 'Lou ! … Merci. J’ai chassé ce cerf toute ma vie. Demain, je range mon arc. Lou veut que tu gardes la pierre du cerf.' },
    ], gain: { fleche: 30, vivres: 20 } },
    luth: { m: 483, nom: 'Les cordes du luth', de: 'florian', intro: 'Mon luth a perdu ses trois cordes en route, une bourrasque ! Elles brillent au soleil, tu les verras. Sans elles, je suis condamné à faire la vaisselle.', etapes: [
      { t: 'trouver', l: ['corde1', 'corde2', 'corde3'], but: 'Retrouve les 3 cordes du luth autour de Fandour', dit: 'Les trois cordes sont là. Elles vibrent toutes seules quand on les approche.' },
      { t: 'choix', pnj: 'florian', but: 'Rapporte les cordes à Florian', q: 'Magnifique ! Mais dans quel ordre ? La grave dort en bas, l’aiguë chante en haut, et la troisième n’aime ni dormir ni chanter.', r: ['Grave, aiguë, moyenne', 'Grave, moyenne, aiguë', 'Aiguë, grave, moyenne'], bon: 1, non: 'CLONG. Non, ça ressemble à un chat dans un seau. De bas en haut, réfléchis !', dit: 'Écoute… Oui ! Va dire à Ursule que ce soir, il y a bal !' },
      { t: 'parler', pnj: 'ursule', but: 'Annonce le bal à Ursule', dit: 'Un bal ? Vite, les tables contre le mur ! Tiens, un client a laissé cette pierre pour payer. Moi, je préfère la musique.' },
    ], gain: { repas: 5, or: 25 } },
    phare: { m: 399, nom: 'Le phare éteint', de: 'yanna', intro: 'Le phare est mort et mes barques cherchent la côte à l’aveugle. Il me faut du bois sec et du charbon. Et quelqu’un d’assez fou pour monter l’allumer.', etapes: [
      { t: 'donner', pnj: 'yanna', cout: { bois: 15, charbon: 4 }, but: 'Apporte 15 bois et 4 charbons à Yanna', attente: 'Quinze bois, quatre charbons. Le charbon se trouve sous terre, ou se fait au fourneau.', dit: 'Bien. Voilà la torche. Le brasier du phare est sur la côte. Fais vite, il y a encore une barque dehors.' },
      { t: 'trouver', l: ['phare1'], but: 'Allume le brasier du phare', dit: 'La flamme monte d’un coup. Au large, une cloche répond, puis une autre.' },
      { t: 'parler', pnj: 'tibo', but: 'Demande à Tibo si les barques rentrent', dit: 'Elles rentrent ! Papa est dans la deuxième ! … Je ne pleure pas, c’est le sel.' },
      { t: 'parler', pnj: 'yanna', but: 'Retourne voir la capitaine Yanna', dit: 'Tu as du vent dans les veines, toi. Prends ça, un filet l’a remontée le jour où le phare s’est éteint. Je crois qu’elle t’attendait.' },
    ], gain: { or: 35, vivres: 30 } },
    lettre: { m: 403, nom: 'Une bouteille à la mer', de: 'ronan', intro: 'J’ai vu une bouteille briller sur la rive, mais mes filets m’attendent. Si tu la trouves, montre-la à Mahaut. Elle, elle sait lire les vieilles encres.', etapes: [
      { t: 'trouver', l: ['bouteille1'], but: 'Trouve la bouteille sur la rive', dit: 'Dans la bouteille, une lettre mouillée. On lit seulement : « À ma douce M. »' },
      { t: 'parler', pnj: 'mahaut', but: 'Montre la lettre à la vieille Mahaut', dit: 'Cette écriture… C’est Aldric. Il a embarqué à Port-Toremir il y a quarante ans. La capitaine de là-bas garde les vieux registres. Va lui demander s’il vit encore. C’est deux portes à l’ouest.' },
      { t: 'parler', pnj: 'yanna', but: 'Interroge Yanna à Port-Toremir', dit: 'Aldric ? Bien sûr qu’il vit, il répare mes voiles ! Il n’ose pas rentrer, il croit qu’elle l’a oublié. Attends… Voilà, il a griffonné une réponse. C’est illisible, mais c’est de lui.' },
      { t: 'parler', pnj: 'mahaut', but: 'Porte la réponse à Mahaut', dit: '« Je répare une dernière voile et j’arrive. » Quarante ans, et toujours une dernière voile ! Garde cette pierre, il me l’avait offerte. Moi, je n’en ai plus besoin.' },
    ], gain: { or: 50, potion: 1 } },
    foire: { m: 447, nom: 'Le voleur de la foire', de: 'gaspard', intro: 'On a volé la caisse de la foire, ce matin, à l’aube ! Le voleur a laissé une trace blanche sur mon comptoir. Interroge les autres, et trouve-moi le coupable.', etapes: [
      { t: 'parler', pnj: 'clothilde', but: 'Interroge Clothilde la boulangère', dit: 'À l’aube ? J’étais au four, évidemment. Renaud est venu m’acheter un pain. Tout blanc de farine, d’ailleurs, il l’a serré contre lui comme un bébé.' },
      { t: 'parler', pnj: 'renaud', but: 'Interroge Renaud le charretier', dit: 'Moi ? Je n’ai pas bougé d’ici depuis trois jours, avec cette roue cassée ! Pas un pas. Demande à qui tu veux.' },
      { t: 'choix', pnj: 'gaspard', but: 'Donne le nom du voleur à Gaspard', q: 'Alors ? Qui a pris ma caisse ?', r: ['Clothilde', 'Renaud', 'Toi, Gaspard'], bon: 1, non: 'Allons ! Quelqu’un a forcément menti. Réfléchis : qui dit ne pas avoir bougé, et qui l’a vu passer ?', dit: 'Renaud ! Il disait ne pas avoir bougé, et il est allé acheter du pain ! Il avoue : la caisse est cachée hors du village. Il voulait juste payer sa roue…' },
      { t: 'trouver', l: ['caisse1'], but: 'Récupère la caisse cachée', dit: 'La caisse est intacte. Il n’y manque que le prix d’une roue, et un mot : « Pardon ».' },
      { t: 'parler', pnj: 'gaspard', but: 'Rapporte la caisse à Gaspard', dit: 'Le prix d’une roue… Il aurait pu demander, cet âne ! Allez, je la lui offre. Et toi, prends cette pierre, elle traînait au fond de la caisse.' },
    ], gain: { or: 80 } },
    feu: { m: 439, nom: 'Le feu ne doit pas mourir', de: 'sigrid', intro: 'Le grand feu brûle depuis cent hivers. Cette nuit, il a faibli, et les os se sont levés dans la neige. Aide-nous à le nourrir.', etapes: [
      { t: 'donner', pnj: 'bjarn', cout: { bois: 25, charbon: 6 }, but: 'Apporte 25 bois et 6 charbons à Bjarn', attente: 'Vingt-cinq bois, six charbons. Le feu ne se nourrit pas de promesses.', dit: 'Ça, c’est du bois ! Mais tant que les os marchent, personne n’ira jusqu’au brasier. Couche-les.' },
      { t: 'tuer', k: ['squelette', 'chauve', 'araignee'], n: 5, but: 'Vaincs 5 créatures de la nuit à Saribrume', dit: 'Le silence retombe sur la neige. Le brasier est à toi.' },
      { t: 'trouver', l: ['feu1'], but: 'Ranime le grand brasier', dit: 'Le brasier rugit. Tout autour, la neige recule d’un pas.' },
      { t: 'parler', pnj: 'sigrid', but: 'Retourne voir Sigrid', dit: 'Cent hivers, et un de plus grâce à toi. Le feu a craché ceci en se réveillant. Il ne donne rien au hasard.' },
    ], gain: { diamant: 2, lingot: 5 } },
  };
  const ECLATS = new Set(Object.keys(V.RECITS)); V.NB_ECLATS = ECLATS.size; V.aEclat = id => ECLATS.has(id);   // seules les dix premières histoires en donnent un

  /* Secrets : une stèle donne l'énigme. ordre : toucher les pierres dans l'ordre ; nuit, jour : toucher la stèle au bon moment ;
     offrande : y laisser quelque chose ; enfoui : frapper le sol à dx, dy de la stèle ; attente : rester sans bouger. */
  V.SECRETS = {
    445: { t: 'enfoui', dx: 0, dy: 7, txt: 'Tourne-moi le dos et regarde le sud. Sept pas, puis frappe la terre de ton épée.', don: 'gant' },
    441: { t: 'offrande', cout: { potion: 1 }, txt: 'J’ai soigné les autres toute ma vie. Personne ne m’a jamais tendu de potion.', don: 'coeur' },
    401: { t: 'ordre', bon: [1, 2, 3, 0], txt: 'Le soleil se lève, il monte, il redescend, il dort. Touche les pierres dans l’ordre de sa course : l’est, puis le sud, l’ouest, et enfin le nord.', don: 'bottes' },
    485: { t: 'attente', s: 6, txt: 'Tous passent, nul ne reste. Tiens-moi compagnie un instant, sans bouger.', don: 'coeur' },
    487: { t: 'nuit', txt: 'Le jour, je ne suis qu’une pierre. Reviens me toucher quand les étoiles regardent.', don: 'lanterne' },
    483: { t: 'ordre', bon: [0, 2, 3, 1], txt: 'La chanson commence au nord, saute au sud, court à l’ouest et s’endort à l’est.', don: 'coeur' },
    399: { t: 'enfoui', dx: -4, dy: 5, txt: 'Quatre pas vers le couchant, cinq vers le sud. Là dort ce que le capitaine n’a pas pu emporter. Frappe !', don: 'or' },
    403: { t: 'offrande', cout: { vivres: 10 }, txt: 'La mer m’a tout donné, sauf un repas. Dix vivres, voyageur, et je partage mon secret.', don: 'hamecon' },
    447: { t: 'jour', txt: 'Je n’ouvre qu’aux lève-tôt. Touche-moi quand le jour vient de naître.', don: 'or' },
    439: { t: 'attente', s: 8, txt: 'Le froid chasse les impatients. Reste. Ne bouge plus. Écoute la neige.', don: 'amulette' },
  };
  V.DONS = {
    gant: ['Gant du bûcheron', '+1 bois à chaque arbre abattu.'], bottes: ['Bottes de sept vents', 'Tu marches un peu plus vite.'], lanterne: ['Lanterne aux lucioles', 'Tu éclaires bien plus loin dans le noir.'],
    hamecon: ['Hameçon d’argent', 'Deux fois plus de poisson.'], amulette: ['Amulette de givre', 'Un coup sur six glisse sur toi.'], coeur: ['Un cœur de plus', 'Ton courage grandit.'], or: ['Une bourse de 100 pièces d’or et deux diamants', 'De quoi voir venir.'],
  };

  // Où se trouvent les choses à découvrir : [carte, x, y, aspect]
  V.POINTS = {
    phare1: [399, 99, 168, 'brasier'],
    s399: [399, 115, 88, 'stele'],
    cloche1: [401, 78, 98, 'lueur'],
    s401: [401, 148, 100, 'stele'],
    bouteille1: [403, 92, 90, 'lueur'],
    s403: [403, 115, 79, 'stele'],
    feu1: [439, 82, 111, 'brasier'],
    s439: [439, 148, 110, 'stele'],
    s441: [441, 78, 137, 'stele'],
    hache1: [445, 111, 173, 'lueur'],
    s445: [445, 123, 188, 'stele'],
    caisse1: [447, 172, 110, 'lueur'],
    s447: [447, 192, 132, 'stele'],
    corde1: [483, 118, 153, 'lueur'],
    corde2: [483, 116, 99, 'lueur'],
    corde3: [483, 177, 170, 'lueur'],
    s483: [483, 193, 115, 'stele'],
    coffret1: [485, 119, 115, 'lueur'],
    s485: [485, 185, 142, 'stele'],
    ruban1: [487, 100, 109, 'lueur'],
    ruban2: [487, 156, 135, 'lueur'],
    ruban3: [487, 153, 184, 'lueur'],
    s487: [487, 100, 194, 'stele'],
  };
  const parCarte = {};
  V.ajouterLieu = (id, m, x, y, vue) => {
    const l = parCarte[m] || (parCarte[m] = []); l.push({ id, m, x, y, vue });
    if (vue === 'stele' && V.SECRETS[m].t === 'ordre') [[0, -3], [3, 0], [0, 3], [-3, 0]].forEach(([a, b], n) => l.push({ id: id + n, m, x: x + a, y: y + b, vue: 'menhir', n }));
  };
  for (const [id, l] of Object.entries(V.POINTS)) V.ajouterLieu(id, ...l);
  V.lieux = m => parCarte[m] || [];
  V.lieu = (m, x, y) => V.lieux(m).find(l => l.x === x && l.y === y);
  // Étape en cours d'une histoire pour un joueur : hist[id] vaut le numéro de l'étape, ou -1 une fois finie
  V.etape = (hist, id) => { const n = hist[id]; return n === undefined || n < 0 ? null : V.RECITS[id].etapes[n]; };
  V.eclats = hist => Object.entries(hist).filter(([k, n]) => n < 0 && V.aEclat(k)).length;
  V.pointActif = (hist, trouves, l) => Object.keys(V.RECITS).some(id => { const e = V.etape(hist, id); return e && e.t === 'trouver' && e.l.includes(l.id) && !trouves.includes(l.id); });
  // Ce qu'un personnage attend de toi : « ! » nouvelle histoire, « ? » suite, sinon rien
  V.signe = (hist, id) => { for (const k in V.RECITS) { const r = V.RECITS[k], e = V.etape(hist, k); if (hist[k] === undefined && r.de === id) return '!'; if (e && e.pnj === id) return '?'; } return ''; };
})(globalThis.V = globalThis.V || {});

}).call(globalThis);
// www/js/shared/donjons.js
(function () {
// Les trois donjons, leurs coffres, et les caches que leurs objets ouvrent dans le monde.
(function (V) {
  const C = V.C, O = V.O;
  // Plans de salles, 11 x 9. Les milieux des quatre côtés restent libres : c'est là que passent les couloirs.
  // . sol, T torche, P pot, # mur, ~ eau, ^ lave, o fosse, L levier, S tablette, C coffre
  const NUE = ['T.........T', '...........', '...........', '...........', '...........', '...........', '...........', '...........', 'T.........T'];
  const COFFRE = ['T.........T', '.P.......P.', '...........', '...........', '.....C.....', '...........', '...........', '.P.......P.', 'T.........T'];
  /* Chaque donjon : carte du monde, objet gagné, gardien, salles [colonne, ligne, plan, monstres], liens [salle, salle, obstacle].
     Obstacles : F roche fendue, G grille ouverte par les leviers, K porte du Gardien, E eau, L lave. */
  V.DONJONS = {
    1001: { m: 483, nom: 'Racines du Vieux Chêne', teinte: '#a9d08f', nuit: [96, 118, 96], objet: 'marteau', chef: 'ronceroi', besoin: null, depart: 0,
      leviers: { t: 'ordre', bon: [0, 3, 2, 1], txt: 'La racine cherche l’eau : d’en haut à gauche, elle plonge en bas à droite. Puis d’en bas à gauche, elle remonte en haut à droite.' },
      salles: {
        entree: [1, 3, ['T.........T', '.P.......P.', '...........', '..#.....#..', '...........', '..#.....#..', '...........', '.P.......P.', 'T.........T'], [['gelee', 3, 2], ['gelee', 7, 2]]],
        centre: [1, 2, ['T.........T', '...........', '..##...##..', '..#.....#..', '...........', '..#.....#..', '..##...##..', '...........', 'T.........T'], [['araignee', 5, 2], ['gelee', 1, 6]]],
        garde: [2, 2, ['T.........T', '...........', '...#...#...', '...........', '...........', '...........', '...#...#...', '.PP.....PP.', 'T.........T'], [['gobelin', 5, 2], ['gobelin', 8, 5], ['araignee', 8, 2]]],
        objet: [2, 1, COFFRE, [['gobelin', 2, 3], ['araignee', 8, 3], ['araignee', 5, 2]]],
        leviers: [0, 2, ['T.........T', '..L.....L..', '...........', '....#.#....', '.....S.....', '....#.#....', '...........', '..L.....L..', 'T.........T'], []],
        cle: [0, 1, COFFRE, [['squelette', 2, 2], ['squelette', 8, 2], ['araignee', 5, 7]]],
        repos: [1, 1, ['T.........T', '.PP.....PP.', '...........', '...........', '...........', '...........', '...........', '.PP.....PP.', 'T.........T'], []],
        gardien: [1, 0, NUE, []],
        bonus: [2, 0, COFFRE, []],
      },
      liens: [['entree', 'centre'], ['centre', 'garde'], ['garde', 'objet'], ['objet', 'bonus', 'F'], ['centre', 'leviers', 'F'], ['leviers', 'cle', 'G'], ['centre', 'repos', 'K'], ['repos', 'gardien']] },
    1002: { m: 399, nom: 'Citadelle engloutie', teinte: '#8fc4e0', nuit: [84, 108, 146], objet: 'palmes', chef: 'murene', besoin: 'marteau', depart: 0,
      leviers: { t: 'course', s: 12, txt: 'Quatre leviers, une seule marée. Baisse-les tous avant que l’eau ne revienne : elle ne t’attendra pas.' },
      salles: {
        entree: [1, 3, ['T.........T', '..~~...~~..', '..~~...~~..', '...........', '...........', '...........', '..~~...~~..', '..~~...~~..', 'T.........T'], [['chauve', 3, 4], ['gelee', 7, 4]]],
        centre: [1, 2, ['T.........T', '...........', '..~~~.~~~..', '..~.....~..', '...........', '..~.....~..', '..~~~.~~~..', '...........', 'T.........T'], [['squelette', 5, 1], ['gelee', 5, 5]]],
        garde: [0, 2, ['T.........T', '...........', '..P.....P..', '....~~~....', '....~~~....', '....~~~....', '..P.....P..', '...........', 'T.........T'], [['squelette', 2, 1], ['chauve', 5, 1], ['chauve', 2, 7]]],
        objet: [0, 1, COFFRE, [['squelette', 2, 2], ['squelette', 8, 2], ['gelee', 2, 6]]],
        leviers: [2, 2, ['T.........T', '.L..~~~..L.', '....~~~....', '...........', '.....S.....', '...........', '....~~~....', '.L..~~~..L.', 'T.........T'], []],
        cle: [2, 1, ['T.........T', '.~~~~.~~~~.', '.~.......~.', '.~.......~.', '.....C.....', '.~.......~.', '.~.......~.', '.~~~~.~~~~.', 'T.........T'], [['squelette', 3, 3], ['squelette', 7, 3], ['chauve', 5, 6]]],
        repos: [1, 1, ['T.........T', '.PP.....PP.', '...........', '...........', '...........', '...........', '...........', '.PP.....PP.', 'T.........T'], []],
        gardien: [1, 0, ['T.........T', '...........', '...........', '...~~~~~...', '...~~~~~...', '...~~~~~...', '...........', '...........', 'T.........T'], []],
        bonus: [2, 0, COFFRE, []],
      },
      liens: [['entree', 'centre'], ['centre', 'garde'], ['garde', 'objet'], ['centre', 'leviers', 'E'], ['leviers', 'cle', 'G'], ['cle', 'bonus', 'F'], ['centre', 'repos', 'K'], ['repos', 'gardien']] },
    1003: { m: 359, nom: 'Forge des Titans', teinte: '#e0a18a', nuit: [138, 92, 84], objet: 'manteau', chef: 'titan', besoin: 'palmes', depart: 6,
      leviers: { t: 'bascule', txt: 'Chaque soufflet réveille son feu et bouscule ses voisins. Que les quatre brûlent ensemble, et la grille cédera.' },
      salles: {
        entree: [1, 3, ['T.........T', '...........', '..^^...^^..', '..^^...^^..', '...........', '...........', '...........', '.P.......P.', 'T.........T'], [['chauve', 3, 5], ['chauve', 7, 5]]],
        centre: [1, 2, ['T.........T', '.^^.....^^.', '.^^.....^^.', '...........', '...........', '...........', '.^^.....^^.', '.^^.....^^.', 'T.........T'], [['squelette', 5, 2], ['vesse', 5, 6]]],
        garde: [2, 2, ['T.........T', '...........', '..#.....#..', '....^^^....', '....^^^....', '....^^^....', '..#.....#..', '.PP.....PP.', 'T.........T'], [['squelette', 2, 1], ['vesse', 8, 5], ['gobelin', 8, 1]]],
        objet: [2, 1, COFFRE, [['squelette', 2, 2], ['vesse', 8, 3], ['chauve', 5, 2], ['chauve', 8, 6]]],
        leviers: [0, 2, ['T.........T', '...........', '.L..L.L..L.', '...........', '.....S.....', '...........', '..^^...^^..', '..^^...^^..', 'T.........T'], []],
        cle: [0, 1, ['T.........T', '.^^^...^^^.', '.^.......^.', '...........', '.....C.....', '...........', '.^.......^.', '.^^^...^^^.', 'T.........T'], [['squelette', 3, 3], ['squelette', 7, 3], ['vesse', 5, 2]]],
        repos: [1, 1, ['T.........T', '.PP.....PP.', '...........', '...........', '...........', '...........', '...........', '.PP.....PP.', 'T.........T'], []],
        gardien: [1, 0, ['T.........T', '.^.......^.', '...........', '...........', '...........', '...........', '...........', '.^.......^.', 'T.........T'], []],
        bonus: [0, 0, COFFRE, []],
      },
      liens: [['entree', 'centre'], ['centre', 'garde'], ['garde', 'objet', 'E'], ['centre', 'leviers', 'L'], ['leviers', 'cle', 'G'], ['cle', 'bonus', 'F'], ['centre', 'repos', 'K'], ['repos', 'gardien']] },
  };
  V.OUTILS = {
    marteau: ['Marteau de titan', 'Brise les roches fendues, et les rochers d’un seul coup.', 'Un marteau plus lourd que toi, et pourtant il se soulève. Les roches fendues ne t’arrêteront plus, ici comme ailleurs.'],
    palmes: ['Palmes d’ondine', 'Tu nages dans les rivières et les lacs.', 'Des palmes légères comme une feuille. L’eau claire te portera, ici comme ailleurs. La mer, elle, reste trop profonde.'],
    manteau: ['Manteau de braise', 'Tu marches sur la lave sans te brûler.', 'Un manteau tiède qui sent le feu de bois. La lave ne te brûlera plus, ici comme ailleurs.'],
  };
  V.CHEFS = {
    ronceroi: ['Roi des Ronces', 'Les ronces se fanent, et le vieux chêne respire enfin. Un cœur de sève roule à tes pieds.'],
    murene: ['Murène d’airain', 'La Murène s’enroule une dernière fois, puis redevient statue. Au fond du bassin brillait un cœur.'],
    titan: ['Titan de braise', 'Le Titan s’éteint, étage après étage. Dans la cendre, il reste un cœur encore chaud.'],
  };

  // Où se trouvent les entrées et les caches : [carte, x, y, genre]
  V.SITES = {
    d1001: [483, 79, 128, 'd'],
    d1002: [399, 110, 183, 'dmarteau'],
    d1003: [359, 85, 139, 'dpalmes'],
    marteau1: [445, 109, 216, 'marteau'],
    marteau2: [401, 179, 137, 'marteau'],
    marteau3: [447, 130, 43, 'marteau'],
    palmes1: [485, 155, 69, 'palmes'],
    palmes2: [441, 174, 88, 'palmes'],
    palmes3: [403, 102, 60, 'palmes'],
    manteau1: [439, 113, 202, 'manteau'],
    manteau2: [487, 120, 79, 'manteau'],
    manteau3: [405, 167, 89, 'manteau'],
  };
  const parCarte = {}; for (const [id, [m, x, y, t]] of Object.entries(V.SITES)) (parCarte[m] || (parCarte[m] = [])).push({ id, m, x, y, t });
  V.sites = m => parCarte[m] || [];
  V.pleinSite = (m, x, y) => V.sites(m).some(s => Math.hypot(x - s.x, y - s.y) < 7.5);
  V.entree = d => { const s = V.SITES['d' + d]; return s && { m: s[0], x: s[1], y: s[2] }; };
  const site = (m, x, y) => V.sites(m).find(s => s.x === x && s.y === y);
  V.donjonEn = (m, x, y) => { const s = site(m, x, y); return s && s.id[0] === 'd' ? +s.id.slice(1) : 0; };
  // Un coffre : son identifiant sert de marque chez le joueur ; dans un donjon, il porte aussi le nom de sa salle
  V.coffre = (m, x, y) => {
    if (!V.interieur(m)) { const s = site(m, x, y); return s ? { id: s.id, t: 'cache' } : null; }
    for (const [n, s] of Object.entries(V.salles(m))) if (x >= s.x && x < s.x + 11 && y >= s.y && y < s.y + 9) return { id: n + m, t: n, salle: n };
    return null;
  };

  const plans = {}, salles = { 1: V.SALLES };
  V.salles = m => salles[m];
  // Les leviers d'un donjon, dans l'ordre de lecture
  V.leviers = m => plans[m].leviers;
  for (const m of Object.keys(V.DONJONS).map(Number)) {
    const d = V.DONJONS[m], w = 46, h = 52, cases = new Uint8Array(w * h).fill(C.MUR), obj = new Uint8Array(w * h), i = (x, y) => y * w + x, S = salles[m] = {}, leviers = [];
    for (const [n, [gx, gy, plan]] of Object.entries(d.salles)) {
      const x = 2 + gx * 14, y = 2 + gy * 12; S[n] = { x, y, cx: x + 5, cy: y + 4 };
      plan.forEach((l, b) => [...l].forEach((c, a) => {
        const k = i(x + a, y + b); cases[k] = { '#': C.MUR, '~': C.EAU, '^': C.LAVE, o: C.FOSSE }[c] ?? C.DALLE; obj[k] = { T: O.TORCHE, P: O.POT, L: O.LEVIER, S: O.TABLETTE, C: O.COFFRE }[c] || 0; if (c === 'L') leviers.push([x + a, y + b]);
      }));
    }
    for (const [a, b, t] of d.liens) {
      const A = S[a], B = S[b], dx = Math.sign(B.x - A.x), dy = Math.sign(B.y - A.y);
      for (let k = 0; k < 3; k++) { const j = i(A.cx + dx * (6 + k), A.cy + dy * (5 + k)); cases[j] = t === 'E' ? C.EAU : t === 'L' ? C.LAVE : C.DALLE; if (k === 1) obj[j] = { F: O.FISSURE, G: O.GRILLE, K: O.PORTE }[t] || 0; }
    }
    const e = S.entree; cases[i(e.cx, e.y + 9)] = C.DALLE; obj[i(e.cx, e.y + 9)] = O.SORTIE; const g = S.gardien; cases[i(g.cx, g.y - 1)] = C.DALLE; obj[i(g.cx, g.y - 1)] = O.SORTIE;
    plans[m] = { w, h, cases, obj, leviers };
  }
  V.planDonjon = m => plans[m];

  // Sculpte l'entrée d'un donjon ou une cache dans une carte du monde
  V.creuserSites = function (s, m, base, disque) {
    const N = V.N, pose = (x, y, c, o = 0) => { s.cases[y * N + x] = c; s.obj[y * N + x] = o; };
    for (const { x, y, t } of V.sites(m)) {
      const porte = t[0] === 'd', q = porte ? t.slice(1) : t, cercle = (r, c) => disque(x, y, r, (a, b) => pose(a, b, c)); cercle(7, base);
      if (q === 'palmes' || q === 'manteau') { cercle(5.6, q === 'palmes' ? C.EAU : C.LAVE); cercle(porte ? 2.6 : 1.6, base); }
      else if (q === 'marteau') { cercle(4.5, C.FALAISE); if (porte) for (let b = 1; b < 5; b++) pose(x, y + b, C.ROCHE); else { cercle(1.6, C.ROCHE); for (let b = 2; b < 5; b++) pose(x, y + b, C.ROCHE); } pose(x, y + 4, C.ROCHE, O.FISSURE); }
      if (porte) { for (let b = -2; b < 1; b++) for (let a = -1; a < 2; a++) pose(x + a, y + b, C.FALAISE); pose(x, y, C.ROCHE, O.ANTRE); } else pose(x, y, base, O.COFFRE);
    }
  };
})(globalThis.V = globalThis.V || {});

}).call(globalThis);
// www/js/shared/contes.js
(function () {
// Des histoires partout : villages lointains et pierres de mémoire. Tout le texte est ici ; les règles sont dans sim.js et plus bas.
// Chargé après donjons.js. Les lieux exacts viennent de contes-lieux.js, calculés une fois pour être toujours accessibles.
(function (V) {
  /* a : qui demande de l'aide, b : l'autre personnage. [prénoms possibles, métier, paroles, paroles une fois l'histoire finie]
     Étapes : tuer [n, dit], trouver [n, but, dit], donner [qui, coût, but, attente, dit], parler [qui, but, dit], choix [qui, question, réponses, bonne, non, dit].
     {mobs} : les monstres du coin ; {A}, {B} : les prénoms ; {V} : le village. */
  V.CONTES = [
    // Neige
    { bio: 'neige', t: 'Le traîneau perdu', a: ['Ingrid|Solveig|Astrid', 'la guide', 'La neige efface tout, sauf les dettes.', 'Mes chiens te reconnaissent. C’est rare, ils sont snobs.'], b: ['Olaf|Sven|Leif', 'le trappeur', 'Je ne parle qu’au printemps. Là, c’est une exception.', 'J’ai retrouvé mes gants dans le traîneau. Dix ans que je les cherchais.'],
      i: 'Mon traîneau a versé dans la tempête, avec tout le courrier de l’hiver. Des paquets sont éparpillés dehors. Tu m’aides à les retrouver ?', e: [['trouver', 3, 'Retrouve les paquets du traîneau', 'Trois paquets, et pas un de mouillé. L’un d’eux est pour {B}.'], ['parler', 'b', 'Porte le paquet à {B}', 'Pour moi ? C’est l’écriture de mon frère. Il dit… qu’il rentre. Il me faut du bois pour le feu, vite.'], ['donner', 'b', { bois: 20 }, 'Apporte 20 bois à {B}', 'Vingt bûches, et il aura chaud en arrivant.', 'Voilà un vrai feu de retrouvailles. Tiens, prends ma part du courrier. Elle est lourde, et elle brille.']] },
    { bio: 'neige', t: 'La chanson du glacier', a: ['Runa|Freya|Tove', 'la conteuse', 'Le glacier chante. Mal, mais avec cœur.', 'Écoute. Il tient enfin la note.'], b: ['Aksel|Nils|Arvid', 'le sourd', 'Quoi ? Non, je n’entends rien. Quoi ?', 'Je sens la chanson dans mes pieds. C’est très beau.'],
      i: 'Depuis une lune, le glacier s’est tu. Des {mobs} ont fait leur tanière dans sa gorge. Sans sa chanson, nos enfants ne dorment plus.', e: [['tuer', 5, 'On respire déjà mieux. Mais il ne chante toujours pas. {B} comprend la glace mieux que moi.'], ['parler', 'b', 'Demande conseil à {B}', 'Pas la peine de crier. Il a froid, voilà tout. Un glacier, ça se réchauffe par les cristaux.'], ['trouver', 2, 'Éveille les cristaux du glacier', 'La glace vibre, puis une note monte, longue et bleue. Le glacier chante.']] },
    // Désert
    { bio: 'desert', t: 'Le puits menteur', a: ['Nadir|Samir|Idris', 'le puisatier', 'L’eau ment toujours sur sa profondeur.', 'Bois ! C’est gratuit, et cette fois c’est vraiment de l’eau.'], b: ['Leïla|Amira|Zohra', 'la caravanière', 'Deux jours de marche pour un puits vide. Je suis d’humeur charmante.', 'Je repars avec dix outres pleines. Et de l’humeur, de la vraie.'],
      i: 'Mon puits donne du sable. Du sable ! Les anciens disaient que trois pierres gouvernent la source. Encore faut-il les trouver.', e: [['trouver', 3, 'Redresse les trois pierres de la source', 'J’entends quelque chose couler. Il faut maçonner la margelle avant que tout s’effondre !'], ['donner', 'a', { pierre: 20 }, 'Apporte 20 pierres à {A}', 'Vingt pierres, vite, le sable revient.', 'Et voilà ! Va dire à {B} que le puits ne ment plus.'], ['parler', 'b', 'Annonce la nouvelle à {B}', 'De l’eau ? De la vraie ? Prends ceci, je le gardais pour acheter un autre puits.']] },
    { bio: 'desert', t: 'La momie polie', a: ['Farida|Yasmine|Salma', 'l’archéologue', 'Ne touche à rien. Sauf si ça te touche en premier.', 'J’ai noté toute l’affaire. Personne ne me croira.'], b: ['Hakim|Tarek|Karim', 'le gardien', 'Je garde les tombeaux. Ils se gardent très bien tout seuls.', 'Il est retourné dormir. Il a même refermé la porte.'],
      i: 'Un roi s’est réveillé et réclame son oreiller. Je ne plaisante pas. Ses serviteurs renversent tout. Calme-les d’abord : ce sont des {mobs}, cette fois.', e: [['tuer', 5, 'Merci. Le roi s’impatiente, mais il reste poli. Il pose une question à qui veut l’aider.'], ['choix', 'b', 'Il demande : « Qu’est-ce qui est à moi, mais que les autres emploient plus que moi ? »', ['Mon trône', 'Mon nom', 'Mon oreiller'], 1, 'Il a soupiré très fort. Essaie encore.', 'Son nom ! Il a souri. Enfin, je crois. L’oreiller serait enterré avec son chat.'], ['trouver', 1, 'Retrouve l’oreiller royal', 'Un coussin brodé, un peu poussiéreux. Au loin, on entend un très long bâillement. Le roi se rendort.']] },
    // Îles
    { bio: 'iles', t: 'Le trésor du perroquet', a: ['Bosco|Malo|Yann', 'l’ancien pirate', 'J’ai pris ma retraite. La mer ne m’a rien demandé.', 'Il ne dit plus que « merci ». C’est presque pire.'], b: ['Marine|Gwenn|Nolwenn', 'la cartographe', 'Une île de plus, une île de moins. Elles bougent, tu sais.', 'J’ai dessiné la croix sur la carte. En rouge, forcément.'],
      i: 'Mon perroquet répète « sous le sable, sous le sable » depuis ce matin. Il a caché ma boussole, ma longue-vue et ma jambe de rechange !', e: [['trouver', 3, 'Retrouve les affaires cachées par le perroquet', 'Toutes les trois ! Dans la longue-vue, il y a un bout de carte. Montre-le à {B}.'], ['parler', 'b', 'Montre la carte à {B}', 'Mais c’est ici ! Seulement, l’endroit grouille de {mobs}. On ne creuse pas tranquille.'], ['tuer', 5, 'Plus personne ? Alors je creuse. Regarde ! La moitié est à toi, l’autre est au perroquet.']] },
    { bio: 'iles', t: 'La fille du ressac', a: ['Enora|Maïwenn|Lena', 'la ramasseuse d’algues', 'La marée est à l’heure. C’est la seule, ici.', 'Elle est repassée hier. Elle a laissé un coquillage pour toi.'], b: ['Erwan|Loïc|Gaël', 'le passeur', 'Je passe les gens. Les questions, je les laisse au bord.', 'Elle m’a payé en perles. Je n’ose pas les vendre.'],
      i: 'Une enfant est sortie de la mer cette nuit. Elle ne parle pas, elle pleure de l’eau salée. Je crois qu’elle a faim.', e: [['donner', 'a', { vivres: 15 }, 'Apporte 15 vivres à {A}', 'Quinze vivres. Elle a englouti ma soupe, et mon bol avec.', 'Elle mange ! Elle montre le large, puis trois doigts. {B} saura ce que ça veut dire.'], ['parler', 'b', 'Interroge {B}', 'Trois lanternes. C’est le vieux signal des gens du ressac. Il faut les rallumer sur la côte.'], ['trouver', 3, 'Rallume les trois lanternes', 'La mer s’ouvre comme une porte. L’enfant te fait signe, rit, et plonge.']] },
    // Volcan
    { bio: 'volcan', t: 'Le cuisinier du cratère', a: ['Vulcain|Brandon|Cendric', 'le cuisinier', 'La recette dit : cuire à feu doux. Je n’ai pas de feu doux.', 'On vient de trois cartes à la ronde pour mon ragoût. J’ai dû acheter une chaise.'], b: ['Scorie|Braise|Flamme', 'la goûteuse', 'Je ne sens plus ma langue depuis l’an dernier.', 'Pour la première fois, ça a du goût. J’ai pleuré. C’était le piment.'],
      i: 'Je prépare le plus grand ragoût du monde. Il me manque des vivres, et un convive courageux. Tu commences par les vivres ?', e: [['donner', 'a', { vivres: 25 }, 'Apporte 25 vivres à {A}', 'Vingt-cinq vivres, sinon ce n’est qu’une soupe.', 'Parfait ! L’odeur attire du monde, hélas. Du monde avec des dents.'], ['tuer', 6, 'Ouf ! Ils n’avaient pas réservé. Maintenant, fais goûter {B}.'], ['parler', 'b', 'Fais goûter le ragoût à {B}', 'Il manque… non. Il ne manque rien. Mon Dieu, il ne manque rien !']] },
    { bio: 'volcan', t: 'Le cœur qui bat', a: ['Ignace|Ambre|Vesta', 'l’oreille du volcan', 'Chut. Il compte.', 'Un battement toutes les neuf secondes. Il dort bien.'], b: ['Pyrrhus|Onyx|Basalte', 'le tailleur de pierre', 'J’habite ici pour le calme. Ne ris pas.', 'La montagne ronronne. On s’y fait.'],
      i: 'Le volcan a le cœur qui s’emballe. S’il ne se calme pas, {V} sera un souvenir. Trois pierres de sommeil l’entourent. Va les toucher, doucement.', e: [['trouver', 3, 'Touche les trois pierres de sommeil', 'Il ralentit… Il ralentit. {B} doit sceller la grande fissure, maintenant.'], ['donner', 'b', { pierre: 25, charbon: 3 }, 'Apporte 25 pierres et 3 charbons à {B}', 'Vingt-cinq pierres, trois charbons. Et vite, ça chauffe sous mes bottes.', 'Scellé. Va lui poser la question, à cette vieille oreille : est-ce que ça tient ?'], ['parler', 'a', 'Retourne voir {A}', 'Écoute. Neuf secondes. Il dort. Tu viens de border un volcan, tu te rends compte ?']] },
    // Marais
    { bio: 'marais', t: 'La sorcière en grève', a: ['Mélusine|Morgane|Viviane', 'la sorcière', 'Je ne fais plus de sorts. J’attends des excuses.', 'J’ai repris le travail. Attention à la marche, elle mord.'], b: ['Fulbert|Gontran|Philibert', 'le maire', 'On lui a juste demandé de faire moins de fumée. Moins de fumée !', 'Elle m’a transformé en canard une petite heure. C’était de bonne guerre.'],
      i: 'Plus une potion tant que le maire ne s’excuse pas ! Va lui dire. Et dis-le fâché.', e: [['parler', 'b', 'Va fâcher {B}', 'Des excuses ? Bon. Bon ! Mais il faut un bouquet. Elle aime les herbes, je crois. Ou les serpents.'], ['donner', 'b', { herbe: 6 }, 'Apporte 6 herbes à {B}', 'Six belles herbes, sans serpent, de préférence.', 'Magnifique. J’ai écrit un mot. Porte-lui tout ça, moi j’ai… un rendez-vous.'], ['choix', 'a', 'Il a écrit « pardon » ou « pardonnez-moi quand même » ? Dis-moi la vérité.', ['Pardon', 'Pardonnez-moi quand même', 'Rien du tout'], 1, 'Je lis dans tes yeux que c’est faux. Recommence.', '« Quand même » ! C’est tout lui. Bon. J’accepte. Tiens, prends ça avant que je change d’avis.']] },
    { bio: 'marais', t: 'Les lumières menteuses', a: ['Isolde|Ermeline|Guenièvre', 'la passeuse', 'Suis mes pas. Pas ma voix, elle traîne.', 'Les lumières me suivent, maintenant. Comme des canetons.'], b: ['Eudes|Aymeric|Gauvain', 'l’égaré', 'Je suis perdu depuis mardi. Quel jour sommes-nous ?', 'Je connais le chemin ! Je reste quand même, la passeuse chante bien.'],
      i: 'Des lumières égarent les voyageurs. Elles ne sont pas méchantes, elles ont peur des {mobs}. Chasse-les, et elles se poseront.', e: [['tuer', 5, 'Regarde, elles descendent ! Va les ramener une par une.'], ['trouver', 3, 'Recueille les lumières égarées', 'Elles tiennent dans tes mains, tièdes comme du pain. L’une d’elles veut aller vers {B}.'], ['parler', 'b', 'Suis la lumière jusqu’à {B}', 'Oh ! Une lumière qui dit vrai. Alors je ne suis plus perdu ? Prends mon sac, il me servait à être perdu.']] },
    // Monts
    { bio: 'monts', t: 'L’écho voleur', a: ['Roland|Bertrand|Guilhem', 'le berger', 'J’ai crié bonjour, on m’a répondu non.', 'Je lui dis bonne nuit chaque soir. Il répond toujours une minute trop tard.'], b: ['Blanche|Mahaude|Constance', 'la sonneuse de cor', '…', 'Ma voix ! J’ai ma voix ! Je peux enfin te dire que tu as une feuille dans les cheveux.'],
      i: 'L’écho de la montagne a volé la voix de {B}. Il la cache dans des grottes de cristal, je le jure. Trouve les cristaux et souffle dessus.', e: [['trouver', 3, 'Souffle sur les cristaux de l’écho', 'Une voix s’envole et file vers le village. Va vite voir {B} !'], ['parler', 'b', 'Va écouter {B}', 'Je… je parle ? Je parle ! Mais l’écho pleure, tu l’entends ? Il se sentait seul.'], ['donner', 'a', { bois: 15, or: 10 }, 'Apporte 15 bois et 10 or à {A} pour fabriquer un cor', 'Quinze bois, dix pièces, et je lui fais un cor à lui.', 'Voilà. Il a de quoi répondre, maintenant. Et toi, tu as de quoi repartir.']] },
    { bio: 'monts', t: 'Le nain trop grand', a: ['Gimbert|Thorald|Baldric', 'le nain', 'Oui, je suis grand. Oui, on me l’a déjà dit.', 'Ils m’ont élu chef. Pour attraper les choses en hauteur, surtout.'], b: ['Gerda|Brunhilde|Mathilde', 'la forgeronne', 'Un nain qui se cogne, c’est un nain qui apprend.', 'Le toit de la mine est relevé. On n’entend plus « aïe » toutes les heures.'],
      i: 'Les miens disent que je ne suis pas un vrai nain. Pour le prouver, il me faut 4 minerais, et une réponse. Commençons par le minerai.', e: [['donner', 'a', { minerai: 4 }, 'Apporte 4 minerais à {A}', 'Quatre morceaux de minerai. Je me cogne partout, dans la mine.', 'Superbe ! Maintenant, l’énigme de {B}. Je bute dessus. Je bute sur tout, remarque.'], ['choix', 'b', 'Plus on m’en enlève, plus je deviens grand. Que suis-je ?', ['Un trou', 'Un nain', 'Une montagne'], 0, 'Non. Et ne souffle pas à l’autre grand dadais.', 'Un trou ! Exact. Bon, il peut être nain, après tout. Mais qu’il débarrasse la galerie des bêtes.'], ['tuer', 6, 'Galerie propre ! Les nains chantent son nom. Le tien aussi, plus bas, c’est leur tessiture.']] },
    // Forêt
    { bio: 'foret', t: 'Les enfants du creux', a: ['Hermine|Philippine|Séraphine', 'la nourrice', 'J’ai compté sept enfants. Puis cinq. Puis onze.', 'Ils dorment. Tous. Ne respire pas trop fort.'], b: ['Tancrède|Barnabé|Ludovic', 'le plus grand', 'C’est moi le chef de la cabane. Mot de passe ?', 'On t’a gardé une place dans la cabane. Tu es du clan.'],
      i: 'Ils jouent à cache-cache depuis ce matin et je n’en trouve plus un seul. Le soir tombe vite, sous les arbres. Aide-moi !', e: [['trouver', 3, 'Retrouve les enfants cachés', 'Trois de trouvés ! Mais le dernier s’est enfermé dans la cabane et demande un mot de passe.'], ['choix', 'b', 'Mot de passe ? Indice : on le casse en le disant.', ['La branche', 'Le silence', 'Le mot de passe'], 1, 'Raté ! Tu dois faire trois tours sur toi-même et recommencer.', 'Euh… oui, c’est ça. Comment tu as fait ? Bon, je rentre. Mais on a entendu des {mobs}, tout près.'], ['tuer', 5, 'Plus de monstres, plus de cache-cache, au lit ! Toi, tu as gagné ma réserve secrète.']] },
    { bio: 'foret', t: 'L’arbre qui voulait voir', a: ['Sylvestre|Olivier|Florent', 'le garde forestier', 'Ce tilleul n’était pas là hier.', 'Il est revenu content. Il a des feuilles neuves et des opinions.'], b: ['Capucine|Églantine|Anémone', 'la cueilleuse', 'Les champignons font semblant de ne pas me voir.', 'Le tilleul m’a raconté la mer. Il exagère un peu.'],
      i: 'Un arbre est parti. À pied ! Il laisse des glands dorés derrière lui. Suis-les, je te prie, avant qu’il prenne froid aux racines.', e: [['trouver', 3, 'Suis les glands dorés', 'Le dernier est encore tiède. {B} dit qu’elle a parlé avec lui.'], ['parler', 'b', 'Questionne {B}', 'Il voulait voir le monde. Il a peur de rentrer, à cause des haches. Promets-lui une clôture.'], ['donner', 'a', { bois: 30 }, 'Apporte 30 bois à {A} pour la clôture', 'Trente bois. Du bois mort, il est susceptible.', 'Le voilà ! Il s’est replanté tout seul, face au couchant. Il a laissé ça pour toi, entre ses racines.']] },
    // Plaine
    { bio: 'plaine', t: 'Le moulin sans vent', a: ['Honorine|Léonie|Augustine', 'la meunière', 'Pas de vent, pas de farine. Pas de farine, pas de blagues.', 'Il tourne même quand il n’y a pas de vent. N’en parle à personne.'], b: ['Siméon|Théodore|Zacharie', 'l’inventeur', 'Ça marche en théorie. La théorie est tombée dans le puits.', 'J’ai inventé la porte qui claque toute seule. Les gens sont ingrats.'],
      i: 'Mon moulin ne tourne plus. {B} prétend qu’il peut le réparer. La dernière fois, il a réparé ma porte : je sors par la fenêtre.', e: [['parler', 'b', 'Va voir {B}', 'Il me faut des engrenages ! Ils sont tombés de mon sac, un peu partout. Trois, je crois. Ou des fourchettes.'], ['trouver', 3, 'Ramasse les engrenages perdus', 'Deux engrenages et une fourchette. Ça ira. Du bois, à présent !'], ['donner', 'b', { bois: 25 }, 'Apporte 25 bois à {B}', 'Vingt-cinq bois. Vingt pour le moulin, cinq pour ma dignité.', 'Il tourne ! Il tourne trop vite ! Non, c’est bon. La meunière a dit que tu pouvais choisir un sac. Prends le lourd.']] },
    { bio: 'plaine', t: 'La guerre des tartes', a: ['Joséphine|Hortense|Célestine', 'la pâtissière', 'La tarte aux pommes est la seule tarte.', 'Pomme et poire. Ensemble. J’en suis encore toute retournée.'], b: ['Marcelin|Alphonse|Gédéon', 'le pâtissier d’en face', 'La tarte aux poires est la seule tarte.', 'On a ouvert une seule boutique. La file fait le tour du village.'],
      i: 'La fête approche, et ce tricheur d’en face prépare une tarte aux poires. Il me faut des vivres pour l’écraser. Façon de parler. Quoique.', e: [['donner', 'a', { vivres: 15 }, 'Apporte 15 vivres à {A}', 'Quinze vivres, et pas une poire.', 'Ha ! Va voir ce qu’il prépare, en face. Discrètement.'], ['choix', 'b', 'C’est elle qui t’envoie ? Alors goûte, et dis-moi ce que tu en penses. Franchement.', ['Trop sucrée', 'Elle est aussi bonne que la sienne', 'Je préfère les pommes'], 1, 'Tu mens très mal. Goûte encore.', 'Aussi bonne ? Vraiment ? Alors on se bat pour rien depuis vingt ans. Attends, on va goûter avec elle.'], ['tuer', 5, 'L’odeur avait attiré des affamés à quatre pattes. Grâce à toi, la fête a lieu. Tiens, le premier prix te revient.']] },
    // Partout
    { t: 'Le voleur de couleurs', a: ['Violaine|Garlone|Oriane', 'la peintre', 'Tout est un peu gris, tu ne trouves pas ?', 'J’ai peint le ciel hier. Enfin, sa copie. L’original a séché tout seul.'], b: ['Côme|Lucien|Silas', 'le modèle', 'Je pose depuis lundi. Je ne sens plus ma jambe.', 'Le tableau est fini ! On ne voit que mon coude, mais quel coude.'],
      i: 'On m’a volé mes couleurs ! Des {mobs} ont renversé mon atelier. Il y a du bleu plein la campagne. Reprends-les avant la pluie.', e: [['trouver', 3, 'Retrouve les pots de couleur', 'Le bleu, le rouge, le jaune ! Avec trois, on fait tout le reste. Mais les coupables rôdent encore.'], ['tuer', 5, 'Ils avaient de la peinture plein les pattes. Le tableau est sauvé. Va le montrer à {B}.'], ['parler', 'b', 'Montre le tableau à {B}', 'C’est moi, ça ? C’est… c’est exactement moi. Prends ces pièces, je ne m’étais jamais vu.']] },
    { t: 'La lettre jamais ouverte', a: ['Édith|Clémence|Apolline', 'la factrice', 'Je porte les mots des autres. Les miens attendent.', 'Il a répondu en une ligne. C’était la bonne.'], b: ['Hippolyte|Victorien|Célestin', 'le solitaire', 'Je n’ouvre jamais le courrier. Il s’ouvre tout seul, avec le temps.', 'Je l’ai relue onze fois. Douze, bientôt.'],
      i: 'Vingt lettres pour le même homme, et il n’en a jamais ouvert une seule. La dernière, il l’a jetée au vent. Retrouve-la, tu veux bien ?', e: [['trouver', 1, 'Retrouve la lettre emportée par le vent', 'L’enveloppe est froissée, mais le cachet tient. Donne-la-lui toi-même.'], ['parler', 'b', 'Donne la lettre à {B}', 'Encore elle. Bon. Lis-la-moi, mes yeux… « Je ne suis pas fâchée. » Oh. Il me faut de quoi écrire, et de quoi m’éclairer.'], ['donner', 'b', { charbon: 4, bois: 5 }, 'Apporte 4 charbons et 5 bois à {B}', 'Du charbon pour écrire, du bois pour la lampe.', 'Voilà ma réponse. Dis à la factrice qu’elle peut la lire en route. Et ceci est pour toi, je n’en ai plus besoin.']] },
    { t: 'Le chevalier rouillé', a: ['Godefroy|Enguerrand|Perceval', 'le vieux chevalier', 'De mon temps, les dragons prenaient rendez-vous.', 'Je me suis remis à l’entraînement. Cinq minutes. Avec une pause.'], b: ['Pétronille|Radegonde|Cunégonde', 'l’écuyère', 'Je polis l’armure. Il est dedans, d’habitude.', 'Il raconte votre bataille à tout le monde. Il y a déjà deux dragons de plus.'],
      i: 'Une dernière bataille, voilà ce qu’il me faut ! Mais mes genoux grincent. Combats à ma place, je crierai très fort depuis ici.', e: [['tuer', 6, 'Magnifique ! J’ai crié six fois. L’écuyère a tout noté, demande-lui.'], ['parler', 'b', 'Va voir {B}', 'Il était si heureux… Il lui faudrait une épée neuve. La sienne est une cuillère, je n’ose pas lui dire.'], ['donner', 'b', { minerai: 5, bois: 5 }, 'Apporte 5 minerais et 5 bois à {B}', 'Cinq minerais, cinq bois. Et pas un mot sur la cuillère.', 'Elle est splendide. Il a pleuré dans son casque. Il veut que tu aies ceci : c’était à lui, au temps des dragons.']] },
    { t: 'Le jumeau de l’étang', a: ['Aurore|Bérénice|Delphine', 'l’inquiète', 'Mon reflet a cligné des yeux avant moi.', 'Mon reflet me suit à nouveau. Il a l’air reposé.'], b: ['Balthazar|Melchior|Casimir', 'le miroitier', 'Un miroir, c’est une fenêtre qui se vante.', 'J’ai recollé le miroir. On voit la fêlure. Je trouve ça mieux.'],
      i: 'Mon reflet est parti. Je me penche sur l’eau, et rien ! Il a brisé un miroir en s’enfuyant. Les éclats sont dehors, retrouve-les.', e: [['trouver', 3, 'Retrouve les éclats de miroir', 'Dans chaque éclat, on voit un petit bout de ciel. {B} saura les recoller.'], ['choix', 'b', 'Avant de le recoller, réponds : que voit un miroir quand personne ne le regarde ?', ['La nuit', 'Lui-même', 'Personne ne peut le savoir'], 2, 'Hmm. Tu dis ça pour me faire plaisir. Réfléchis.', 'Exactement. C’est pour ça que les reflets s’ennuient, et s’en vont. Rapporte-lui le miroir.'], ['parler', 'a', 'Rapporte le miroir à {A}', 'Il est là ! Il me sourit. Il dit… il dit merci. Prends ça, mon reflet insiste.']] },
    { t: 'Le jeu du passeur d’âmes', a: ['Lazare|Anatole|Ulysse', 'le fossoyeur', 'Mes clients ne se plaignent jamais. C’est vexant.', 'Tout le monde repose. Même moi, l’après-midi.'], b: ['Philomène|Eugénie|Ernestine', 'la veuve joyeuse', 'Mon mari est mort trois fois. Il exagère toujours.', 'Il m’a dit au revoir. Pour de bon, cette fois. Il avait mis sa belle cravate.'],
      i: 'On frappe, la nuit, sous la terre. Trois lanternes d’adieu se sont éteintes, et les âmes ne trouvent plus la sortie. Rallume-les, s’il te plaît.', e: [['trouver', 3, 'Rallume les lanternes d’adieu', 'Le calme revient. Sauf chez {B}. Son mari refuse de partir.'], ['parler', 'b', 'Va voir {B}', 'Il veut un dernier repas, ce gourmand. Aide-moi, et qu’on en finisse. Avec amour.'], ['donner', 'b', { vivres: 20 }, 'Apporte 20 vivres à {B}', 'Vingt vivres. Même mort, il mange comme quatre.', 'Il a tout mangé, il a souri, et il a filé comme une fumée. Tiens. C’était sa cagnotte. Il croyait que je ne savais pas.']] },
    { t: 'La bande des trois', a: ['Fantine|Zoé|Lucile', 'la petite cheffe', 'Notre bande s’appelle les Terribles. On est trois. On est terribles.', 'On est quatre Terribles, maintenant, avec toi. C’est un secret, dis-le à personne.'], b: ['Gustave|Edgar|Oscar', 'le petit savant', 'J’ai une théorie sur les nuages. Ce sont des moutons timides.', 'J’ai noté ton exploit dans mon carnet. Avec un dessin. Tu as trois bras, désolé.'],
      i: 'On a perdu notre trésor : une bille, un os et un caillou qui ressemble à un canard. C’est très grave. Toi, tu peux nous aider.', e: [['trouver', 3, 'Retrouve le trésor des Terribles', 'La bille ! L’os ! Le canard ! Demande à {B} de vérifier, c’est notre savant.'], ['choix', 'b', 'Question de contrôle. Trois Terribles se partagent neuf noix. Combien chacun ?', ['Trois', 'Neuf pour la cheffe', 'Ça dépend du canard'], 1, 'Tu ne connais pas la cheffe. Essaie encore.', 'Exact ! Tu la connais. Bon, il y a encore un problème : des {mobs} ont pris notre cabane.'], ['tuer', 5, 'La cabane est à nous ! On a voté : tu reçois la moitié du trésor. Pas le canard.']] },
    { t: 'Le pont des deux frères', a: ['Clovis|Lothaire|Childéric', 'l’aîné', 'Je ne parle pas à mon frère. Dis-lui bien.', 'On pêche ensemble le dimanche. On ne se dit rien. C’est parfait.'], b: ['Gondebaud|Thierry|Carloman', 'le cadet', 'Je ne parle pas à mon frère non plus. Et je l’ai dit en premier.', 'Le pont tient bon. C’est moi qui ai planté le dernier clou. Enfin, on en a planté chacun un.'],
      i: 'Le vieux pont est tombé et je refuse de le réparer avec mon frère. Donne-moi 20 bois, je ferai ma moitié tout seul.', e: [['donner', 'a', { bois: 20 }, 'Apporte 20 bois à {A}', 'Vingt bois pour ma moitié. La sienne, c’est son problème.', 'Ma moitié est superbe. La sienne doit être affreuse. Va voir.'], ['donner', 'b', { bois: 20 }, 'Apporte 20 bois à {B}', 'Il a déjà fini ? Vingt bois, vite !', 'Voilà ! Les deux moitiés ne se touchent pas. Il manque une planche, celle où notre père avait gravé nos noms.'], ['trouver', 1, 'Retrouve la planche gravée', 'Deux prénoms, côte à côte, et une date. Les deux frères regardent la planche. Puis le pont. Puis leurs pieds. « Bon », dit l’un. « Bon », dit l’autre. Et ils te tendent chacun une bourse.']] },
    { t: 'La nuit des masques', a: ['Rosalinde|Colombine|Isabeau', 'la couturière', 'Ce soir, chacun porte un masque. Certains en portent depuis toujours.', 'On a dansé jusqu’à l’aube. Le vrai toi danse très mal, au fait.'], b: ['Arlequin|Florimond|Scaramouche', 'l’homme masqué', 'Devine qui je suis. Moi, j’ai oublié.', 'J’ai enlevé mon masque. En dessous, il y avait un nez. Quelle surprise.'],
      i: 'La fête commence bientôt et les masques ont disparu ! Sans eux, impossible de se reconnaître. Oui, ici c’est dans ce sens-là.', e: [['trouver', 3, 'Retrouve les masques de la fête', 'Le renard, la lune et le hibou. Il en reste un, mais quelqu’un le porte déjà. Regarde {B}.'], ['choix', 'b', 'Tu veux mon masque ? Alors dis-moi ce que je cache.', ['Un trésor', 'De la tristesse', 'Un autre masque'], 2, 'Si seulement ! Regarde mieux.', 'Un autre masque, et encore un dessous. Personne n’avait deviné. Garde-moi une danse. Mais des invités sans masque arrivent, et ils grognent.'], ['tuer', 6, 'Voilà les grognons dehors ! La musique peut commencer. Ce masque-là est pour toi, il est cousu de fil d’or.']] },
  ];

  // Les pierres de mémoire : une seule longue histoire, d'autant plus loin de la cité qu'on avance dans le récit
  V.CHRONIQUE = [
    'Avant Valombre, il n’y avait que des feux. Autour de chacun, dix personnes et beaucoup de noir.',
    'Aubrée marchait d’un feu à l’autre. Elle portait les nouvelles, le sel, et une braise dans un pot d’argile.',
    'Son frère Ancelin marchait derrière elle. Quelqu’un devait bien regarder d’où ils venaient.',
    '« Pourquoi des feux séparés ? » demanda Aubrée. Personne ne sut répondre. Alors elle traça le premier chemin.',
    'Ancelin planta les bornes. Il gravait sur chacune un petit signe, pour que sa sœur ne se perde jamais.',
    'À la croisée des chemins, ils posèrent une pierre, puis une autre. Le soir, il y avait une place. Au printemps, une cité.',
    'On voulut couronner Aubrée. Elle rit, et posa la couronne sur la fontaine. « Qu’elle serve à ceux qui ont soif. »',
    'Mais le noir, chassé de partout, devait bien aller quelque part. Il s’amassa au bord du monde, et il eut froid.',
    'Ancelin fut le premier à l’entendre pleurer. Il en parla à sa sœur. Elle était occupée. Une cité, c’est du travail.',
    'Alors Ancelin partit seul, avec une lanterne éteinte, pour ne pas effrayer le noir.',
    'Il s’assit près de lui. Il lui raconta les feux, les chemins, sa sœur. Le noir écoutait. Personne ne lui avait jamais rien raconté.',
    'Une nuit devint cent nuits. Le noir apprit à parler. Il avait la voix d’Ancelin.',
    'À Valombre, une chaise restait vide. Aubrée la gardait près de l’âtre. Elle disait : « Il est en retard, voilà tout. »',
    'Le noir ne savait qu’une chose de l’amitié : ne jamais laisser partir. Quand Ancelin se leva pour rentrer, il le retint.',
    'Il le retint si fort qu’il n’y eut plus Ancelin d’un côté et le noir de l’autre. Il n’y eut plus que l’Ombre.',
    'L’Ombre revint à Valombre par le chemin des bornes. Elle voulait seulement s’asseoir sur la chaise. Tous les feux s’éteignirent.',
    'On cria. On prit des fourches. Aubrée, seule, ne bougea pas. Elle avait reconnu la façon de marcher.',
    'Elle leva sa braise. L’Ombre recula, car la lumière lui faisait mal, et parce qu’Ancelin, dedans, ne voulait pas la brûler.',
    'Aubrée brisa la braise en éclats et les confia aux villages, pour qu’aucune nuit ne puisse plus tout éteindre d’un seul coup.',
    'Trois de ses amis se disputèrent : il faut des murs, dit l’un. Il faut soigner, dit l’autre. Il faut partir la chercher, dit la dernière. Ce furent les trois factions.',
    'Aubrée ne prit pas parti. Elle fit bâtir une crypte, y laissa une Relique et un Gardien, puis elle remplit son pot d’argile.',
    'Elle était vieille, alors. Elle partit au matin, sans prévenir, avec une lanterne éteinte. Pour ne pas l’effrayer.',
    'On n’a jamais retrouvé Aubrée. Mais depuis, au bord du monde, certaines nuits, l’Ombre n’avance pas. On dirait qu’elle écoute quelqu’un.',
    'Si tu lis ceci, tu as suivi les bornes jusqu’au bout, comme lui. Alors tu sais : l’Ombre n’a pas besoin d’une épée. Elle attend qu’on lui garde une chaise.',
  ];

  // ---- Mise en place, une fois les lieux connus (contes-lieux.js) ----
  const DEBUTS = ['Haute', 'Belle', 'Claire', 'Froide', 'Grande', 'Vieille', 'Petite', 'Longue', 'Sainte', 'Noire', 'Verte', 'Bonne'], SUITES = ['fontaine', 'roche', 'rive', 'combe', 'lande', 'ferme', 'pierre', 'tour', 'garde', 'source'];
  const FEMMES = ['l’archéologue', 'l’inquiète', 'l’écuyère', 'l’oreille du volcan'], TENUES = [[11, 13, 18], [10, 12, 14, 15, 16, 17]];
  V.monterContes = function (villages, pages) {
    const pris = new Set();
    villages.forEach(([m, k, v, lieux], i) => {
      const c = V.CONTES[k], id = 'c' + m, [bx, by] = V.borne(m), qui = l => l[0].split('|')[v], A = qui(c.a), B = qui(c.b); let nom, h = i * 7; do nom = DEBUTS[h % DEBUTS.length] + SUITES[Math.floor(h / DEBUTS.length + h) % SUITES.length]; while (pris.has(nom) && ++h); pris.add(nom);
      const dire = s => s.replaceAll('{A}', A).replaceAll('{B}', B).replaceAll('{V}', nom).replaceAll('{mobs}', 'monstres'), look = (l, n) => { const t = TENUES[/^la /.test(l[1]) || FEMMES.includes(l[1]) ? 1 : 0]; return t[(i + n) % t.length]; };
      const faune = V.FAUNE_CONTES[V.biome(m)], betes = [...new Set([...faune.jour, ...faune.nuit])].filter(q => q !== 'cerf'), P = { a: id + 'a', b: id + 'b' }; let suite = 0;
      V.HAMEAUX.push({ m, nom, loin: true, age: 1 + i % 3, bats: V.PLANS_HAMEAU[i % V.PLANS_HAMEAU.length], x: bx - 1, y: by - 1 });
      V.PNJ.push({ id: P.a, nom: A + ', ' + c.a[1], look: look(c.a, 0), m, x: bx - 2.5, y: by + 2.6, bla: dire(c.a[2]), fin: dire(c.a[3]) }, { id: P.b, nom: B + ', ' + c.b[1], look: look(c.b, 1), m, x: bx + 3.5, y: by + 1.6, bla: dire(c.b[2]), fin: dire(c.b[3]) });
      const etapes = c.e.map(e => {
        const [t] = e; if (t === 'tuer') return { t, k: betes, n: e[1], but: 'Chasse ' + e[1] + ' monstres sur cette carte', dit: dire(e[2]) };
        if (t === 'trouver') { const l = []; for (let q = 0; q < e[1]; q++) { const [x, y] = lieux[suite++]; l.push(id + 'l' + suite); V.ajouterLieu(id + 'l' + suite, m, x, y, 'lueur'); V.POINTS[id + 'l' + suite] = [m, x, y, 'lueur']; } return { t, l, but: dire(e[2]), dit: dire(e[3]) }; }
        if (t === 'donner') return { t, pnj: P[e[1]], cout: e[2], but: dire(e[3]), attente: dire(e[4]), dit: dire(e[5]) };
        if (t === 'choix') return { t, pnj: P[e[1]], q: dire(e[2]), r: e[3], bon: e[4], non: dire(e[5]), dit: dire(e[6]), but: 'Réponds à ' + (e[1] === 'a' ? A : B) }; return { t, pnj: P[e[1]], but: dire(e[2]), dit: dire(e[3]) };
      });
      const niv = V.niveau(m); V.RECITS[id] = { m, nom: c.t, de: P.a, loin: true, intro: dire(c.i), etapes, gain: { or: 25 + niv * 8, diamant: 1 + Math.floor(niv / 4) } };
    });
    V.PAGES = pages; pages.forEach(([m, x, y], n) => V.ajouterLieu('page' + n, m, x, y, 'page'));
  };
  V.pageDe = m => V.PAGES.findIndex(l => l[0] === m);
  V.pagesLues = trouv => trouv.filter(t => /^page\d+$/.test(t)).map(t => +t.slice(4)).sort((a, b) => a - b);
  // Les histoires lointaines pas encore commencées, de la plus proche à la plus éloignée
  V.rumeurs = (hist, m, n) => { const [a, b] = V.region(m); return Object.entries(V.RECITS).filter(([k, r]) => r.loin && hist[k] === undefined).map(([k, r]) => { const [c, d] = V.region(r.m); return [k, Math.abs(a - c) + Math.abs(b - d)]; }).sort((x, y) => x[1] - y[1]).slice(0, n).map(l => l[0]); };
})(globalThis.V = globalThis.V || {});

}).call(globalThis);
// www/js/shared/contes-lieux.js
(function () {
// Où se trouvent les villages lointains et les pierres de mémoire. Calculé une fois : chaque lieu est atteignable à pied.
globalThis.V.monterContes([   // carte, conte, prénoms, lieux à découvrir
  [319,12,0,[[162,148],[174,166],[141,110]]],
  [449,14,0,[[106,177],[81,103],[133,97]]],
  [323,13,0,[[145,96],[118,68],[148,187]]],
  [437,8,0,[]],
  [563,15,0,[]],
  [577,7,0,[[57,151],[90,100],[127,172]]],
  [609,23,0,[[182,127],[148,170],[109,172]]],
  [527,9,0,[[165,83],[143,74],[69,132]]],
  [573,21,0,[[79,110],[128,92],[85,177]]],
  [267,4,0,[[74,90],[90,183],[115,66]]],
  [475,18,0,[]],
  [229,0,0,[[120,121],[170,117],[111,139]]],
  [235,1,0,[[87,119],[113,191]]],
  [239,16,0,[[103,181],[92,141],[133,167]]],
  [411,19,0,[[74,150],[164,171],[153,146]]],
  [659,6,0,[]],
  [357,22,0,[[117,87]]],
  [353,20,0,[[69,118],[92,148],[158,58]]],
  [663,3,0,[[122,56]]],
  [263,11,0,[]],
  [559,2,0,[[131,184],[155,117],[63,136]]],
  [641,17,0,[[89,183]]],
  [697,16,1,[[92,173],[123,119],[63,123]]],
  [289,10,0,[[186,120],[180,99],[152,64]]],
  [471,19,1,[[110,159],[82,107],[156,110]]],
  [349,9,1,[[72,112],[116,149],[96,172]]],
  [539,5,0,[[101,192],[190,163],[192,115]]],
  [179,7,1,[[198,109],[114,155],[157,155]]],
  [725,12,1,[[166,159],[92,131],[155,139]]],
  [203,23,1,[[90,96],[83,123],[134,171]]],
  [285,17,1,[[133,171]]],
  [91,1,1,[[96,178],[129,76]]],
  [647,13,1,[[152,175],[184,94],[105,99]]],
  [709,18,1,[]],
  [375,6,1,[]],
  [543,20,1,[[80,162],[108,174],[114,145]]],
  [95,21,1,[[96,149],[154,96],[117,182]]],
  [217,8,1,[]],
  [763,3,1,[[160,106]]],
  [155,0,1,[[83,97],[159,93],[178,120]]],
  [625,22,1,[[193,159]]],
  [795,2,1,[[132,164],[163,159],[111,63]]],
  [57,19,2,[[174,122],[93,175],[140,196]]],
  [743,17,2,[[101,126]]],
  [811,20,2,[[120,191],[120,94],[162,141]]],
  [167,18,2,[]],
  [693,3,2,[[144,170]]],
  [825,2,2,[[165,124],[142,182],[146,106]]],
  [149,21,2,[[116,178],[192,117],[134,102]]],
  [819,22,2,[[75,113]]],
  [299,16,2,[[142,72],[150,118],[161,100]]],
  [593,23,2,[[177,109],[163,79],[142,88]]],
  [461,4,1,[[97,108],[185,130],[179,90]]],
  [121,1,2,[[101,146],[182,80]]],
  [345,5,1,[[186,140],[171,89],[106,128]]],
  [213,9,2,[[106,160],[74,122],[144,182]]],
  [293,11,1,[]],
  [5,6,2,[]],
  [33,0,2,[[100,191],[110,87],[135,97]]],
  [467,8,2,[]],
  [671,15,1,[]],
  [67,7,2,[[57,166],[92,153],[96,182]]],
  [383,12,2,[[161,138],[110,177],[136,56]]],
  [547,14,1,[[184,192],[159,115],[197,110]]],
  [757,14,2,[[132,168],[155,164],[112,99]]],
], [   // carte, x, y
  [405,105,162],
  [523,111,99],
  [311,72,62],
  [575,166,92],
  [569,163,161],
  [395,54,161],
  [321,94,195],
  [451,150,154],
  [603,112,185],
  [223,182,176],
  [661,135,59],
  [653,116,168],
  [245,115,189],
  [191,185,184],
  [431,66,94],
  [723,86,169],
  [135,186,157],
  [585,66,103],
  [781,170,105],
  [123,77,153],
  [65,177,91],
  [425,85,112],
  [843,126,197],
  [3,89,76],
]);

}).call(globalThis);
// www/js/shared/sim.js
(function () {
// Simulation du monde partagé. Elle fait autorité : le client demande, elle décide.
// La même classe tourne dans le serveur en ligne et dans la page pour jouer hors ligne.
(function (V) {
  const { T, N, O, C } = V, TAU = Math.PI * 2;
  const alea = Math.random, ent = n => Math.floor(alea() * n);
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const fini = n => typeof n === 'number' && Number.isFinite(n);
  const possede = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
  const propre = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
  const zero = o => Object.fromEntries(Object.keys(o).map(k => [k, 0]));
  const VUE_X = 250, VUE_Y = 270, SAUV = ['nom', 'look', 'm', 'x', 'y', 'pv', 'pvMax', 'res', 'obj', 'eq', 'exc', 'met', 'drap', 'village', 'quete', 'lit', 'vus', 'bornes', 'tres', 'hist', 'cpt', 'trouv', 'dons', 'secr', 'arm', 'honneur', 'faction', 'facT', 'vu', 'ret', 'comp', 'av', 'snap', 'rar', 'porte', 'tal', 'mon', 'fam', 'nav', 'epa', 'livre', 'sais', 'tourR', 'ref', 'biens', 'cou', 'mis', 'siege', 'muetJ', 'ban', 'coffre', 'diff', 'epr', 'xp', 'nivC', 'plans', 'esc', 'ord', 'recu', 'echT'];

  class Monde {
    constructor(sauvegarde, seed = 42) {
      const s = sauvegarde || {};
      this.seed = s.seed || seed; this.esp = new V.Espace(this.seed);
      this.t = s.t || 60; this.nid = s.nid || 1000;
      this.fiches = new Map(Object.entries(s.joueurs || {}));   // clé secrète du joueur -> fiche
      this.villages = new Map((s.villages || []).map(v => [v.id, { ...v, m: v.m || 0 }]));
      this.repousses = new Map(s.repousses || []);
      for (const k of this.repousses.keys()) this.esp.coupes.add(k);
      this.joueurs = new Map(); this.mobs = new Map(); this.tirs = new Map();
      this.pvObj = new Map(); this.fx = []; this.accApp = 0; this.accEco = 0; this.boss = {}; this.ventes = new Map(s.ventes || []);
      if (this.villages.size) for (const b of s.bats) this.esp.poser(b); else this.creerCite();
      for (const [k, b] of s.blocs || []) this.esp.blocs.set(k, b);
      for (const [k, c] of s.sols || []) this.esp.sol(k, c);
      for (const v of this.villages.values()) { v.stock = { ...zero(V.RES), ...v.stock }; v.humeur ??= 60; v.impot ??= 1; if (!v.cite) this.bilan(v); }   // anciennes sauvegardes
      for (const v of this.villages.values()) this.reglerVillage(v); this.equipes = new Map(); this.compas = new Map(); this.gSauve = s.guerre; this.cultS = s.cult; this.partS = s.part; this.creerHameaux(); this.points = this.pointsCrypte(); if (s.fin) this.rattraper(s.fin);
    }
    creerCite() {
      const { x, y } = V.CITE;
      this.villages.set(1, { id: 1, nom: 'Valombre', cite: true, m: 0, x: x - 1, y: y - 4, age: 2, stock: zero(V.RES), pop: 0, postes: {}, savoirs: [], membres: [], ouvert: false });
      for (const [t, a, b] of [['foyer', -1, -4], ['forge', -8, -1], ['marche', 8, -3], ['maison', -7, -6], ['maison', 6, -8], ['maison', -9, 4], ['maison', 6, 6], ['maison', -5, 8], ['tour', 3, 12], ['tour', -12, 0], ['tour', 13, -5]])
        this.esp.poser({ id: this.nid++, t, x: x + a, y: y + b, v: 1 });
    }
    // Les villages des cartes voisines, sans déranger ce que les joueurs ont déjà bâti
    creerHameaux(l = V.HAMEAUX.filter(h => !h.loin)) {
      for (const h of l) {
        if ([...this.villages.values()].some(v => v.hameau && v.m === h.m)) continue;
        const v = { id: this.nid++, nom: h.nom, cite: true, hameau: true, m: h.m, x: h.x, y: h.y, age: h.age, stock: zero(V.RES), pop: 0, postes: {}, savoirs: [], membres: [], ouvert: false }; this.villages.set(v.id, v);
        if (h.loin && [...this.villages.values()].some(q => !q.cite && q.m === h.m && Math.hypot(q.x - h.x, q.y - h.y) < 34)) continue;   // un joueur s'est déjà installé là
        for (const [t, a, b] of h.bats) { const q = { id: this.nid, t, m: h.m, x: h.x + 1 + a, y: h.y + 1 + b, v: v.id, n: t === 'maison' && h.age > 1 ? 2 : 1 }; let pris = false; this.esp.casesBat(q, c => { if (this.esp.occ.has(c) || this.esp.blocs.has(c)) pris = true; }); if (!pris) { this.nid++; this.esp.poser(q); } }
      }
    }
    // Un village lointain ne se bâtit qu'à la première visite
    eveiller(m) { const h = V.surf(m) && V.hameau(m); if (!h || !h.loin || [...this.villages.values()].some(v => v.hameau && v.m === m)) return; this.creerHameaux([h]); this.tous({ k: 'vil', v: this.vPublic([...this.villages.values()].at(-1)) }); }
    serialiser() {
      for (const p of this.joueurs.values()) this.fiches.set(p.cle, this.fiche(p));
      return { seed: this.seed, fin: Date.now(), t: this.t, nid: this.nid, joueurs: Object.fromEntries(this.fiches), villages: [...this.villages.values()], bats: [...this.esp.bats.values()], repousses: [...this.repousses], blocs: [...this.esp.blocs], sols: [...this.esp.sols], ventes: [...this.ventes].filter(([, v]) => this.cran(v) > 0) };
    }
    fiche(p) { p.vu = Date.now(); p.snap = this.cliche(p); return JSON.parse(JSON.stringify(Object.fromEntries(SAUV.map(k => [k, p[k]])))); }

    // ---- Connexions -------------------------------------------------------
    joindre(cle, msg, envoyer) {
      for (const q of this.joueurs.values()) if (q.cle === cle) { q.envoyer({ k: 'fin', txt: 'Tu t’es connecté depuis un autre appareil.' }); this.quitter(q); }
      let f = this.fiches.get(cle);
      if (!f) {
        const nom = propre(msg.nom, 16) || 'Voyageur';
        let n = nom, i = 2; const pris = new Set([...this.fiches.values(), ...this.joueurs.values()].map(q => q.nom.toLowerCase()));
        while (pris.has(n.toLowerCase())) n = nom.slice(0, 13) + ' ' + i++;
        f = { nom: n, look: Math.abs(msg.look | 0) % V.COULEURS.length, m: 0, x: (V.CITE.x + .5) * T, y: (V.CITE.y + 3.5) * T, vus: [0], bornes: [0], tres: [], pv: 8, pvMax: 8, res: zero(V.RES), obj: { potion: 1, repas: 2, fleche: 0 }, eq: { epee: 1, hache: 1, pioche: 1, bouclier: 0, arc: 0 }, exc: {}, met: zero(V.METIERS), drap: {}, village: 0, quete: 0 };
      } else f = JSON.parse(JSON.stringify(f));
      f.vus = f.vus || [0]; f.bornes = f.bornes || [0]; f.tres = f.tres || []; f.hist = f.hist || {}; f.cpt = f.cpt || {}; f.trouv = f.trouv || []; f.dons = f.dons || []; f.secr = f.secr || []; if (!V.carteValable(f.m)) f.m = 0;
      f.res = { ...zero(V.RES), ...f.res }; f.eq = { armure: 0, baton: 0, lanterne: 0, lance: 0, masse: 0, ...f.eq }; f.obj = { ...zero(V.OBJETS), ...f.obj }; f.arm = f.arm || []; f.honneur = f.honneur || 0; f.faction = f.faction || ''; f.comp = f.comp || 0; const avant = f.vu, snap = f.snap; f.vu = Date.now(); f.met = { ...zero(V.METIERS), ...f.met };
      if (f.village && !(this.villages.has(f.village) && this.villages.get(f.village).membres.includes(cle))) f.village = 0; if (!f.drap.hon) { f.drap.hon = 1; f.honneur += this.honneurAcquis(f); } const tombe = !(f.pv > 0); if (tombe) f.pv = f.pvMax;
      const p = { ...f, cle, id: this.nid++, envoyer, dir: 1, marche: 0, bud: 60, inv: 0, cdA: 0, cdU: 0, connus: new Set(), sale: true, saleV: true, peche: null, mord: 0, cdC: 0, dort: 0, surP: false, repos: this.t, ordre: [], stele: 0, cdE: 0, esq: 0, rip: 0, combo: 0, tCombo: 0, soinL: 0, lev: V.DONJONS[f.m] ? V.DONJONS[f.m].depart : 0, levT: 0, levN: [] };
      p.terre = 0; p.rel = 0; p.cdI = 0; if (V.gele(p.m, this.t)) this.esp.gel.add(p.m); if (tombe || !this.esp.libre(p.m, p.x, p.y, p.drap)) this.versFoyer(p); this.retrouverEquipe(p);
      this.eveiller(p.m); p.carte = p.m; this.joueurs.set(p.id, p); this.fiches.set(cle, this.fiche(p));
      envoyer({ k: 'init', id: p.id, seed: this.seed, t: this.t, carte: this.paquet(p.m), atlas: this.atlas(p), villages: [...this.villages.values()].map(v => this.vPublic(v)), pos: [p.m, p.x, p.y] });
      this.annonce(p.nom + ' arrive dans le royaume.', p); if (avant) this.retour(p, avant, snap);
      return p;
    }
    quitter(p) {
      if (this.joueurs.get(p.id) !== p) return; if (p.terre) this.mourir(p); p.vu = Date.now(); const e = this.equipeDe(p); if (e) e.abs.set(p.cle, this.t + 300);   // il a cinq minutes pour revenir dans son équipe
      this.fiches.set(p.cle, this.fiche(p)); this.joueurs.delete(p.id); this.annonce(p.nom + ' est parti.');
    }
    cran(v) { return v ? Math.max(0, v[0] - (this.t - v[1]) / 40) : 0; }
    // Ce que les joueurs ont changé sur une carte : le client refait le reste à partir de la graine
    paquet(m) { const e = this.esp; return { m, coupes: [...e.coupes.de(m).keys()], blocs: [...e.blocs.de(m)], sols: [...e.sols.de(m)], bats: [...e.bats.values()].filter(b => b.m === m).map(b => this.bPublic(b)), meubles: V.chez(m) ? [...e.meubles].filter(([c]) => Math.floor(c / 1e6) === m) : [] }; }
    moiPlus() { return {}; }     // complété par les modules chargés ensuite
    suiveurs() { return []; }
    bPublic(b) { return { id: b.id, t: b.t, m: b.m, x: b.x, y: b.y, v: b.v, n: b.n }; }
    atlas(p) { return { vus: p.vus, bornes: p.bornes, tres: p.tres, hist: p.hist, cpt: p.cpt, trouv: p.trouv, dons: p.dons, secr: p.secr }; }
    pour(m, msg) { for (const p of this.joueurs.values()) if (p.carte === m) p.envoyer(msg); }
    tous(msg) { for (const p of this.joueurs.values()) p.envoyer(msg); }
    annonce(txt, sauf) { for (const p of this.joueurs.values()) if (p !== sauf) p.envoyer({ k: 'chat', sys: 1, txt }); }
    dire(p, txt) { p.envoyer({ k: 'info', txt }); }
    vPublic(v) { return { id: v.id, nom: v.nom, m: v.m, x: v.x, y: v.y, age: v.age, pop: v.pop, postes: v.postes, cite: v.cite, hameau: v.hameau, ouvert: v.ouvert, guilde: v.guilde, cap: v.cite ? 0 : this.logis(v) }; }
    vMaj(v) { this.peupler(v); this.tous({ k: 'vil', v: this.vPublic(v) }); this.vSale(v); }
    vSale(v) { for (const p of this.joueurs.values()) if (p.village === v.id) p.saleV = true; }
    nomDe(cle) { const f = this.fiches.get(cle); return f ? f.nom : '?'; }

    // ---- Biens et métiers -------------------------------------------------
    vil(p) { return this.villages.get(p.village) || null; }
    // commun : dépense pour le village, sans toucher à la part du jour de chacun
    avoir(p, r, commun) { const v = this.vil(p); return Math.floor(p.res[r]) + (v ? Math.min(Math.floor(v.stock[r] || 0), commun ? Infinity : this.reste(p, v, r)) : 0); }
    peut(p, cout, commun) { return Object.entries(cout).every(([r, n]) => this.avoir(p, r, commun) >= n); }
    payer(p, cout, commun) {
      if (!this.peut(p, cout, commun)) { this.dire(p, 'Il te manque des ressources.'); return false; }
      const v = this.vil(p);
      for (const [r, n] of Object.entries(cout)) { const a = Math.min(Math.floor(p.res[r]), n); p.res[r] -= a; if (n > a) { v.stock[r] -= n - a; if (!commun) { const d = this.duJour(p); d[r] = (d[r] || 0) + n - a; } this.noter(v, p.nom, commun ? 'bati' : 'pris', r, n - a); this.vSale(v); } }
      p.sale = true; return true;
    }
    gagner(p, r, n, x = p.x, y = p.y - 16) {
      if (V.RES[r]) p.res[r] += n; else p.obj[r] += n;
      p.sale = true; p.envoyer({ k: 'gain', r, n, x, y }); this.quetes(p);
    }
    pratiquer(p, m) {   // à la Ultima Online : on progresse en faisant, de moins en moins vite
      const s = p.met[m]; if (s >= 100 || alea() > .35 + (100 - s) / 150) return;
      const av = V.titre(s); p.met[m] = Math.min(100, Math.round((s + Math.max(.1, (100 - s) / 90)) * 10) / 10); p.sale = true;
      if (V.titre(p.met[m]) !== av) this.dire(p, V.METIERS[m] + ' : te voilà ' + V.titre(p.met[m]) + ' !');
    }
    savoir(p, s) { const v = this.vil(p); return !!v && v.savoirs.includes(s); }
    batProche(p, t, d = 5.5) { for (const b of this.esp.bats.values()) if (b.t === t && b.m === p.m) { const q = V.BATIMENTS[t]; if (Math.hypot((b.x + q.l / 2) * T - p.x, (b.y + q.h / 2) * T - p.y) < d * T) return b; } return null; }
    defi(p, d) { if (p.drap['d_' + d]) return; p.drap['d_' + d] = 1; p.res.or += 10; p.sale = true; p.envoyer({ k: 'defi', d }); this.honorer(p, V.HONNEUR.defi); }
    blocProche(p, b, r = 3) { const x = Math.floor(p.x / T), y = Math.floor(p.y / T); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (this.esp.bloc(p.m, x + i, y + j) === b) return true; return false; }
    mettreBloc(cle, b) { if (b) this.esp.blocs.set(cle, b); else this.esp.blocs.delete(cle); this.pour(Math.floor(cle / 1e6), { k: 'bloc', c: cle, b }); }
    mettreSol(cle, v) { this.esp.sol(cle, v); this.pour(Math.floor(cle / 1e6), { k: 'sol', c: cle, v }); }
    eclaire(m, x, y) { for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) if (this.esp.bloc(m, x + i, y + j) === 5) return true; return false; }
    aDroit(p, x, y) { const s = V.surf(p.m) ? p.m : V.jumelle(p.m), a = this.vil(p); if (a && a.m === s && Math.hypot(a.x + 1 - x, a.y + 1 - y) < 17) return this.droit(p, 'batir', true); for (const v of this.villages.values()) if (v.m === s && v.id !== p.village && Math.hypot(v.x + 1 - x, v.y + 1 - y) < (v.cite ? 19 : 17)) return false; return true; }
    exploser(o) {
      const s = this.esp, tx = Math.floor(o.x / T), ty = Math.floor(o.y / T); this.mobs.delete(o.id); this.fxA(o.m, o.x, o.y, ['boum']);
      for (const p of this.joueurs.values()) if (p.m === o.m) { const d = dist(p, o); if (d < 48) this.blesser(p, d < 26 ? 5 : 3, p.x - o.x, p.y - o.y); }
      for (const q of [...this.mobs.values()]) if (q.m === o.m && dist(q, o) < 40) this.frapper(q, 4, 0, 0, null);
      // Le souffle emporte le bois et la roche nue, pas la pierre taillée
      for (let y = ty - 2; y <= ty + 2; y++) for (let x = tx - 2; x <= tx + 2; x++) if (Math.hypot(x - tx, y - ty) < 2.4) { const c = s.cle(o.m, x, y), b = s.bloc(o.m, x, y); if (b && b !== 9 && !V.BLOCS[b].solide) this.mettreBloc(c, 0); else if (V.sous(o.m) && s.creusable(o.m, x, y)) this.mettreSol(c, C.GROTTE); }
    }
    quetes(p) {
      const v = this.vil(p), a = t => v && [...this.esp.bats.values()].some(b => b.v === v.id && b.t === t);
      const ok = [() => p.drap.maelle, () => p.res.bois >= 20 && p.res.pierre >= 8 || v, () => v, () => a('maison'), () => v && Object.values(v.postes).some(n => n > 0), () => v && v.age >= 2, () => p.eq.epee >= 2, () => p.drap.crypte, () => p.drap.relique, () => v && v.age >= 3, () => a('chateau')];
      let q = p.quete; while (q < ok.length && ok[q]()) q++;
      if (q !== p.quete) { p.res.or += 5 * (q - p.quete); this.honorer(p, V.HONNEUR.quete * (q - p.quete)); p.quete = q; p.sale = true; p.envoyer({ k: 'quete', q }); }
    }

    // ---- Messages des joueurs --------------------------------------------
    message(p, m) {
      if (!m || typeof m !== 'object' || this.joueurs.get(p.id) !== p) return;
      const f = possede(ACTIONS, m.k) && ACTIONS[m.k]; if (p.terre && !['chat', 'abandon', 'reponse', 'quitterEq'].includes(m.k)) return; if (f) f.call(this, p, m);
    }
    replacer(p) {
      if (p.carte !== p.m) { this.eveiller(p.m); p.carte = p.m; p.envoyer({ k: 'carte', ...this.paquet(p.m) }); if (V.surf(p.m) && !V.sombre(p.m) && !p.vus.includes(p.m)) { p.vus.push(p.m); p.envoyer({ k: 'atlas', ...this.atlas(p) }); if (p.vus.length >= 10) this.defi(p, 'dix'); } }
      p.envoyer({ k: 'pos', m: p.m, x: p.x, y: p.y });
    }
    // Passe une porte : on ressort par la porte d'en face, sur la carte voisine
    porte(p, tx, ty) {
      const q = V.portes(p.m).find(o => Math.abs(o.x - tx) + Math.abs(o.y - ty) < 2); if (!q) return; const l = q.c === 'e' || q.c === 'o' ? ty - q.y : tx - q.x, s = V.sortiePorte(q);
      const [x, y] = V.devant(s, 3, l); this.poserEn(p, q.vers, x, y); this.defi(p, 'porte');
    }
    poserEn(p, m, x, y) {   // au plus près de la case voulue
      if (V.gele(m, this.t)) this.esp.gel.add(m);
      let px = (x + .5) * T, py = (y + .5) * T; const bon = (a, b) => this.esp.c(m, x + a, y + b) !== C.LAVE && this.esp.libre(m, (x + a + .5) * T, (y + b + .5) * T, p.drap);
      if (!bon(0, 0)) for (let r = 1; r < 9 && px !== null; r++) for (let b = -r; b <= r && px !== null; b++) for (let a = -r; a <= r; a++) if (Math.max(Math.abs(a), Math.abs(b)) === r && bon(a, b)) { p.m = m; p.x = (x + a + .5) * T; p.y = (y + b + .5) * T; px = null; break; }
      if (px !== null) { p.m = m; p.x = px; p.y = py; }
      p.bud = 60; p.peche = null; p.mord = 0; p.dort = 0; p.inv = Math.max(p.inv, this.t + 1.5); p.surP = this.esp.passage(m, Math.floor(p.x / T), Math.floor(p.y / T)); this.replacer(p);
    }
    versFoyer(p) {
      if (p.lit && this.esp.bloc(...p.lit) === 8) { const l = this.arrivee(p, ...p.lit); if (l) { p.m = p.lit[0]; [p.x, p.y] = l; return; } }
      const v = this.vil(p); p.m = v ? v.m : 0; p.x = (V.CITE.x + .5) * T; p.y = (V.CITE.y + 3.5) * T; let ok = !v;
      if (v) for (const [a, b] of [[1, 3], [0, 3], [2, 3], [-1, 1], [3, 1], [1, -1], [-1, 3], [3, 3]]) { const x = (v.x + a + .5) * T, y = (v.y + b + .5) * T; if (this.esp.libre(v.m, x, y, p.drap)) { p.x = x; p.y = y; ok = true; break; } }
      if (!ok) p.m = 0;
    }

    arrivee(p, m, x, y) { for (const [a, b] of [[0, 1], [1, 1], [-1, 1], [1, 0], [-1, 0], [0, -1], [1, -1], [-1, -1]]) { const px = (x + a + .5) * T, py = (y + b + .5) * T; if (this.esp.c(m, x + a, y + b) !== C.LAVE && this.esp.libre(m, px, py, p.drap)) return [px, py]; } return null; }

    // ---- Combat -----------------------------------------------------------
    fxA(m, x, y, o) { this.fx.push({ m, x, y, o }); }
    frapper(mob, d, ax, ay, p, arme = 'epee', force = 1) {
      const chef = V.MONSTRES[mob.k].chef; if (mob.st === 'terre' || mob.st === 'saut') return; if (chef && mob.st !== 'sonne') d = Math.max(1, Math.floor(d / 2)); if (V.MONSTRES[mob.k].carapace) d = Math.max(1, d - V.MONSTRES[mob.k].carapace); d = Math.ceil(d);
      mob.pv -= d; mob.agresse = p ? p.id : 0; if (p) (mob.par || (mob.par = new Map())).set(p.id, (mob.par.get(p.id) || 0) + d);
      if (!chef) { const f = (V.MONSTRES[mob.k].lourd ? 50 : 150) * force; mob.kx = ax * f; mob.ky = ay * f; mob.kt = .14; if (mob.st !== 'cherche') { mob.st = 'cherche'; mob.st_t = .3; } }
      this.fxA(mob.m, mob.x, mob.y, ['h', mob.id, d, ax, ay, force > 1 ? 1 : 0]);
      if (mob.pv > 0) return;
      this.mobs.delete(mob.id); this.fxA(mob.m, mob.x, mob.y, ['d', mob.k]);
      if (mob.brigand) { const b = this.joueurs.get(mob.brigand), c = b && b.av && b.av.cours; if (c && c.t === 'camp') c.tues = (c.tues || 0) + 1; }
      if (mob.point) mob.point.libre = this.t + 90;
      const s = V.MONSTRES[mob.k];
      if (p && V.ARMES[arme] && !p.arm.includes(arme)) { p.arm.push(arme); if (p.arm.length === 4) this.defi(p, 'roles'); }
      // Tous ceux qui ont pris part au combat reçoivent leur part entière
      for (const id of (mob.par || new Map()).keys()) {
        const q = this.joueurs.get(id); if (!q || q.m !== mob.m || dist(q, mob) > 320) continue; this.chasse(q, mob); this.prise(q, mob);
        if (s.or) this.gagner(q, 'or', s.or + V.niveau(mob.m), mob.x, mob.y - 8); if (s.charbon) { this.gagner(q, 'charbon', s.charbon, mob.x, mob.y - 14); this.defi(q, 'vesse'); } if (s.viande) this.gagner(q, 'vivres', s.viande, mob.x, mob.y - 8);
      }
      if (chef && V.DONJONS[mob.m]) this.chefVaincu(mob);
      if (mob.k === 'golem') {
        this.boss[1] = this.t + 120;
        for (const q of this.joueurs.values()) if (q.m === 1 && dist(q, mob) < 150 && !q.drap.relique) {
          this.honorer(q, V.HONNEUR.relique); q.drap.relique = 1; q.pvMax += 2; q.pv = q.pvMax; q.sale = true;
          q.envoyer({ k: 'dlg', nom: 'La Relique', txt: 'Le Gardien s’effondre. Dans ses débris brille la Relique de l’Aube : tu gagnes un cœur, et ton village pourra entrer dans l’âge des Châteaux.' }); this.quetes(q);
        }
      }
    }
    blesser(p, d, dx, dy) {
      if (p.esq > this.t && p.pv > 0) { if (p.rip < this.t) { p.rip = this.t + 2; this.fxA(p.m, p.x, p.y, ['e', p.id]); this.defi(p, 'esquive'); } return; }
      if (p.inv > this.t || p.pv <= 0) return;
      p.inv = this.t + .9; const L = Math.hypot(dx, dy) || 1;
      if (p.eq.bouclier && alea() * 100 < V.tenueDe(p).parade) { this.fxA(p.m, p.x, p.y, ['b', p.id]); return; }
      if (p.dons.includes('amulette') && alea() < 1 / 6) { this.fxA(p.m, p.x, p.y, ['b', p.id]); return; }
      d = this.amortir(p, d); p.pv -= d; p.dort = 0; p.sale = true; p.peche = null; p.mord = 0; p.bud = Math.min(110, p.bud + 45);
      this.fxA(p.m, p.x, p.y, ['h', p.id, d, dx / L, dy / L]);
      if (p.pv <= 0) this.tomber(p);
    }
    mourir(p) {
      p.terre = 0; p.sauve = 0; const perte = Math.floor(p.res.or * V.difficulte(p).perte); p.res.or -= perte; p.pv = p.pvMax; this.versFoyer(p); p.inv = this.t + 3; this.replacer(p);
      p.envoyer({ k: 'mort', txt: 'Tu es tombé. Tu reviens à toi en lieu sûr' + (perte ? ', avec ' + perte + ' pièces d’or en moins.' : '.') });
    }
    zone(m, x, y, r, t) { this.fxA(m, x, y, ['z', r, t]); }
    tirer(m, x, y, a, v, deg, de, k, ttl, froid = false) { if ((k === 'boule' && !froid || k === 'flamme') && deg > 1 && this.mouille(m) && alea() < .6) deg--; const id = this.nid++; this.tirs.set(id, { id, k, m, x, y, a, vx: Math.cos(a) * v, vy: Math.sin(a) * v, deg, de, froid, fin: this.t + ttl }); }

    // ---- Apparitions ------------------------------------------------------
    naitre(k, m, x, y, plus) { const id = this.nid++, s = V.MONSTRES[k], niv = V.niveau(m), pv = Math.round(s.pv * (1 + niv * .3)), o = { id, k, m, x, y, pv, pvm: pv, plus: s.deg ? Math.floor(niv / 3) : 0, dir: 1, st: 'erre', st_t: 0, a: alea() * TAU, ox: x, oy: y, ...plus }; this.mobs.set(id, o); return o; }
    pointsCrypte() {
      const S = V.SALLES, l = [], p = (k, s, a, b) => l.push({ m: 1, k, x: (S[s].x + a + .5) * T, y: (S[s].y + b + .5) * T, salle: s, libre: 0 });
      p('gelee', 'entree', 3, 2); p('gelee', 'entree', 7, 2); p('chauve', 'centre', 2, 2); p('squelette', 'centre', 3, 6);
      p('chauve', 'arc', 3, 2); p('chauve', 'arc', 8, 4); p('squelette', 'arc', 7, 6); p('squelette', 'cle', 2, 2); p('squelette', 'cle', 2, 6); p('squelette', 'cle', 7, 4);
      for (const m of Object.keys(V.DONJONS).map(Number)) for (const [n, s] of Object.entries(V.DONJONS[m].salles)) for (const [k, a, b] of s[3]) { const o = V.salles(m)[n]; l.push({ m, k, x: (o.x + a + .5) * T, y: (o.y + b + .5) * T, salle: n, libre: 0 }); }
      return l;
    }
    estNuit() { return this.t % V.JOUR > V.NUIT; }
    apparitions() {
      const nuit = this.estNuit(), dedans = new Set();
      for (const p of this.joueurs.values()) {
        if (V.interieur(p.m)) { dedans.add(p.m); continue; } if (p.drap.vogue) continue;
        let n = 0; for (const o of this.mobs.values()) if (o.m === p.m && dist(o, p) < 22 * T) n++;
        const sous = V.sous(p.m), m = p.m, bio = V.biome(m); if (n >= (sous ? 8 : nuit ? 11 : 6)) continue;
        const a = alea() * TAU, d = (14 + alea() * 6) * T, x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d, tx = Math.floor(x / T), ty = Math.floor(y / T);
        if (!this.esp.libre(p.m, x, y, null, 7) || this.eclaire(p.m, tx, ty)) continue;
        if (sous) {
          if (this.esp.c(m, tx, ty) !== C.GROTTE || [...this.joueurs.values()].some(q => q.m === m && Math.hypot(q.x - x, q.y - y) < 12 * T)) continue;
          const r = alea(); this.naitre(alea() < .28 ? V.SOUTERRAINS[ent(V.SOUTERRAINS.length)] : r < .3 ? 'araignee' : r < .5 ? 'chauve' : r < .68 ? 'gelee' : r < .86 ? 'squelette' : 'vesse', m, x, y); continue;
        }
        if ([...this.villages.values()].some(v => v.m === m && Math.hypot(v.x + 1 - tx, v.y + 1 - ty) < (v.cite ? 18 : 11))) continue;
        if ([...this.joueurs.values()].some(q => q.m === m && Math.hypot(q.x - x, q.y - y) < 12 * T)) continue;
        const c = this.esp.c(m, tx, ty), loin = m ? 61 : Math.hypot(tx - V.CITE.x, ty - V.CITE.y), r = alea(); if (c === C.LAVE || V.portes(m).some(q => Math.hypot(q.x - tx, q.y - ty) < 9) || m && Math.hypot(V.borne(m)[0] - tx, V.borne(m)[1] - ty) < 9) continue;
        let k = r < .3 ? 'cerf' : 'gelee';
        if (loin > 32 && r > .55) k = c === C.FORET ? (r > .78 ? 'gobelin' : 'sanglier') : 'gobelin';
        if (c === C.ROCHE && r > .4) k = loin > 60 ? 'squelette' : 'gobelin';
        const fa = V.FAUNE[V.sombre(m) ? 'ombre' : bio], faune = fa && fa[nuit ? 'nuit' : 'jour'];
        if (faune) k = faune[ent(faune.length)];
        else if (loin > 32 && alea() < .18) k = nuit ? 'epouvantail' : 'taupe';
        else if (nuit && r > .6) k = r > .9 ? 'vesse' : r > .77 ? 'squelette' : r > .68 ? 'araignee' : 'chauve';
        k = this.creatureRare(m) || k; for (let i = V.MONSTRES[k].meute ? 2 + ent(V.MONSTRES[k].meute - 1) : 1; i--;) this.naitre(k, m, x + i * 9, y + (i & 1) * 9);
      }
      if (dedans.size) for (const q of this.points) if (dedans.has(q.m) && !q.mob && q.libre < this.t) { const o = this.naitre(q.k, q.m, q.x, q.y, { point: q }); q.mob = o.id; }
      for (const m of dedans) if ((m === 1 || V.DONJONS[m]) && !(this.boss[m] > this.t) && ![...this.mobs.values()].some(o => o.m === m && V.MONSTRES[o.k].chef)) {
        const g = V.salles(m).gardien, o = this.naitre(m === 1 ? 'golem' : V.DONJONS[m].chef, m, (g.cx + .5) * T, (g.y + 2.5) * T, { st_t: 1.5 }); o.pv = o.pvm = Math.round(o.pv * (1 + .5 * ([...this.joueurs.values()].filter(q => q.m === m).length - 1)));
      }
      for (const q of this.points) if (q.mob && !this.mobs.has(q.mob)) q.mob = 0;
      for (const o of [...this.mobs.values()]) {
        if (V.interieur(o.m)) { if (!dedans.has(o.m)) this.mobs.delete(o.id); continue; }
        let pres = false; for (const p of this.joueurs.values()) if (p.m === o.m && dist(p, o) < 32 * T) { pres = true; break; }
        if (!pres) this.mobs.delete(o.id);
      }
    }

    // ---- Comportement des monstres ---------------------------------------
    penser(o, dt) {
      const s = V.MONSTRES[o.k], esp = this.esp;
      let c = null, d = 1e9;
      for (const p of this.joueurs.values()) if (p.m === o.m && p.pv > 0) { const e = dist(p, o); if (e < d) { d = e; c = p; } }
      if (o.lent > this.t) dt *= .5;
      if (o.kt > 0) { o.kt -= dt; esp.bouger(o, o.kx * dt, o.ky * dt, null, s.r - 1, false, s.vole); return; }
      if (c && s.deg && d < s.r + 6 && o.st !== 'sonne' && o.st !== 'terre' && o.st !== 'saut') this.blesser(c, s.deg + o.plus, c.x - o.x, c.y - o.y);
      o.st_t -= dt;
      const aller = (a, v) => { o.a = a; if (Math.abs(Math.cos(a)) > .3) o.dir = Math.cos(a) < 0 ? -1 : 1; const x = Math.cos(a) * v * dt, y = Math.sin(a) * v * dt; if (!s.vole && !s.feu && esp.c(o.m, Math.floor((o.x + x * 4) / T), Math.floor((o.y + y * 4) / T)) === C.LAVE) return false; return esp.bouger(o, x, y, null, s.r - 1, false, s.vole || s.nage); };
      const vers = c ? Math.atan2(c.y - o.y, c.x - o.x) : 0;
      const ham = c && c.m && V.hameau(c.m), abri = c && (c.m === 0 && Math.hypot(c.x / T - V.CITE.x, c.y / T - V.CITE.y) < 14 || ham && Math.hypot(c.x / T - ham.x - 1.5, c.y / T - ham.y - 1.5) < 13);
      if (s.geant || s.seig) return this.colosse(o, s, dt, c, d, vers, aller);
      if (s.chef && o.m > 1000) return this.gardien(o, s, dt, c, vers, aller);
      if (o.k === 'golem') {
        const g = V.SALLES.gardien;
        if (!c || c.y > (g.y + 9) * T) { o.pv = Math.min(o.pvm, o.pv + dt * 2); o.st = 'erre'; const a = Math.atan2((g.y + 2.5) * T - o.y, (g.cx + .5) * T - o.x); if (Math.hypot((g.y + 2.5) * T - o.y, (g.cx + .5) * T - o.x) > 4) aller(a, s.v); return; }
        if (o.st === 'charge') { if (!aller(o.ca, 170) || o.st_t <= 0) { o.st = 'sonne'; o.st_t = 2.2; this.fxA(1, o.x, o.y, ['q']); } }
        else if (o.st === 'vise') { if (o.st_t <= 0) { o.st = 'charge'; o.st_t = 1.4; o.ca = vers; } }
        else if (o.st === 'frappe') { if (o.st_t <= 0) { const n = o.pv < 15 ? 12 : 8, z = alea(); for (let i = 0; i < n; i++) this.tirer(1, o.x, o.y - 4, (i + z) / n * TAU, 80, 2, 0, 'caillou', 2.4); this.fxA(1, o.x, o.y, ['q']); o.st = 'cherche'; o.st_t = 1.1; } }
        else { aller(vers, s.v); if (o.st_t <= 0) { o.st = alea() < .6 ? 'vise' : 'frappe'; o.st_t = .75; } }
        return;
      }
      if (s.fuit) {
        if (c && d < s.vue * this.flou(o.m)) { if (!aller(vers + Math.PI + (o.dev || 0), s.v)) o.dev = (alea() - .5) * 3; }
        else { if (o.st_t <= 0) { o.st_t = 1 + alea() * 3; o.a = alea() * TAU; o.pause = alea() < .5; } if (!o.pause) aller(o.a, 20); }
        return;
      }
      if (o.k === 'vesse') {
        if (o.st === 'elan') { if (!c || d > 62) { o.st = 'cherche'; return; } if (o.st_t <= 0) this.exploser(o); return; }
        if (c && !abri && d < 30) { o.st = 'elan'; o.st_t = 1.1; this.fxA(o.m, o.x, o.y, ['meche']); return; }
      }
      if (o.st === 'elan') { if (o.st_t <= 0) { o.st = 'dash'; o.st_t = s.charge || .32; o.ca = vers; } return; }
      if (o.st === 'sonne') { if (o.st_t <= 0) { o.st = 'cherche'; o.st_t = .6; } return; }
      if (o.st === 'saut') { const n = Math.hypot(o.bx - o.x, o.by - o.y); if (n > 3) aller(Math.atan2(o.by - o.y, o.bx - o.x), Math.min(n / Math.max(dt, o.st_t), 230)); if (o.st_t <= 0) { this.fxA(o.m, o.x, o.y, ['d', 'pot']); this.heurt(o, 18, s.deg + o.plus); o.st = 'cherche'; o.st_t = 1.4; } return; }
      if (o.st === 'terre') { if (c && d > 6) aller(vers, s.v); if (o.st_t <= 0) { o.st = 'perce'; o.st_t = .5; this.zone(o.m, o.x, o.y, 18, .5); } return; }
      if (o.st === 'perce') { if (o.st_t <= 0) { this.heurt(o, 18, s.deg + o.plus); o.st = 'sonne'; o.st_t = 1.2; } return; }
      if (o.st === 'dash') { if (!aller(o.ca, s.v * 3.4) && s.charge) { o.st = 'sonne'; o.st_t = 1.6; this.fxA(o.m, o.x, o.y, ['d', 'pot']); return; } if (o.st_t <= 0) { o.st = 'cherche'; o.st_t = .9; } return; }
      if (c && !abri && (d < s.vue * this.flou(o.m) * (c.eff && c.eff.discret > this.t ? .4 : 1) || o.agresse && d < 200)) {
        if (s.tir && d > s.tir[2] && d < s.tir[3] && o.st_t <= 0) { this.tirer(o.m, o.x, o.y - 5, vers, s.tir[1], 1 + o.plus, 0, s.tir[0], 1.6); o.st_t = s.tir[4]; return; }
        if (s.elan && d < s.elan && o.st_t <= 0) { o.st = 'elan'; o.st_t = s.elanT; return; }
        if (s.saute && d < s.saute && o.st_t <= 0) { o.st = 'saut'; o.st_t = .7; o.bx = c.x; o.by = c.y; this.zone(o.m, c.x, c.y, 18, .7); return; }
        if (s.terre && d > 26 && o.st_t <= 0) { o.st = 'terre'; o.st_t = 1.3; return; }
        let a = vers + (s.vole ? Math.sin(this.t * 5 + o.id) * .9 : 0), v = s.v;
        if (o.k === 'gelee') v *= 1 + Math.sin(this.t * 6 + o.id) * .9;
        if (!aller(a, v)) aller(a + (o.id % 2 ? 1.2 : -1.2), v);
        o.st = 'cherche'; return;
      }
      if (o.k === 'pillard') {
        const v = this.villages.get(o.cible); if (!v) { this.mobs.delete(o.id); return; }
        const gx = (v.x + 1.5) * T, gy = (v.y + 1.5) * T;
        if (Math.hypot(gx - o.x, gy - o.y) < 44) {
          const r = Object.keys(v.stock).filter(k => v.stock[k] >= 1), k = r[ent(r.length)];
          if (k) { const n = Math.min(8, Math.floor(v.stock[k])); v.stock[k] -= n; for (const p of this.joueurs.values()) if (p.village === v.id) this.dire(p, 'Un pillard a volé ' + n + ' ' + V.RES[k].toLowerCase() + ' !'); this.vSale(v); }
          this.mobs.delete(o.id); this.fxA(o.m, o.x, o.y, ['d', o.k]); return;
        }
        const a = Math.atan2(gy - o.y, gx - o.x); if (o.det > 0) { o.det -= dt; aller(o.da, s.v); } else if (!aller(a, s.v)) { const bx = Math.floor((o.x + Math.cos(a) * 14) / T), by = Math.floor((o.y + Math.sin(a) * 14) / T), b = esp.bloc(o.m, bx, by); if (b && b !== 9 && !V.BLOCS[b].solide && alea() < .35) { this.mettreBloc(esp.cle(o.m, bx, by), 0); this.fxA(o.m, (bx + .5) * T, (by + .5) * T, ['d', 'pot']); } o.det = .7; o.da = a + (alea() < .5 ? 1.5 : -1.5); }
        return;
      }
      o.st = 'erre'; if (s.cache) return;
      if (o.st_t <= 0) { o.st_t = 1 + alea() * 2.5; o.pause = alea() < .45; o.a = Math.hypot(o.ox - o.x, o.oy - o.y) > 60 ? Math.atan2(o.oy - o.y, o.ox - o.x) : alea() * TAU; }
      if (!o.pause) aller(o.a, s.v * .5);
    }

    logis(v) { let n = 2; for (const b of this.esp.bats.values()) if (b.v === v.id && b.t === 'maison') n += 2 * (b.n || 1); return n; }
    // Cases de route reliées au Foyer, de proche en proche
    reseau(v) {
      const vu = new Set(), file = [], R = c => c === C.ROUTE || c === C.CHEMIN || c === C.PONT;
      const voir = (x, y) => { const k = y * N + x; if (!vu.has(k) && Math.abs(x - v.x - 1) < 20 && Math.abs(y - v.y - 1) < 20 && R(this.esp.c(v.m, x, y))) { vu.add(k); file.push([x, y]); } };
      for (let i = 0; i < 3; i++) { voir(v.x + i, v.y - 1); voir(v.x + i, v.y + 3); voir(v.x - 1, v.y + i); voir(v.x + 3, v.y + i); }
      while (file.length) { const [x, y] = file.pop(); voir(x + 1, y); voir(x - 1, y); voir(x, y + 1); voir(x, y - 1); } return vu;
    }
    // Besoins des habitants, de 0 à 100. Une maison bien servie grandit, comme un quartier de SimCity.
    bilan(v) {
      const B = [...this.esp.bats.values()].filter(b => b.v === v.id), net = this.reseau(v), D = V.BATIMENTS, centre = b => [b.x + D[b.t].l / 2, b.y + D[b.t].h / 2];
      const relie = b => { const d = D[b.t]; for (let i = 0; i < d.l; i++) if (net.has((b.y - 1) * N + b.x + i) || net.has((b.y + d.h) * N + b.x + i)) return true; for (let j = 0; j < d.h; j++) if (net.has((b.y + j) * N + b.x - 1) || net.has((b.y + j) * N + b.x + d.l)) return true; return false; };
      this.embellir(v); const sert = (m, s) => s === 'securite' && v.clos || B.some(b => { const d = D[b.t]; if (d.service !== s) return false; const [x, y] = centre(b), [a, c] = centre(m); return Math.hypot(x - a, y - c) <= (d.rayon || 9); });
      const M = B.filter(b => b.t === 'maison'), util = B.filter(b => b.t !== 'foyer' && !D[b.t].service), part = f => M.length ? Math.round(M.filter(f).length / M.length * 100) : 0;
      v.relies = new Set(util.filter(relie).map(b => b.id));
      const postes = B.reduce((n, b) => n + (D[b.t].poste ? 2 : 0), 0), emplois = Object.values(v.postes).reduce((a, b) => a + b, 0), cap = this.logis(v);
      v.besoins = { vivres: Math.min(100, Math.round(v.stock.vivres / v.pop * 50)), logis: v.pop < cap ? 100 : 45, travail: Math.round(Math.min(1, (emplois + (postes > emplois ? .5 : 0)) / Math.max(1, v.pop - 1)) * 100), route: util.length ? Math.round(v.relies.size / util.length * 100) : 0, eau: part(m => sert(m, 'eau')), loisirs: part(m => sert(m, 'loisirs')), securite: part(m => sert(m, 'securite')) };
      let s = 0, p = 0; for (const [k, [, w]] of Object.entries(V.BESOINS)) { s += v.besoins[k] * w; p += w; }
      v.but = Math.max(0, Math.min(100, 22 + s / p * .85 - v.impot * 7 + v.beaute));
      return { M, voulu: m => { let n = 1; if (relie(m) && sert(m, 'eau')) { n = 2; if (v.age >= 2 && sert(m, 'loisirs') && sert(m, 'securite')) n = 3; } return n; } };
    }
    grandir(v, f) {
      const { M, voulu } = this.bilan(v); v.humeur += (v.but - v.humeur) * .12 * f; let ch = false;
      v.stock.vivres = Math.max(0, v.stock.vivres - v.pop * .12 * f); v.stock.or = Math.max(v.stock.or, Math.min(V.AGES[v.age].plafond, v.stock.or + v.pop * v.impot * .05 * f));
      if (v.humeur >= 58) for (const m of M) if ((m.n || 1) < voulu(m) && alea() < .3 * f) { m.n = (m.n || 1) + 1; this.pour(m.m, { k: 'bat+', b: this.bPublic(m), plus: 1 }); ch = true; break; }
      if (v.humeur >= 50 && v.pop < this.logis(v) && alea() < .3 * f) { v.pop++; ch = true; this.dit(v, 'Un nouvel habitant s’installe.'); }
      else if (v.humeur < 22 && v.pop > 2 && alea() < .12 * f) { v.pop--; ch = true; for (const k in v.postes) if (Object.values(v.postes).reduce((a, b) => a + b, 0) > v.pop && v.postes[k] > 0) v.postes[k]--; this.dit(v, 'Un habitant mécontent s’en va. Regarde Menu, Ville.'); }
      if (ch) this.vMaj(v);
    }
    dit(v, txt) { for (const p of this.joueurs.values()) if (p.village === v.id) this.dire(p, txt); }
    economie() {   // toutes les 10 secondes
      for (const v of this.villages.values()) {
        if (v.cite) continue;
        const membres = [...this.joueurs.values()].filter(p => p.village === v.id), f = (membres.length ? 1 : .25) * (v.savoirs.includes('roue') ? 1.4 : 1) * (.6 + v.humeur / 125), max = V.AGES[v.age].plafond;
        const lien = r => { const B = [...this.esp.bats.values()].filter(b => b.v === v.id && V.BATIMENTS[b.t].poste === r); return B.length ? 1 + .4 * B.filter(b => v.relies.has(b.id)).length / B.length : 1; }; this.bilan(v);
        const plus = (r, n) => { n *= lien(r === 'minerai' ? 'pierre' : r); v.stock[r] = Math.max(v.stock[r], Math.min(max, v.stock[r] + n * f)); };
        plus('bois', this.bras(v, 'bois')); plus('pierre', this.bras(v, 'pierre') * .8); plus('vivres', this.bras(v, 'vivres') * (this.mouille(v.m) ? 1.5 : 1) * (v.savoirs.includes('charrue') ? 2 : 1)); plus('savoir', this.bras(v, 'savoir') * .5);
        if (v.age >= 2) plus('minerai', this.bras(v, 'pierre') * .4);
        this.grandir(v, membres.length ? 1 : .25); this.vSale(v);
        const la = membres.filter(p => p.m === v.m && Math.hypot(p.x / T - v.x, p.y / T - v.y) < 24);
        if (v.age >= 2 && la.length && this.estNuit() && (v.raid || 0) < this.t && alea() < .15) {
          v.raid = this.t + V.JOUR; const n = 1 + v.age + la.length, a0 = alea() * TAU; let faits = 0;
          for (let i = 0; i < 40 && faits < n; i++) { const a = a0 + (alea() - .5) * (.6 + i * .15), x = (v.x + 1.5 + Math.cos(a) * 17) * T, y = (v.y + 1.5 + Math.sin(a) * 17) * T; if (this.esp.libre(v.m, x, y)) { this.naitre('pillard', v.m, x, y, { cible: v.id }); faits++; } }
          if (faits) for (const p of membres) p.envoyer({ k: 'alerte', txt: 'Des pillards attaquent ' + v.nom + ' !' });
        }
      }
      for (const [k, t] of [...this.repousses]) if (t < this.t) {
        const m = Math.floor(k / 1e6), i = k - m * 1e6, w = V.larg(m), x = i % w, y = Math.floor(i / w);
        const gene = !V.interieur(m) && (this.esp.blocs.has(k) || this.esp.sols.has(k)) || V.surf(m) && (this.esp.bat(m, x, y) || [...this.villages.values()].some(v => v.m === m && V.dansZone(v, x, y))) || [...this.joueurs.values()].some(p => p.m === m && Math.abs(p.x / T - x - .5) < 1.5 && Math.abs(p.y / T - y - .5) < 1.5);
        if (gene) { this.repousses.set(k, this.t + 60); continue; }
        this.repousses.delete(k); this.esp.coupes.delete(k); this.pour(m, { k: 'pousse', c: k });
      }
      this.menage();
    }
    // On ne garde que les cartes des joueurs présents et celles des villages
    menage() { if (this.pvObj.size > 4000) this.pvObj.clear(); const g = new Set([...this.joueurs.values()].map(p => p.m)); for (const v of this.villages.values()) if (!v.cite) g.add(v.m); for (const m of [...g]) if (V.sous(m)) g.add(V.jumelle(m)); this.esp.purger(g); }
    couper(cle, delai) { this.esp.coupes.add(cle); this.repousses.set(cle, this.t + delai); this.pvObj.delete(cle); this.pour(Math.floor(cle / 1e6), { k: 'coupe', c: cle }); }

    // ---- Un pas de simulation --------------------------------------------
    tic(dt) {
      this.t += dt;
      for (const p of this.joueurs.values()) {
        p.bud = Math.min(60, p.bud + V.VITESSE * (p.dons.includes('bottes') ? 1.4 : 1.25) * (p.drap.vogue ? 1.8 : p.selle ? V.allure(p) : p.eff && p.eff.vent > this.t ? V.VENT : 1) * (1 + (this.pouvoir(p).vitesse || 0) / 100) * dt); if (p.stele) this.veille(p); if (p.levT && p.levT < this.t) { p.levT = 0; if (p.lev) { p.lev = 0; p.sale = true; this.dire(p, 'Les leviers remontent. Il faut aller plus vite.'); } }
        if (!p.drap.manteau && !V.interieur(p.m) && this.esp.c(p.m, Math.floor(p.x / T), Math.floor(p.y / T)) === C.LAVE) this.blesser(p, 3, 0, 0);
        if (p.peche) { if (!p.mord && this.t > p.peche) { p.mord = this.t + 1.2; p.envoyer({ k: 'peche', e: 2 }); } else if (p.mord && this.t > p.mord) { p.peche = null; p.mord = 0; p.envoyer({ k: 'peche', e: 0, txt: 'Le poisson s’est échappé.' }); } }
      }
      if ((this.accApp += dt) > .7) { this.accApp = 0; this.apparitions(); }
      if ((this.accEco += dt) > 10) { this.accEco = 0; this.economie(); }
      for (const o of [...this.mobs.values()]) this.penser(o, dt);
      for (const f of [...this.tirs.values()]) {
        f.x += f.vx * dt; f.y += f.vy * dt; const tx = Math.floor(f.x / T), ty = Math.floor(f.y / T);
        let fini = f.fin < this.t;
        if (f.m === 1 && f.k === 'fleche' && this.esp.o(1, tx, ty) === O.OEIL) {
          fini = true;
          for (const p of this.joueurs.values()) if (p.m === 1 && !p.drap.oeil && dist(p, f) < 170) { p.drap.oeil = 1; p.sale = true; p.envoyer({ k: 'dlg', nom: 'L’Œil', txt: 'L’œil de pierre se ferme. Une grille s’ouvre à l’ouest.' }); }
        }
        if (this.esp.dur(f.m, tx, ty, null, true)) fini = true;
        if (f.k === 'fleche') { for (const o of this.mobs.values()) if (o.m === f.m && Math.hypot(o.x - f.x, o.y - 4 - f.y) < V.MONSTRES[o.k].r + 4) { { const de = this.joueurs.get(f.de), loin = de && dist(de, o) > 85; this.frapper(o, f.deg + (loin ? 1 : 0), f.vx / 200, f.vy / 200, de, 'arc', loin ? 1.5 : 1); } fini = true; break; } }
        else if (f.k === 'boule') { if ([...this.mobs.values()].some(o => o.m === f.m && Math.hypot(o.x - f.x, o.y - 4 - f.y) < V.MONSTRES[o.k].r + 5)) fini = true; if (fini) this.eclater(f); }
        else for (const p of this.joueurs.values()) if (p.m === f.m && Math.hypot(p.x - f.x, p.y - 4 - f.y) < 8) { const a = p.pv; this.blesser(p, f.deg, f.vx, f.vy); if (f.k === 'glacon' && p.pv < a) p.envoyer({ k: 'lent', t: 1.6 }); fini = true; break; }
        if (fini) this.tirs.delete(f.id);
      }
      // Tours de guet
      if (this.mobs.size) for (const b of this.esp.bats.values()) if (b.t === 'tour' && (b.cd || 0) < this.t) {
        const v = this.villages.get(b.v), fort = v && v.savoirs.includes('fortification'), x = (b.x + .5) * T, y = b.y * T - 8; let c = null, d = fort ? 130 : 95;
        for (const o of this.mobs.values()) if (o.m === b.m && !V.MONSTRES[o.k].fuit) { const e = Math.hypot(o.x - x, o.y - y); if (e < d) { d = e; c = o; } }
        if (c) { b.cd = this.t + 1.4; this.fxA(b.m, x, y, ['tir', c.x, c.y]); this.frapper(c, fort ? 3 : 2, 0, 0, null); }
      }
      this.ticSociete(dt); this.ticVivant(dt); this.diffuser();
    }
    diffuser() {
      const J = [...this.joueurs.values()], M = [...this.mobs.values()], F = [...this.tirs.values()], r = n => Math.round(n * 10) / 10;
      const lig = o => o.lig || (o.lig = [o.id, o.k, r(o.x), r(o.y), o.dir, o.st === 'erre' ? 0 : o.st === 'cherche' ? 1 : o.st === 'elan' || o.st === 'perce' || o.st === 'vise' || o.st === 'frappe' ? 2 : o.st === 'sonne' ? 4 : o.st === 'terre' ? 5 : o.st === 'saut' ? 6 : 3, r(o.pv / o.pvm)]);
      for (const p of J) {
        const vu = q => q.m === p.m && Math.abs(q.x - p.x) < VUE_X && Math.abs(q.y - p.y) < VUE_Y, e = [], qui = [];
        for (const q of J) if (q !== p && vu(q)) { e.push([q.id, 'j', r(q.x), r(q.y), q.dir, q.terre ? 2 : q.marche + (q.drap.vogue ? q.nav && q.nav.c === 'voilier' ? 8 : 6 : q.selle ? 3 : 0), r(q.pv / q.pvMax)]); if (!p.connus.has(q.id)) { p.connus.add(q.id); qui.push(this.carteVisite(q)); } }
        const niv = []; for (const o of M) if (vu(o)) { e.push(lig(o)); if (!p.connus.has(o.id)) { p.connus.add(o.id); niv.push(o.id, o.niv); } }
        for (const c of [...this.compas.values(), ...(this.gardes ? this.gardes.values() : []), ...(this.escorte ? this.escorte.values() : [])]) if (vu(c)) { e.push([c.id, 'c', r(c.x), r(c.y), c.dir, c.marche, 1]); if (!p.connus.has(c.id)) { p.connus.add(c.id); qui.push([c.id, c.nom, c.look, 1, 0, '', '']); } }
        for (const c of this.suiveurs()) if (vu(c)) e.push([c.id, c.k, r(c.x), r(c.y), c.dir, c.marche, 1]);
        for (const f of F) if (vu(f)) e.push([f.id, f.froid ? 'boulegivre' : f.k, r(f.x), r(f.y), r(f.a), 0, 1]);
        const s = { k: 's', t: r(this.t), e }; if (qui.length) s.qui = qui; if (niv.length) s.niv = niv;
        const fx = this.fx.filter(vu); if (fx.length) s.fx = fx.map(q => [r(q.x), r(q.y), ...q.o]);
        p.envoyer(s);
        if (p.sale) { p.sale = false; p.envoyer({ k: 'moi', nom: p.nom, look: p.look, pv: p.pv, pvMax: p.pvMax, res: p.res, obj: p.obj, eq: p.eq, exc: p.exc, met: p.met, drap: p.drap, lev: p.lev, quete: p.quete, village: p.village, honneur: p.honneur, faction: p.faction, terre: p.terre, sauve: p.sauve ? 1 : 0, comp: p.comp, av: p.av, mon: p.mon, selle: p.selle, ...this.moiPlus(p), enLigne: J.length }); }
        if (p.saleV) { p.saleV = false; const v = this.vil(p); p.envoyer({ k: 'monvil', v: v && { ...this.vPublic(v), stock: v.stock, savoirs: v.savoirs, humeur: Math.round(v.humeur), impot: v.impot, besoins: v.besoins, nb: this.nbBats(v), ...this.detail(p, v) } }); }
      }
      for (const o of M) o.lig = null; this.fx = [];
    }
  }

  const ACTIONS = {
    mv(p, m) {
      if (!fini(m.x) || !fini(m.y) || (m.m | 0) !== p.m) return;
      const d = Math.hypot(m.x - p.x, m.y - p.y);
      if (d > p.bud + 2 || !this.esp.libre(p.m, m.x, m.y, p.drap) && this.esp.libre(p.m, p.x, p.y, p.drap)) return this.replacer(p);
      p.bud -= d; p.x = m.x; p.y = m.y; if (d > .5) p.repos = this.t; if (d > 2) p.dort = 0; p.dir = [0, 1, 2, 3].includes(m.d) ? m.d : 1; p.marche = m.w ? 1 : 0;
      if (d > 3 && p.peche) { p.peche = null; p.mord = 0; p.envoyer({ k: 'peche', e: 0 }); }
      const tx = Math.floor(p.x / T), ty = Math.floor(p.y / T), o = this.esp.o(p.m, tx, ty);
      if (o === O.CRYPTE) { p.m = 1; p.x = (V.SALLES.entree.cx + .5) * T; p.y = (V.SALLES.entree.y + 7.5) * T; p.drap.crypte = 1; p.sale = true; this.replacer(p); this.quetes(p); }
      else if (o === O.ANTRE) return this.entrerDonjon(p, V.donjonEn(p.m, tx, ty));
      else if (o === O.SORTIE && !V.DONJONS[p.m] && p.m > 1000) return this.sortirPiece(p);
      else if (o === O.SORTIE && p.m > 1000) { const e = V.entree(p.m); p.m = e.m; p.x = (e.x + .5) * T; p.y = (e.y + 1.6) * T; this.replacer(p); }
      else if (o === O.SORTIE) { p.m = 0; p.x = 128.5 * T; p.y = 69.2 * T; this.replacer(p); }
      else if (o === O.PORTAIL) return this.porte(p, tx, ty);
      if (d && V.surf(p.m) && !V.sombre(p.m) && !p.bornes.includes(p.m)) { const [bx, by] = V.borne(p.m); if (Math.hypot(bx - tx, by - ty) < 4) { p.bornes.push(p.m); this.honorer(p, V.HONNEUR.borne); p.envoyer({ k: 'atlas', ...this.atlas(p) }); this.dire(p, 'La borne s’éveille. Tu pourras revenir ici depuis n’importe quelle autre borne.'); this.defi(p, 'borne'); } }
      const sur = this.esp.passage(p.m, tx, ty);
      if (sur && !p.surP) { const vers = V.jumelle(p.m), l = this.arrivee(p, vers, tx, ty) || [(tx + .5) * T, (ty + .5) * T]; p.m = vers; [p.x, p.y] = l; p.surP = this.esp.passage(vers, Math.floor(l[0] / T), Math.floor(l[1] / T)); this.replacer(p); if (V.sous(vers)) this.defi(p, 'sous'); } else p.surP = sur;
    },
    atk(p, m) {
      if (!fini(m.a) || p.cdA > this.t) return; this.fouiller(p, m.a);
      // Trois coups qui s'enchaînent ; le dernier balaie large
      p.combo = this.t < p.tCombo ? (p.combo + 1) % 3 : 0; p.tCombo = this.t + .85; const gros = p.combo === 2, rip = this.riposte(p), w = possede(V.CORPS, m.w) && p.eq[m.w] ? m.w : 'epee', K = V.CORPS[w], z = gros ? 1 : 0;
      p.cdA = this.t + K.t[z]; this.fxA(p.m, p.x, p.y, ['s', p.id, Math.round(m.a * 100) / 100, w === 'epee' ? gros ? 'gros' : 'epee' : w]);
      const d = Math.ceil((p.eq[w] + (p.exc[w] ? 1 : 0) + (alea() < p.met.epee / 100 ? 1 : 0)) * (gros ? 1.5 : 1) * K.d * rip) * (K.crit && alea() * 100 < K.crit ? 2 : 1); let touche = false;
      for (const o of [...this.mobs.values()]) if (o.m === p.m) {
        const e = Math.hypot(o.x - p.x, o.y - p.y); if (e > K.r[z] + V.MONSTRES[o.k].r) continue;
        let da = Math.abs(Math.atan2(o.y - p.y, o.x - p.x) - m.a) % TAU; if (da > Math.PI) da = TAU - da;
        if (da < K.a[z] || e < 9) { this.frapper(o, d, Math.cos(m.a), Math.sin(m.a), p, 'epee', rip > 1 ? Math.max(1.7, K.f[z]) : K.f[z]); touche = true; }
      }
      if (touche) this.pratiquer(p, 'epee');
      const x = Math.floor((p.x + Math.cos(m.a) * 15) / T), y = Math.floor((p.y - 2 + Math.sin(m.a) * 15) / T);
      if (this.esp.o(p.m, x, y) === O.POT) {
        this.couper(this.esp.cle(p.m, x, y), 90); this.fxA(p.m, (x + .5) * T, (y + .5) * T, ['d', 'pot']);
        const r = alea(); if (V.tireur(p) && (p.obj.fleche < 5 || r < .4)) this.gagner(p, 'fleche', 5); else if (r < .5) this.gagner(p, 'or', 1 + ent(3)); else if (p.pv < p.pvMax) { p.pv = Math.min(p.pvMax, p.pv + 2); p.sale = true; this.dire(p, 'Tu trouves un cœur.'); }
      }
    },
    use(p, m) {
      const x = m.x | 0, y = m.y | 0; if (p.cdU > this.t || Math.hypot((x + .5) * T - p.x, (y + .5) * T - p.y) > 2.3 * T) return;
      p.cdU = this.t + .34; const o = this.esp.o(p.m, x, y), cle = this.esp.cle(p.m, x, y), px = (x + .5) * T, py = (y + .5) * T;
      if (p.m === 1) {
        const salle = o === O.COFFRE_ARC ? 'arc' : o === O.COFFRE_CLE ? 'cle' : null; if (!salle || p.drap['c_' + salle]) return;
        if (this.points.some(q => q.m === 1 && q.salle === salle && this.mobs.has(q.mob))) return this.dire(p, 'Un sceau protège le coffre. Vaincs d’abord les monstres de la salle.');
        p.drap['c_' + salle] = 1; p.sale = true;
        if (salle === 'arc') { p.eq.arc = 1; p.obj.fleche += 20; p.envoyer({ k: 'dlg', nom: 'Coffre', txt: 'Un arc et 20 flèches ! Choisis-le avec le petit bouton, puis tire avec le bouton jaune. L’œil de la salle centrale semble t’observer…' }); }
        else { p.drap.cle = 1; p.envoyer({ k: 'dlg', nom: 'Coffre', txt: 'La clé du Gardien ! La grande porte au nord s’ouvrira pour toi. Prépare quelques potions.' }); }
        return;
      }
      if (o === O.COFFRE) return this.ouvrir(p, x, y); if (o === O.LEVIER) return this.levier(p, x, y);
      if (o === O.TABLETTE) return p.envoyer({ k: 'dlg', nom: 'Tablette gravée', txt: V.DONJONS[p.m].leviers.txt });
      if (o === O.FISSURE) { this.fxA(p.m, px, py, ['c', x, y]); if (!p.drap.marteau) return this.dire(p, 'La roche est fendue, mais ta pioche rebondit. Il faudrait un marteau de titan.'); this.fxA(p.m, px, py, ['q']); return this.couper(cle, 300); }
      if (o === O.BORNE) return p.envoyer({ k: 'panneau', p: 'univers' });
      if (o === O.LUEUR || o === O.MONUMENT) return this.toucher(p, V.lieu(p.m, x, y));
      if (o === O.TRESOR) return this.tresor(p, x, y);
      const c = this.esp.c(p.m, x, y);
      if (!o && this.esp.creusable(p.m, x, y)) {
        const reste = (this.pvObj.get(cle) ?? 4) - p.eq.pioche - (p.exc.pioche ? 1 : 0); this.fxA(p.m, px, py, ['c', x, y]);
        if (reste > 0) { this.pvObj.set(cle, reste); return; }
        this.pvObj.delete(cle); this.mettreSol(cle, V.sous(p.m) ? C.GROTTE : C.ROCHE); this.gagner(p, 'pierre', 1, px, py - 8); this.pratiquer(p, 'mineur'); return;
      }
      if (!o && (c === C.EAU || c === C.MER)) {
        if (this.esp.gel.has(p.m)) return this.dire(p, 'La glace est trop épaisse pour pêcher.'); if (!p.peche) { p.peche = this.t + (1.2 + alea() * 2.6) * (this.mouille(p.m) ? .55 : 1); p.mord = 0; p.envoyer({ k: 'peche', e: 1, x: px, y: py }); }
        else { const pris = p.mord > this.t; p.peche = null; p.mord = 0; p.envoyer({ k: 'peche', e: 0, txt: pris ? '' : 'Trop tôt !' }); if (pris) { this.gagner(p, 'vivres', (2 + (alea() < p.met.pecheur / 60 ? 2 : 0)) * (p.dons.includes('hamecon') ? 2 : 1), px, py); this.pratiquer(p, 'pecheur'); this.poisson(p); } }
        return;
      }
      const r = V.RECOLTE[o]; if (!r) return;
      const [res, met, pv, niv] = r; if (niv && p.eq.pioche < niv) return this.dire(p, 'Trop dur. Il te faut une pioche de fer.'); const outil = met === 'bucheron' ? 'hache' : met === 'mineur' ? 'pioche' : null, force = outil ? p.eq[outil] + (p.exc[outil] ? 1 : 0) + (o === O.ROCHER && p.drap.marteau ? 4 : 0) : 1;
      const reste = (this.pvObj.get(cle) ?? pv) - force; this.pvObj.set(cle, reste); this.fxA(p.m, px, py, ['c', x, y]);
      let n = 0; if (alea() < .45 + p.met[met] / 180) n++; if (reste <= 0) n += 2 + (alea() < p.met[met] / 100 ? 1 : 0) + (this.savoir(p, 'outils') ? 1 : 0) + (res === 'bois' && p.dons.includes('gant') ? 1 : 0);
      if (res === 'diamant') { n = reste <= 0 ? 1 : 0; if (n) this.defi(p, 'diamant'); }
      if (n) this.gagner(p, res, n + this.bonusRecolte(p, res), px, py - 8); this.pratiquer(p, met);
      if (reste <= 0) this.couper(cle, V.sous(p.m) ? 2400 : outil ? 240 : 150);
    },
    bloc(p, m) {
      const x = m.x | 0, y = m.y | 0, b = m.b | 0, d = V.BLOCS[b]; if (b && !d || p.cdU > this.t || Math.hypot((x + .5) * T - p.x, (y + .5) * T - p.y) > 2.6 * T) return;
      if (this.esp.refusBloc(b, p.m, x, y)) return; p.cdU = this.t + .1; const cle = this.esp.cle(p.m, x, y);
      if (!this.aDroit(p, x, y)) return this.dire(p, p.village && !this.droit(p, 'batir', true) ? 'Une Recrue ne peut pas encore bâtir ici.' : 'Ces terres appartiennent à un autre village.');
      if (!b) {
        const v = this.esp.bloc(p.m, x, y); if (!v) { const route = this.esp.sols.get(cle) === C.ROUTE; this.mettreSol(cle, this.esp.orig.get(cle)); p.res[route ? 'pierre' : 'bois']++; p.sale = true; return; }
        this.mettreBloc(cle, 0); if (v === 9) this.mettreBloc(this.esp.cle(V.jumelle(p.m), x, y), 0); for (const [r, n] of Object.entries(V.BLOCS[v].cout)) p.res[r] += n; p.sale = true; return;
      }
      if (d.dur || d.porte) for (const q of [...this.joueurs.values(), ...this.mobs.values()]) if (q.m === p.m && q.x > x * T - 5 && q.x < (x + 1) * T + 5 && q.y > y * T - 3 && q.y < (y + 1) * T + 4) return;
      if (!this.payer(p, d.cout)) return;
      if (V.surf(p.m)) { const g = this.raser(p.m, [[x, y]]); for (const r in g) if (r !== 'n') this.gagner(p, r, g[r]); }   // un arbre ou un rocher laisse la place
      if (d.sol) return this.mettreSol(cle, d.sol);
      this.mettreBloc(cle, b); if (d.dur) this.defi(p, 'mur'); if (b === 5) this.defi(p, 'torche');
      if (d.puits) {
        const z = V.jumelle(p.m);
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const k = this.esp.cle(z, x + i, y + j); if (this.esp.o(z, x + i, y + j) && this.esp.o(z, x + i, y + j) !== O.TROU) this.couper(k, 2400); const c = this.esp.c(z, x + i, y + j); if (c === C.ROC || c === C.LAVE) this.mettreSol(k, C.GROTTE); }
        this.mettreBloc(this.esp.cle(z, x, y), 9);
      }
    },
    dormir(p, m) {
      const x = m.x | 0, y = m.y | 0; if (this.esp.bloc(p.m, x, y) !== 8 || Math.hypot((x + .5) * T - p.x, (y + .5) * T - p.y) > 2.5 * T) return;
      p.lit = [p.m, x, y]; if (!this.estNuit()) return this.dire(p, 'Tu reviendras ici si tu tombes. On ne dort que la nuit.');
      p.dort = 1; const J = [...this.joueurs.values()], n = J.filter(q => q.dort).length;
      if (n < J.length) return this.annonce(p.nom + ' veut dormir (' + n + ' sur ' + J.length + ').');
      this.t += V.JOUR - this.t % V.JOUR + 5; for (const o of [...this.mobs.values()]) if (V.surf(o.m)) this.mobs.delete(o.id);
      for (const q of J) { q.dort = 0; q.pv = q.pvMax; q.sale = true; q.envoyer({ k: 'matin' }); this.defi(q, 'lit'); }
    },
    tir(p, m) {
      const z = m.w === 'arbalete' ? m.w : 'arc'; if (!fini(m.a) || !p.eq[z] || p.cdA > this.t) return;
      if (p.obj.fleche < 1) return this.dire(p, 'Plus de flèches. Fabriques-en dans le menu.');
      p.cdA = this.t + V.CADENCE[z]; p.obj.fleche--; p.sale = true; this.tirer(p.m, p.x, p.y - 5, m.a, z === 'arc' ? 210 : 270, (1 + p.eq[z] + (p.exc[z] ? 1 : 0) + (alea() < p.met.arc / 100 ? 1 : 0)) * (z === 'arc' ? 1 : 2) * this.riposte(p), p.id, 'fleche', .9); this.pratiquer(p, 'arc');
    },
    esquive(p, m) {
      if (!fini(m.a) || p.cdE > this.t || p.pv <= 0) return; p.cdE = this.t + .7; p.esq = this.t + .32; p.inv = Math.max(p.inv, this.t + .32); p.bud = Math.min(130, p.bud + 60); p.dort = 0; this.fxA(p.m, p.x, p.y, ['r', p.id, Math.round(m.a * 100) / 100]);
    },
    sort(p, m) {
      const z = m.w === 'sceptre' ? m.w : 'baton'; if (!fini(m.a) || !p.eq[z] || p.cdA > this.t) return; p.cdA = this.t + V.CADENCE[z]; this.fxA(p.m, p.x, p.y, ['s', p.id, Math.round(m.a * 100) / 100, z]);
      this.tirer(p.m, p.x, p.y - 6, m.a, 150, ((z === 'baton' ? 1 : 0) + p.eq[z] + (p.exc[z] ? 1 : 0) + (alea() < p.met.magie / 100 ? 1 : 0)) * this.riposte(p), p.id, 'boule', .95, z === 'sceptre'); this.pratiquer(p, 'magie');
    },
    lueur(p) {
      if (!p.eq.lanterne || p.cdA > this.t) return; const w = this.pouvoir(p, 'lanterne'), r = Math.round(V.CERCLE[p.eq.lanterne] * (1 + (w.ample || 0) / 100)); p.cdA = this.t + V.CADENCE.lanterne; this.fxA(p.m, p.x, p.y, ['l', p.id, r]); const d = (p.eq.lanterne + (p.exc.lanterne ? 1 : 0)) * this.riposte(p); let n = 0;
      for (const o of [...this.mobs.values()]) if (o.m === p.m && !V.MONSTRES[o.k].fuit && dist(o, p) < r + V.MONSTRES[o.k].r) { n++; o.lent = this.t + 1.6; const L = dist(o, p) || 1; this.frapper(o, d, (o.x - p.x) / L, (o.y - p.y) / L, p, 'lanterne', .5); }
      if (p.soinL < this.t) { let s = 0; for (const q of this.joueurs.values()) if (q.m === p.m && q.pv > 0 && q.pv < q.pvMax && dist(q, p) < r + 8 && (q !== p || n)) { q.pv = Math.min(q.pvMax, q.pv + (q === p ? 1 : 1 + p.eq.lanterne) + (w.soin || 0)); q.sale = true; this.fxA(q.m, q.x, q.y, ['soin', q.id]); s++; } if (s) p.soinL = this.t + 3 - (w.hate || 0); }
      if (n) this.pratiquer(p, 'lumiere');
    },
    manger(p, m) {
      const soin = { potion: 99, repas: 6 }; if (!possede(soin, m.o) || p.obj[m.o] < 1) return;
      if (p.pv >= p.pvMax) return this.dire(p, 'Tu es déjà en pleine forme.');
      p.obj[m.o]--; p.pv = Math.min(p.pvMax, p.pv + soin[m.o]); p.sale = true; this.fxA(p.m, p.x, p.y, ['soin', p.id]);
    },
    faire(p, m) {
      if (!possede(V.RECETTES, m.r)) return; const r = V.RECETTES[m.r];
      if (r.forge && !this.batProche(p, 'forge')) return this.dire(p, 'Approche-toi d’une forge.');
      if (r.four && !this.batProche(p, 'forge') && !this.blocProche(p, 7)) return this.dire(p, 'Il te faut un fourneau ou une forge à côté.');
      if (r.etabli && !this.batProche(p, 'forge') && !this.blocProche(p, 6)) return this.dire(p, 'Il te faut un établi ou une forge à côté.');
      if (r.besoin && !(r.besoin === 'tir' ? V.tireur(p) : p.eq[r.besoin])) return this.dire(p, r.desc);
      if (r.savoir && !this.savoir(p, r.savoir)) return this.dire(p, 'Ton village doit d’abord étudier : ' + V.SAVOIRS[r.savoir].nom + '.');
      if (r.equip && p.eq[r.equip] >= r.niv) return this.dire(p, 'Tu as déjà aussi bien.');
      const cout = m.r === 'potion' && this.savoir(p, 'herboristerie') ? { herbe: 2 } : r.cout; let fois = r.equip ? 1 : Math.min(10, Math.max(1, m.n | 0));
      while (fois > 1 && Object.entries(cout).some(([k, n]) => p.res[k] < n * fois)) fois--;   // autant que possible, sans dépasser ce qui est demandé
      if (!this.payer(p, Object.fromEntries(Object.entries(cout).map(([k, n]) => [k, n * fois])))) return;
      for (let i = 0; i < fois; i++) this.pratiquer(p, 'artisan');
      if (r.equip) { p.eq[r.equip] = r.niv; p.exc[r.equip] = alea() < .05 + p.met.artisan / 200 ? 1 : 0; this.dire(p, r.nom + (p.exc[r.equip] ? ' : une pièce exceptionnelle !' : ' : c’est fabriqué.')); this.quetes(p); }
      else this.gagner(p, r.objet || r.res, r.n * fois);
    },
    fonder(p, m) {
      const x = m.x | 0, y = m.y | 0, nom = propre(m.nom, 18) || 'Le hameau de ' + p.nom;
      if (p.village) return this.dire(p, 'Tu as déjà un village.'); if (!V.surf(p.m)) return this.dire(p, 'Un village se fonde à l’air libre.');
      for (const v of this.villages.values()) if (v.m === p.m && Math.hypot(v.x - x, v.y - y) < (v.cite ? 30 : 32)) return this.dire(p, 'Trop près de ' + v.nom + '. Éloigne-toi encore.');
      if (!poser.call(this, p, 'foyer', x, y, () => { const v = { id: this.nid++, nom, m: p.m, x, y, age: 1, stock: zero(V.RES), pop: 2, postes: {}, savoirs: [], membres: [p.cle], ouvert: false, humeur: 65, impot: 1 }; this.reglerVillage(v); v.grades[p.cle] = 4; this.bilan(v); this.villages.set(v.id, v); p.village = v.id; return v; })) return;
      const v = this.vil(p); this.vMaj(v); p.sale = true; this.redire(p); this.annonce(p.nom + ' fonde ' + v.nom + '.'); this.quetes(p);
    },
    batir(p, m) {
      const v = this.vil(p), x = m.x | 0, y = m.y | 0; if (!v) return this.dire(p, 'Fonde d’abord ton village.'); if (!this.droit(p, 'batir')) return; if (p.m !== v.m) return this.dire(p, 'Ton village est sur une autre carte.');
      if (!possede(V.BATIMENTS, m.t) || m.t === 'foyer') return; const d = V.BATIMENTS[m.t];
      if (d.age > v.age) return this.dire(p, 'Il faut atteindre : ' + V.AGES[d.age].nom + '.');
      if (Math.hypot(x + d.l / 2 - v.x - 1.5, y + d.h / 2 - v.y - 1.5) > 13) return this.dire(p, 'Trop loin du Foyer.');
      if (poser.call(this, p, m.t, x, y, () => v)) { const n = this.compter(v, m.t); if (n > (v.hb[m.t] || 0)) { v.hb[m.t] = n; this.honorer(p, V.HONNEUR.batir); } this.vMaj(v); this.quetes(p); if (m.t === 'chateau') this.annonce(v.nom + ' a bâti son château !'); }
    },
    demolir(p, m) {
      const b = this.esp.bats.get(m.id), v = this.vil(p); if (!b || !v || b.v !== v.id || b.t === 'foyer') return;
      if (b.par !== p.cle && !this.droit(p, 'gerer')) return;
      if (b.t === 'maison' && v.pop > this.logis(v) - 2 * (b.n || 1)) return this.dire(p, 'Cette maison est habitée.');
      this.esp.oter(b); this.pour(b.m, { k: 'bat-', id: b.id }); for (const [r, n] of Object.entries(V.BATIMENTS[b.t].cout)) p.res[r] += Math.floor(n / 2); p.sale = true;
      const poste = V.BATIMENTS[b.t].poste; if (poste) v.postes[poste] = Math.min(v.postes[poste] || 0, 2 * this.compter(v, b.t)); this.vMaj(v);
    },
    poste(p, m) {
      const v = this.vil(p); if (!v || !possede(V.POSTES, m.p) || !this.droit(p, 'gerer')) return; const n = v.postes[m.p] || 0, t = Object.keys(V.BATIMENTS).find(b => V.BATIMENTS[b].poste === m.p);
      const libres = v.pop - Object.values(v.postes).reduce((a, b) => a + b, 0);
      if (m.d > 0) { if (libres < 1) return this.dire(p, 'Aucun villageois libre.'); if (n >= 2 * this.compter(v, t)) return this.dire(p, 'Il faut bâtir : ' + V.BATIMENTS[t].nom + '.'); v.postes[m.p] = n + 1; } else if (n > 0) v.postes[m.p] = n - 1;
      this.vMaj(v); for (const q of this.joueurs.values()) if (q.village === v.id) this.quetes(q);
    },
    accueillir(p) {
      const v = this.vil(p); if (!v || !this.droit(p, 'gerer')) return; if (v.pop >= this.logis(v)) return this.dire(p, 'Bâtis une maison pour loger plus de monde.');
      if (this.payer(p, { vivres: 10 }, true)) { v.pop++; this.vMaj(v); }
    },
    impot(p, m) { const v = this.vil(p), n = m.n | 0; if (!v || n < 0 || n > 3 || !this.droit(p, 'gerer')) return; v.impot = n; this.bilan(v); this.vSale(v); },
    age(p) {
      const v = this.vil(p), a = v && V.AGES[v.age + 1]; if (!a || !this.droit(p, 'gerer')) return;
      if (a.batiments && [...this.esp.bats.values()].filter(b => b.v === v.id).length - 1 < a.batiments) return this.dire(p, 'Il faut ' + a.batiments + ' bâtiments autour du Foyer.');
      if (a.relique && !p.drap.relique) return this.dire(p, 'Il te faut la Relique, au fond de la crypte.');
      if (!this.payer(p, a.cout, true)) return; v.age++; this.vMaj(v); this.annonce(v.nom + ' entre dans l’' + a.nom[0].toLowerCase() + a.nom.slice(1) + ' !');
      for (const q of this.joueurs.values()) if (q.village === v.id) { q.envoyer({ k: 'age', a: v.age }); this.honorer(q, V.HONNEUR.age); this.quetes(q); }
    },
    etudier(p, m) { const v = this.vil(p); if (!v || !possede(V.SAVOIRS, m.s) || v.savoirs.includes(m.s) || !this.droit(p, 'gerer')) return; if (this.payer(p, { savoir: V.SAVOIRS[m.s].cout }, true)) { v.savoirs.push(m.s); this.vMaj(v); this.dire(p, V.SAVOIRS[m.s].nom + ' : c’est acquis.'); } },
    deposer(p) {
      const v = this.vil(p); if (!v) return; const b = this.batProche(p, 'foyer', 7); if (!b || b.v !== v.id) return this.dire(p, 'Approche-toi du Foyer.');
      const max = V.AGES[v.age].plafond; for (const r in p.res) { const n = Math.max(0, Math.min(Math.floor(p.res[r]), Math.floor(max - v.stock[r]))); p.res[r] -= n; v.stock[r] += n; if (n) this.noter(v, p.nom, 'mis', r, n); } p.sale = true; this.vSale(v); this.dire(p, 'Tout est au Foyer.');
    },
    troc(p, m) {
      const t = V.TROCS[m.i | 0]; if (!t) return; if (!this.batProche(p, 'marche', 6)) return this.dire(p, 'Approche-toi d’un marché.');
      const vend = t[1][0] === 'or', cle = p.m + ':' + t[0][0], cran = vend ? this.cran(this.ventes.get(cle)) : 0, n = vend ? V.vente(t[1][1], cran) : t[1][1];
      if (!this.payer(p, { [t[0][0]]: t[0][1] })) return; this.gagner(p, t[1][0], n + (p.faction === 'ambre' ? Math.max(1, Math.round(n * .1)) : 0));
      if (vend) { this.ventes.set(cle, [Math.min(12, cran + 1), this.t]); ACTIONS.cours.call(this, p); }
    },
    // Les prix du marché de cette carte : combien de crans chaque ressource a perdus
    cours(p) { const c = {}; for (const [[r], [q]] of V.TROCS) if (q === 'or') { const n = this.cran(this.ventes.get(p.m + ':' + r)); if (n > 0) c[r] = Math.round(n * 100) / 100; } p.envoyer({ k: 'cours', c }); },
    voyager(p, m) {
      const c = m.c | 0; if (!V.surf(p.m) || V.sombre(p.m) || !V.carteValable(c) || !p.bornes.includes(c) || c === p.m) return; const [x, y] = V.borne(p.m);
      if (Math.hypot((x + .5) * T - p.x, (y + .5) * T - p.y) > 4.5 * T) return this.dire(p, 'Approche-toi d’une borne pour voyager.');
      const [a, b] = V.borne(c); this.poserEn(p, c, a, b + 1);
    },
    parler(p, m) {
      const n = V.PNJ.find(q => q.id === m.id); if (!n || p.m !== n.m || Math.hypot(n.x * T - p.x, n.y * T - p.y) > 3 * T) return; let txt;
      if (n.id === 'tableau') return ACTIONS.avVoir.call(this, p); { const c = p.av && p.av.cours; if (c && c.t === 'lettre' && c.pnj === n.id) { this.finirAventure(p); return p.envoyer({ k: 'dlg', nom: n.nom, txt: 'Une lettre, pour moi ? Donne vite… Oh. Merci d’avoir fait tout ce chemin. Tiens, pour ta peine.' }); } }
      if (n.faction) return this.emissaire(p, n); if (n.m) return this.recit(p, n);
      if (n.id === 'maelle') {
        if (V.eclats(p.hist) >= V.NB_ECLATS && !p.drap.aube) { p.drap.aube = 1; p.pvMax += 4; p.pv = p.pvMax; p.sale = true; return p.envoyer({ k: 'dlg', nom: n.nom, txt: 'Les dix éclats de l’Aube… Je croyais que c’était un conte. Regarde, ils se réchauffent dans ta main. Tu gagnes deux cœurs. Et si les vieux récits disent vrai, d’autres portes que celles des cartes vont bientôt s’ouvrir.' }); }
        if (!p.drap.maelle) { p.drap.maelle = 1; p.sale = true; txt = 'Bienvenue à Valombre ! Le royaume est vaste et presque vide. Coupe du bois, casse des rochers, pose tes propres murs avec le bouton Blocs. Un puits de mine s’ouvre à l’ouest de la cité. Puis va fonder ton village où tu veux, loin de nos murs. D’autres voyageurs font pareil : aidez-vous.'; }
        else txt = ['', 'Les arbres et les rochers sont juste derrière la place. Mets-toi en face et garde le bouton rouge appuyé.', 'Éloigne-toi d’au moins trente pas, trouve un terrain plat, puis ouvre Menu, Village, Bâtir et choisis le Foyer.', 'Il faut un toit pour chaque villageois. Bâtis une maison.', 'Bâtis un camp, une ferme ou une carrière, puis confie-les à tes villageois dans Menu, Village.', 'Réunis du bois, de la pierre et des vivres. Ton village est prêt à grandir.', 'Il y a une forge ici, à l’ouest de la place. Le minerai se trouve dans la roche, au nord.', 'Suis le chemin du nord jusqu’à la falaise. La crypte s’y trouve. Emporte des repas.', 'On dit que le Gardien ne craint l’épée qu’après avoir heurté un mur.', 'La Relique ! Avec elle, ton village peut entrer dans l’âge des Châteaux.', 'Il ne te manque plus qu’un château.', 'Quel chemin parcouru ! Merci, ' + p.nom + '.'][p.quete] || 'Bonne route.';
        const r = p.quete > 1 && Object.entries(V.RECITS).filter(([k, q]) => !q.loin && p.hist[k] === undefined).sort((a, b) => V.niveau(a[1].m) - V.niveau(b[1].m)); if (r && r.length) { const q = r[ent(Math.min(4, r.length))][1], [a, b] = V.region(q.m); txt += ' Au fait, on demande de l’aide à ' + V.hameau(q.m).nom + ', ' + ({ 1: 'à l’est', '-1': 'à l’ouest', 2: 'loin à l’est', '-2': 'loin à l’ouest' }[a] || '') + (a && b ? ' et ' : '') + ({ 1: 'au sud', '-1': 'au nord' }[b] || '') + ', au-delà des portes.'; }
        if (p.quete > 1 && !r.length) { const d = Object.entries(V.DONJONS).find(([k]) => !p.drap['b' + k]); if (d) txt += ' On murmure aussi qu’un gardien dort sous ' + V.nomCarte(d[1].m) + '. Ouvre ton Journal, je t’ai marqué la route.'; }
        this.quetes(p);
      } else if (n.id === 'osric') { if (!p.drap.osric) { p.drap.osric = 1; p.pvMax += 2; p.pv = p.pvMax; p.sale = true; txt = 'Personne ne vient jamais jusqu’ici ! Bois cette infusion, elle rend le cœur solide. (Tu gagnes un cœur.)'; } else txt = 'Les herbes poussent dans les marais. Trois herbes font une bonne potion.'; }
      else { ACTIONS.cours.call(this, p); p.envoyer({ k: 'panneau', p: 'troc' }); return; }
      p.envoyer({ k: 'dlg', nom: n.nom, txt });
    },
  };
  function poser(p, t, x, y, village) {
    const d = V.BATIMENTS[t], non = this.esp.refus(p.m, t, x, y); if (non) { this.dire(p, non); return false; }
    if (Math.hypot((x + d.l / 2) * T - p.x, (y + d.h / 2) * T - p.y) > 7 * T) { this.dire(p, 'Trop loin.'); return false; }
    for (const q of this.joueurs.values()) if (q.m === p.m && q.x > x * T - 6 && q.x < (x + d.l) * T + 6 && q.y > y * T - 5 && q.y < (y + d.h) * T + 6) { this.dire(p, 'Quelqu’un se tient là.'); return false; }
    if (!this.payer(p, d.cout, true)) return false;
    const sol = []; for (let b = 0; b < d.h; b++) for (let a = 0; a < d.l; a++) sol.push([x + a, y + b]);
    const g = this.raser(p.m, sol); for (const r in g) if (r !== 'n') this.gagner(p, r, g[r]);
    const b = { id: this.nid++, t, m: p.m, x, y, v: village().id, par: p.cle }; this.esp.poser(b); this.pour(b.m, { k: 'bat+', b: this.bPublic(b) }); return true;
  }
  Object.assign(Monde.prototype, {
    // Après une esquive au bon moment, le coup suivant frappe deux fois plus fort
    riposte(p) { if (p.rip < this.t) return 1; p.rip = 0; return 2; },
    eclater(f) {
      const p = this.joueurs.get(f.de), r = f.froid ? V.ECLAT_FROID[p ? p.eq.sceptre : 1] : V.ECLAT[p ? p.eq.baton : 1] * (p ? 1 + (this.pouvoir(p, 'baton').ample || 0) / 100 : 1); this.fxA(f.m, f.x, f.y + 4, ['x', r, f.froid ? 1 : 0]);
      for (const o of [...this.mobs.values()]) if (o.m === f.m) { const L = Math.hypot(o.x - f.x, o.y - 4 - f.y) || 1; if (L < r + V.MONSTRES[o.k].r) { if (f.froid) o.lent = Math.max(o.lent || 0, this.t + (V.MONSTRES[o.k].chef ? 1 : 3)); this.froid = f.froid; this.frapper(o, f.deg, (o.x - f.x) / L, (o.y - 4 - f.y) / L, p, 'baton'); this.froid = false; } }
    },
  });
  // ---- Donjons, décrits dans donjons.js ----
  const AUTOUR = (n, z) => Array.from({ length: n }, (_, i) => (i + z) / n * TAU);
  Object.assign(Monde.prototype, {
    entrerDonjon(p, m) {
      const e = m && V.salles(m).entree; if (!e) return; p.m = m; p.x = (e.cx + .5) * T; p.y = (e.y + 7.5) * T; p.lev = V.DONJONS[m].depart; p.levT = 0; p.levN = []; p.drap['v' + m] = 1; p.sale = true; this.replacer(p);
    },
    ouvrir(p, x, y) {
      const c = V.coffre(p.m, x, y); if (!c || p.drap['c' + c.id]) return; const dit = txt => p.envoyer({ k: 'dlg', nom: 'Coffre', txt });
      if (c.salle && this.points.some(q => q.m === p.m && q.salle === c.salle && this.mobs.has(q.mob))) return this.dire(p, 'Un sceau protège le coffre. Vaincs d’abord les monstres de la salle.');
      p.drap['c' + c.id] = 1; p.sale = true; this.fxA(p.m, p.x, p.y, ['soin', p.id]);
      if (c.t === 'objet') { const o = V.DONJONS[p.m].objet; p.drap[o] = 1; p.envoyer({ k: 'fini' }); dit(V.OUTILS[o][0] + ' ! ' + V.OUTILS[o][2]); }
      else if (c.t === 'cle') { p.drap['k' + p.m] = 1; dit('La clé du Gardien ! La grande porte de la salle centrale s’ouvrira pour toi. Prépare quelques potions.'); }
      else if (c.t === 'cache' && c.id.endsWith('1')) { p.pvMax += 2; p.pv = p.pvMax; dit('Un cœur de plus ! Quelqu’un l’avait mis à l’abri, en attendant une personne assez équipée pour venir.'); this.defi(p, 'cache'); }
      else { p.res.or += 80; p.res.diamant += 3; p.obj.potion += 2; dit('80 pièces d’or, 3 diamants et 2 potions !'); if (c.t === 'cache') this.defi(p, 'cache'); }
    },
    levier(p, x, y) {
      const d = V.DONJONS[p.m], n = V.leviers(p.m).findIndex(q => q[0] === x && q[1] === y), l = d.leviers; if (n < 0 || p.drap['g' + p.m]) return; this.fxA(p.m, (x + .5) * T, (y + .5) * T, ['c', x, y]); p.sale = true;
      if (l.t === 'bascule') { for (const i of [n - 1, n, n + 1]) if (i >= 0 && i < 4) p.lev ^= 1 << i; }
      else if (p.lev & 1 << n) return;
      else if (l.t === 'course') { if (!p.lev) p.levT = this.t + l.s; p.lev |= 1 << n; }
      else { if (l.bon[p.levN.length] !== n) { p.levN = []; p.lev = 0; return this.dire(p, 'Les leviers remontent. Ce n’est pas le bon ordre.'); } p.levN.push(n); p.lev |= 1 << n; }
      if (p.lev === 15) { p.levT = 0; p.drap['g' + p.m] = 1; this.fxA(p.m, p.x, p.y, ['q']); this.dire(p, 'Une grille s’ouvre au nord.'); }
    },
    chefVaincu(mob) {
      const m = mob.m, [nom, txt] = V.CHEFS[mob.k]; this.boss[m] = this.t + 180; for (const o of [...this.mobs.values()]) if (o.m === m && o.sbire) this.mobs.delete(o.id);
      for (const q of this.joueurs.values()) if (q.m === m && dist(q, mob) < 220 && !q.drap['b' + m]) {
        this.honorer(q, V.HONNEUR.gardien); q.drap['b' + m] = 1; q.pvMax += 2; q.pv = q.pvMax; q.res.or += 50; q.res.diamant += 2; q.sale = true; this.defi(q, 'chef'); const n = Object.keys(V.DONJONS).filter(k => q.drap['b' + k]).length; if (n === 3) this.defi(q, 'trois');
        q.envoyer({ k: 'fini', n: nom }); q.envoyer({ k: 'dlg', nom, txt: txt + ' Tu gagnes un cœur, 50 pièces d’or et 2 diamants. Une lumière s’ouvre au nord de la salle.' + (n === 3 ? ' Les trois gardiens sont tombés : ton nom fera le tour des feux de camp.' : '') });
      }
    },
    // Frappe tout autour de o
    heurt(o, r, deg) { for (const p of this.joueurs.values()) if (p.m === o.m && dist(p, o) < r) this.blesser(p, deg, p.x - o.x, p.y - o.y); },
    onde(o, r, deg) { this.fxA(o.m, o.x, o.y, ['q']); for (const p of this.joueurs.values()) if (p.m === o.m && dist(p, o) < r) this.blesser(p, deg, p.x - o.x, p.y - o.y); },
    gardien(o, s, dt, c, vers, aller) {
      const g = V.salles(o.m).gardien, gx = (g.cx + .5) * T, gy = (g.cy + .5) * T, rage = o.pv < o.pvm / 2, passe = (st, t) => { o.st = st; o.st_t = t; };
      if (!c || Math.abs(c.x - gx) > 6 * T || Math.abs(c.y - gy) > 5 * T) { o.pv = Math.min(o.pvm, o.pv + dt * 2); passe('erre', 1); if (Math.hypot(gx - o.x, gy - 2 * T - o.y) > 4) aller(Math.atan2(gy - 2 * T - o.y, gx - o.x), 40); return; }
      if (o.st === 'sonne') { if (o.st_t <= 0) { o.coups = 0; passe('cherche', 1); } return; }
      const salve = (n, e, v, k) => { for (let i = 0; i < n; i++) this.tirer(o.m, o.x, o.y - 5, vers + (i - (n - 1) / 2) * e, v, 1 + o.plus, 0, k, 2.2); };
      if (o.k === 'ronceroi') {   // tire des épines, s'enfonce, puis surgit sous les pieds
        if (o.st === 'vise') { if (o.st_t <= 0) { salve(rage ? 5 : 3, .32, 105, 'epine'); o.coups = (o.coups || 0) + 1; passe('cherche', .7); } }
        else if (o.st === 'terre') { if (Math.hypot(c.x - o.x, c.y - o.y) > 5) aller(vers, s.v); if (o.st_t <= 0) { passe('perce', .6); this.zone(o.m, o.x, o.y, 30, .6); } }
        else if (o.st === 'perce') { if (o.st_t <= 0) { this.onde(o, 30, s.deg + o.plus); passe('sonne', 2.4); } }
        else if (o.st_t <= 0) (o.coups || 0) >= 2 ? passe('terre', 1.6) : passe('vise', .6);
      } else if (o.k === 'murene') {   // tourne dans le bassin, crache, puis se jette sur la rive
        if (o.st === 'charge') { if (!aller(o.ca, 200) || o.st_t <= 0) { this.fxA(o.m, o.x, o.y, ['q']); passe('sonne', 2.3); } }
        else if (o.st === 'vise') { if (o.st_t <= 0) { o.coups = (o.coups || 0) + 1; if (o.coups > 2) { o.ca = vers; passe('charge', .8); } else { salve(rage ? 7 : 5, .3, 88, 'goutte'); passe('cherche', 1.1); } } }
        else { o.tour = (o.tour || 0) + dt * (rage ? 2.4 : 1.7); const x = gx + Math.cos(o.tour) * 2.2 * T, y = gy + Math.sin(o.tour) * 1.1 * T; if (Math.hypot(x - o.x, y - o.y) > 3) aller(Math.atan2(y - o.y, x - o.x), s.v); if (o.st_t <= 0) passe('vise', .6); }
      } else {   // bondit sur sa proie ; la terre tremble et les pierres volent
        if (o.st === 'saut') { const n = Math.hypot(o.bx - o.x, o.by - o.y); if (n > 3) aller(Math.atan2(o.by - o.y, o.bx - o.x), Math.min(n / Math.max(dt, o.st_t), 260)); if (o.st_t <= 0) {
          this.onde(o, 34, s.deg + o.plus); for (const a of AUTOUR(rage ? 12 : 8, alea())) this.tirer(o.m, o.x, o.y - 4, a, 80, 1 + o.plus, 0, 'caillou', 2.2);
          if (rage && [...this.mobs.values()].filter(q => q.m === o.m && q.sbire).length < 2) this.naitre('chauve', o.m, o.x, o.y - 14, { sbire: true }); o.coups = (o.coups || 0) + 1; o.coups >= 2 ? passe('sonne', 2.4) : passe('cherche', .8); } }
        else if (o.st === 'vise') { if (o.st_t <= 0) { o.bx = c.x; o.by = c.y; passe('saut', .7); this.zone(o.m, c.x, c.y, 34, .7); } }
        else { aller(vers, s.v); if (o.st_t <= 0) passe('vise', .7); }
      }
    },
  });
  // ---- Histoires et secrets, décrits dans recits.js ----
  Object.assign(Monde.prototype, {
    recit(p, n) {
      const dire = (txt, plus) => p.envoyer({ k: 'dlg', nom: n.nom, txt, ...plus });
      for (const id in V.RECITS) {
        const e = V.etape(p.hist, id); if (!e || e.pnj !== n.id) continue;
        if (e.t === 'parler') return this.avancerRecit(p, id, n.nom);
        if (e.t === 'choix') return dire(e.q, { choix: e.r, rep: id });
        if (e.t === 'donner') { if (!this.peut(p, e.cout)) return dire(e.attente); this.payer(p, e.cout); return this.avancerRecit(p, id, n.nom); }
      }
      for (const id in V.RECITS) if (V.RECITS[id].de === n.id && p.hist[id] === undefined) { p.hist[id] = 0; this.maj(p, id); return dire(V.RECITS[id].intro); }
      const fini = Object.keys(V.RECITS).some(id => p.hist[id] < 0 && V.RECITS[id].m === n.m), en = Object.keys(V.RECITS).find(id => V.RECITS[id].de === n.id && V.etape(p.hist, id));
      dire(fini ? n.fin : en ? V.etape(p.hist, en).but + '. Je compte sur toi.' : n.bla);
    },
    maj(p, suivi) { p.sale = true; p.envoyer({ k: 'atlas', ...this.atlas(p), suivi }); },
    // L'étape en cours est réussie : on dit la suite, et la dernière donne un éclat
    avancerRecit(p, id, nom) {
      const r = V.RECITS[id], e = V.etape(p.hist, id); delete p.cpt[id]; let txt = e.dit; const n = p.hist[id] + 1;
      if (n < r.etapes.length) p.hist[id] = n;
      else {
        if (r.loin) return this.finConte(p, id, r, txt, nom); p.hist[id] = -1; this.honorer(p, V.HONNEUR.recit); for (const [k, q] of Object.entries(r.gain)) if (V.RES[k]) p.res[k] += q; else p.obj[k] += q; const c = V.eclats(p.hist);
        txt += ' (Tu reçois un éclat de l’Aube, ' + c + ' sur ' + V.NB_ECLATS + (c === V.NB_ECLATS ? '. Va voir Maëlle, à la cité !)' : ', et ' + Object.entries(r.gain).map(([k, q]) => q + ' ' + (V.RES[k] || V.OBJETS[k]).toLowerCase()).join(', ') + '.)'); p.envoyer({ k: 'fini', r: id }); this.quetes(p);
      }
      this.maj(p, n < r.etapes.length ? id : null); p.envoyer({ k: 'dlg', nom: nom || r.nom, txt });
    },
    finConte(p, id, r, txt, nom) {
      p.hist[id] = -1; this.honorer(p, V.HONNEUR.conte); for (const [k, q] of Object.entries(r.gain)) p.res[k] += q; p.envoyer({ k: 'fini', n: r.nom, d: 'Une histoire de plus' }); const s = V.rumeurs(p.hist, r.m, 1)[0], n = Object.keys(p.hist).filter(k => p.hist[k] < 0 && !V.aEclat(k)).length;
      if (s) txt += ' Au fait, on raconte de drôles de choses à ' + V.hameau(V.RECITS[s].m).nom + '. C’est dans ton Journal.'; this.maj(p, null); p.envoyer({ k: 'dlg', nom: nom || r.nom, txt: txt + ' (Tu reçois ' + r.gain.or + ' or, ' + r.gain.diamant + ' diamant' + (r.gain.diamant > 1 ? 's' : '') + ' et un objet rare.)' }); this.trouver(p, V.forger(r.m, 0, 2)); this.defi(p, 'conte'); if (n >= 12) this.defi(p, 'conteur'); this.quetes(p);
    },
    // Une pierre de mémoire : un morceau de la grande histoire
    lirePage(p, l) {
      const n = +l.id.slice(4), neuve = !p.trouv.includes(l.id); if (neuve) { p.trouv.push(l.id); this.honorer(p, V.HONNEUR.page); p.res.savoir += 5; this.fxA(p.m, p.x, p.y, ['soin', p.id]); this.maj(p); } const c = V.pagesLues(p.trouv).length;
      p.envoyer({ k: 'dlg', nom: 'Pierre de mémoire, ' + (n + 1) + ' sur ' + V.CHRONIQUE.length, txt: '« ' + V.CHRONIQUE[n].replace(/«\u202f?\s?/g, '“').replace(/\s?»/g, '”') + ' »' + (neuve ? ' (Pierres trouvées : ' + c + ')' : '') }); if (!neuve) return;
      if (c === 8 || c === 16) { this.trouver(p, V.forger(p.m, 0, 3)); this.dire(p, c + ' pierres lues : la mémoire te confie un objet.'); } if (c === V.CHRONIQUE.length) { p.pvMax += 2; p.pv = p.pvMax; this.trouver(p, V.forger(p.m, 0, 4)); this.defi(p, 'chronique'); this.dire(p, 'Toute l’histoire est à toi. Tu gagnes un cœur.'); } this.defi(p, 'pierre');
    },
    choisir(p, m) {
      const id = possede(V.RECITS, m.r) ? m.r : null, e = id && V.etape(p.hist, id); if (!e || e.t !== 'choix') return; const n = V.PNJ.find(q => q.id === e.pnj);
      if (p.m !== n.m || Math.hypot(n.x * T - p.x, n.y * T - p.y) > 4 * T) return; if ((m.n | 0) === e.bon) this.avancerRecit(p, id, n.nom); else p.envoyer({ k: 'dlg', nom: n.nom, txt: e.non });
    },
    chasse(p, mob) {
      const m = V.surf(mob.m) ? mob.m : V.jumelle(mob.m);
      for (const id in V.RECITS) { const e = V.etape(p.hist, id); if (!e || e.t !== 'tuer' || V.RECITS[id].m !== m || !e.k.includes(mob.k)) continue; p.cpt[id] = (p.cpt[id] || 0) + 1; if (p.cpt[id] >= e.n) this.avancerRecit(p, id); else { this.maj(p, id); this.dire(p, V.RECITS[id].nom + ' : ' + p.cpt[id] + ' sur ' + e.n); } }
    },
    toucher(p, l) {
      if (!l) return; if (l.vue === 'page') return this.lirePage(p, l); if (l.vue === 'faille') return this.traverser(p, l); if (l.vue === 'souvenir') return this.souvenir(p, l); if (l.vue === 'stele') return this.lireStele(p, l); if (l.vue === 'menhir') return this.toucherPierre(p, l);
      for (const id in V.RECITS) {
        const e = V.etape(p.hist, id); if (!e || e.t !== 'trouver' || !e.l.includes(l.id) || p.trouv.includes(l.id)) continue;
        p.trouv.push(l.id); this.fxA(p.m, p.x, p.y, ['soin', p.id]); const n = e.l.filter(q => p.trouv.includes(q)).length; if (n >= e.l.length) this.avancerRecit(p, id); else { this.maj(p, id); this.dire(p, V.RECITS[id].nom + ' : ' + n + ' sur ' + e.l.length); } return;
      }
      if (l.vue === 'brasier') this.dire(p, p.trouv.includes(l.id) ? 'Le feu brûle clair.' : 'Un vieux brasier froid.');
    },
    lireStele(p, l) {
      const s = V.SECRETS[p.m], stele = txt => p.envoyer({ k: 'dlg', nom: 'Stèle ancienne', txt }); if (p.secr.includes(p.m)) return stele('La pierre est tiède. Elle t’a déjà tout donné.');
      const h = this.t % V.JOUR; if (s.t === 'nuit' && this.estNuit() || s.t === 'jour' && h < 70) return this.secret(p);
      if (p.lue === p.m && s.t === 'offrande' && Object.entries(s.cout).every(([k, n]) => (V.RES[k] ? p.res[k] : p.obj[k]) >= n)) { for (const [k, n] of Object.entries(s.cout)) if (V.RES[k]) p.res[k] -= n; else p.obj[k] -= n; return this.secret(p); }
      p.lue = p.m; p.ordre = []; if (s.t === 'attente') { p.stele = p.m; p.repos = this.t; } stele(s.txt + (s.t === 'offrande' ? ' (Touche encore la stèle pour offrir.)' : ''));
    },
    veille(p) {
      const s = V.SECRETS[p.m], l = p.stele === p.m && V.lieux(p.m).find(q => q.vue === 'stele'); if (!l || p.secr.includes(p.m) || Math.hypot((l.x + .5) * T - p.x, (l.y + .5) * T - p.y) > 4 * T) { p.stele = 0; return; }
      if (this.t - p.repos > s.s) this.secret(p);
    },
    toucherPierre(p, l) {
      const s = V.SECRETS[p.m]; if (p.secr.includes(p.m) || p.ordre.at(-1) === l.n) return; p.ordre.push(l.n); this.fxA(p.m, (l.x + .5) * T, (l.y + .5) * T, ['c', l.x, l.y]);
      if (s.bon[p.ordre.length - 1] !== l.n) { p.ordre = []; return this.dire(p, 'Les pierres se taisent. Il faut recommencer.'); }
      if (p.ordre.length === s.bon.length) this.secret(p); else this.dire(p, 'La pierre résonne.');
    },
    fouiller(p, a) {
      const s = V.surf(p.m) && V.SECRETS[p.m]; if (!s || s.t !== 'enfoui' || p.secr.includes(p.m)) return; const l = V.lieux(p.m).find(q => q.vue === 'stele'), x = (l.x + s.dx + .5) * T, y = (l.y + s.dy + .5) * T;
      if (Math.hypot(p.x - x, p.y - y) < 20 || Math.hypot(p.x + Math.cos(a) * 14 - x, p.y + Math.sin(a) * 14 - y) < 14) this.secret(p);
    },
    secret(p) {
      const s = V.SECRETS[p.m]; if (p.secr.includes(p.m)) return; p.secr.push(p.m); this.honorer(p, V.HONNEUR.stele); p.stele = 0; p.ordre = []; const [nom, desc] = V.DONS[s.don];
      if (s.don === 'coeur') { p.pvMax += 2; p.pv = p.pvMax; } else if (s.don === 'or') { p.res.or += 100; p.res.diamant += 2; } else p.dons.push(s.don);
      this.fxA(p.m, p.x, p.y, ['soin', p.id]); this.maj(p); p.envoyer({ k: 'fini' }); p.envoyer({ k: 'dlg', nom: 'Secret découvert', txt: nom + ' ! ' + desc }); this.defi(p, 'secret');
    },
  });
  // Trésors des ruines : un par joueur, plus riches au loin
  Monde.prototype.tresor = function (p, x, y) {
    const i = V.tresors(p.m).findIndex(q => q[0] === x && q[1] === y), id = p.m * 2 + i, n = V.niveau(p.m); if (i < 0 || p.tres.includes(id)) return;
    if ([...this.mobs.values()].some(o => o.m === p.m && !V.MONSTRES[o.k].fuit && dist(o, p) < 70)) return this.dire(p, 'Écarte d’abord les monstres.');
    p.tres.push(id); const or = 8 + n * 6 + i * 10; p.res.or += or; const l = [or + ' or'], plus = (r, k, nom) => { if (V.RES[r]) p.res[r] += k; else p.obj[r] += k; l.push(k + ' ' + nom); };
    if (i || n > 5) plus('diamant', 1 + (n > 6 ? 1 : 0), n > 6 ? 'diamants' : 'diamant'); else plus('lingot', 1 + n, n ? 'lingots' : 'lingot'); plus('potion', 1, 'potion');
    let txt = 'Tu trouves ' + l.join(', ') + '.'; if (p.tres.length % 4 === 0 && p.pvMax < 30) { p.pvMax += 2; p.pv = p.pvMax; txt += ' Ton courage grandit : un cœur de plus !'; } else if (p.pvMax < 30) txt += ' Encore ' + (4 - p.tres.length % 4) + ' avant un nouveau cœur.';
    p.sale = true; p.envoyer({ k: 'atlas', ...this.atlas(p) }); p.envoyer({ k: 'dlg', nom: 'Trésor oublié', txt }); this.honorer(p, V.HONNEUR.tresor); this.defi(p, 'tresor'); this.quetes(p);
  };
  Monde.prototype.nbBats = function (v) { const n = {}; for (const b of this.esp.bats.values()) if (b.v === v.id) n[b.t] = (n[b.t] || 0) + 1; return n; };
  Monde.prototype.compter = function (v, t) { let n = 0; for (const b of this.esp.bats.values()) if (b.v === v.id && b.t === t) n++; return n; };
  V.Monde = Monde; V.ACTIONS = ACTIONS; V.propre = propre;
})(globalThis.V = globalThis.V || {});

}).call(globalThis);
// www/js/shared/societe.js
(function () {
// Vivre ensemble : factions, titres d'honneur, guildes et équipes. Chargé après sim.js.
// Tous les droits sont vérifiés ici, donc par le serveur ; l'interface ne fait que les refléter.
(function (V) {
  const T = V.T, dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), jour = () => Math.floor(Date.now() / 864e5);
  const possede = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);

  // qg : région centrale du quartier général, qui couvre 3 cartes sur 3
  V.FACTIONS = {
    givrefer: { nom: 'Givrefer', col: '#7fb8e0', qg: [-3, -7], lieu: 'les neiges du nord', metier: 'Une chance sur cinq de tirer une pierre ou un minerai de plus.', dit: 'La lumière ne s’attrape pas, elle se forge. Et ce qu’on a forgé, on le garde derrière de bons murs. Givrefer tient le nord, et l’Ombre s’y casse les dents.' },
    vertebrume: { nom: 'Vertebrume', col: '#6fbf73', qg: [7, 0], lieu: 'les marais et les îles de l’est', metier: 'Une chance sur cinq de cueillir une herbe ou des vivres de plus.', dit: 'La lumière pousse, comme le reste. Il suffit de ne pas l’étouffer. À Vertebrume, on connaît des sentiers que l’Ombre n’a jamais trouvés.' },
    ambre: { nom: 'Ambre', col: '#e8a93d', qg: [-3, 7], lieu: 'les déserts du sud', metier: 'Un peu plus de marchandise à chaque échange au marché.', dit: 'La lumière voyage avec ceux qui osent partir. Ambre va partout où il y a une route, et trace les autres. L’Ombre, elle, ne sait pas marchander.' },
  };
  V.zoneFaction = m => { const [x, y] = V.region(m); return Object.keys(V.FACTIONS).find(k => { const [a, b] = V.FACTIONS[k].qg; return Math.abs(a - x) < 2 && Math.abs(b - y) < 2; }) || null; };
  V.PNJ.push(
    { id: 'em_givrefer', nom: 'Hilda', x: 126.5, y: 158.6, look: 1, m: 0, faction: 'givrefer' },
    { id: 'em_vertebrume', nom: 'Sylvain', x: 129.5, y: 158.6, look: 2, m: 0, faction: 'vertebrume' },
    { id: 'em_ambre', nom: 'Safia', x: 132.5, y: 158.6, look: 4, m: 0, faction: 'ambre' });

  // L'honneur ne baisse jamais. Un titre ouvre des droits, jamais de la force au combat.
  V.TITRES = [['Errant', 0], ['Habitant', 40], ['Écuyer', 120], ['Chevalier', 300], ['Baron', 600], ['Comte', 1000], ['Duc', 1600], ['Prince', 2500]];
  V.rangHonneur = h => { let i = 0; while (V.TITRES[i + 1] && h >= V.TITRES[i + 1][1]) i++; return i; };
  V.titreHonneur = h => V.TITRES[V.rangHonneur(h)][0];
  V.HONNEUR = { recit: 40, conte: 25, page: 8, stele: 25, gardien: 60, relique: 40, tresor: 4, borne: 3, defi: 5, quete: 5, batir: 4, age: 30, relever: 3 };

  V.GRADES = ['Recrue', 'Membre', 'Vétéran', 'Officier', 'Capitaine'];
  V.DROITS = { batir: 1, inviter: 2, gerer: 3, admettre: 3, exclure: 3, promouvoir: 3, banniere: 4, ceder: 4 };
  V.RETRAIT = [0, 40, 120, Infinity, Infinity];                  // de chaque ressource, par jour
  V.PRECIEUX = { diamant: .1, lingot: .25 };                    // part du plafond pour ce qui est rare
  V.plafondRetrait = (g, r) => Math.floor(V.RETRAIT[g] * (V.PRECIEUX[r] || 1));
  V.PLACES = [6, 30];                                           // un village, une guilde
  V.ABSENCE = 14;                                               // jours avant de remplacer un Capitaine disparu
  V.BANNIERES = { couleurs: ['#c8452f', '#2f6fb5', '#3f8f4f', '#8a4fa3', '#d08a2a', '#39424e'], signes: ['Soleil', 'Arbre', 'Couronne', 'Tour', 'Étoile', 'Goutte'] };
  V.EQUIPE_MAX = 5;

  const A = V.ACTIONS;
  Object.assign(V.Monde.prototype, {
    // ---- Honneur ----------------------------------------------------------
    honorer(p, n) {
      const a = V.rangHonneur(p.honneur); p.honneur += n; p.sale = true; const b = V.rangHonneur(p.honneur);
      if (b > a) { p.envoyer({ k: 'titre', t: b }); this.redire(p); this.annonce(p.nom + ' reçoit le titre de ' + V.TITRES[b][0] + '.', p); }
    },
    // Les parties d'avant la 0.8 reçoivent l'honneur de tout ce qu'elles ont déjà accompli
    honneurAcquis(p) {
      const H = V.HONNEUR, d = Object.keys(p.drap);
      return V.eclats(p.hist) * H.recit + p.secr.length * H.stele + d.filter(k => /^b\d+$/.test(k)).length * H.gardien + (p.drap.relique ? H.relique : 0) + p.tres.length * H.tresor + Math.max(0, p.bornes.length - 1) * H.borne + d.filter(k => k.startsWith('d_')).length * H.defi + p.quete * H.quete;
    },
    // Un petit compteur par jour réel : retraits du coffre et entraide
    duJour(p) { const j = jour(); if (!p.ret || p.ret.j !== j) p.ret = { j }; return p.ret; },
    // Ce que les autres voient de lui a changé
    redire(p) { for (const q of this.joueurs.values()) q.connus.delete(p.id); },
    carteVisite(p) { const v = this.vil(p); return [p.id, p.nom, p.look, p.eq.epee, V.rangHonneur(p.honneur), p.faction || '', v && v.guilde ? v.guilde.nom : v ? v.nom : '']; },

    // ---- Village et guilde ------------------------------------------------
    // Remet d'aplomb un village venu d'une ancienne sauvegarde
    reglerVillage(v) {
      v.jrn = v.jrn || []; v.dem = v.dem || []; v.hb = v.hb || {}; if (!v.grades) { v.grades = {}; v.membres.forEach((c, i) => { v.grades[c] = i ? 2 : 4; }); }
      for (const c of Object.keys(v.grades)) if (!v.membres.includes(c)) delete v.grades[c];
      for (const c of v.membres) v.grades[c] ??= 0;
    },
    gradeDe(v, cle) { return v && v.grades && v.membres.includes(cle) ? v.grades[cle] : -1; },
    droit(p, d, muet) {
      const v = this.vil(p), n = V.DROITS[d]; if (v && this.gradeDe(v, p.cle) >= n) return true;
      if (!muet) this.dire(p, v ? 'Il faut être ' + V.GRADES[n] + ' pour cela.' : 'Tu n’as pas de village.'); return false;
    },
    ficheDe(cle) { return [...this.joueurs.values()].find(p => p.cle === cle) || this.fiches.get(cle) || null; },
    membre(v, nom) { return typeof nom === 'string' ? v.membres.find(c => this.nomDe(c) === nom) : undefined; },
    // Ce qu'il lui reste à prendre aujourd'hui dans la réserve commune
    reste(p, v, r) { const l = V.plafondRetrait(Math.max(0, this.gradeDe(v, p.cle)), r); return l === Infinity ? l : Math.max(0, l - (this.duJour(p)[r] || 0)); },
    noter(v, nom, a, r, n) {
      const j = jour(); let l = v.jrn.find(q => q.j === j && q.nom === nom && q.a === a); if (l) v.jrn.splice(v.jrn.indexOf(l), 1); else l = { j, nom, a, r: {} };
      l.r[r] = (l.r[r] || 0) + n; v.jrn.unshift(l); v.jrn.length = Math.min(v.jrn.length, 60);
    },
    detail(p, v) {
      const g = this.gradeDe(v, p.cle), dispo = {}; for (const r in V.RES) { const n = this.reste(p, v, r); dispo[r] = n === Infinity ? -1 : n; }
      const la = new Set([...this.joueurs.values()].map(q => q.cle));
      return { grade: g, dispo, jrn: v.jrn.slice(0, 20), hab: v.hab || [], dem: g >= V.DROITS.admettre ? v.dem.map(d => d.nom) : [], gens: v.membres.map(c => { const f = this.ficheDe(c); return [f ? f.nom : '?', this.gradeDe(v, c), V.rangHonneur(f && f.honneur || 0), la.has(c) ? 1 : 0]; }).sort((a, b) => b[1] - a[1]) };
    },
    places(v) { return V.PLACES[v.guilde ? 1 : 0]; },
    // Pourquoi il ne peut pas entrer dans ce village, ou rien
    refusEntree(f, v) {
      if (f.village) return f.nom + ' a déjà un village.'; if (v.membres.length >= this.places(v)) return v.guilde ? 'La guilde est complète.' : 'Le village est complet. Une guilde accueille plus de monde.';
      return v.guilde && f.faction && f.faction !== v.guilde.fac ? 'Cette guilde sert ' + V.FACTIONS[v.guilde.fac].nom + ', une autre faction.' : null;
    },
    entrer(cle, v) {
      const f = this.ficheDe(cle); if (!f) return; v.membres.push(cle); v.grades[cle] = 0; v.dem = v.dem.filter(d => d.cle !== cle); f.village = v.id; if (v.guilde && !f.faction) f.faction = v.guilde.fac;
      this.annonce(f.nom + ' rejoint ' + (v.guilde ? v.guilde.nom : v.nom) + '.'); if (f.envoyer) { f.sale = f.saleV = true; this.redire(f); this.quetes(f); } this.vMaj(v);
    },
    sortir(cle, v) {
      const f = this.ficheDe(cle), chef = v.grades[cle] === 4; v.membres = v.membres.filter(c => c !== cle); delete v.grades[cle];
      if (f) { f.village = 0; if (f.envoyer) { f.sale = f.saleV = true; this.redire(f); } } if (chef && v.membres.length) this.succeder(v); this.vMaj(v);
    },
    // Le plus haut grade prend la suite ; à égalité, le plus ancien
    succeder(v, parmi = v.membres) {
      const n = parmi.reduce((a, c) => a === null || v.grades[c] > v.grades[a] ? c : a, null); if (n === null) return false;
      for (const c of v.membres) if (v.grades[c] === 4) v.grades[c] = 3; v.grades[n] = 4; this.vMaj(v); this.annonce(this.nomDe(n) + ' prend la tête de ' + (v.guilde ? v.guilde.nom : v.nom) + '.'); return true;
    },
    veillerCapitaines() {
      const t = Date.now(), la = new Set([...this.joueurs.values()].map(p => p.cle)), absent = c => !la.has(c) && t - ((this.fiches.get(c) || {}).vu || t) > V.ABSENCE * 864e5;
      for (const v of this.villages.values()) if (!v.cite && v.membres.length > 1) { const c = v.membres.find(q => v.grades[q] === 4); if (c && !absent(c)) continue; this.succeder(v, v.membres.filter(q => q !== c && !absent(q) && v.grades[q] === 3)); }
    },

    // ---- Équipes ----------------------------------------------------------
    equipeDe(p) { return p.equipe ? this.equipes.get(p.equipe) || null : null; },
    equipiers(p) { const e = this.equipeDe(p); return e ? [...this.joueurs.values()].filter(q => q !== p && q.equipe === e.id) : []; },
    retrouverEquipe(p) { p.equipe = 0; p.invits = []; for (const e of this.equipes.values()) if (e.m.includes(p.cle)) { p.equipe = e.id; e.abs.delete(p.cle); } },
    dire2(e, txt) { for (const q of this.joueurs.values()) if (q.equipe === e.id) this.dire(q, txt); },
    sortirEquipe(cle) {
      for (const e of [...this.equipes.values()]) {
        if (!e.m.includes(cle)) continue; const f = this.ficheDe(cle); e.m = e.m.filter(c => c !== cle); e.abs.delete(cle); if (f && f.envoyer) { f.equipe = 0; f.envoyer({ k: 'eq', l: [] }); }
        if (e.m.length < 2) { for (const q of this.joueurs.values()) if (q.equipe === e.id) { q.equipe = 0; q.envoyer({ k: 'eq', l: [] }); this.dire(q, 'L’équipe est dissoute.'); } this.equipes.delete(e.id); }
        else { if (e.chef === cle) e.chef = e.m.find(c => !e.abs.has(c)) || e.m[0]; this.dire2(e, (f ? f.nom : 'Un équipier') + ' quitte l’équipe.'); }
      }
    },
    inviter(p, q, t) {   // t : 'eq' ou 'vil'. Une seule invitation à la fois entre deux joueurs
      if (p.cdI > this.t) return this.dire(p, 'Attends un instant avant d’inviter encore.'); q.invits = q.invits.filter(i => i.fin > this.t); if (q.invits.length > 3 || q.invits.some(i => i.de === p.id && i.t === t)) return this.dire(p, q.nom + ' n’a pas encore répondu.');
      p.cdI = this.t + 2; const v = t === 'vil' && this.vil(p); q.invits.push({ t, de: p.id, v: v ? v.id : 0, fin: this.t + 60 });
      q.envoyer({ k: 'invite', t, de: p.id, nom: p.nom, v: v ? v.guilde ? v.guilde.nom : v.nom : '', fac: v && v.guilde && !q.faction ? v.guilde.fac : '' }); this.dire(p, 'Invitation envoyée à ' + q.nom + '.');
    },
    diffuserEquipes() {
      for (const e of this.equipes.values()) {
        const l = [...this.joueurs.values()].filter(q => q.equipe === e.id), r = Math.round;
        for (const p of l) p.envoyer({ k: 'eq', chef: e.chef === p.cle ? 1 : 0, l: l.filter(q => q !== p).map(q => [q.id, q.nom, q.look, Math.max(0, q.pv), q.pvMax, q.m, r(q.x), r(q.y), q.terre ? 1 : 0, e.chef === q.cle ? 1 : 0]) });
      }
    },
    // À plusieurs, une récolte en donne parfois davantage ; la faction aide aussi selon son métier
    bonusRecolte(p, r) {
      let n = 0; const f = p.faction, h = Math.random; if (h() < .2 && (f === 'givrefer' && (r === 'pierre' || r === 'minerai') || f === 'vertebrume' && (r === 'herbe' || r === 'vivres'))) n++;
      if (r !== 'diamant' && p.equipe && h() < .25 && this.equipiers(p).some(q => q.m === p.m && dist(p, q) < 200)) n++; return n + this.aide(p, r);
    },

    // ---- À terre ----------------------------------------------------------
    // Un équipier proche peut encore le relever ; sinon il tombe pour de bon
    secourable(p) { return p.sauve > 0 || this.equipiers(p).some(q => q.m === p.m && q.pv > 0 && !q.terre && dist(p, q) < 420); },
    tomber(p) { if (this.secours(p)) { p.pv = 0; p.terre = this.t + 6; p.sale = true; return; } if (!this.secourable(p)) return this.mourir(p); p.pv = 0; p.terre = this.t + 25; p.rel = 0; p.sale = true; for (const q of this.equipiers(p)) q.envoyer({ k: 'alerte', txt: p.nom + ' est à terre ! Va le relever.' }); },

    ticSociete(dt) {
      for (const p of [...this.joueurs.values()]) if (p.terre && (p.terre < this.t || !this.secourable(p))) this.mourir(p);
      if ((this.accEq = (this.accEq || 0) + dt) > .5) { this.accEq = 0; if (this.equipes.size) this.diffuserEquipes(); }
      if ((this.accCap = (this.accCap ?? 50) + dt) > 60) { this.accCap = 0; this.veillerCapitaines(); }
      for (const e of [...this.equipes.values()]) for (const [c, t] of [...e.abs]) if (t < this.t) this.sortirEquipe(c);
    },
  });

  const autre = (M, p, m) => { const q = M.joueurs.get(m.id); return q && q !== p ? q : null; };
  Object.assign(A, {
    // ---- Équipe ----
    inviter(p, m) {
      const q = autre(this, p, m), e = this.equipeDe(p); if (!q) return this.dire(p, 'Ce joueur n’est plus là.');
      if (q.equipe) return this.dire(p, q.nom + ' a déjà une équipe.'); if (e && e.m.length >= V.EQUIPE_MAX) return this.dire(p, 'L’équipe est complète.'); this.inviter(p, q, 'eq');
    },
    inviterVil(p, m) {
      const q = autre(this, p, m), v = this.vil(p); if (!q || !this.droit(p, 'inviter')) return; const non = this.refusEntree(q, v); if (non) return this.dire(p, non); this.inviter(p, q, 'vil');
    },
    reponse(p, m) {
      const i = p.invits.find(o => o.de === m.de && o.t === m.t), q = i && this.joueurs.get(i.de); if (!i) return; p.invits = p.invits.filter(o => o !== i);
      if (i.fin < this.t || !q) return this.dire(p, 'Cette invitation n’est plus valable.'); if (!m.oui) return this.dire(q, p.nom + ' refuse pour le moment.');
      if (i.t === 'vil') { const v = this.villages.get(i.v); if (!v || q.village !== v.id || !this.droit(q, 'inviter', true)) return this.dire(p, 'Cette invitation n’est plus valable.'); const non = this.refusEntree(p, v); return non ? this.dire(p, non) : this.entrer(p.cle, v); }
      if (p.equipe) return this.dire(p, 'Quitte d’abord ton équipe.'); let e = this.equipeDe(q);
      if (!e) { e = { id: this.nid++, chef: q.cle, m: [q.cle], abs: new Map() }; this.equipes.set(e.id, e); q.equipe = e.id; } if (e.m.length >= V.EQUIPE_MAX) return this.dire(p, 'L’équipe est complète.');
      e.m.push(p.cle); p.equipe = e.id; this.dire2(e, p.nom + ' rejoint l’équipe.'); this.diffuserEquipes();
    },
    quitterEq(p) { this.sortirEquipe(p.cle); },
    exclureEq(p, m) { const e = this.equipeDe(p), q = autre(this, p, m); if (e && q && e.chef === p.cle && q.equipe === e.id) this.sortirEquipe(q.cle); },
    rejoindreEq(p, m) {
      const q = this.equipiers(p).find(o => o.id === m.id); if (!q) return; const c = V.surf(q.m) ? q.m : q.m === 1 ? 0 : V.jumelle(q.m), [x, y] = V.borne(p.m); if (!V.surf(p.m) || Math.hypot((x + .5) * T - p.x, (y + .5) * T - p.y) > 4.5 * T) return this.dire(p, 'Approche-toi d’une borne pour rejoindre ' + q.nom + '.');
      const [a, b] = V.borne(c); this.poserEn(p, c, a, b + 1);
    },
    relever(p, m) {
      const q = this.equipiers(p).find(o => o.id === m.id); if (!q || !q.terre || q.m !== p.m || dist(p, q) > 2.4 * T || p.cdU > this.t) return; p.cdU = this.t + .45; this.fxA(q.m, q.x, q.y, ['soin', q.id]);
      if (++q.rel < 4) return; q.terre = 0; q.pv = Math.ceil(q.pvMax / 3); q.inv = this.t + 2.5; q.sale = true; this.dire(q, p.nom + ' t’a relevé.'); const d = this.duJour(p); if ((d.aide = (d.aide || 0) + 1) <= 5) this.honorer(p, V.HONNEUR.relever);
    },
    abandon(p) { if (p.terre) this.mourir(p); },
    liste(p) { p.envoyer({ k: 'liste', l: [...this.joueurs.values()].filter(q => q !== p).slice(0, 80).map(q => [...this.carteVisite(q), q.equipe ? 1 : 0, q.village ? 1 : 0]) }); },
    chat(p, m) {
      const txt = V.propre(m.txt, 120), c = ['eq', 'vil', 'fac'].includes(m.c) ? m.c : ''; if (!txt || p.cdC > this.t) return; p.cdC = this.t + .7;
      if (c === 'eq' && !p.equipe || c === 'vil' && !p.village || c === 'fac' && !p.faction) return this.dire(p, 'Personne ne t’entendrait ici.');
      for (const q of this.joueurs.values()) if (!c || c === 'eq' && q.equipe === p.equipe || c === 'vil' && q.village === p.village || c === 'fac' && q.faction === p.faction) q.envoyer({ k: 'chat', id: p.id, nom: p.nom, txt, c });
    },

    // ---- Village et guilde ----
    ouvrir(p) { if (!this.droit(p, 'gerer')) return; const v = this.vil(p); v.ouvert = !v.ouvert; this.vMaj(v); },
    // Village ouvert : on entre. Village fermé : on laisse une demande
    rejoindre(p, m) {
      const v = this.villages.get(m.id); if (!v || v.cite || p.village || p.m !== v.m || Math.hypot((v.x + 1.5) * T - p.x, (v.y + 1.5) * T - p.y) > 7 * T) return; const non = this.refusEntree(p, v); if (non) return this.dire(p, non);
      if (v.ouvert) return this.entrer(p.cle, v); if (v.dem.some(d => d.cle === p.cle)) return this.dire(p, 'Ta demande attend déjà une réponse.'); if (v.dem.length >= 20) return this.dire(p, 'Trop de demandes attendent déjà.');
      v.dem.push({ cle: p.cle, nom: p.nom }); this.vSale(v); this.dire(p, 'Demande envoyée.'); for (const q of this.joueurs.values()) if (q.village === v.id && this.droit(q, 'admettre', true)) q.envoyer({ k: 'alerte', txt: p.nom + ' demande à rejoindre ' + v.nom + '.' });
    },
    admettre(p, m) {
      if (!this.droit(p, 'admettre')) return; const v = this.vil(p), d = v.dem.find(q => q.nom === m.nom), f = d && this.ficheDe(d.cle); if (!d) return; v.dem = v.dem.filter(q => q !== d); this.vSale(v); if (!m.oui || !f) return; const non = this.refusEntree(f, v); if (non) return this.dire(p, non); this.entrer(d.cle, v);
    },
    partir(p) {
      const v = this.vil(p); if (!v) return; if (v.membres.length > 1) return this.sortir(p.cle, v); p.village = 0; p.sale = p.saleV = true; this.redire(p);
      for (const b of [...this.esp.bats.values()]) if (b.v === v.id) { this.esp.oter(b); this.pour(b.m, { k: 'bat-', id: b.id }); } this.villages.delete(v.id); this.tous({ k: 'vil-', id: v.id });
    },
    grade(p, m) {
      if (!this.droit(p, 'promouvoir')) return; const v = this.vil(p), c = this.membre(v, m.nom), moi = this.gradeDe(v, p.cle); if (!c || c === p.cle) return; const a = v.grades[c], b = a + (m.d > 0 ? 1 : -1);
      if (b < 0 || b > 3 || a >= moi || b >= moi) return this.dire(p, 'Ton grade ne te le permet pas.'); v.grades[c] = b; this.vSale(v); const f = this.ficheDe(c); if (f.envoyer) this.dire(f, 'Te voilà ' + V.GRADES[b] + ' de ' + (v.guilde ? v.guilde.nom : v.nom) + '.');
    },
    exclure(p, m) { if (!this.droit(p, 'exclure')) return; const v = this.vil(p), c = this.membre(v, m.nom); if (!c || v.grades[c] >= this.gradeDe(v, p.cle)) return; const f = this.ficheDe(c); this.sortir(c, v); if (f && f.envoyer) this.dire(f, 'Tu ne fais plus partie de ' + (v.guilde ? v.guilde.nom : v.nom) + '.'); },
    ceder(p, m) { if (!this.droit(p, 'ceder')) return; const v = this.vil(p), c = this.membre(v, m.nom); if (!c || c === p.cle) return; this.succeder(v, [c]); },
    retirer(p, m) {
      const v = this.vil(p), r = m.r; if (!v || !possede(V.RES, r) || r === 'savoir') return; const b = this.batProche(p, 'foyer', 7); if (!b || b.v !== v.id) return this.dire(p, 'Approche-toi du Foyer.');
      const n = Math.min(10, Math.floor(v.stock[r] || 0), this.reste(p, v, r)); if (n < 1) return this.dire(p, this.reste(p, v, r) < 1 ? 'Tu as déjà pris ta part du jour.' : 'La réserve est vide.');
      v.stock[r] -= n; p.res[r] += n; p.sale = true; if (V.RETRAIT[this.gradeDe(v, p.cle)] !== Infinity) { const d = this.duJour(p); d[r] = (d[r] || 0) + n; } this.noter(v, p.nom, 'pris', r, n); this.vSale(v);
    },
    guilde(p, m) {
      const v = this.vil(p); if (!this.droit(p, 'banniere')) return; const nom = V.propre(m.nom, 20), c = m.c | 0, s = m.s | 0; if (c < 0 || c > 5 || s < 0 || s > 5) return;
      if (v.guilde) { v.guilde.c = c; v.guilde.s = s; return this.vMaj(v); }
      if (V.rangHonneur(p.honneur) < 2) return this.dire(p, 'Il faut le titre d’Écuyer pour fonder une guilde.'); if (!p.faction) return this.dire(p, 'Choisis d’abord une faction, auprès des émissaires de Valombre.');
      if (nom.length < 3) return this.dire(p, 'Donne un nom d’au moins trois lettres.'); if ([...this.villages.values()].some(q => q.guilde && q.guilde.nom.toLowerCase() === nom.toLowerCase())) return this.dire(p, 'Une guilde porte déjà ce nom.');
      const g = v.membres.map(q => this.ficheDe(q)).find(f => f && f !== p && f.faction !== p.faction); if (g) return this.dire(p, g.nom + ' doit d’abord rejoindre ' + V.FACTIONS[p.faction].nom + '.');
      v.guilde = { nom, c, s, fac: p.faction, ne: jour() }; this.vMaj(v); for (const q of this.joueurs.values()) if (q.village === v.id) this.redire(q); this.annonce(p.nom + ' fonde la guilde ' + nom + ' pour ' + V.FACTIONS[p.faction].nom + '.'); p.envoyer({ k: 'fini', n: nom, d: 'Nouvelle guilde' });
    },
    repondre(p, m) {
      const f = typeof m.r === 'string' && m.r.startsWith('fac_') ? m.r.slice(4) : null; if (!f) return this.choisir(p, m); if (!possede(V.FACTIONS, f) || (m.n | 0) !== 0 || p.faction === f) return;
      const n = V.PNJ.find(q => q.faction === f); if (p.m !== n.m || Math.hypot(n.x * T - p.x, n.y * T - p.y) > 4 * T) return; const non = this.refusFaction(p); if (non) return p.envoyer({ k: 'dlg', nom: n.nom, txt: non });
      const neuf = !p.faction; p.faction = f; p.facT = Date.now(); if (neuf) this.honorer(p, 10); p.sale = true; this.redire(p); p.envoyer({ k: 'fini', n: V.FACTIONS[f].nom, d: 'Ta faction' }); p.envoyer({ k: 'dlg', nom: n.nom, txt: 'Bienvenue parmi nous ! ' + V.FACTIONS[f].metier + ' Notre quartier général se trouve dans ' + V.FACTIONS[f].lieu + ' : regarde Menu, Univers.' });
    },
  });
  Object.assign(V.Monde.prototype, {
    refusFaction(p) {
      const v = this.vil(p); if (v && v.guilde) return 'Ta guilde sert ' + V.FACTIONS[v.guilde.fac].nom + '. Quitte-la d’abord, si ton cœur est ailleurs.';
      const j = p.faction ? Math.ceil(7 - (Date.now() - (p.facT || 0)) / 864e5) : 0; return j > 0 ? 'Tu viens de prêter serment ailleurs. Reviens dans ' + j + ' jour' + (j > 1 ? 's' : '') + '.' : null;
    },
    emissaire(p, n) {
      const f = n.faction, F = V.FACTIONS[f], qui = n.nom + ', émissaire ' + (f === 'ambre' ? 'd’' : 'de ') + F.nom; if (p.faction === f) return p.envoyer({ k: 'dlg', nom: qui, txt: 'Content de te voir ! L’Ombre gagne du terrain aux frontières. Douze territoires se disputent la lumière, et nous comptons sur toi. Regarde Menu, Guerre.' });
      const non = this.refusFaction(p); p.envoyer({ k: 'dlg', nom: qui, txt: F.dit + ' ' + (non || F.metier + (p.faction ? ' Quitterais-tu ' + V.FACTIONS[p.faction].nom + ' pour nous ?' : ' Veux-tu nous rejoindre ?')), ...(non ? {} : { choix: ['Rejoindre ' + F.nom], rep: 'fac_' + f }) });
    },
  });
})(globalThis.V);

}).call(globalThis);
// www/js/shared/vivant.js
(function () {
// Un monde plus vivant : météo qui compte, habitants qui ont un nom, compagnon, petites aventures. Chargé après societe.js.
(function (V) {
  const { T, C, N } = V, TAU = Math.PI * 2, alea = Math.random, ent = n => Math.floor(alea() * n), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const pris = l => l[ent(l.length)];

  // ---- Météo : elle se déduit de l'heure et de la carte, donc tout le monde voit la même ----
  V.PERIODE = 200;
  V.TEMPS = {
    clair: ['Temps clair', ''],
    pluie: ['Pluie', 'Le poisson mord plus vite et les fermes donnent davantage, mais le feu faiblit.'],
    neige: ['Neige', ''],
    froid: ['Grand froid', 'Les lacs et les rivières gèlent : on peut marcher dessus !'],
    brume: ['Brouillard', 'Les monstres te voient de moins loin, et des créatures rares se montrent.'],
    sable: ['Vent de sable', 'Les monstres te voient de moins loin.'],
    cendres: ['Pluie de cendres', ''],
  };
  const CLIMAT = {
    royaume: { pluie: .2, brume: .06 }, plaine: { pluie: .2, brume: .08 }, foret: { pluie: .2, brume: .12 }, marais: { pluie: .18, brume: .25 }, neige: { neige: .3, froid: .32 },
    desert: { sable: .24 }, monts: { pluie: .12, froid: .2, brume: .1 }, iles: { pluie: .22, brume: .1 }, volcan: { cendres: .3 },
  };
  // k : le temps qu'il fait, f : sa force de 0 à 1, reste : secondes avant qu'il change
  V.meteo = function (m, t) {
    if (!V.surf(m) || V.sombre(m)) return { k: 'clair', f: 0, reste: 0 }; const n = Math.floor(t / V.PERIODE), u = t - n * V.PERIODE, reste = V.PERIODE - u, c = V.climat ? V.climat(CLIMAT[V.biome(m)] || CLIMAT.royaume, V.biome(m), n * V.PERIODE) : CLIMAT[V.biome(m)] || CLIMAT.royaume;
    let h = n ? V.hash(n, m, 61) : 1, k = 'clair'; for (const q in c) { if (h < c[q]) { k = q; break; } h -= c[q]; }
    return { k, f: k === 'clair' ? 0 : Math.min(1, u / 12, reste / 12), reste };
  };
  V.gele = (m, t) => { const q = V.meteo(m, t); return q.k === 'froid' && q.f > .5; };

  Object.assign(V.MONSTRES, {
    cerfbrume: { pv: 6, v: 76, vue: 105, deg: 0, r: 7, or: 12, fuit: true, rare: 'le cerf de brume' },
    renardgivre: { pv: 9, v: 74, vue: 120, deg: 2, r: 7, or: 14, elan: 56, elanT: .4, rare: 'le renard de givre' },
  });
  Object.assign(V.DEFIS, { glace: 'Marcher sur un lac gelé', rare: 'Approcher une créature rare', compagnon: 'Partir avec un compagnon', aventure: 'Réussir une petite aventure', dixav: 'Réussir dix petites aventures' });

  // ---- Habitants ----
  V.PRENOMS = 'Lise Aubin Romane Basile Odile Firmin Suzon Gaspard Mathilde Colin Perrine Anselme Jeanne Lubin Agathe Thibaud Clarisse Renaud Margot Eloi Blanche Hugon Solène Martin Isaure Gildas Violette Armand Colette Nicaise Fanchon Rémi Adèle Lazare Marion Tancrède Hélène Josse Ninon Ambroise Pauline Régis Aude Corentin Lucie Barnabé Flore Émeric Berthe Vivien'.split(' ');
  V.CARACTERES = {
    joyeux: ['Toujours de bonne humeur', ['Encore une belle journée, non ? Même quand il pleut, je trouve.', 'J’ai appris une chanson ce matin. Je n’ai pas encore les paroles.', 'On est bien, ici. Je le dis à tout le monde.']],
    ronchon: ['Ronchonne sans cesse', ['Hmpf. Au moins, toi, tu travailles.', 'De mon temps, les murs étaient plus droits.', 'Je ne me plains pas. Je constate.']],
    gourmand: ['Pense surtout à manger', ['Ça sent la soupe, ou c’est moi qui rêve ?', 'Un royaume, ça se juge à ses tartes.', 'Si tu passes au marché, pense à moi. Enfin, à nous.']],
    reveur: ['La tête dans les nuages', ['Tu as vu les nuages ? L’un d’eux avait ton nez.', 'Je me demande ce qu’il y a derrière la dernière porte.', 'La nuit, on dirait que les bornes chantent.']],
    brave: ['Ne craint presque rien', ['Les vesses ne me font pas peur. Les chauves-souris, un peu.', 'S’il y a du danger, appelle-moi.', 'J’ai chassé un sanglier avec un balai. Le balai a gagné.']],
    bavard: ['Parle pour deux', ['Justement, je disais à la voisine que tu passerais, et elle me disait que non, et te voilà !', 'Tu connais l’histoire du meunier et de l’oie ? Non ? Assieds-toi.', 'Je ne répète jamais les secrets. Sauf les bons.']],
    timide: ['Timide', ['Oh ! Bonjour. Pardon. Bonjour.', 'Je préfère les moutons aux gens. Mais toi, ça va.', 'Je t’ai gardé une place près du feu. Si tu veux.']],
    curieux: ['Pose mille questions', ['C’est vrai, ce qu’on raconte sur les mines ? C’était comment ?', 'J’ai compté les pas jusqu’à la porte. Il y en a trop.', 'Montre-moi ton sac. Juste pour voir.']],
  };
  // Ce que chacun sait faire en chemin, selon son métier préféré
  V.COMPAGNONS = { bois: ['Se bat', 'Frappe les monstres qui t’approchent.'], pierre: ['Porte', 'T’aide à récolter davantage.'], vivres: ['Porte', 'T’aide à récolter davantage.'], savoir: ['Soigne', 'Te rend des cœurs quand tu es mal en point.'] };
  V.METIER_HAB = { bois: 'couper du bois', pierre: 'tailler la pierre', vivres: 'travailler aux champs', savoir: 'lire et étudier' };
  V.niveauComp = xp => Math.min(3, Math.floor((xp || 0) / 40));

  // ---- Petites aventures ----
  V.PNJ.push({ id: 'tableau', nom: 'Tableau des aventures', x: 127.5, y: 150.6, look: 0, m: 0, objet: 'tableau' });
  const PERDUS = ['une bague gravée', 'un cahier de recettes', 'une clé rouillée', 'un sabot de bois', 'une poupée de chiffon', 'une flûte fendue', 'une carte à demi effacée', 'un médaillon'];
  const GENS = ['La boulangère', 'Le meunier', 'Une vieille dame', 'Un marchand pressé', 'Le garde de nuit', 'Une bergère', 'Le puisatier', 'Un enfant du village'];
  V.NOMS_MOB = { gelee: 'gelées', gobelin: 'gobelins', sanglier: 'sangliers', guepe: 'guêpes', souchot: 'souchots', crapaud: 'crapauds', araignee: 'araignées', loup: 'loups', givre: 'esprits de givre', squelette: 'squelettes', scorpion: 'scorpions', momie: 'momies', bouc: 'boucs', crabe: 'crabes', salamandre: 'salamandres', vesse: 'vesses', chauve: 'chauves-souris' };
  V.butAventure = c => c.t === 'chasse' ? c.but + ' (' + (c.fait || 0) + '/' + c.n + ')' : c.but;

  const A = V.ACTIONS, jour = () => Math.floor(Date.now() / 864e5);
  Object.assign(V.Monde.prototype, {
    // ---- Météo ------------------------------------------------------------
    temps(m) { return V.meteo(m, this.t); },
    // Dans la brume ou le sable, les monstres voient moins loin
    flou(m) { const q = this.temps(m); return q.k === 'brume' || q.k === 'sable' ? 1 - .4 * q.f : 1; },
    mouille(m) { const q = this.temps(m); return q.k === 'pluie' && q.f > .5; },
    ticMeteo() {
      const cartes = new Set([...this.joueurs.values()].map(p => p.m).filter(V.surf)), g = this.esp.gel;
      for (const m of cartes) {
        if (V.gele(m, this.t)) {
          g.add(m); const r = this.temps(m).reste; for (const p of this.joueurs.values()) if (p.m === m && this.esp.c(m, Math.floor(p.x / T), Math.floor(p.y / T)) === C.EAU) { if (!p.drap.palmes) this.defi(p, 'glace'); if (r < 24 && p.craque !== Math.floor(this.t / V.PERIODE)) { p.craque = Math.floor(this.t / V.PERIODE); p.envoyer({ k: 'alerte', txt: 'La glace craque. Regagne la rive !' }); } }
        } else if (g.delete(m)) this.degel(m);
      }
      for (const m of [...g]) if (!cartes.has(m)) g.delete(m);
    },
    degel(m) {
      const eau = o => this.esp.c(m, Math.floor(o.x / T), Math.floor(o.y / T)) === C.EAU; for (const o of [...this.mobs.values()]) if (o.m === m && eau(o)) this.mobs.delete(o.id);
      for (const p of this.joueurs.values()) if (p.m === m && !this.esp.libre(m, p.x, p.y, p.drap)) { this.rive(p); this.replacer(p); this.dire(p, 'La glace a fondu. Tu regagnes la rive, trempé mais entier.'); }
    },
    rive(p) {
      const x = Math.floor(p.x / T), y = Math.floor(p.y / T); for (let r = 1; r < 60; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a += Math.abs(b) === r ? 1 : 2 * r) { const px = (x + a + .5) * T, py = (y + b + .5) * T; if (this.esp.c(p.m, x + a, y + b) !== C.LAVE && this.esp.libre(p.m, px, py, p.drap)) { p.x = px; p.y = py; p.bud = 60; return; } } this.versFoyer(p);
    },
    // Le mauvais temps fait sortir les créatures rares
    creatureRare(m) { const q = this.temps(m), k = q.k === 'brume' ? 'cerfbrume' : q.k === 'froid' ? 'renardgivre' : null; return k && q.f > .6 && alea() < .14 && ![...this.mobs.values()].some(o => o.m === m && V.MONSTRES[o.k].rare) ? k : null; },
    // Appelé pour chaque joueur qui a pris part à la chasse
    prise(p, mob) {
      const s = V.MONSTRES[mob.k]; if (s.rare) { this.gagner(p, 'diamant', 1, mob.x, mob.y - 14); this.gagner(p, 'herbe', 3, mob.x, mob.y - 20); this.defi(p, 'rare'); this.honorer(p, 3); }
      const c = p.av && p.av.cours; if (!c) return; if (c.t === 'chasse' && c.k === mob.k && V.niveau(mob.m) >= V.niveau(c.m)) { c.fait = (c.fait || 0) + 1; p.sale = true; if (c.fait >= c.n) this.finirAventure(p); }
    },

    // ---- Habitants --------------------------------------------------------
    // La liste suit le nombre d'habitants ; un compagnon en voyage ne disparaît jamais
    peupler(v) {
      if (v.cite) return; const h = v.hab = v.hab || [], partis = new Set(v.membres.map(c => (this.ficheDe(c) || {}).comp).filter(Boolean)), K = Object.keys(V.METIER_HAB), CA = Object.keys(V.CARACTERES);
      while (h.length < v.pop) { const pris1 = new Set(h.map(q => q.nom)), libres = V.PRENOMS.filter(n => !pris1.has(n)); h.push({ id: this.nid++, nom: libres.length ? pris(libres) : pris(V.PRENOMS), met: h.length === 0 ? 'bois' : h.length === 1 ? 'savoir' : pris(K), car: pris(CA), look: ent(3), xp: 0 }); }
      while (h.length > v.pop) { let i = h.length - 1; while (i > 0 && partis.has(h[i].id)) i--; h.splice(i, 1); }
      // Chacun va d'abord au métier qu'il préfère
      for (const q of h) q.p = ''; const n = { ...v.postes }; for (const q of h) if (n[q.met] > 0) { q.p = q.met; n[q.met]--; } for (const r in n) for (const q of h) if (n[r] > 0 && !q.p) { q.p = r; n[r]--; }
    },
    // Bras au travail : qui aime son métier en fait un quart de plus
    bras(v, r) { return (v.postes[r] || 0) + .25 * (v.hab || []).filter(q => q.p === r && q.met === r).length; },
    // Ce que le village a vécu depuis la dernière visite
    cliche(p) { const v = this.vil(p); return v ? { v: v.id, pop: v.pop, st: Object.fromEntries(Object.entries(v.stock).map(([r, n]) => [r, Math.floor(n)])) } : null; },
    retour(p, avant, snap) {
      const v = this.vil(p), s = Math.floor((Date.now() - avant) / 1000); if (!v || !snap || snap.v !== v.id || s < 600 || !v.hab || !v.hab.length) return;
      const plus = Object.keys(V.RES).map(r => [r, Math.floor(v.stock[r]) - (snap.st[r] || 0)]).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).slice(0, 4), d = v.pop - snap.pop, q = pris(v.hab), h = Math.floor(s / 3600), duree = h >= 48 ? Math.floor(h / 24) + ' jours' : h > 1 ? h + ' heures' : h ? 'une heure' : Math.floor(s / 60) + ' minutes';
      if (!plus.length && d <= 0) return; p.envoyer({ k: 'dlg', nom: q.nom + ', de ' + v.nom, txt: 'Te revoilà ! Pendant ton absence (' + duree + '), ' + (plus.length ? 'nous avons mis de côté ' + plus.map(([r, n]) => n + ' ' + V.RES[r].toLowerCase()).join(', ') + '.' : 'nous n’avons pas chômé.') + (d > 0 ? ' Et ' + (d > 1 ? d + ' nouveaux se sont installés' : 'quelqu’un s’est installé') + ' : ' + v.hab.slice(-d).map(o => o.nom).join(', ') + '.' : '') });
    },
    // Le village a continué, au ralenti, pendant que le jeu était fermé : deux heures de travail au plus
    rattraper(fin) { const n = Math.min(720, Math.floor((Date.now() - fin) / 10000)); if (!(n > 0) || ![...this.villages.values()].some(v => !v.cite)) return; for (let i = 0; i < n; i++) this.economie(); },

    // ---- Compagnon --------------------------------------------------------
    habDe(p) { const v = this.vil(p); return p.comp && v && v.hab ? v.hab.find(q => q.id === p.comp) || null : null; },
    role(h) { return V.COMPAGNONS[h.met][0]; },
    progres(p, h) { const a = V.niveauComp(h.xp); h.xp = (h.xp || 0) + 1; if (V.niveauComp(h.xp) > a) { this.dire(p, h.nom + ' a pris de l’assurance à tes côtés.'); this.vSale(this.vil(p)); } },
    ticCompagnons(dt) {
      for (const id of [...this.compas.keys()]) if (!this.joueurs.has(id)) this.compas.delete(id);
      for (const p of this.joueurs.values()) {
        const h = this.habDe(p); let c = this.compas.get(p.id); if (!h) { if (p.comp) { p.comp = 0; p.sale = true; } if (c) this.compas.delete(p.id); continue; }
        if (!c || c.hab !== h.id) this.compas.set(p.id, c = { id: this.nid++, hab: h.id, nom: h.nom, look: h.look, m: -1, x: 0, y: 0, dir: 1, marche: 0, cd: 0 });
        if (c.m !== p.m || dist(c, p) > 150) { const l = this.arrivee(p, p.m, Math.floor(p.x / T), Math.floor(p.y / T)); c.m = p.m; [c.x, c.y] = l || [p.x, p.y]; }
        if (p.terre && p.sauve && p.sauve < this.t) { p.terre = 0; p.sauve = 0; p.pv = Math.ceil(p.pvMax / 3); p.inv = this.t + 2.5; p.sale = true; this.fxA(p.m, p.x, p.y, ['soin', p.id]); this.dire(p, h.nom + ' t’a relevé !'); this.progres(p, h); }
        const niv = V.niveauComp(h.xp), role = this.role(h); let bx = p.x, by = p.y, arret = 24;
        if (role === 'Soigne' && p.pv > 0 && p.pv < p.pvMax && c.cd < this.t && dist(c, p) < 90) { c.cd = this.t + 9 - niv * 1.5; p.pv = Math.min(p.pvMax, p.pv + 1); p.sale = true; this.fxA(p.m, p.x, p.y, ['soin', p.id]); this.progres(p, h); }
        if (role === 'Se bat') {
          let o = null, d = 85; for (const q of this.mobs.values()) { const s = V.MONSTRES[q.k]; if (q.m !== p.m || s.fuit || s.cache && q.st === 'erre' || q.st === 'terre' || q.st === 'saut') continue; const e = dist(q, p); if (e < d) { d = e; o = q; } }
          if (o) { bx = o.x; by = o.y; arret = 12 + V.MONSTRES[o.k].r; if (c.cd < this.t && dist(c, o) < arret + 5) { c.cd = this.t + 1.1; const a = Math.atan2(o.y - c.y, o.x - c.x); c.dir = Math.abs(Math.cos(a)) >= Math.abs(Math.sin(a)) ? (Math.cos(a) > 0 ? 0 : 2) : Math.sin(a) > 0 ? 1 : 3; this.fxA(c.m, c.x, c.y, ['s', c.id, Math.round(a * 100) / 100, 'epee']); this.frapper(o, 1 + niv, Math.cos(a), Math.sin(a), p, 'epee', .6); this.progres(p, h); } }
        }
        const dx = bx - c.x, dy = by - c.y, L = Math.hypot(dx, dy); c.marche = 0;
        if (L > arret) { const v = Math.min(L - arret + 2, (L > 60 ? 125 : 88) * dt), ox = c.x, oy = c.y; this.esp.bouger(c, dx / L * v, dy / L * v, p.drap, 4, true); if (Math.abs(c.x - ox) + Math.abs(c.y - oy) > .3) { c.marche = 1; c.dir = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 0 : 2) : dy > 0 ? 1 : 3; } else c.bloque = (c.bloque || 0) + dt; if (c.marche) c.bloque = 0; else if (c.bloque > 1.5 && dist(c, p) > 40) { c.m = -1; c.bloque = 0; } }
      }
    },
    // Le compagnon peut te relever, mais pas deux fois de suite
    secours(p) { const h = this.habDe(p); if (!h || !this.compas.has(p.id) || (p.cdR || 0) > this.t) return false; p.cdR = this.t + 240; p.sauve = this.t + 3.5; return true; },
    aide(p, r) { const h = this.habDe(p); if (!h || r === 'diamant' || this.role(h) !== 'Porte' || alea() > .3 + .08 * V.niveauComp(h.xp)) return 0; this.progres(p, h); return 1; },

    // ---- Petites aventures ------------------------------------------------
    presTableau(p) { const n = V.PNJ.find(q => q.id === 'tableau'); if (p.m === n.m && Math.hypot(n.x * T - p.x, n.y * T - p.y) < 4 * T) return true; const b = this.batProche(p, 'foyer', 7), v = b && this.villages.get(b.v); return !!v && (v.cite || v.id === p.village); },
    offrir(p) {
      const m = p.m, niv = V.niveau(m), gain = b => Math.round(b * (1 + niv * .35)), qui = () => pris(GENS), faune = V.FAUNE[V.biome(m)], proies = [...new Set(faune ? faune.jour : ['gobelin', 'gelee', 'sanglier'])].filter(k => V.NOMS_MOB[k] && !V.MONSTRES[k].fuit);
      const F = {
        chasse: () => { const k = pris(proies), n = V.MONSTRES[k].pv < 4 ? 4 : 3; return { titre: 'Trop près du village', k, n, or: gain(16), but: 'Chasse ' + n + ' ' + V.NOMS_MOB[k], txt: qui() + ' ne dort plus : des ' + V.NOMS_MOB[k] + ' rôdent dans les environs. Il faudrait en chasser ' + n + '.' }; },
        livrer: () => { const [r, n] = pris([['bois', 15], ['pierre', 12], ['vivres', 14], ['herbe', 5], ['charbon', 5]]); return { titre: 'Il manque un peu de tout', r, n, or: gain(18), but: 'Rapporte ' + n + ' ' + V.RES[r].toLowerCase() + ' à un tableau d’aventures', txt: qui() + ' cherche ' + n + ' ' + V.RES[r].toLowerCase() + '. C’est mieux payé qu’au marché.' }; },
        lettre: () => { const [a, b] = V.region(m), l = V.PNJ.filter(n => n.m && !n.objet && V.hameau(n.m) && n.m !== m).map(n => { const [c, d] = V.region(n.m); return [Math.abs(a - c) + Math.abs(b - d), n]; }).sort((x, y) => x[0] - y[0]).slice(0, 8), n = pris(l)[1]; return { titre: 'Une lettre à porter', pnj: n.id, or: gain(20), but: 'Porte la lettre à ' + n.nom + ', ' + V.hameau(n.m).nom, txt: qui() + ' voudrait faire porter une lettre à ' + n.nom + ', à ' + V.hameau(n.m).nom + '. Elle sent la lavande.' }; },
        perdu: () => { const o = pris(PERDUS); return { titre: 'Perdu en chemin', or: gain(16), but: 'Retrouve ' + o + ', là où pointe la flèche', txt: qui() + ' a perdu ' + o + ' dans la campagne, et y tient beaucoup.' }; },
        camp: () => ({ titre: 'Un feu de camp suspect', or: gain(26), but: 'Va au camp des brigands et chasse-les', txt: 'De la fumée monte non loin d’ici. Des gobelins ont dressé un camp, avec un chef plus gros que les autres.' }),
      };
      const l = Object.keys(F); for (let i = l.length; i--;) { const j = ent(i + 1); [l[i], l[j]] = [l[j], l[i]]; } p.av = { ...(p.av || { faits: 0 }), m, offres: l.slice(0, 3).map(t => ({ t, m, ...F[t]() })) }; p.sale = true;
    },
    // Un endroit où l'on peut vraiment aller à pied, à une minute de marche environ
    lieuProche(p, a = 26, b = 50) {
      const w = V.larg(p.m), x0 = Math.floor(p.x / T), y0 = Math.floor(p.y / T), vus = new Map([[y0 * w + x0, 0]]), file = [[x0, y0]], bons = [];
      for (let i = 0; i < file.length && i < 9000; i++) { const [x, y] = file[i], d = vus.get(y * w + x); if (d >= a && Math.hypot(x - x0, y - y0) > a * .6 && !this.esp.reserve(p.m, x, y) && ![...this.villages.values()].some(v => v.m === p.m && Math.hypot(v.x - x, v.y - y) < 17)) bons.push([x, y]); if (d >= b) continue; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (y + v) * w + x + u; if (x + u < 2 || y + v < 2 || x + u > N - 3 || y + v > N - 3 || vus.has(k) || this.esp.c(p.m, x + u, y + v) === C.LAVE || this.esp.c(p.m, x + u, y + v) === C.EAU || !this.esp.libre(p.m, (x + u + .5) * T, (y + v + .5) * T, {})) continue; vus.set(k, d + 1); file.push([x + u, y + v]); } }
      return bons.length ? pris(bons) : null;
    },
    finirAventure(p) {
      const c = p.av.cours; p.av.cours = null; p.av.faits++; p.av.offres = []; p.res.or += c.or; const d = pris([['potion', 1], ['repas', 2], ['fleche', 8]]); if (d[0] !== 'fleche' || V.tireur(p)) p.obj[d[0]] += d[1]; else p.obj.repas += 2;
      const q = this.duJour(p); if ((q.av = (q.av || 0) + 1) <= 10) this.honorer(p, 3); p.sale = true; p.envoyer({ k: 'fini', n: c.titre, d: 'Aventure réussie, ' + c.or + ' or' }); this.defi(p, 'aventure'); if (p.av.faits >= 10) this.defi(p, 'dixav'); p.envoyer({ k: 'avfin' });
    },
    ticAventures() {
      for (const p of this.joueurs.values()) {
        const c = p.av && p.av.cours; if (!c || !c.x || p.m !== c.m || p.pv <= 0) continue; const d = Math.hypot((c.x + .5) * T - p.x, (c.y + .5) * T - p.y);
        if (c.t === 'perdu' && d < 1.7 * T) this.finirAventure(p);
        else if (c.t === 'camp') {
          const E = p.camp && p.camp.c === c.x * 1000 + c.y ? p.camp : null;
          if (!E && d < 13 * T) { const l = []; p.camp = { c: c.x * 1000 + c.y, l }; for (let i = 0; i < 4; i++) { const a = i * TAU / 4, x = (c.x + .5 + Math.cos(a) * (i ? 1.6 : 0)) * T, y = (c.y + .5 + Math.sin(a) * (i ? 1.6 : 0)) * T, o = this.naitre('gobelin', c.m, x, y, { brigand: p.id }); if (!i) { o.pv = o.pvm = Math.round(o.pv * 3); o.plus = (o.plus || 0) + 1; } l.push(o.id); } this.dire(p, 'Le camp est là. Ils t’ont vu !'); }
          else if (E && E.l.every(i => !this.mobs.has(i))) { p.camp = null; if ((c.tues || 0) >= 4) this.finirAventure(p); else c.tues = 0; }   // partis trop loin : ils reviendront
        }
      }
    },
    ticVivant(dt) {
      this.ticCompagnons(dt); if ((this.accViv = (this.accViv || 0) + dt) > .4) { this.accViv = 0; this.ticMeteo(); this.ticAventures(); }
    },
  });

  Object.assign(A, {
    compagnon(p, m) {
      if (!m.id) { p.comp = 0; p.sale = true; return; } const v = this.vil(p), h = v && v.hab && v.hab.find(q => q.id === m.id); if (!h) return; if (v.membres.some(c => c !== p.cle && (this.ficheDe(c) || {}).comp === h.id)) return this.dire(p, h.nom + ' voyage déjà avec quelqu’un d’autre.');
      if (V.surf(p.m) ? p.m !== v.m || Math.hypot((v.x + 1.5) * T - p.x, (v.y + 1.5) * T - p.y) > 26 * T : true) return this.dire(p, 'Va chercher ' + h.nom + ' à ' + v.nom + '.');
      p.comp = h.id; p.sale = true; this.vSale(v); this.dire(p, h.nom + ' t’accompagne.'); this.defi(p, 'compagnon');
    },
    avVoir(p) { if (!this.presTableau(p)) return this.dire(p, 'Approche-toi d’un tableau d’aventures ou d’un Foyer.'); this.avLivrer(p); if (!p.av || !p.av.offres.length || p.av.m !== p.m) this.offrir(p); p.envoyer({ k: 'panneau', p: 'aventures' }); },
    avAutres(p) { if (!this.presTableau(p) || p.cdAv > this.t) return; p.cdAv = this.t + 5; this.offrir(p); },
    avPrendre(p, m) {
      if (!this.presTableau(p) || !p.av || p.av.m !== p.m) return; const o = p.av.offres[m.n | 0]; if (!o) return; const c = { ...o };
      if (o.t === 'perdu' || o.t === 'camp') { const l = this.lieuProche(p); if (!l) { this.offrir(p); return this.dire(p, 'La trace s’est perdue. Voici d’autres demandes.'); } [c.x, c.y] = l; }
      p.av.cours = c; p.camp = null; p.sale = true; p.envoyer({ k: 'avpris' }); this.avLivrer(p);
    },
    avLaisser(p) { if (p.av && p.av.cours) { p.av.cours = null; p.sale = true; } },
  });
  // On livre en revenant à n'importe quel tableau, si l'on a de quoi
  V.Monde.prototype.avLivrer = function (p) { const c = p.av && p.av.cours; if (c && c.t === 'livrer' && this.presTableau(p) && this.peut(p, { [c.r]: c.n })) { this.payer(p, { [c.r]: c.n }); this.finirAventure(p); } };
})(globalThis.V);

}).call(globalThis);
// www/js/shared/objets.js
(function () {
// Objets rares et talents d'arme. Chargé après vivant.js. Tout se gagne en jouant : rien ne s'achète.
(function (V) {
  const M = V.Monde.prototype, A = V.ACTIONS, alea = Math.random, ent = n => Math.floor(alea() * n), possede = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);

  V.PORTER = { anneau: 'Anneau', cape: 'Cape', talisman: 'Talisman' };
  V.QUALITES = [null, ['Simple', '#cfdeec'], ['Rare', '#7fc4ff'], ['Précieux', '#d9a8ff'], ['Légendaire', '#ffc65a']];
  V.SAC_RARE = 24;
  // [texte, valeur de base, qualité d'emplacement] ; la valeur grandit avec le danger de la carte
  V.EFFETS = {
    force: ['+# % de dégâts', 8, ['anneau', 'talisman']], crit: ['# % de chances de frapper deux fois plus fort', 5, ['anneau']], soif: ['# % de chances de reprendre un demi-cœur en gagnant', 9, ['anneau', 'talisman']],
    gel: ['# % de chances de ralentir le monstre', 12, ['anneau', 'cape']], garde: ['# % de chances de parer', 5, ['cape', 'talisman']], vitesse: ['+# % de vitesse', 3, ['cape']],
    regen: ['Reprend un demi-cœur toutes les # secondes', 2, ['cape', 'talisman']], recolte: ['# % de chances de récolter 1 de plus', 11, ['anneau', 'cape']], bourse: ['+# % d’or sur les monstres', 14, ['anneau', 'talisman']], flair: ['+# % de chances de trouver des objets rares', 10, ['talisman', 'cape']],
  };
  V.PLAFONDS = { crit: 40, soif: 60, garde: 35, vitesse: 12, gel: 80, regen: 12, force: 90, recolte: 90, bourse: 150, flair: 120 };
  const LIEUX = { plaine: 'des prés', foret: 'des ronces', marais: 'des brumes', neige: 'du givre', desert: 'des dunes', monts: 'des cimes', iles: 'des marées', volcan: 'des braises' };
  // Une pièce légendaire par paysage, toujours avec les mêmes pouvoirs
  V.LEGENDES = {
    plaine: ['talisman', 'Épi d’or de Pelville', { bourse: 40, recolte: 25, regen: 4 }], foret: ['cape', 'Écorce du Vieux Chêne', { garde: 14, regen: 5, recolte: 20 }], marais: ['anneau', 'Œil de feu follet', { crit: 13, soif: 22, gel: 20 }], neige: ['cape', 'Fourrure du premier hiver', { gel: 35, garde: 11, vitesse: 5 }],
    desert: ['anneau', 'Sceau du roi oublié', { force: 22, bourse: 35, crit: 8 }], monts: ['talisman', 'Corne des sommets', { force: 20, garde: 10, soif: 15 }], iles: ['cape', 'Voile du dernier capitaine', { vitesse: 9, flair: 30, bourse: 25 }], volcan: ['anneau', 'Cœur de cendre', { force: 28, crit: 10, soif: 18 }],
  };
  V.nomObjet = o => o.q === 4 ? V.LEGENDES[o.b][1] : V.PORTER[o.t] + ' ' + LIEUX[o.b];
  V.texteEffets = e => Object.entries(e).map(([k, n]) => V.EFFETS[k][0].replace('#', k === 'regen' ? Math.round(100 / n) : n));
  V.forger = (m, chance = 0, mini = 1) => {
    if (V.DONJONS[m]) m = V.DONJONS[m].m;
    const n = Math.max(0, V.niveau(m)), h = V.biome(m), b = LIEUX[h] ? h : 'plaine', r = alea() * 100 / (1 + chance / 100); let q = r < 1 + n * .4 ? 4 : r < 9 + n * 1.5 ? 3 : r < 40 ? 2 : 1; q = Math.max(q, mini);
    if (q === 4) return { t: V.LEGENDES[b][0], q, b, n, e: { ...V.LEGENDES[b][2] } };
    const t = Object.keys(V.PORTER)[ent(3)], l = Object.keys(V.EFFETS).filter(k => V.EFFETS[k][2].includes(t)), e = {};
    for (let i = 0; i < q; i++) { const k = l.splice(ent(l.length), 1)[0]; e[k] = Math.max(1, Math.round(V.EFFETS[k][1] * (.8 + alea() * .4) * (1 + n * .08))); }
    return { t, q, b, n, e };
  };
  V.recyclage = o => o.q === 4 ? { or: 60, diamant: 2 } : { or: [0, 5, 12, 28][o.q] + o.n };

  /* Talents : à 20, 45 puis 70 dans une arme, on choisit une voie sur deux. Ils ne servent qu'avec cette arme. */
  V.PALIERS = [20, 45, 70];
  V.TALENTS = {
    epee: ['epee', [['Tranchant', '+20 % de dégâts.', { force: 20 }], ['Œil vif', '12 % de chances de frapper deux fois plus fort.', { crit: 12 }]], [['Second souffle', 'Une victoire sur trois rend un demi-cœur.', { soif: 33 }], ['Garde haute', '10 % de chances de parer.', { garde: 10 }]], [['Coup de grâce', 'Dégâts doublés sur un monstre presque vaincu.', { grace: 1 }], ['Maître d’armes', '+30 % de dégâts.', { force: 30 }]]],
    arc: ['arc', [['Flèches lourdes', '+20 % de dégâts.', { force: 20 }], ['Économe', 'Une flèche sur trois n’est pas perdue.', { econome: 33 }]], [['Pointes de givre', 'Une flèche sur deux ralentit sa cible.', { gel: 50 }], ['Œil de faucon', '15 % de chances de frapper deux fois plus fort.', { crit: 15 }]], [['Coup de grâce', 'Dégâts doublés sur un monstre presque vaincu.', { grace: 1 }], ['Pas de chasseur', '+30 % de dégâts.', { force: 30 }]]],
    baton: ['magie', [['Brasier', '+20 % de dégâts.', { force: 20 }], ['Grand souffle', 'Les boules éclatent un quart plus large.', { ample: 25 }]], [['Étincelle', '15 % de chances de frapper deux fois plus fort.', { crit: 15 }], ['Flamme vive', 'Une victoire sur trois rend un demi-cœur.', { soif: 33 }]], [['Tempête', 'Les boules éclatent bien plus large.', { ample: 40 }], ['Incendie', '+30 % de dégâts.', { force: 30 }]]],
    lanterne: ['lumiere', [['Grande clarté', 'Le cercle de lumière est un cinquième plus large.', { ample: 20 }], ['Lumière vive', '+30 % de dégâts.', { force: 30 }]], [['Mains douces', 'Tes soins rendent un demi-cœur de plus.', { soin: 1 }], ['Veille', '12 % de chances de parer.', { garde: 12 }]], [['Aurore', 'Tes soins reviennent une seconde plus tôt.', { hate: 1 }], ['Éblouir', '+40 % de dégâts.', { force: 40 }]]],
  };
  // Pouvoirs d'un joueur, avec l'arme donnée : objets portés, puis talents de cette arme
  V.pouvoirs = (p, arme) => {
    const r = {}, plus = e => { for (const k in e) r[k] = (r[k] || 0) + e[k]; }; for (const t in V.PORTER) { const o = (p.rar || []).find(q => q.i === (p.porte || {})[t]); if (o) plus(o.e); }
    if (V.TALENTS[arme]) ((p.tal || {})[arme] || []).forEach((c, i) => { const q = V.TALENTS[arme][i + 1][c]; if (q) plus(q[2]); }); for (const k in V.PLAFONDS) if (r[k] > V.PLAFONDS[k]) r[k] = V.PLAFONDS[k]; return r;
  };
  V.placesTalent = (p, a) => V.PALIERS.filter(n => p.met[V.TALENTS[a][0]] >= n).length;

  const tirage = (n, bonus) => { const x = n * bonus, f = Math.floor(x); return f + (alea() < x - f ? 1 : 0); };   // un petit bonus finit par compter, même sur un petit coup
  const { joindre, frapper, blesser, prise, tresor, bonusRecolte, tic } = M;
  Object.assign(M, {
    pouvoir(p, arme) { const c = p.pvr || (p.pvr = {}); return c[arme] || (c[arme] = V.pouvoirs(p, arme)); },
    joindre(...a) { const p = joindre.apply(this, a); p.rar = p.rar || []; p.porte = p.porte || {}; p.tal = p.tal || {}; p.pvr = null; p.accR = 0; this.sacRare(p); return p; },
    sacRare(p) { p.envoyer({ k: 'rares', rar: p.rar, porte: p.porte, tal: p.tal }); },
    frapper(mob, d, ax, ay, p, arme = 'epee', force = 1) {
      if (!p || !V.ARMES[arme]) return frapper.call(this, mob, d, ax, ay, p, arme, force); const w = this.pouvoir(p, arme); p.arme = arme;
      let x = 1 + (w.force || 0) / 100; if (w.crit && alea() * 100 < w.crit) { x *= 2; force = Math.max(force, 1.4); } if (w.grace && mob.pv < mob.pvm / 3) x *= 2;
      frapper.call(this, mob, x > 1 ? tirage(d, x) : d, ax, ay, p, arme, force);
      if (this.mobs.has(mob.id)) { if (w.gel && !V.MONSTRES[mob.k].chef && alea() * 100 < w.gel) mob.lent = Math.max(mob.lent || 0, this.t + 1.5); }
      else if (w.soif && mob.pv <= 0 && p.pv > 0 && p.pv < p.pvMax && alea() * 100 < w.soif) { p.pv++; p.sale = true; this.fxA(p.m, p.x, p.y, ['soin', p.id]); }
    },
    blesser(p, d, dx, dy) {
      const g = this.pouvoir(p, p.arme || 'epee').garde; if (g && !(p.esq > this.t) && !(p.inv > this.t) && p.pv > 0 && alea() * 100 < g) { p.inv = this.t + .9; this.fxA(p.m, p.x, p.y, ['b', p.id]); return; }
      blesser.call(this, p, d, dx, dy);
    },
    bonusRecolte(p, res) { const n = bonusRecolte.call(this, p, res), r = res !== 'diamant' && this.pouvoir(p).recolte; return n + (r && alea() * 100 < r ? 1 : 0); },
    prise(p, mob) {
      prise.call(this, p, mob); const s = V.MONSTRES[mob.k], w = this.pouvoir(p), n = V.niveau(mob.m), f = 1 + (w.flair || 0) / 100; if (s.or && w.bourse) { const b = tirage(s.or + n, w.bourse / 100); if (b) this.gagner(p, 'or', b, mob.x, mob.y - 18); }
      // un gardien donne toujours un objet précieux la première fois, plus rarement ensuite
      if (s.chef) { const c = 'o' + mob.m; if (!p.drap[c] || alea() < .2 * f) this.trouver(p, V.forger(mob.m, w.flair, 3)); p.drap[c] = 1; } else if (s.rare) { if (alea() < .6 * f) this.trouver(p, V.forger(mob.m, w.flair, 2)); } else if (s.deg && alea() < (.04 + n * .005) * f) this.trouver(p, V.forger(mob.m, w.flair));
    },
    tresor(p, x, y) { const n = p.tres.length; tresor.call(this, p, x, y); if (p.tres.length > n && alea() < .5) this.trouver(p, V.forger(p.m, this.pouvoir(p).flair, 2)); },
    trouver(p, o) {
      if (p.rar.length >= V.SAC_RARE) { const g = V.recyclage(o); for (const r in g) p.res[r] += g[r]; p.sale = true; return this.dire(p, 'Sac d’objets plein : ' + V.nomObjet(o) + ' est changé en or.'); }
      o.i = p.rar.reduce((a, q) => Math.max(a, q.i), 0) + 1; p.rar.push(o); if (!p.porte[o.t]) { p.porte[o.t] = o.i; p.pvr = null; } this.sacRare(p); p.envoyer({ k: 'butin', o, mis: p.porte[o.t] === o.i ? 1 : 0 }); this.defi(p, o.q === 4 ? 'legende' : 'objet');
    },
    tic(dt) {
      tic.call(this, dt); this.accR = (this.accR || 0) + dt; if (this.accR < 1) return; this.accR -= 1;
      for (const p of this.joueurs.values()) { const r = this.pouvoir(p).regen; if (!r || p.pv <= 0 || p.terre || p.pv >= p.pvMax) continue; p.accR = (p.accR || 0) + r / 100; if (p.accR >= 1) { p.accR -= 1; p.pv = Math.min(p.pvMax, p.pv + 1); p.sale = true; } }
    },
  });
  Object.assign(V.DEFIS, { conte: 'Vivre une histoire lointaine', conteur: 'Vivre douze histoires lointaines', pierre: 'Lire une pierre de mémoire', chronique: 'Lire toutes les pierres de mémoire', objet: 'Trouver un objet rare', legende: 'Trouver un objet légendaire', talent: 'Choisir un premier talent' });
  const tir = A.tir;
  Object.assign(A, {
    tir(p, m) { const n = p.obj.fleche; tir.call(this, p, m); const e = this.pouvoir(p, 'arc').econome; if (p.obj.fleche < n && e && alea() * 100 < e) p.obj.fleche++; },
    porter(p, m) { const o = p.rar.find(q => q.i === m.i); if (!o) return; if (p.porte[o.t] === o.i) delete p.porte[o.t]; else p.porte[o.t] = o.i; p.pvr = null; this.sacRare(p); },
    recycler(p, m) { const n = p.rar.findIndex(q => q.i === m.i), o = p.rar[n]; if (!o || p.porte[o.t] === o.i) return; const g = V.recyclage(o); for (const r in g) this.gagner(p, r, g[r]); p.rar.splice(n, 1); this.sacRare(p); },
    // Le premier choix est offert ; changer d'avis coûte de l'or
    talent(p, m) {
      const i = m.n | 0, c = m.c ? 1 : 0; if (!possede(V.TALENTS, m.a) || i < 0 || i >= V.placesTalent(p, m.a)) return; const l = p.tal[m.a] || (p.tal[m.a] = []); if (l[i] === c || i > l.length) return;
      if (l[i] !== undefined && !this.payer(p, { or: 30 })) return; l[i] = c; p.pvr = null; this.sacRare(p); this.dire(p, V.TALENTS[m.a][i + 1][c][0] + ' : c’est appris.'); this.defi(p, 'talent');
    },
  });
})(globalThis.V = globalThis.V || {});

}).call(globalThis);
// www/js/shared/guerre.js
(function () {
// La guerre des territoires : braises, assauts, forts et Corbeau. La suite est dans conquete.js. Chargé après objets.js.
(function (V) {
  const { T, C, N } = V, M = V.Monde.prototype, A = V.ACTIONS, TAU = Math.PI * 2, alea = Math.random, ent = n => Math.floor(alea() * n), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const copie = o => JSON.parse(JSON.stringify(o));

  // m : la carte du territoire ; pres : la faction dont il est le plus proche
  V.TERRITOIRES = {
    317: { pres: 'givrefer', dep: 'ombre', r: 'fer' }, 491: { pres: 'vertebrume', dep: 'ombre', r: 'teinture' }, 567: { pres: 'ambre', dep: 'ombre', r: 'miel' },
    107: { pres: 'givrefer', dep: 'givrefer', r: 'obsidienne' }, 225: { pres: 'givrefer', dep: 'givrefer', r: 'boisdur' },
    245: { pres: 'vertebrume', dep: 'vertebrume', r: 'teinture' }, 579: { pres: 'vertebrume', dep: 'vertebrume', r: 'perle' },
    739: { pres: 'ambre', dep: 'ambre', r: 'sel' }, 601: { pres: 'ambre', dep: 'ambre', r: 'fer' },
    197: { pres: 'givrefer', dep: 'ombre', r: 'fer' }, 391: { pres: 'ambre', dep: 'ombre', r: 'boisdur' }, 703: { pres: 'vertebrume', dep: 'ombre', r: 'sel' },
  };
  // Ce que chaque paysage donne : une richesse rare, et de quoi remplir la réserve
  V.RICHESSES = {
    fer: { nom: 'Fer fin', col: '#a7b1b8', gain: { pierre: 12, minerai: 8, lingot: 2 } }, boisdur: { nom: 'Bois dur', col: '#a87245', gain: { bois: 20, vivres: 8 } }, teinture: { nom: 'Teintures', col: '#9a6fd0', gain: { herbe: 8, bois: 10 } }, miel: { nom: 'Miel', col: '#f4c95d', gain: { vivres: 18, or: 12 } },
    sel: { nom: 'Sel et épices', col: '#f1e8d4', gain: { or: 20, vivres: 8 } }, perle: { nom: 'Perles', col: '#bfe8fa', gain: { vivres: 14, or: 16 } }, obsidienne: { nom: 'Obsidienne', col: '#6a4fa0', gain: { charbon: 10, pierre: 12, minerai: 4 } },
  };
  for (const D of Object.values(V.TERRITOIRES)) { D.bien = V.RICHESSES[D.r].nom; D.gain = V.RICHESSES[D.r].gain; }
  V.RAYON_FORT = 14; V.GARDES_MAX = 6; V.gardesMax = q => (q.bourg || []).includes('caserne') ? 6 : 4; V.stockMax = q => (q.bourg || []).includes('moulin') ? 8 : 5; V.PRIX_GARDE = { vivres: 15, or: 10 }; V.OFFRANDE = { bois: 10 }; V.CAMPS = { ombre: ['l’Ombre', '#b08ae8'] };
  for (const [k, F] of Object.entries(V.FACTIONS)) V.CAMPS[k] = [F.nom, F.col];
  V.fort = m => { if (!V.TERRITOIRES[m]) return null; const [x, y] = V.borne(m); return { m, x, y: y - 7 }; };   // là où brûle le brasier
  for (const m of Object.keys(V.TERRITOIRES).map(Number)) { const f = V.fort(m); V.ajouterLieu('guerre' + m, m, f.x, f.y, 'brasier'); }
  V.TANIERES = ['Tanière', 'Camp', 'Bastion'];

  const soldat = plus => ({ pv: 5, v: 45, vue: 130, deg: 2, r: 6, or: 4, elan: 32, elanT: .36, ...plus }), archer = plus => ({ pv: 4, v: 38, vue: 140, deg: 1, r: 6, or: 4, tir: ['plume', 100, 45, 125, 1.9], ...plus });
  Object.assign(V.MONSTRES, {
    ombre: soldat(), archombre: archer(), capombre: soldat({ pv: 20, v: 42, deg: 3, r: 8, or: 18, elan: 48, elanT: .5, charge: .5, lourd: true, grand: true }),
    corbeau: { pv: 26, v: 62, vue: 230, deg: 2, r: 11, or: 30, vole: true, tir: ['plume', 105, 55, 190, 1.3], elan: 54, elanT: .55, lourd: true, grand: true },
  });
  for (const k in V.FACTIONS) { V.MONSTRES['sol_' + k] = soldat(); V.MONSTRES['arc_' + k] = archer({ tir: ['fleche_e', 110, 45, 125, 1.9] }); V.MONSTRES['cap_' + k] = { ...V.MONSTRES.capombre }; }
  const TROUPE = c => c === 'ombre' ? ['ombre', 'archombre', 'capombre'] : ['sol_' + c, 'arc_' + c, 'cap_' + c];
  Object.assign(V.HONNEUR, { conquete: 40, defense: 15, corbeau: 25 });
  Object.assign(V.DEFIS, { braise: 'Porter des braises à un brasier', conquete: 'Prendre un territoire', tenir: 'Repousser un assaut', corbeau: 'Chasser le Corbeau' });

  // Où le Corbeau peut nicher : près des ruines, au bout d'un chemin, sur une carte voisine
  const NIDS = []; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) { const m = V.carteDe(x, y); if (m && !Object.values(V.DONJONS).some(d => d.m === m) && V.tresors(m)[0] && !V.TERRITOIRES[m]) NIDS.push(m); }
  V.nidEn = m => V.tresors(m)[0];

  const { serialiser, joindre, penser, prise, tresor, bonusRecolte, finirAventure, mourir, versFoyer, tic, toucher, economie, replacer } = M;
  Object.assign(M, {
    // ---- État -------------------------------------------------------------
    guerreDe(m) { return this.g().t[m] || null; },
    // Une ancienne sauvegarde n'a pas de guerre : elle commence ici
    g() {
      if (this.guerre) return this.guerre; const s = this.gSauve || {}, t = {};
      for (const m in V.TERRITOIRES) t[m] = { de: V.TERRITOIRES[m].dep, br: {}, feu: 70, treve: 0, stock: 0, gardes: 0, plan: [], bourg: [], ...(s.t || {})[m], as: null };
      this.gardes = new Map(); return this.guerre = { t, corb: s.corb || null, corbT: s.corbT || this.t + 600, vol: s.vol || 0, n: s.n || 0, paix: s.paix || {}, seig: s.seig || {}, seigT: s.seigT || this.t + 900, iaT: s.iaT || this.t + 240, marT: s.marT || this.t + 300 };
    },
    serialiser() { const s = serialiser.call(this), g = this.g(); s.guerre = copie({ t: Object.fromEntries(Object.entries(g.t).map(([m, q]) => [m, { ...q, as: null }])), corb: g.corb && { m: g.corb.m, n: g.corb.n, t: g.corb.t }, corbT: g.corbT, vol: g.vol, n: g.n, paix: g.paix, seig: Object.fromEntries(Object.entries(g.seig).map(([k, c]) => [k, { m: c.m, n: c.n, t: c.t }])), seigT: g.seigT, iaT: g.iaT, marT: g.marT }); return s; },
    joindre(...a) { const p = joindre.apply(this, a); p.envoyer(this.etatGuerre()); return p; },
    etatGuerre() {
      const g = this.g(), t = {}; for (const m in g.t) { const q = g.t[m], a = q.as; t[m] = { de: q.de, br: q.br, feu: Math.ceil(q.feu), treve: q.treve > this.t ? Math.ceil(q.treve) : 0, stock: q.stock, gardes: q.gardes, bourg: q.bourg, raid: q.raid > this.t ? Math.ceil(q.raid) : 0, plan: q.plan.length, manque: this.manque(+m).length, as: a && { s: a.sens, qui: a.qui, n: a.n, fin: Math.ceil(a.fin), mach: Object.keys(a.mach || {}), l: a.l.filter(o => o.pv > 0).length } }; }
      return { k: 'guerre', t, corb: g.corb && { m: g.corb.m, n: g.corb.n }, n: g.n, paix: Object.fromEntries(Object.entries(g.paix).filter(([, f]) => f > this.t).map(([k, f]) => [k, Math.ceil(f)])), seig: Object.fromEntries(Object.entries(g.seig).map(([k, c]) => [k, { m: c.m, n: c.n }])) };
    },
    direFac(f, txt) { for (const p of this.joueurs.values()) if (p.faction === f) p.envoyer({ k: 'alerte', txt }); },
    sontLa(m, f) { return [...this.joueurs.values()].filter(p => p.m === +m && (!f || p.faction === f)); },
    pres(p, d = 4) { const f = V.fort(p.m); return !!f && Math.hypot((f.x + .5) * T - p.x, (f.y + .5) * T - p.y) < d * T; },

    // ---- Préparer : tout ce qu'on fait sur place rapporte des braises -----
    braise(p, n) {
      const z = V.territoireDe(p.m), q = z && this.guerreDe(z); if (!q || !p.faction || q.de === p.faction || q.as || !this.touche(p.faction, z)) return; if (z !== p.m) n /= 2; const a = q.br[p.faction] || 0; if (a >= 100) return; const b = q.br[p.faction] = Math.min(100, a + n); this.gSale = true;
      if (b >= 100) this.direFac(p.faction, 'Assez de braises ! Touche le brasier de ' + V.nomCarte(z) + ' pour lancer l’assaut.'); else if (Math.floor(b / 25) > Math.floor(a / 25)) this.dire(p, 'Braises de ta faction : ' + Math.floor(b) + ' sur 100');
    },
    prise(p, o) { prise.call(this, p, o); if (V.MONSTRES[o.k].deg) this.braise(p, 4); },
    tresor(p, x, y) { const n = p.tres.length; tresor.call(this, p, x, y); if (p.tres.length > n) this.braise(p, 15); },
    bonusRecolte(p, r) { this.braise(p, 1); return bonusRecolte.call(this, p, r); },
    finirAventure(p) { finirAventure.call(this, p); this.braise(p, 20); },
    toucher(p, l) { if (l && l.id.startsWith('guerre')) { this.gSale = true; return p.envoyer({ k: 'panneau', p: 'guerre' }); } return toucher.call(this, p, l); },

    // ---- Assauts ----------------------------------------------------------
    vague(m, a) {
      const f = V.fort(m), P = Math.max(1, this.sontLa(m).length), [s, b, c] = TROUPE(a.sens !== 'tenir' ? a.contre : a.qui), l = a.sens === 'raid' ? [s, s, b, s] : a.n === 1 ? [s, s, s] : a.n === 2 ? [s, s, b, b] : [c, s, b]; for (let i = 1; i < P; i++) l.push(s, b);
      a.l = l.map((k, i) => {
        const z = i / l.length * TAU + a.n, r = a.sens !== 'tenir' ? 3.2 : 17; let x = (f.x + .5) * T, y = (f.y + 2.5) * T;
        for (let e = 0; e < 40; e++) { const w = z + (alea() - .5) * e * .2, R = Math.max(2.5, r - e * .3), u = (f.x + .5 + Math.cos(w) * R) * T, v = (f.y + .5 + Math.sin(w) * R) * T; if (this.esp.libre(m, u, v, null, 6)) { x = u; y = v; break; } }
        return this.soldat(k, m, x, y, { siege: a.sens === 'tenir' ? m : 0, agresse: 1 });
      });
      for (const p of this.sontLa(m)) p.envoyer({ k: 'alerte', txt: a.sens === 'raid' ? 'Les gardes sortent défendre leurs réserves !' : a.n < 3 ? 'Vague ' + a.n + ' sur 3 !' : 'Dernière vague : le capitaine arrive !' }); this.gSale = true;
    },
    gagnerAssaut(m, q, a) {
      const nom = V.nomCarte(m); q.as = null; this.gSale = true; this.finMachines(m); if (a.sens === 'raid') return this.gagnerRaid(m, q, a);
      if (a.sens === 'prendre') {
        this.changer(m, q, a.qui); for (const p of this.sontLa(m, a.qui)) { this.honorer(p, V.HONNEUR.conquete); this.defi(p, 'conquete'); if (!p.bornes.includes(m)) { p.bornes.push(m); this.maj(p); } p.envoyer({ k: 'fini', n: 'Territoire conquis', d: nom + ' est à ' + V.CAMPS[a.qui][0] }); }
      } else { q.treve = this.t + 900; q.feu = Math.min(100, q.feu + 15); for (const p of this.sontLa(m, q.de)) { this.honorer(p, V.HONNEUR.defense); this.defi(p, 'tenir'); p.res.or += 25; p.sale = true; p.envoyer({ k: 'fini', n: 'Assaut repoussé', d: nom + ' tient bon, +25 or' }); } }
    },
    changer(m, q, f) { const avant = q.de; q.de = f; q.br = {}; q.feu = 70; q.treve = this.t + 900; q.stock = 0; q.gardes = 0; q.bourg = (q.bourg || []).slice(0, -1); q.pillage = 0; q.plan = f === avant ? q.plan : []; this.gSale = true; this.annonce(V.CAMPS[f][0][0].toUpperCase() + V.CAMPS[f][0].slice(1) + ' tient désormais ' + V.nomCarte(m) + '.'); },
    perdre(m, q, f, txt) { const de = q.de; q.as = null; this.finMachines(m); this.changer(m, q, f); this.direFac(de, txt || 'Le brasier de ' + V.nomCarte(m) + ' est tombé. ' + V.nomCarte(m) + ' est perdu, mais tu peux le reprendre.'); },
    rappeler(a) { for (const o of a.l) this.mobs.delete(o.id); a.l = []; },
    ticAssaut(m, q, a) {
      const camp = a.sens !== 'tenir' ? a.qui : q.de, la = this.sontLa(m, camp).filter(p => !p.terre);
      if (a.sens === 'tenir' && !a.n) {   // l'ennemi est en marche : on a le temps de venir
        if (la.some(p => this.pres(p, 22))) { a.n = 1; a.fin = this.t + 300; this.vague(m, a); } else if (this.t > a.fin) this.sansNous(m, q, a); return;
      }
      if (la.length) a.vide = 0; else a.vide = (a.vide || 0) + .5;
      this.ticMachines(m, q, a, la);
      // Un ennemi égaré revient au brasier
      if (la.length) for (const o of a.l) if (o.pv > 0 && !this.mobs.has(o.id)) { const f = V.fort(m); o.x = (f.x + .5) * T; o.y = (f.y + 2.5) * T; this.mobs.set(o.id, o); }
      if (a.sens === 'tenir' && q.feu <= 0) { this.rappeler(a); return this.perdre(m, q, a.qui); }
      if (a.vide > 30 || this.t > a.fin) {
        this.rappeler(a); this.finMachines(m); if (a.sens === 'raid') { q.as = null; this.gSale = true; return this.direFac(a.qui, 'Le raid a échoué. Les réserves sont bien gardées.'); } if (a.sens === 'prendre') { q.as = null; q.br[a.qui] = 50; this.gSale = true; return this.direFac(a.qui, 'L’assaut a échoué. La moitié des braises brûle encore : reprends des forces et recommence.'); }
        return a.vide > 30 ? this.sansNous(m, q, a) : this.gagnerAssaut(m, q, a);
      }
      if (a.l.every(o => o.pv <= 0)) { if (a.n >= 3 || a.sens === 'raid') this.gagnerAssaut(m, q, a); else { a.n++; this.vague(m, a); } }
    },
    // Personne sur place : les gardes, les murs et le feu décident
    sansNous(m, q, a) {
      const force = q.gardes * 1.5 + (q.bourg.includes('caserne') ? 1 : 0) + (q.bourg.includes('infirmerie') ? .5 : 0) + Math.min(4, (q.plan.length - this.manque(m).length) / 6) + q.feu / 40, choc = 2.5 + alea() * 6; q.as = null; q.treve = this.t + 900; this.gSale = true;
      if (force >= choc) return this.direFac(q.de, 'Les défenseurs de ' + V.nomCarte(m) + ' ont repoussé l’assaut sans toi.');
      q.feu -= 45; if (q.gardes) q.gardes--; if (q.feu <= 0) return this.perdre(m, q, a.qui); this.direFac(q.de, V.nomCarte(m) + ' a souffert, mais tient encore. Va nourrir le brasier.');
    },
    marcher(m, q, qui) { q.as = { sens: 'tenir', qui, n: 0, fin: this.t + 180, l: [] }; this.gSale = true; this.direFac(q.de, V.CAMPS[qui][0][0].toUpperCase() + V.CAMPS[qui][0].slice(1) + ' marche sur ' + V.nomCarte(m) + ' ! Tu as trois minutes pour rejoindre le brasier.'); },

    // Un assaillant vise le brasier ; il ne quitte sa route que pour un joueur tout proche
    penser(o, dt) {
      if (!o.siege || o.kt > 0 || o.st === 'elan' || o.st === 'dash' || o.st === 'sonne') return penser.call(this, o, dt);
      for (const p of this.joueurs.values()) if (p.m === o.m && p.pv > 0 && !p.terre && dist(p, o) < 58) return penser.call(this, o, dt);
      const f = V.fort(o.m), s = V.MONSTRES[o.k], gx = (f.x + .5) * T, gy = (f.y + .5) * T, q = this.guerreDe(o.m); if (o.lent > this.t) dt *= .5; o.st_t -= dt; o.st = 'cherche';
      if (Math.hypot(gx - o.x, gy - o.y) < 27) { if (o.st_t <= 0) { o.st_t = 1.5; q.feu -= s.grand ? 5 : 2.5; this.fxA(o.m, gx, gy - 6, ['d', 'pot']); this.gSale = true; } return; }
      const a = Math.atan2(gy - o.y, gx - o.x), va = z => { if (Math.abs(Math.cos(z)) > .3) o.dir = Math.cos(z) < 0 ? -1 : 1; if (this.esp.c(o.m, Math.floor((o.x + Math.cos(z) * 8) / T), Math.floor((o.y + Math.sin(z) * 8) / T)) === C.LAVE) return false; return this.esp.bouger(o, Math.cos(z) * s.v * dt, Math.sin(z) * s.v * dt, null, s.r - 1, false, s.vole); };
      if (o.det > 0) { o.det -= dt; va(o.da); return; } if (va(a)) return;
      const bx = Math.floor((o.x + Math.cos(a) * 14) / T), by = Math.floor((o.y + Math.sin(a) * 14) / T), b = this.esp.bloc(o.m, bx, by);
      if (b && b !== 9 && V.BLOCS[b].dur || b === 3) { if (alea() < (b === 2 ? .12 : V.BLOCS[b].solide ? .07 : .3)) this.mettreBloc(this.esp.cle(o.m, bx, by), 0); this.fxA(o.m, (bx + .5) * T, (by + .5) * T, ['d', 'pot']); o.det = .8; o.da = a + Math.PI; } else { o.det = .7; o.da = a + (alea() < .5 ? 1.5 : -1.5); }
    },
    // À la guerre, on se relève au fort, sans rien perdre
    versFoyer(p) { if (p.auFort) { const [x, y] = V.borne(p.auFort), l = this.arrivee(p, p.auFort, x, y); if (l) { p.m = p.auFort; [p.x, p.y] = l; return; } } versFoyer.call(this, p); },
    mourir(p) {
      const q = this.guerreDe(p.m); if (!q || !q.as || !p.faction) return mourir.call(this, p); const or = p.res.or; p.res.or = 0; p.auFort = p.m; mourir.call(this, p); p.res.or = or; p.auFort = 0; p.sale = true;
    },

    // ---- Tenir ------------------------------------------------------------
    manque(m) { const q = this.guerreDe(m); return q ? q.plan.filter(([c, b]) => (this.esp.blocs.get(c) || 0) !== b) : []; },
    ticGardes(dt) {
      const g = this.g(), G = this.gardes;
      for (const m in g.t) { const q = g.t[m], la = this.sontLa(m).length > 0, f = V.fort(+m); for (let i = 0; i < V.GARDES_MAX; i++) { const k = m + ':' + i, c = G.get(k); if (!la || i >= q.gardes || q.de === 'ombre') { if (c) G.delete(k); } else if (!c) { const l = this.arrivee({ drap: {} }, +m, f.x + [3, -3, 3, -3, 5, -5][i], f.y + [2, 2, -2, -2, 0, 0][i]) || [(f.x + 1.5) * T, (f.y + 1.5) * T]; G.set(k, { id: this.nid++, m: +m, nom: 'Garde', look: 10 + i % 3, x: l[0], y: l[1], ox: l[0], oy: l[1], dir: 1, marche: 0, cd: 0 }); } } }
      for (const c of G.values()) {
        let o = null, d = 120; for (const q of this.mobs.values()) { const s = V.MONSTRES[q.k]; if (q.m !== c.m || s.fuit || q.st === 'terre' || q.st === 'saut' || Math.hypot(q.x - c.ox, q.y - c.oy) > 170) continue; const e = dist(q, c); if (e < d) { d = e; o = q; } }
        const bx = o ? o.x : c.ox, by = o ? o.y : c.oy, arret = o ? 12 + V.MONSTRES[o.k].r : 4, dx = bx - c.x, dy = by - c.y, L = Math.hypot(dx, dy); c.marche = 0;
        if (o && L < arret + 5 && c.cd < this.t) { c.cd = this.t + 1.2; const a = Math.atan2(dy, dx); this.fxA(c.m, c.x, c.y, ['s', c.id, Math.round(a * 100) / 100, 'epee']); this.frapper(o, c.fort || 2, Math.cos(a), Math.sin(a), null, 'epee', .7); }
        if (L > arret) { const v = Math.min(L - arret + 2, 80 * dt); this.esp.bouger(c, dx / L * v, dy / L * v, {}, 4, true); c.marche = 1; } if (L > 1) c.dir = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 0 : 2) : dy > 0 ? 1 : 3;
      }
    },

    // ---- Le Corbeau, premier seigneur de l'Ombre --------------------------
    ticCorbeau() {
      const g = this.g(), c = g.corb, actifs = [...this.villages.values()].filter(v => !v.cite && [...this.joueurs.values()].some(p => p.village === v.id));
      if (!c) { if (this.t > g.corbT && actifs.length) { g.corb = { m: NIDS[ent(NIDS.length)], n: 1, t: this.t }; g.vol = this.t + 240; this.gSale = true; for (const v of actifs) for (const p of this.joueurs.values()) if (p.village === v.id) p.envoyer({ k: 'alerte', txt: 'Le Corbeau a niché près d’ici, à ' + V.nomCarte(g.corb.m) + '. Il va piller ta réserve. Menu, Guerre pour le trouver.' }); } return; }
      const [x, y] = V.nidEn(c.m), la = [...this.joueurs.values()].filter(p => p.m === c.m && p.pv > 0 && Math.hypot((x + .5) * T - p.x, (y + .5) * T - p.y) < 13 * T);
      if (c.l) {
        if (c.chef.pv <= 0) {
          for (const p of this.joueurs.values()) if (p.m === c.m && dist(p, c.chef) < 260) { this.honorer(p, V.HONNEUR.corbeau); p.res.or += 20 * c.n; p.drap.corbeau = 1; p.sale = true; this.trouver(p, V.forger(c.m, 0, 2)); this.defi(p, 'corbeau'); p.envoyer({ k: 'fini', n: 'Le Corbeau s’enfuit', d: V.TANIERES[c.n - 1] + ' détruite' }); }
          g.corb = null; g.corbT = this.t + 1500; this.gSale = true; return;
        }
        if (!this.mobs.has(c.chef.id)) { for (const o of c.l) this.mobs.delete(o.id); c.l = null; } return;   // il n'y avait plus personne
      }
      if (la.length) {
        const l = ['corbeau']; for (let i = 0; i < c.n + 1; i++) l.push('ombre'); for (let i = 1; i < c.n; i++) l.push('archombre'); if (c.n === 3) l.push('capombre');
        c.l = l.map((k, i) => { const a = i / l.length * TAU, r = i ? 2.6 : 1.2; return this.naitre(k, c.m, (x + .5 + Math.cos(a) * r) * T, (y + .5 + Math.sin(a) * r) * T); }); c.chef = c.l[0]; c.chef.pv = c.chef.pvm = Math.round(c.chef.pv * (.7 + .3 * c.n) * (1 + .5 * (la.length - 1))); for (const p of la) p.envoyer({ k: 'alerte', txt: 'Le Corbeau déploie ses ailes !' }); return;
      }
      if (c.n < 3 && this.t - c.t > 900 * c.n) { c.n++; this.gSale = true; for (const v of actifs) this.dit(v, 'Le Corbeau s’installe : sa tanière devient un ' + V.TANIERES[c.n - 1].toLowerCase() + '.'); }
      if (this.t > g.vol) { g.vol = this.t + 300; for (const v of actifs) { const r = Object.keys(v.stock).filter(k => v.stock[k] > 30 && k !== 'savoir'), k = r[ent(r.length)]; if (!k) continue; const n = Math.min(6 * c.n, Math.floor(v.stock[k] * .1)); v.stock[k] -= n; this.vSale(v); this.dit(v, 'Des corbeaux ont emporté ' + n + ' ' + V.RES[k].toLowerCase() + ' de la réserve.'); } }
    },

    // ---- Le temps passe ---------------------------------------------------
    ticGuerre() {   // toutes les demi-secondes
      const g = this.g(), actives = new Set([...this.joueurs.values()].map(p => p.faction).filter(Boolean));
      for (const k in g.t) if (g.t[k].as) { this.ticAssaut(+k, g.t[k], g.t[k].as); this.gSale = true; }
      this.ticCorbeau(); this.ticSeigneurs();
      if ((this.accG10 = (this.accG10 || 0) + .5) < 10) return; this.accG10 = 0; const nb = {}; for (const k in g.t) nb[g.t[k].de] = (nb[g.t[k].de] || 0) + 1;
      for (const k in g.t) {
        const m = +k, q = g.t[k]; if (q.as || !actives.has(q.de)) continue; const s = g.seig;
        if (s.reine && s.reine.m === m) q.feu = Math.max(0, q.feu - .5 * s.reine.n); else if (q.feu > 35) q.feu -= .15; this.gSale = true; if (q.feu <= 0) { this.perdre(m, q, 'ombre', 'Le brasier de ' + V.nomCarte(m) + ' s’est éteint faute de bois. L’Ombre a repris la place.'); continue; }
        if (q.feu < 25 && !q.faible) { q.faible = 1; this.direFac(q.de, 'Le brasier de ' + V.nomCarte(m) + ' faiblit. Apporte-lui du bois ou du charbon.'); } else if (q.feu > 40) q.faible = 0;
        q.pousse = (q.pousse || 0) + 10; if (q.pousse >= (q.bourg.includes('moulin') ? 160 : 240)) { q.pousse = 0; if (q.stock < V.stockMax(q) && !(s.ronce && s.ronce.m === m)) q.stock++; }
      }
      if (actives.size) this.strategie(g, actives, nb);
    },
    tic(dt) {
      this.g(); this.ticGardes(dt); tic.call(this, dt); this.accG = (this.accG || 0) + dt; if (this.accG < .5) return; this.accG -= .5; this.ticGuerre();
      if (this.gSale) { this.gSale = false; const s = JSON.stringify(this.etatGuerre()); if (s !== this.gDit) { this.gDit = s; this.tous(JSON.parse(s)); } }
    },
  });

  const aMoi = (w, p, d) => { const q = w.guerreDe(p.m); return q && p.faction && w.pres(p, d) ? q : null; }, { bloc, fonder } = A;
  Object.assign(A, {
    offrir(p) {
      const q = aMoi(this, p); if (!q || q.as && q.as.sens !== 'tenir') return; const mien = q.de === p.faction; if (!mien && !this.touche(p.faction, p.m)) return this.dire(p, 'Ton camp ne touche pas encore ce territoire. Prends d’abord un territoire voisin.');
      if (mien && q.feu >= 99) return this.dire(p, 'Le brasier brûle déjà très haut.'); if (!mien && (q.br[p.faction] || 0) >= 100) return this.dire(p, 'Il y a assez de braises. Lance l’assaut !');
      if (mien && Math.floor(p.res.charbon) >= 3) { p.res.charbon -= 3; q.feu = Math.min(100, q.feu + 20); } else { if (!this.payer(p, V.OFFRANDE)) return; if (mien) q.feu = Math.min(100, q.feu + 15); else this.braise(p, 10); }
      p.sale = true; this.gSale = true; this.fxA(p.m, p.x, p.y, ['soin', p.id]); this.defi(p, 'braise');
    },
    assaut(p) {
      const q = aMoi(this, p, 6); if (!q || q.de === p.faction || q.as) return; if (!this.touche(p.faction, p.m)) return this.dire(p, 'Ton camp ne touche pas ce territoire.'); if (this.enPaix(p.faction, q.de)) return this.dire(p, 'Un traité te lie à ' + V.CAMPS[q.de][0] + '.'); if ((q.br[p.faction] || 0) < 100) return this.dire(p, 'Il faut 100 braises pour lancer l’assaut.');
      if (q.treve > this.t && q.de !== 'ombre') return this.dire(p, 'Une trêve protège ce territoire encore ' + Math.ceil((q.treve - this.t) / 60) + ' min.');
      q.as = { sens: 'prendre', qui: p.faction, contre: q.de, n: 1, fin: this.t + 300, l: [] }; this.vague(p.m, q.as);
    },
    garde(p) { const q = aMoi(this, p, 6); if (!q || q.de !== p.faction) return; if (q.gardes >= V.gardesMax(q)) return this.dire(p, 'Le fort est complet.'); if (!this.payer(p, V.PRIX_GARDE)) return; q.gardes++; this.gSale = true; this.dire(p, 'Un garde prend son poste.'); },
    richesse(p) { const q = aMoi(this, p, 6); if (!q || q.de !== p.faction || !q.stock) return; const D = V.TERRITOIRES[p.m], g = D.gain; for (const r in g) this.gagner(p, r, g[r] * q.stock); this.donnerBien(p, D.r, q.stock); this.defi(p, 'bien'); q.stock = 0; this.gSale = true; },
    reparer(p) {
      const q = aMoi(this, p, 6); if (!q || q.de !== p.faction || q.as) return; let n = 0, l = this.manque(p.m); if (!l.length) return this.dire(p, 'Tout est debout.');
      for (const [c, b] of l) { const i = c - p.m * 1e6, x = i % N, y = Math.floor(i / N); if (this.esp.blocs.has(c) || [...this.joueurs.values(), ...this.mobs.values(), ...this.gardes.values()].some(o => o.m === p.m && Math.abs(o.x / T - x - .5) < 1.1 && Math.abs(o.y / T - y - .5) < 1.1)) continue; if (!this.peut(p, V.BLOCS[b].cout)) { this.dire(p, 'Il manque des matériaux pour finir.'); break; } this.payer(p, V.BLOCS[b].cout); this.mettreBloc(c, b); n++; }
      if (n) this.dire(p, n + (n > 1 ? ' blocs remis' : ' bloc remis') + ' en place.'); this.gSale = true;
    },
    // Le fort se bâtit avec les blocs du jeu ; son plan est gardé pour les réparations
    bloc(p, m) {
      const q = this.guerreDe(p.m), f = q && V.fort(p.m), x = m.x | 0, y = m.y | 0; if (!q || Math.hypot(x - f.x, y - f.y) > V.RAYON_FORT) return bloc.call(this, p, m);
      if (q.de !== p.faction) return this.dire(p, 'Ce fort est tenu par ' + V.CAMPS[q.de][0] + '. Prends d’abord le territoire.');
      const c = this.esp.cle(p.m, x, y), a = this.esp.blocs.get(c) || 0; bloc.call(this, p, m); const b = this.esp.blocs.get(c) || 0; if (a === b || b === 9) return;
      const i = q.plan.findIndex(l => l[0] === c); if (i >= 0) q.plan.splice(i, 1); if (b) { q.plan.push([c, b]); if (q.plan.length > 300) q.plan.shift(); } this.gSale = true;
    },
    fonder(p, m) { if (V.TERRITOIRES[p.m]) return this.dire(p, 'Les factions se disputent cette terre. Fonde ton village sur une autre carte.'); return fonder.call(this, p, m); },
  });
})(globalThis.V);

}).call(globalThis);
// www/js/shared/montures.js
(function () {
// Les montures : aller plus vite d'une carte à l'autre, jamais se battre mieux. Chargé après guerre.js.
(function (V) {
  const { T, C } = V, M = V.Monde.prototype, A = V.ACTIONS;
  // v : combien de fois plus vite qu'à pied. Les plus lentes sont bon marché, les plus rapides se méritent.
  V.MONTURES = {
    ane: { nom: 'Âne têtu', v: 1.4, cout: { vivres: 10, or: 6 } }, poney: { nom: 'Poney pie', v: 1.55, cout: { vivres: 15, or: 10 } }, bai: { nom: 'Cheval bai', v: 1.7, cout: { vivres: 20, or: 15 } },
    blanc: { nom: 'Cheval blanc', v: 1.75, cout: { vivres: 20, or: 30 } }, noir: { nom: 'Cheval noir', v: 1.75, cout: { vivres: 20, or: 30 } }, alezan: { nom: 'Alezan de course', v: 1.85, cout: { vivres: 30, or: 80 } }, autruche: { nom: 'Grande autruche', v: 1.95, cout: { vivres: 40, or: 130 } },
    renne: { nom: 'Renne des neiges', v: 1.8, cout: { vivres: 25, or: 40 }, faction: 'givrefer' }, cerf: { nom: 'Grand cerf', v: 1.8, cout: { vivres: 25, or: 40 }, faction: 'vertebrume' }, dromadaire: { nom: 'Dromadaire', v: 1.8, cout: { vivres: 25, or: 40 }, faction: 'ambre' },
    ombrel: { nom: 'Coursier d’ombre', v: 1.95, cout: { vivres: 25, or: 60 }, drap: 'corbeau', dit: 'Pour qui a chassé le Corbeau' },
    louve: { nom: 'Louve géante', v: 2, cout: { vivres: 60, or: 180 } }, aurore: { nom: 'Coursier de l’Aube', v: 2.1, cout: { vivres: 60, or: 250, diamant: 3 }, drap: 'aube', dit: 'Pour qui a réuni les éclats de l’Aube' },
    lama: { nom: 'Lama laineux', v: 1.5, cout: { vivres: 12, or: 8 } }, laie: { nom: 'Grand sanglier', v: 1.65, cout: { vivres: 20, or: 14 } }, panthere: { nom: 'Panthère noire', v: 1.9, cout: { vivres: 45, or: 110 } }, licorne: { nom: 'Licorne', v: 2.05, cout: { vivres: 60, or: 220, diamant: 2 } },
  };
  V.allure = p => (V.MONTURES[p.mon && p.mon.c] || V.MONTURES.bai).v;
  V.PNJ.push({ id: 'berengere', nom: 'Bérengère', x: 138.5, y: 153.6, look: 15, m: 0, objet: undefined });
  V.montureOuverte = (p, k) => { const q = V.MONTURES[k]; return !!q && (!q.faction || p.faction === q.faction) && (!q.drap || !!p.drap[q.drap]); };
  Object.assign(V.DEFIS, { monture: 'Monter en selle' });
  const { joindre, blesser, carteVisite, replacer } = M, { mv, parler } = A;
  Object.assign(M, {
    joindre(...a) { const p = joindre.apply(this, a); p.mon = p.mon || { a: [], c: '' }; p.selle = 0; return p; },
    carteVisite(p) { return [...carteVisite.call(this, p), p.mon ? p.mon.c : '']; },
    descendre(p) { if (!p.selle) return; p.selle = 0; p.cdM = this.t + .6; p.sale = true; },
    blesser(p, ...a) { const v = p.pv; blesser.call(this, p, ...a); if (p.pv < v) { p.touche = this.t; this.descendre(p); } },
    replacer(p) { if (!V.surf(p.m)) this.descendre(p); replacer.call(this, p); },
    selleOk(p) { return V.surf(p.m) && !(this.esp.c(p.m, Math.floor(p.x / T), Math.floor(p.y / T)) <= C.EAU && !this.esp.gel.has(p.m)); },
  });
  // Combattre, bâtir ou récolter se fait à pied
  for (const k of ['atk', 'tir', 'sort', 'lueur', 'esquive', 'use', 'bloc', 'dormir', 'relever']) { const f = A[k]; if (f) A[k] = function (p, m) { this.descendre(p); return f.call(this, p, m); }; }
  Object.assign(A, {
    mv(p, m) { mv.call(this, p, m); if (p.selle && !this.selleOk(p)) this.descendre(p); },
    parler(p, m) {
      const n = m.id === 'berengere' && V.PNJ.find(q => q.id === m.id); if (!n) return parler.call(this, p, m); if (p.m !== n.m || Math.hypot(n.x * T - p.x, n.y * T - p.y) > 3 * T) return;
      if (!p.drap.ecurie) { p.drap.ecurie = 1; p.sale = true; return p.envoyer({ k: 'dlg', nom: n.nom, txt: 'Doucement, elles ont l’oreille fine. Avec une bonne monture, tu traverseras une carte presque deux fois plus vite. L’âne est lent mais ne coûte presque rien, la louve file comme le vent. On met pied à terre pour se battre, et elle attend tout près. Reviens me parler pour en choisir une.' }); }
      p.envoyer({ k: 'panneau', p: 'ecurie' });
    },
    acheterMonture(p, m) {
      const n = V.PNJ.find(q => q.id === 'berengere'), k = typeof m.t === 'string' && Object.prototype.hasOwnProperty.call(V.MONTURES, m.t) ? m.t : ''; if (!k) return;
      if (p.mon.a.includes(k)) { p.mon.c = k; p.sale = true; return this.redire(p); }
      if (p.m !== n.m || Math.hypot(n.x * T - p.x, n.y * T - p.y) > 5 * T) return this.dire(p, 'Va voir Bérengère, à l’est de la place de Valombre.'); if (!V.montureOuverte(p, k) || !this.payer(p, V.MONTURES[k].cout)) return;
      p.mon.a.push(k); p.mon.c = k; p.sale = true; this.redire(p); this.dire(p, V.MONTURES[k].nom + ' : à toi ! Touche le bouton en forme de fer à cheval pour monter.');
    },
    monter(p) {
      if (p.selle) return this.descendre(p); if (!p.mon.c || p.cdM > this.t || p.pv <= 0) return; if (!this.selleOk(p)) return this.dire(p, 'Ta monture ne peut pas te suivre ici.');
      if (this.t - (p.touche ?? -99) < 3) return this.dire(p, 'Pas en plein combat. Attends un instant.'); p.selle = 1; p.sale = true; p.peche = null; this.defi(p, 'monture');
    },
  });
})(globalThis.V);

}).call(globalThis);
// www/js/shared/betes.js
(function () {
// Les animaux à apprivoiser, le bétail du village et les trois colosses. Chargé après montures.js.
(function (V) {
  const { T, C, N } = V, TAU = Math.PI * 2, alea = Math.random, dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), M = V.Monde.prototype, A = V.ACTIONS;
  const possede = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);

  // ---- Familiers ----
  V.FAMILIERS = {
    loup: { nom: 'Loup gris', bio: ['neige', 'foret', 'monts', 'royaume'], deg: 1, cd: 1.4, mange: { vivres: 4 }, desc: 'Mord les monstres qui t’approchent.' },
    faucon: { nom: 'Faucon', bio: ['plaine', 'desert', 'monts', 'iles', 'royaume'], vole: true, repere: true, deg: 2, cd: 4, don: [['or', 4], ['herbe', 1], ['vivres', 3], ['fleche', 4]], mange: { vivres: 4 }, desc: 'Repère les trésors, fond sur les monstres et rapporte des trouvailles.' },
    renard: { nom: 'Renard roux', bio: ['plaine', 'foret', 'neige', 'royaume'], deg: 1, cd: 1.2, don: [['or', 5], ['herbe', 1], ['charbon', 2]], e: { flair: 15 }, mange: { vivres: 4 }, desc: 'Déniche des trouvailles, et les objets rares se montrent plus souvent.' },
    ours: { nom: 'Ours brun', bio: ['foret', 'monts'], deg: 3, cd: 2.2, e: { garde: 5 }, mange: { vivres: 8 }, desc: 'Lent mais très fort. Il encaisse parfois un coup à ta place.' },
    hibou: { nom: 'Grand hibou', bio: ['foret', 'marais', 'neige'], vole: true, repere: true, deg: 1, cd: 2.4, e: { crit: 4 }, mange: { vivres: 4 }, desc: 'Repère les trésors, et ses yeux perçants rendent tes coups plus précis.' },
    loutre: { nom: 'Loutre', bio: ['marais', 'iles'], deg: 1, cd: 1.6, don: [['vivres', 5], ['vivres', 4], ['or', 3]], e: { recolte: 10 }, mange: { vivres: 4 }, desc: 'Rapporte du poisson, et t’aide à récolter davantage.' },
    lezard: { nom: 'Lézard de feu', bio: ['volcan', 'desert'], deg: 2, cd: 1.5, e: { force: 6 }, mange: { charbon: 3 }, desc: 'Mord et brûle. Sa chaleur renforce tes coups.' },
  };
  V.CONFIANCE = 4;   // repas à donner pour gagner sa confiance
  V.repasFam = k => Object.entries(V.FAMILIERS[k].mange).map(([r, n]) => n + ' ' + V.RES[r].toLowerCase()).join(' et ');
  for (const k in V.FAMILIERS) V.MONSTRES['doux_' + k] = { pv: 9, v: 34, vue: 0, deg: 0, r: 7, or: 0, fuit: true, doux: k, vole: !!V.FAMILIERS[k].vole };
  Object.assign(V.DEFIS, { ami: 'Apprivoiser un animal', amis: 'Apprivoiser le loup et le faucon', menagerie: 'Apprivoiser sept animaux différents', troupeau: 'Soigner ses animaux', geant: 'Vaincre un colosse', geants: 'Vaincre les trois colosses' });
  Object.assign(V.HONNEUR, { ami: 15, geant: 60 });

  // ---- Colosses : ils changent de carte au fil du temps, et tout le monde les voit au même endroit ----
  V.GEANTS = {
    mammouth: { nom: 'Mammouth des glaces', bio: ['neige', 'monts'], craint: 'baton', conseil: 'Il craint le feu : prends un bâton de mage. Quand il charge, laisse-le finir sa course, il reste étourdi.' },
    tortue: { nom: 'Tortue-montagne', bio: ['plaine', 'foret', 'marais', 'iles'], craint: 'lanterne', conseil: 'La lumière d’une lanterne la fait sortir de sa carapace. Écarte-toi quand le sol rougit.' },
    scarabee: { nom: 'Scarabée colosse', bio: ['desert', 'volcan'], craint: 'arc', conseil: 'Sa cuirasse a des fentes : tire à l’arc, de loin. Il appelle des scorpions à l’aide.' },
  };
  Object.assign(V.MONSTRES, {
    mammouth: { pv: 48, v: 34, vue: 170, deg: 3, r: 20, or: 40, chef: true, geant: true, lourd: true }, tortue: { pv: 56, v: 20, vue: 160, deg: 3, r: 22, or: 40, chef: true, geant: true, lourd: true }, scarabee: { pv: 44, v: 30, vue: 180, deg: 2, r: 19, or: 40, chef: true, geant: true, lourd: true },
  });
  Object.assign(V.NOMS_MOB, { mammouth: 'mammouths', tortue: 'tortues-montagnes', scarabee: 'scarabées colosses' });
  V.ETAPE_GEANT = 1500;
  const routes = {};
  V.geantEn = (k, t) => {
    const l = routes[k] || (routes[k] = (() => { const r = []; for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) { const m = V.carteDe(x, y), n = Math.max(Math.abs(x), Math.abs(y)); if (n > 1 && V.GEANTS[k].bio.includes(V.biome(m)) && !V.hameau(m) && !V.fort(m)) r.push(m); } return r; })());
    const i = Object.keys(V.GEANTS).indexOf(k), u = t / V.ETAPE_GEANT + i / 3, n = Math.floor(u); return { n, m: l[Math.floor(V.hash(n, i, 880) * l.length)], reste: (1 - (u - n)) * V.ETAPE_GEANT };
  };

  const { joindre, creatureRare, frapper, moiPlus, suiveurs, tic, replacer, quitter, economie } = M;
  Object.assign(M, {
    joindre(...a) { const p = joindre.apply(this, a); p.fam = p.fam || { a: [], c: '' }; this.direGeants(p); return p; },
    quitter(p) { quitter.call(this, p); if (this.fams) this.fams.delete(p.id); },
    moiPlus(p) { return { ...moiPlus.call(this, p), fam: p.fam }; },
    suiveurs() { return [...suiveurs.call(this), ...(this.fams ? this.fams.values() : [])]; },
    creatureRare(m) {
      const r = creatureRare.call(this, m); if (r || alea() > .07 || V.sombre(m)) return r; const b = V.biome(m), l = Object.keys(V.FAMILIERS).filter(k => V.FAMILIERS[k].bio.includes(b) && [...this.joueurs.values()].some(p => p.m === m && p.fam && !p.fam.a.includes(k))), k = l[Math.floor(alea() * l.length)];
      return k && ![...this.mobs.values()].some(o => o.m === m && V.MONSTRES[o.k].doux) ? 'doux_' + k : r;
    },
    frapper(mob, d, ax, ay, p, arme, force) {
      const s = V.MONSTRES[mob.k];
      if (s.doux) { if (!p) return; this.mobs.delete(mob.id); this.fxA(mob.m, mob.x, mob.y, ['d', mob.k]); return this.dire(p, V.FAMILIERS[s.doux].nom + ' : tu lui as fait peur, il s’enfuit.'); }
      if (s.geant) { if (p && V.GEANTS[mob.k].craint === arme && !this.froid) { d *= 2; if (!mob.dit) { mob.dit = 1; this.dire(p, 'Touché ! Il craint cette arme.'); } } const par = mob.par; frapper.call(this, mob, d, ax, ay, p, arme, force); if (mob.pv <= 0 && !this.mobs.has(mob.id)) this.geantVaincu(mob, mob.par || par); return; }
      frapper.call(this, mob, d, ax, ay, p, arme, force);
    },
    // ---- Familier : suit, aide, jamais blessé ----
    ticFamiliers(dt) {
      const F = this.fams || (this.fams = new Map());
      for (const p of this.joueurs.values()) {
        const k = p.fam && p.fam.c, F1 = V.FAMILIERS[k], sol = F1 && !F1.vole; let c = F.get(p.id); if (!k || p.drap.vogue && sol) { F.delete(p.id); continue; }
        if (!c || c.fk !== k) F.set(p.id, c = { id: this.nid++, k: 'fam_' + k, fk: k, m: -1, x: 0, y: 0, dir: 1, marche: 0, cd: this.t + 2, don: this.t + 60, a: 0 });
        if (c.m !== p.m || dist(c, p) > 170) { c.m = p.m; c.x = p.x - 12; c.y = p.y + 4; if (sol) { const l = this.arrivee(p, p.m, Math.floor(p.x / T), Math.floor(p.y / T)); if (l) [c.x, c.y] = l; } if (F1.repere) this.reperer(p); }
        let bx = p.x, by = p.y, arret = sol ? 30 : 8, proie = null, d = sol ? 80 : 110; if (!sol) { c.a += dt * 1.6; bx += Math.cos(c.a) * 26; by += Math.sin(c.a) * 16 - 6; }
        for (const o of this.mobs.values()) { const s = V.MONSTRES[o.k]; if (o.m !== p.m || s.fuit || s.cache && o.st === 'erre' || o.st === 'terre' || o.st === 'saut') continue; const e = dist(o, p); if (e < d) { d = e; proie = o; } }
        if (proie && (sol || c.cd < this.t)) {
          bx = proie.x; by = proie.y; arret = V.MONSTRES[proie.k].r + 8;
          if (c.cd < this.t && dist(c, proie) < arret + 6) { c.cd = this.t + F1.cd; const a = Math.atan2(proie.y - c.y, proie.x - c.x); this.frapper(proie, F1.deg + Math.floor(V.niveau(p.m) / 3), Math.cos(a), Math.sin(a), p, 'croc', .5); }
        }
        const dx = bx - c.x, dy = by - c.y, L = Math.hypot(dx, dy); c.marche = 0;
        if (L > arret) { const v = Math.min(L - arret + 1, (L > 70 ? 165 : proie ? 110 : 92) * dt), ox = c.x; if (!sol) { c.x += dx / L * v; c.y += dy / L * v; } else this.esp.bouger(c, dx / L * v, dy / L * v, p.drap, 4, true); c.marche = 1; if (Math.abs(dx) > 3) c.dir = dx < 0 ? -1 : 1; if (sol && Math.abs(c.x - ox) < .05 && L > 90) c.m = -1; }
        if (c.don < this.t && V.surf(p.m) && F1.don) { c.don = this.t + 90 + alea() * 60; const [r, n] = F1.don[Math.floor(alea() * F1.don.length)]; this.gagner(p, r === 'fleche' && !V.tireur(p) ? 'or' : r, n, c.x, c.y - 10); }
      }
      for (const id of [...F.keys()]) if (!this.joueurs.has(id)) F.delete(id);
    },
    reperer(p) {
      const l = V.surf(p.m) ? V.tresors(p.m).filter((q, i) => !p.tres.includes(p.m * 2 + i)) : []; if (!l.length || p.vuF === p.m) return; p.vuF = p.m;
      const [x, y] = l.sort((a, b) => Math.hypot(a[0] * T - p.x, a[1] * T - p.y) - Math.hypot(b[0] * T - p.x, b[1] * T - p.y))[0]; p.envoyer({ k: 'repere', m: p.m, x, y }); this.dire(p, V.FAMILIERS[p.fam.c].nom + ' : il a repéré un trésor : il est marqué sur ta carte.');
    },
    // ---- Bétail ----
    economie() {
      economie.call(this);
      for (const b of this.esp.bats.values()) {
        const d = V.BATIMENTS[b.t]; if (!d.betail) continue; const v = this.villages.get(b.v); if (!v || v.cite) continue; const la = [...this.joueurs.values()].some(p => p.village === v.id), f = la ? 1 : .25, r = d.betail;
        v.stock[r] = Math.max(v.stock[r], Math.min(V.AGES[v.age].plafond, v.stock[r] + (b.n || 2) * (r === 'laine' ? .12 : .22) * f)); if ((b.n || 2) < 6 && v.stock.vivres > 12 && alea() < .05 * f) { b.n = (b.n || 2) + 1; this.pour(b.m, { k: 'bat+', b: this.bPublic(b) }); this.dit(v, r === 'laine' ? 'Un agneau est né à la bergerie !' : 'Un poussin a éclos au poulailler !'); }
      }
    },
    // ---- Colosses ----
    direGeants(p) { p.envoyer({ k: 'geants', l: Object.fromEntries(Object.entries(this.geants || {}).map(([k, g]) => [k, [g.n, g.m, g.x, g.y, g.mort ? 1 : 0]])) }); },
    ticGeants() {
      const G = this.geants || (this.geants = {}); let neuf = false;
      for (const k in V.GEANTS) {
        const e = V.geantEn(k, this.t); let g = G[k]; if (g && g.n !== e.n) { const o = this.mobs.get(g.mob); if (o && o.agresse && [...this.joueurs.values()].some(p => p.m === o.m && dist(p, o) < 220)) continue; if (o) this.mobs.delete(o.id); g = null; delete G[k]; neuf = true; }
        const la = [...this.joueurs.values()].filter(p => p.m === e.m); if (!la.length) continue;
        if (!g) { const [x, y] = V.borne(e.m), l = this.lieuProche({ m: e.m, x: (x + .5) * T, y: (y + 1.5) * T }, 28, 55) || [x + 6, y + 6]; g = G[k] = { n: e.n, m: e.m, x: l[0], y: l[1], mob: 0, mort: false }; neuf = true; for (const p of la) p.envoyer({ k: 'alerte', txt: 'Le sol tremble. ' + V.GEANTS[k].nom + ' est sur cette carte !' }); }
        if (!g.mort && !this.mobs.has(g.mob) && la.some(p => Math.hypot(g.x * T - p.x, g.y * T - p.y) < 27 * T)) { const o = this.naitre(k, g.m, (g.x + .5) * T, (g.y + .5) * T, { st_t: 2 }); o.pv = o.pvm = Math.round(o.pv * (1 + .5 * (la.length - 1))); g.mob = o.id; }
      }
      if (neuf) for (const p of this.joueurs.values()) this.direGeants(p);
    },
    geantVaincu(mob, par) {
      const k = mob.k, g = this.geants && this.geants[k]; if (g) g.mort = true; this.fxA(mob.m, mob.x, mob.y, ['boum']);
      for (const id of (par || new Map()).keys()) {
        const p = this.joueurs.get(id); if (!p || p.m !== mob.m) continue; const neuf = !p.drap['ge_' + k]; p.drap['ge_' + k] = 1; p.res.diamant += 3; if (neuf) { p.pvMax += 2; p.pv = p.pvMax; } p.sale = true; this.honorer(p, neuf ? V.HONNEUR.geant : 15); this.trouver(p, V.forger(mob.m, 0, neuf ? 4 : 3)); this.defi(p, 'geant'); if (Object.keys(V.GEANTS).every(q => p.drap['ge_' + q])) this.defi(p, 'geants');
        p.envoyer({ k: 'fini', n: V.GEANTS[k].nom, d: 'Colosse vaincu' }); if (neuf) p.envoyer({ k: 'dlg', nom: V.GEANTS[k].nom, txt: 'Le colosse s’allonge dans un long soupir, et la terre redevient calme. Tu gagnes un cœur, 3 diamants, un objet rare et un trophée pour ta maison.' });
      }
      for (const p of this.joueurs.values()) this.direGeants(p);
    },
    colosse(o, s, dt, c, d, vers, aller) {
      const rage = o.pv < o.pvm / 2, passe = (st, t) => { o.st = st; o.st_t = t; }, deg = s.deg + Math.min(2, o.plus);
      if (!c || d > (o.agresse ? 260 : s.vue)) { if (o.pv < o.pvm) o.pv = Math.min(o.pvm, o.pv + dt * 1.5); if (o.st !== 'erre') passe('erre', 1); if (o.st_t <= 0) { o.st_t = 3 + alea() * 3; o.a = Math.hypot(o.ox - o.x, o.oy - o.y) > 70 ? Math.atan2(o.oy - o.y, o.ox - o.x) : alea() * TAU; } aller(o.a, s.v * .4); return; }
      if (o.st === 'sonne') { if (o.st_t <= 0) passe('cherche', 1); return; }
      if (o.st === 'charge') { const x = o.x, y = o.y, ok = aller(o.ca, 185); if (!ok || o.st_t <= 0 || Math.hypot(o.x - x, o.y - y) < .3) { this.onde(o, 30, deg); passe('sonne', 2.6); } return; }
      if (o.st === 'vise') {
        if (o.st_t > 0) return;
        if (o.k === 'mammouth' && o.coup) { o.ca = vers; return passe('charge', 1.3); }
        this.onde(o, 52, deg); if (o.k === 'tortue') for (let i = 0, n = rage ? 12 : 8, z = alea(); i < n; i++) this.tirer(o.m, o.x, o.y - 8, (i + z) / n * TAU, 78, 2, 0, 'caillou', 2.2);
        if (o.k === 'scarabee' && o.coup) for (let i = 0; i < (rage ? 3 : 2); i++) { if ([...this.mobs.values()].filter(q => q.sbire === o.id).length > 4) break; const a = alea() * TAU, x = o.x + Math.cos(a) * 34, y = o.y + Math.sin(a) * 34; if (this.esp.libre(o.m, x, y)) this.naitre('scorpion', o.m, x, y, { sbire: o.id }); }
        return passe('sonne', rage ? 1.7 : 2.2);
      }
      aller(vers, s.v * (rage ? 1.4 : 1)); o.st = 'cherche'; if (o.st_t <= 0 && d < 130) { o.coup = !o.coup; const charge = o.k === 'mammouth' && o.coup; if (!charge && d > 62 && o.k !== 'tortue' && !(o.k === 'scarabee' && o.coup)) return; passe('vise', .95); if (!charge) this.zone(o.m, o.x, o.y, 52, .95); }
    },
    tic(dt) { this.ticFamiliers(dt); if ((this.accGeant = (this.accGeant || 0) + dt) > 1) { this.accGeant = 0; this.ticGeants(); } tic.call(this, dt); },
  });
  Object.assign(A, {
    apprivoiser(p, m) {
      const o = this.mobs.get(m.id), k = o && V.MONSTRES[o.k].doux; if (!k || o.m !== p.m || dist(o, p) > 40 || p.cdU > this.t) return; p.cdU = this.t + .9; const F = V.FAMILIERS[k];
      if (p.fam.a.includes(k)) return this.dire(p, 'Tu as déjà un ami de cette espèce.'); if (!this.payer(p, F.mange)) return this.dire(p, 'Il a faim. Il te faut ' + V.repasFam(k) + '.');
      const f = o.conf || (o.conf = {}); f[p.id] = (f[p.id] || 0) + 1; o.pause = true; o.st_t = 4; this.fxA(o.m, o.x, o.y, ['soin', o.id]); if (f[p.id] < V.CONFIANCE) return this.dire(p, F.nom + ' : ' + ['il renifle, méfiant.', 'il avance d’un pas.', 'il mange presque dans ta main.'][f[p.id] - 1]);
      this.mobs.delete(o.id); p.fam.a.push(k); p.fam.c = k; p.sale = true; this.honorer(p, V.HONNEUR.ami); this.defi(p, 'ami'); if (['loup', 'faucon'].every(q => p.fam.a.includes(q))) this.defi(p, 'amis'); if (p.fam.a.length >= 7) this.defi(p, 'menagerie'); p.envoyer({ k: 'fini', n: F.nom, d: 'Un nouvel ami' }); this.dire(p, F.nom + ' te suit. ' + F.desc);
    },
    familier(p, m) { const k = m.t || ''; if (k && !p.fam.a.includes(k)) return; p.fam.c = k; p.sale = true; this.redire(p); },
    soigner(p, m) {
      const b = this.esp.bats.get(m.id), v = this.vil(p), r = b && V.BATIMENTS[b.t].betail; if (!r || !v || b.v !== v.id || b.m !== p.m || Math.hypot((b.x + 1) * T - p.x, (b.y + 1) * T - p.y) > 6 * T) return; const j = Math.floor(this.t / V.JOUR);
      if (b.soin === j) return this.dire(p, 'Ils sont déjà soignés. Reviens demain.'); b.soin = j; this.gagner(p, r, (b.n || 2) * (r === 'laine' ? 1 : 2)); this.fxA(p.m, p.x, p.y, ['soin', p.id]); this.defi(p, 'troupeau'); this.dire(p, r === 'laine' ? 'Tu tonds les moutons, ravis.' : 'Tu ramasses les œufs encore tièdes.');
    },
  });
})(globalThis.V);

}).call(globalThis);
// www/js/shared/mer.js
(function () {
// Les bateaux, les passages par la mer, les épaves et les poissons. Chargé après betes.js.
(function (V) {
  const { T, C, N } = V, alea = Math.random, M = V.Monde.prototype, A = V.ACTIONS, eau = c => c === C.EAU || c === C.MER;
  V.BATEAUX = {
    barque: { nom: 'Barque', cout: { bois: 40 }, v: 1.2, desc: 'Petite et sûre. Vogue sur les lacs et la mer.' },
    voilier: { nom: 'Voilier', cout: { bois: 90, laine: 12, lingot: 4 }, v: 1.6, desc: 'Le vent dans le dos, presque aussi vite qu’un cheval.' },
  };
  Object.assign(V.DEFIS, { voile: 'Prendre la mer', epave: 'Fouiller une épave', dixep: 'Fouiller dix épaves', large: 'Changer de carte par la mer' });
  Object.assign(V.HONNEUR, { epave: 6 });
  // Épaves : en eau profonde, trois dans l'archipel, une au plus ailleurs
  const memo = new Map();
  V.epaves = (seed, m) => {
    if (!V.surf(m) || V.sombre(m)) return []; let l = memo.get(m); if (l) return l; const k = V.naturel(seed, m).cases, max = V.biome(m) === 'iles' ? 3 : 1; l = [];
    for (let i = 0; i < 260 && l.length < max; i++) { const x = 10 + Math.floor(V.hash(i, m, 901) * 236), y = 10 + Math.floor(V.hash(i, m, 902) * 236); let ok = !l.some(q => Math.hypot(q[0] - x, q[1] - y) < 34); for (let b = -3; b <= 3 && ok; b++) for (let a = -3; a <= 3; a++) if (!eau(k[(y + b) * N + x + a])) { ok = false; break; } if (ok) l.push([x, y]); }
    if (memo.size > 60) memo.clear(); memo.set(m, l); return l;
  };
  /* Poissons : bio, là où il vit ; nuit, temps, large (en bateau), saison ; rare de 1 (commun) à 4 */
  V.POISSONS = {
    gardon: { nom: 'Gardon', r: 1 }, perche: { nom: 'Perche', r: 1 }, truite: { nom: 'Truite', r: 2, bio: ['monts', 'foret', 'royaume'] }, carpe: { nom: 'Carpe', r: 1, bio: ['plaine', 'marais', 'royaume'] }, brochet: { nom: 'Brochet', r: 2, bio: ['plaine', 'foret', 'royaume'] },
    anguille: { nom: 'Anguille', r: 2, bio: ['marais'], nuit: 1 }, silure: { nom: 'Silure moustachu', r: 3, bio: ['marais'] }, omble: { nom: 'Omble des glaces', r: 2, bio: ['neige'] }, esturgeon: { nom: 'Esturgeon', r: 3, bio: ['neige', 'monts'] }, oasis: { nom: 'Poisson d’oasis', r: 2, bio: ['desert'] }, braise: { nom: 'Poisson-braise', r: 3, bio: ['volcan'] },
    mulet: { nom: 'Mulet', r: 1, bio: ['iles'] }, dorade: { nom: 'Dorade', r: 2, bio: ['iles'] }, lune: { nom: 'Poisson-lune', r: 3, nuit: 1 }, pluie: { nom: 'Saute-pluie', r: 2, temps: 'pluie' }, fantome: { nom: 'Poisson fantôme', r: 3, temps: 'brume' }, thon: { nom: 'Thon', r: 2, large: 1 }, espadon: { nom: 'Espadon', r: 3, large: 1 }, coelacanthe: { nom: 'Cœlacanthe', r: 4, large: 1, nuit: 1 }, dore: { nom: 'Carpe d’or', r: 4 },
  };
  const { joindre, moiPlus, versFoyer, replacer, mourir } = M, { mv, monter, use } = A;
  const terre = p => { if (p.drap.vogue) { delete p.drap.vogue; p.sale = true; } };
  Object.assign(M, {
    joindre(...a) { const p = joindre.apply(this, a); p.nav = p.nav || { a: [], c: '' }; p.epa = p.epa || []; if (p.drap.vogue && !eau(this.esp.c(p.m, Math.floor(p.x / T), Math.floor(p.y / T)))) terre(p); return p; },
    moiPlus(p) { return { ...moiPlus.call(this, p), nav: p.nav, epa: p.epa }; },
    versFoyer(p) { terre(p); versFoyer.call(this, p); },
    replacer(p) { if (p.drap.vogue && (!V.surf(p.m) || !this.esp.libre(p.m, p.x, p.y, p.drap))) { terre(p); if (!this.esp.libre(p.m, p.x, p.y, p.drap)) this.rive(p); } replacer.call(this, p); },
    // Au bord de la carte, la mer continue si l'autre rive est de l'eau
    passerMer(p, tx, ty) {
      const [rx, ry] = V.region(p.m), dx = tx < 3 ? -1 : tx > N - 4 ? 1 : 0, dy = dx ? 0 : ty < 3 ? -1 : ty > N - 4 ? 1 : 0; if (!dx && !dy) return false; const m = V.carteDe(rx + dx, ry + dy); if (p.cdMer > this.t) return false; p.cdMer = this.t + 3;
      if (m >= 0) for (let q = 0; q < 70; q++) for (const s of q ? [q, -q] : [0]) { const x = dx ? (dx > 0 ? 5 : N - 6) : tx + s, y = dy ? (dy > 0 ? 5 : N - 6) : ty + s; if (x < 5 || y < 5 || x > N - 6 || y > N - 6) continue; if (eau(this.esp.c(m, x, y)) && this.esp.libre(m, (x + .5) * T, (y + .5) * T, p.drap)) { this.poserEn(p, m, x, y); this.defi(p, 'large'); return true; } }
      if (m < 0) { this.dire(p, 'Plus loin, il n’y a que l’océan.'); return false; }
      // En face, c'est la terre : on accoste à la porte de ce côté, toujours reliée au reste de la carte
      const c = dx ? (dx > 0 ? 'o' : 'e') : dy > 0 ? 'n' : 's', q = V.portes(m).find(o => o.c === c); if (!q) { this.dire(p, 'Des récifs ferment le passage. Essaie ailleurs.'); return false; }
      terre(p); this.poserEn(p, m, q.x + (dx > 0 ? 3 : dx < 0 ? -3 : 0), q.y + (dy > 0 ? 3 : dy < 0 ? -3 : 0)); this.defi(p, 'large'); this.dire(p, 'Tu accostes : ' + V.nomCarte(m) + '.'); return true;
    },
    poisson(p) {
      const b = V.biome(p.m), q = this.temps(p.m).k, nuit = this.estNuit(), s = V.saison ? V.saison(this.t).k : '', l = Object.entries(V.POISSONS).filter(([, f]) => (!f.bio || f.bio.includes(b)) && (!f.nuit || nuit) && (!f.temps || f.temps === q) && (!f.large || p.drap.vogue) && (!f.saison || f.saison === s));
      const w = f => [0, 40, 20, 8, 2][f.r] * (f.r > 2 ? 1 + p.met.pecheur / 50 : 1); let x = alea() * l.reduce((n, [, f]) => n + w(f), 0); const [k, f] = l.find(([, g]) => (x -= w(g)) < 0) || l[0]; if (f.r > 2) this.gagner(p, 'or', f.r === 4 ? 60 : 12); this.noterPoisson(p, k, f);
    },
    noterPoisson(p, k, f) { this.dire(p, f.nom + (f.r > 2 ? ', une belle prise !' : '.')); },
  });
  Object.assign(A, {
    mv(p, m) { mv.call(this, p, m); if (p.drap.vogue) this.passerMer(p, Math.floor(p.x / T), Math.floor(p.y / T)); },
    bateau(p, m) {
      const k = typeof m.t === 'string' && Object.prototype.hasOwnProperty.call(V.BATEAUX, m.t) ? m.t : ''; if (!k) return; if (p.nav.a.includes(k)) { p.nav.c = k; p.sale = true; return this.redire(p); }
      if (!this.rivage(p, 4)) return this.dire(p, 'Un bateau se construit au bord de l’eau.'); if (!this.payer(p, V.BATEAUX[k].cout)) return; p.nav.a.push(k); p.nav.c = k; p.sale = true; this.redire(p); this.dire(p, V.BATEAUX[k].nom + ' : à l’eau ! Au bord d’un lac ou de la mer, touche le bouton en forme d’ancre.');
    },
    voguer(p) {
      if (p.drap.vogue) {
        const x = Math.floor(p.x / T), y = Math.floor(p.y / T), sans = { ...p.drap }; delete sans.vogue; let b = null, d = 9; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const c = this.esp.c(p.m, x + i, y + j), e = Math.hypot(i, j); if (e < d && !eau(c) && c !== C.LAVE && this.esp.libre(p.m, (x + i + .5) * T, (y + j + .5) * T, sans)) { d = e; b = [x + i, y + j]; } }
        if (!b) return this.dire(p, 'Approche-toi de la terre pour débarquer.'); terre(p); p.x = (b[0] + .5) * T; p.y = (b[1] + .5) * T; p.bud = 60; return this.replacer(p);
      }
      if (!p.nav.c || p.pv <= 0) return; if (!V.surf(p.m) || V.sombre(p.m)) return this.dire(p, 'Pas de bateau ici.'); if (this.esp.gel.has(p.m)) return this.dire(p, 'L’eau est gelée : ton bateau attendra.'); const l = this.rivage(p, 3); if (!l) return this.dire(p, 'Approche-toi de l’eau pour embarquer.');
      this.descendre(p); p.peche = null; p.drap.vogue = 1; p.x = (l[0] + .5) * T; p.y = (l[1] + .5) * T; p.bud = 60; p.sale = true; this.replacer(p); this.defi(p, 'voile');
    },
    monter(p) { if (p.drap.vogue) return; monter.call(this, p); },
    plonger(p, m) {
      const i = m.n | 0, l = V.epaves(this.seed, p.m), q = l[i], id = p.m * 4 + i; if (!q || !p.drap.vogue || Math.hypot((q[0] + .5) * T - p.x, (q[1] + .5) * T - p.y) > 3 * T) return; if (p.epa.includes(id)) return this.dire(p, 'Tu as déjà vidé cette épave.');
      p.epa.push(id); const n = V.niveau(p.m); this.fxA(p.m, p.x, p.y, ['soin', p.id]); this.gagner(p, 'or', 20 + n * 5); this.gagner(p, 'diamant', 1 + (alea() < .4 ? 1 : 0), p.x, p.y - 26); this.trouver(p, V.forger(p.m, 0, 2)); this.honorer(p, V.HONNEUR.epave); this.defi(p, 'epave'); if (p.epa.length >= 10) this.defi(p, 'dixep');
    },
  });
  M.rivage = function (p, r) { if (!V.surf(p.m)) return null; const x = Math.floor(p.x / T), y = Math.floor(p.y / T); const large = (a, c) => { let n = 0; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) if (eau(this.esp.c(p.m, a + u, c + v))) n++; return n > 5; };   // pas une simple flaque
    let b = null, d = 99; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const e = Math.hypot(i, j); if (e < d && eau(this.esp.c(p.m, x + i, y + j)) && large(x + i, y + j) && this.esp.libre(p.m, (x + i + .5) * T, (y + j + .5) * T, { vogue: 1 })) { d = e; b = [x + i, y + j]; } } return b; };
})(globalThis.V);

}).call(globalThis);
// www/js/shared/logis.js
(function () {
// La maison du village : une pièce à décorer, avec des meubles et des trophées. Chargé après mer.js.
(function (V) {
  const { T, C, O } = V, M = V.Monde.prototype, A = V.ACTIONS, possede = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
  // besoin : exploit à avoir accompli ; pts : charme, qui rend les habitants plus heureux
  V.MEUBLES = {
    tapis: { nom: 'Tapis', cout: { laine: 6 }, pts: 3 }, lit: { nom: 'Grand lit', cout: { bois: 10, laine: 8 }, pts: 4, dur: 1 }, table: { nom: 'Table', cout: { bois: 8 }, pts: 2, dur: 1 }, chaise: { nom: 'Chaise', cout: { bois: 4 }, pts: 1 }, etagere: { nom: 'Bibliothèque', cout: { bois: 15, savoir: 4 }, pts: 4, dur: 1 },
    cheminee: { nom: 'Cheminée', cout: { pierre: 25, charbon: 4 }, pts: 5, dur: 1 }, plante: { nom: 'Plante en pot', cout: { herbe: 2, pierre: 2 }, pts: 2, dur: 1 }, lampe: { nom: 'Lampe', cout: { lingot: 1, charbon: 2 }, pts: 3, dur: 1 }, coffre: { nom: 'Coffre personnel', dit2: 'Chaque joueur du village y range ses affaires, à l’abri des autres.', cout: { bois: 12, or: 10 }, pts: 2, dur: 1 }, horloge: { nom: 'Horloge', cout: { bois: 10, lingot: 2, or: 20 }, pts: 5, dur: 1 }, armure: { nom: 'Armure d’apparat', cout: { lingot: 6 }, pts: 5, dur: 1 },
    t_relique: { nom: 'Masque du Gardien', cout: { or: 10 }, pts: 6, dur: 1, besoin: 'relique', dit: 'Vaincs le Gardien de la crypte' }, t_b1001: { nom: 'Couronne du Roi des Ronces', cout: { or: 10 }, pts: 6, dur: 1, besoin: 'b1001', dit: 'Vaincs le Roi des Ronces' }, t_b1002: { nom: 'Écaille de la Murène', cout: { or: 10 }, pts: 6, dur: 1, besoin: 'b1002', dit: 'Vaincs la Murène d’airain' }, t_b1003: { nom: 'Cœur du Titan', cout: { or: 10 }, pts: 6, dur: 1, besoin: 'b1003', dit: 'Vaincs le Titan de braise' },
    t_corbeau: { nom: 'Plume du Corbeau', cout: { or: 10 }, pts: 6, dur: 1, besoin: 'corbeau', dit: 'Chasse le Corbeau' }, t_mammouth: { nom: 'Défense de mammouth', cout: { or: 20 }, pts: 8, dur: 1, besoin: 'ge_mammouth', dit: 'Vaincs le Mammouth des glaces' }, t_tortue: { nom: 'Éclat de carapace', cout: { or: 20 }, pts: 8, dur: 1, besoin: 'ge_tortue', dit: 'Vaincs la Tortue-montagne' }, t_scarabee: { nom: 'Corne de scarabée', cout: { or: 20 }, pts: 8, dur: 1, besoin: 'ge_scarabee', dit: 'Vaincs le Scarabée colosse' },
  };
  Object.assign(V.DEFIS, { chezmoi: 'Poser un premier meuble', cocon: 'Atteindre 40 de charme chez toi', trophee: 'Exposer un trophée' });
  const X0 = 17, Y0 = 20, L = 13, H = 9; V.PIECE = { x: X0, y: Y0, l: L, h: H };
  V.planMaison = () => { const w = 46, h = 52, cases = new Uint8Array(w * h).fill(C.MUR), obj = new Uint8Array(w * h); for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) cases[(Y0 + y) * w + X0 + x] = C.DALLE; const s = (Y0 + H) * w + X0 + 6; cases[s] = C.DALLE; obj[s] = O.SORTIE; return { w, h, cases, obj }; };
  V.numMaison = v => 1e8 + v; V.charme = l => { const u = new Set(l.map(q => q[0])); let n = 0; for (const t of u) if (V.MEUBLES[t]) n += V.MEUBLES[t].pts; return n; };
  // Où un meuble peut aller : pas devant la porte, pas sur un autre
  V.refusMeuble = (esp, m, x, y) => x < X0 || y < Y0 || x >= X0 + L || y >= Y0 + H ? 'Reste dans la pièce.' : y > Y0 + H - 3 && Math.abs(x - X0 - 6) < 2 ? 'Laisse l’entrée libre.' : esp.meubles.has(esp.cle(m, x, y)) ? 'La place est prise.' : null;
  const { bilan, vPublic, eveiller } = M;
  Object.assign(M, {
    meublerTout(v) { const m = V.numMaison(v.id), e = this.esp; for (const [t, x, y] of v.meubles || []) if (possede(V.MEUBLES, t)) e.meubles.set(e.cle(m, x, y), t); },
    eveiller(m) { if (V.chez(m)) { const v = this.villages.get(m - 1e8); if (v) this.meublerTout(v); return; } eveiller.call(this, m); },
    vPublic(v) { return { ...vPublic.call(this, v), charme: V.charme(v.meubles || []) }; },
    bilan(v) { const r = bilan.call(this, v); v.but = Math.min(100, v.but + Math.min(8, Math.floor(V.charme(v.meubles || []) / 5))); return r; },
    sortirPiece(p) { const v = V.chez(p.m) && this.villages.get(p.m - 1e8); if (v) return this.poserEn(p, v.m, v.x + 1, v.y + 3); this.versFoyer(p); this.replacer(p); },
  });
  Object.assign(A, {
    entrer(p, m) { const b = this.batProche(p, 'foyer', 6), v = b && this.villages.get(b.v); if (!v) return this.dire(p, 'Approche-toi du Foyer pour entrer.'); if (v.cite || p.drap.vogue) return; if (v.id !== p.village && !v.ouvert) return this.dire(p, 'La porte est fermée.'); p.m = V.numMaison(v.id); p.x = (X0 + 6.5) * T; p.y = (Y0 + H - .6) * T; p.bud = 60; this.replacer(p); },
    meubler(p, m) {
      const v = this.vil(p), x = m.x | 0, y = m.y | 0; if (!v || p.m !== V.numMaison(v.id) || !possede(V.MEUBLES, m.t) || Math.hypot((x + .5) * T - p.x, (y + .5) * T - p.y) > 3 * T) return; if (!this.droit(p, 'batir')) return; const d = V.MEUBLES[m.t], non = V.refusMeuble(this.esp, p.m, x, y); if (non) return this.dire(p, non);
      if (d.besoin && !p.drap[d.besoin]) return this.dire(p, d.dit + ' pour l’obtenir.'); if (d.dur) for (const q of this.joueurs.values()) if (q.m === p.m && q.x > x * T - 5 && q.x < (x + 1) * T + 5 && q.y > y * T - 3 && q.y < (y + 1) * T + 4) return this.dire(p, 'Recule un peu.');
      if ((v.meubles || []).length >= 60 || !this.payer(p, d.cout)) return; (v.meubles = v.meubles || []).push([m.t, x, y]); const c = this.esp.cle(p.m, x, y); this.esp.meubles.set(c, m.t); this.pour(p.m, { k: 'meuble', c, t: m.t }); this.defi(p, 'chezmoi'); if (d.besoin) this.defi(p, 'trophee'); if (V.charme(v.meubles) >= 40) this.defi(p, 'cocon'); this.vMaj(v);
    },
    ranger(p, m) {
      const v = this.vil(p), x = m.x | 0, y = m.y | 0; if (!v || p.m !== V.numMaison(v.id) || Math.hypot((x + .5) * T - p.x, (y + .5) * T - p.y) > 3 * T || !this.droit(p, 'batir')) return; const i = (v.meubles || []).findIndex(q => q[1] === x && q[2] === y); if (i < 0) return; const [t] = v.meubles.splice(i, 1)[0];
      for (const [r, n] of Object.entries(V.MEUBLES[t].cout)) p.res[r] += n; p.sale = true; const c = this.esp.cle(p.m, x, y); this.esp.meubles.delete(c); this.pour(p.m, { k: 'meuble', c, t: 0 }); this.vMaj(v);
    },
    reposer(p) { if (!V.chez(p.m) || p.cdRep > this.t) return; p.cdRep = this.t + 30; p.pv = p.pvMax; p.sale = true; this.fxA(p.m, p.x, p.y, ['soin', p.id]); this.dire(p, 'La chaleur du feu te remet d’aplomb.'); },
  });
})(globalThis.V);

}).call(globalThis);
// www/js/shared/livre.js
(function () {
// Le grand livre : créatures, poissons et trésors rencontrés, avec des récompenses. Chargé après logis.js.
(function (V) {
  const M = V.Monde.prototype;
  V.BETES = {
    gelee: 'Gelée', gobelin: 'Gobelin', pillard: 'Pillard', sanglier: 'Sanglier', chauve: 'Chauve-souris', squelette: 'Squelette', cerf: 'Cerf', vesse: 'Vesse', araignee: 'Araignée', souchot: 'Souchot', guepe: 'Guêpe', crapaud: 'Crapaud', feufollet: 'Feu follet', loup: 'Loup', givre: 'Esprit de givre', scorpion: 'Scorpion', momie: 'Momie', bouc: 'Bouc', crabe: 'Crabe', salamandre: 'Salamandre',
    cerfbrume: 'Cerf de brume', renardgivre: 'Renard de givre', ombre: 'Soldat de l’Ombre', archombre: 'Archer de l’Ombre', corbeau: 'Le Corbeau', reflet: 'Ton reflet', golem: 'Le Gardien', ronceroi: 'Roi des Ronces', murene: 'Murène d’airain', titan: 'Titan de braise', mammouth: 'Mammouth des glaces', tortue: 'Tortue-montagne', scarabee: 'Scarabée colosse',
  };
  V.LIVRE = { b: ['Créatures', () => Object.keys(V.BETES)], p: ['Poissons', () => Object.keys(V.POISSONS)], l: ['Trésors légendaires', () => Object.keys(V.LEGENDES)] };
  V.PAGES_LIVRE = [.25, .5, .75, 1];
  V.trouvesLivre = (livre, c) => V.LIVRE[c][1]().filter(k => livre[c][k]).length;
  Object.assign(V.DEFIS, { page: 'Remplir un quart d’un chapitre du grand livre', livre: 'Terminer un chapitre du grand livre', peche3: 'Pêcher un poisson rare' }); Object.assign(V.HONNEUR, { livre: 15 });
  const { joindre, moiPlus, chasse, trouver, noterPoisson } = M;
  Object.assign(M, {
    joindre(...a) { const p = joindre.apply(this, a); p.livre = { b: {}, p: {}, l: {}, ...p.livre }; for (const o of p.rar || []) if (o.q === 4) p.livre.l[o.b] = p.livre.l[o.b] || 1; for (const [d, k] of [['relique', 'golem'], ['b1001', 'ronceroi'], ['b1002', 'murene'], ['b1003', 'titan'], ['corbeau', 'corbeau']]) if (p.drap[d]) p.livre.b[k] = p.livre.b[k] || 1; p.livre.n = p.livre.n || {}; return p; },
    moiPlus(p) { return { ...moiPlus.call(this, p), livre: p.livre }; },
    noter1(p, c, k) {
      const l = p.livre; if (!l || !V.LIVRE[c][1]().includes(k)) return false; const neuf = !l[c][k]; l[c][k] = (l[c][k] || 0) + 1; if (!neuf) return false; p.sale = true;
      const n = V.trouvesLivre(l, c), t = V.LIVRE[c][1]().length; for (let i = l.n[c] || 0; i < 4 && n >= Math.ceil(t * V.PAGES_LIVRE[i]); i++) {
        l.n[c] = i + 1; this.honorer(p, V.HONNEUR.livre); p.res.or += 30 * (i + 1); p.res.diamant += i + 1; if (i === 3) { p.pvMax += 2; p.pv = p.pvMax; this.trouver(p, V.forger(p.m, 0, 4)); this.defi(p, 'livre'); } this.defi(p, 'page');
        p.envoyer({ k: 'fini', n: 'Le grand livre', d: V.LIVRE[c][0] + ' : ' + ['un quart', 'la moitié', 'trois quarts', 'chapitre terminé'][i] }); this.dire(p, 'Grand livre : tu reçois ' + 30 * (i + 1) + ' or et ' + (i + 1) + ' diamant' + (i ? 's' : '') + (i === 3 ? ', un cœur et une légende' : '') + '.');
      }
      return true;
    },
    chasse(p, mob) { chasse.call(this, p, mob); if (this.noter1(p, 'b', mob.k)) this.dire(p, 'Grand livre : ' + V.BETES[mob.k] + '.'); },
    trouver(p, o) { if (o.q === 4) this.noter1(p, 'l', o.b); return trouver.call(this, p, o); },
    noterPoisson(p, k, f) { noterPoisson.call(this, p, k, f); if (f.r > 2) this.defi(p, 'peche3'); if (this.noter1(p, 'p', k)) this.dire(p, 'Grand livre : ' + f.nom + '.'); },
  });
})(globalThis.V);

}).call(globalThis);
// www/js/shared/saisons.js
(function () {
// Les saisons, leurs récoltes et leurs fêtes. Chargé après livre.js.
(function (V) {
  const { T } = V, M = V.Monde.prototype, A = V.ACTIONS, alea = Math.random;
  V.JOURS_SAISON = 3;   // le dernier jour de chaque saison est jour de fête
  V.SAISONS = {
    printemps: { nom: 'Printemps', fruit: ['Fleur de mai', 'Fleurs de mai'], champs: 1, fete: 'Fête des Fleurs', meuble: 'Mât fleuri', dit: 'Tout repousse. Les fleurs de mai se cachent dans les buissons et les herbes.' },
    ete: { nom: 'Été', fruit: ['Rayon de miel', 'Rayons de miel'], champs: 1.25, fete: 'Fête du Soleil', meuble: 'Ruche dorée', dit: 'Il pleut peu et les champs donnent bien. Les abeilles cachent leur miel dans les arbres et les buissons.' },
    automne: { nom: 'Automne', fruit: ['Petite citrouille', 'Petites citrouilles'], champs: 1.5, fete: 'Fête des Moissons', meuble: 'Citrouille lanterne', dit: 'Les champs débordent et la brume traîne. On trouve de petites citrouilles sous les buissons.' },
    hiver: { nom: 'Hiver', fruit: ['Brin de houx', 'Brins de houx'], champs: .6, fete: 'Fête des Lanternes', meuble: 'Couronne de houx', dit: 'La neige descend jusqu’aux plaines et les lacs peuvent geler. Le houx pousse au pied des arbres.' },
  };
  const K = Object.keys(V.SAISONS); V.PRIX_FETE = 8;
  V.saison = t => { const j = Math.floor(t / V.JOUR), n = Math.floor(j / V.JOURS_SAISON); return { k: K[n % 4], n, jour: j % V.JOURS_SAISON, fete: j % V.JOURS_SAISON === V.JOURS_SAISON - 1 }; };
  V.climat = (c, b, t) => { const s = V.saison(t).k; if (s === 'hiver' && ['royaume', 'plaine', 'foret', 'marais'].includes(b)) return { neige: .32, froid: .16, brume: c.brume || 0 }; const x = { printemps: 1.2, ete: .5, automne: 1.4, hiver: 1 }[s], r = { ...c }; for (const k of ['pluie', 'brume']) if (r[k]) r[k] *= x; return r; };
  Object.assign(V.POISSONS, { saumon: { nom: 'Saumon', r: 2, saison: 'automne' }, ablette: { nom: 'Ablette de printemps', r: 2, saison: 'printemps' }, soleil: { nom: 'Perche-soleil', r: 2, saison: 'ete' }, givree: { nom: 'Truite givrée', r: 2, saison: 'hiver' } });
  for (const k of K) V.MEUBLES['fe_' + k] = { nom: V.SAISONS[k].meuble, cout: { or: 5 }, pts: 7, dur: 1, besoin: 'fe_' + k, dit: 'Participe à la ' + V.SAISONS[k].fete };
  Object.assign(V.DEFIS, { fete: 'Participer à une fête', fetes: 'Participer aux quatre fêtes' }); Object.assign(V.HONNEUR, { fete: 20 });
  V.PNJ.push({ id: 'fantine', nom: 'Fantine', x: 123.5, y: 150.6, look: 16, m: 0 });
  const { joindre, moiPlus, bras, bilan, bonusRecolte, tic } = M, { parler } = A;
  Object.assign(M, {
    joindre(...a) { const p = joindre.apply(this, a); p.sais = p.sais || {}; return p; },
    moiPlus(p) { return { ...moiPlus.call(this, p), sais: p.sais }; },
    bras(v, r) { return bras.call(this, v, r) * (r === 'vivres' ? V.SAISONS[V.saison(this.t).k].champs : 1); },
    bilan(v) { const r = bilan.call(this, v); if (V.saison(this.t).fete) v.but = Math.min(100, v.but + 10); return r; },
    bonusRecolte(p, r) { if (V.surf(p.m) && !V.sombre(p.m) && (r === 'vivres' || r === 'herbe' || r === 'bois') && alea() < (r === 'bois' ? .12 : .3)) { const k = V.saison(this.t).k; p.sais[k] = (p.sais[k] || 0) + 1; p.sale = true; this.dire(p, V.SAISONS[k].fruit[0] + ' ! Tu en as ' + p.sais[k] + '.'); } return bonusRecolte.call(this, p, r); },
    ticSaison() { const s = V.saison(this.t); if (this.sais === undefined) { this.sais = s.n * 2 + (s.fete ? 1 : 0); return; } const c = s.n * 2 + (s.fete ? 1 : 0); if (c === this.sais) return; this.sais = c; const S = V.SAISONS[s.k]; for (const p of this.joueurs.values()) p.envoyer({ k: 'saison', s: s.k, f: s.fete ? 1 : 0, txt: s.fete ? S.fete + ' : va voir Fantine, à Valombre !' : S.nom + '. ' + S.dit }); },
    tic(dt) { if ((this.accSaison = (this.accSaison || 0) + dt) > 2) { this.accSaison = 0; this.ticSaison(); } tic.call(this, dt); },
  });
  Object.assign(A, {
    parler(p, m) {
      const n = m.id === 'fantine' && V.PNJ.find(q => q.id === m.id); if (!n) return parler.call(this, p, m); if (p.m !== n.m || Math.hypot(n.x * T - p.x, n.y * T - p.y) > 3 * T) return;
      const s = V.saison(this.t), S = V.SAISONS[s.k], a = p.sais[s.k] || 0, dit = txt => p.envoyer({ k: 'dlg', nom: n.nom, txt });
      if (!s.fete) return dit('Je prépare la ' + S.fete + ' ! Elle a lieu au dernier jour de la saison, dans ' + (V.JOURS_SAISON - 1 - s.jour) + ' jour' + (V.JOURS_SAISON - 1 - s.jour > 1 ? 's' : '') + '. ' + S.dit + ' Garde-m’en ' + V.PRIX_FETE + ' (tu en as ' + a + ').');
      if (p.sais.f === s.n) return dit('Quelle belle fête ! Reste donc danser. Ce soir, il y aura des feux dans le ciel.');
      if (a < V.PRIX_FETE) return dit('La ' + S.fete + ' bat son plein ! Il me faudrait ' + V.PRIX_FETE + ' ' + S.fruit[1].toLowerCase() + ' pour les guirlandes. Tu en as ' + a + ' : cherche dans les buissons, les herbes et les arbres avant demain.');
      p.sais[s.k] -= V.PRIX_FETE; p.sais.f = s.n; p.drap['fe_' + s.k] = 1; p.res.or += 40; p.obj.potion += 1; p.pv = p.pvMax; p.sale = true; this.honorer(p, V.HONNEUR.fete); this.trouver(p, V.forger(0, 0, 2)); this.defi(p, 'fete'); if (K.every(k => p.drap['fe_' + k])) this.defi(p, 'fetes');
      p.envoyer({ k: 'fini', n: S.fete, d: 'Merci à toi !' }); dit('Magnifique ! Tiens : 40 or, une potion, un objet, et le modèle d’une décoration pour ta maison : ' + S.meuble.toLowerCase() + '.');
    },
  });
})(globalThis.V);

}).call(globalThis);
// www/js/shared/tour.js
(function () {
// La tour sans fin : des étages de plus en plus durs, et un record à battre. Chargé après saisons.js.
(function (V) {
  const { T, C, O, hash } = V, M = V.Monde.prototype, A = V.ACTIONS, alea = Math.random;
  V.etageDe = m => m % 1000;
  Object.assign(V.DEFIS, { tour5: 'Atteindre l’étage 5 de la tour', tour15: 'Atteindre l’étage 15 de la tour', tour30: 'Atteindre l’étage 30 de la tour' });
  V.PNJ.push({ id: 'eudes', nom: 'Eudes, gardien de la tour', x: 133.5, y: 148.6, look: 13, m: 0 });
  const CX = 22, CY = 22, chef = e => e % 5 === 0, memo = new Map();
  V.planTour = m => {
    let s = memo.get(m); if (s) return s; const w = 46, h = 52, e = V.etageDe(m), boss = chef(e), rx = boss ? 5 : 8, ry = boss ? 4 : 6, cases = new Uint8Array(w * h).fill(C.MUR), obj = new Uint8Array(w * h), i = (x, y) => y * w + x, r = n => hash(e, Math.floor(m / 1000) % 997, 950 + n);
    for (let y = CY - ry; y <= CY + ry; y++) for (let x = CX - rx; x <= CX + rx; x++) cases[i(x, y)] = C.DALLE;
    for (const [a, b] of [[-rx, -ry], [rx, -ry], [-rx, ry], [rx, ry]]) obj[i(CX + a, CY + b)] = O.TORCHE;
    if (!boss) { const g = Math.floor(r(1) * 5), t = r(2) < .25 && e > 6 ? C.LAVE : r(2) < .5 ? C.FOSSE : C.MUR; for (const [a, b] of [[[4, 3], [4, 2]], [[3, 2], [5, 2], [4, 2]], [[5, 0], [4, 0], [3, 0]], [[2, 3], [3, 3], [5, 1]], [[6, 3], [2, 2]]][g]) for (const u of [-1, 1]) for (const v of [-1, 1]) cases[i(CX + a * u, CY + b * v)] = t; for (let n = 0; n < 4; n++) { const x = CX - 7 + Math.floor(r(10 + n) * 15), y = CY - 5 + Math.floor(r(20 + n) * 11); if (cases[i(x, y)] === C.DALLE && !obj[i(x, y)] && Math.abs(x - CX) > 1) obj[i(x, y)] = O.POT; } }
    // Au nord, la grille puis l'escalier ; au sud, la sortie
    for (const y of [CY - ry - 1, CY - ry - 2]) cases[i(CX, y)] = C.DALLE; obj[i(CX, CY - ry - 1)] = O.GRILLE; obj[i(CX, CY - ry - 2)] = O.SORTIE; cases[i(CX, CY + ry + 1)] = C.DALLE; obj[i(CX, CY + ry + 1)] = O.SORTIE;
    s = { w, h, cases, obj }; if (memo.size > 40) memo.clear(); memo.set(m, s); return s;
  };
  const salles = V.salles; V.salles = m => V.tour(m) ? { gardien: { x: CX - 5, y: CY - 4, cx: CX, cy: CY } } : salles(m);
  const POOL = [['gelee', 'gobelin', 'chauve', 'gelee'], ['gobelin', 'araignee', 'guepe', 'squelette'], ['squelette', 'loup', 'scorpion', 'crapaud'], ['momie', 'givre', 'salamandre', 'bouc', 'souchot'], ['ombre', 'archombre', 'momie', 'salamandre', 'feufollet', 'capombre']];
  const { fiche, joindre, moiPlus, mourir, sortirPiece, replacer, tic } = M, { parler } = A, dehors = () => { const n = V.PNJ.find(q => q.id === 'eudes'); return [n.x, n.y + 1.2]; };
  const oublier = p => { for (const k in p.drap) if (/^g\d{10}$/.test(k)) { delete p.drap[k]; p.sale = true; } };
  Object.assign(M, {
    joindre(...a) { const p = joindre.apply(this, a); p.tourR = p.tourR || 0; return p; },
    fiche(p) { const f = fiche.call(this, p); if (V.tour(f.m)) { const [x, y] = dehors(); f.m = 0; f.x = x * T; f.y = y * T; } if (f.drap) for (const k in f.drap) if (/^g\d{10}$/.test(k)) delete f.drap[k]; return f; },
    moiPlus(p) { return { ...moiPlus.call(this, p), tourR: p.tourR }; },
    replacer(p) { if (!V.tour(p.m)) oublier(p); replacer.call(this, p); },
    mourir(p) { if (!V.tour(p.m)) return mourir.call(this, p); const e = V.etageDe(p.m), or = p.res.or; mourir.call(this, p); p.res.or = or; p.sale = true; p.envoyer({ k: 'dlg', nom: 'La tour sans fin', txt: 'Tu tombes à l’étage ' + e + '. La tour te rend doucement au monde, sans rien te prendre. Ton record : étage ' + p.tourR + '.' }); },
    monterTour(p, m) {
      const e = V.etageDe(m), ry = chef(e) ? 4 : 6; p.m = m; p.x = (CX + .5) * T; p.y = (CY + ry - .3) * T; p.bud = 60; p.inv = this.t + 1.5; this.replacer(p); const S = this.tours || (this.tours = new Map()); if (S.has(m)) return; const l = [];
      if (chef(e)) { const o = this.naitre(e % 10 ? 'ronceroi' : 'titan', m, (CX + .5) * T, (CY - 1.5) * T, { st_t: 1.8 }); o.pv = o.pvm = Math.round(o.pv * .8); l.push(o.id); }
      else for (let i = 0, n = Math.min(9, 3 + Math.floor(e / 3)), t = POOL[Math.min(4, Math.floor(e / 4))]; i < n; i++) for (let q = 0; q < 30; q++) { const x = CX - 7 + Math.floor(alea() * 15), y = CY - 5 + Math.floor(alea() * 8); if (this.esp.c(m, x, y) === C.DALLE && !this.esp.o(m, x, y) && this.esp.libre(m, (x + .5) * T, (y + .5) * T, null, 7)) { l.push(this.naitre(t[Math.floor(alea() * t.length)], m, (x + .5) * T, (y + .5) * T, { st_t: 1 + alea() }).id); break; } }
      S.set(m, { l, fait: false });
    },
    sortirPiece(p) {
      if (!V.tour(p.m)) return sortirPiece.call(this, p); const e = V.etageDe(p.m); if (p.y < CY * T && e < 999) return this.monterTour(p, p.m + 1);
      const [x, y] = dehors(); p.m = 0; p.x = x * T; p.y = y * T; p.bud = 60; this.replacer(p); this.dire(p, 'Tu quittes la tour. Ton record : étage ' + p.tourR + '.');
    },
    ticTour() {
      for (const [m, s] of this.tours || []) {
        const J = [...this.joueurs.values()].filter(p => p.m === m); if (!J.length) { this.tours.delete(m); for (const o of [...this.mobs.values()]) if (o.m === m) this.mobs.delete(o.id); continue; }
        if (!s.fait && !s.l.some(i => this.mobs.has(i))) {
          s.fait = true; const e = V.etageDe(m); for (const o of [...this.mobs.values()]) if (o.m === m) this.mobs.delete(o.id);
          for (const p of J) { const rec = e > p.tourR; if (rec) p.tourR = e; const or = 3 + e; p.res.or += or; p.pv = Math.min(p.pvMax, p.pv + (chef(e) ? p.pvMax : 2)); this.fxA(m, p.x, p.y, ['soin', p.id]); if (chef(e)) { this.trouver(p, V.forger(m, e, e % 25 === 0 ? 4 : e % 10 === 0 ? 3 : 2)); if (rec) this.honorer(p, 10 + e); } for (const n of [5, 15, 30]) if (e >= n) this.defi(p, 'tour' + n); this.dire(p, 'Étage ' + e + ' vaincu : ' + or + ' or' + (rec ? ', nouveau record !' : '.') + ' L’escalier s’ouvre au nord.'); }
        }
        if (s.fait) for (const p of J) if (!p.drap['g' + m]) { p.drap['g' + m] = 1; p.sale = true; }
      }
    },
    tic(dt) { if (this.tours && this.tours.size && (this.accTour = (this.accTour || 0) + dt) > .3) { this.accTour = 0; this.ticTour(); } tic.call(this, dt); },
  });
  Object.assign(A, {
    parler(p, m) { const n = m.id === 'eudes' && V.PNJ.find(q => q.id === m.id); if (!n) return parler.call(this, p, m); if (p.m === n.m && Math.hypot(n.x * T - p.x, n.y * T - p.y) < 3 * T) p.envoyer({ k: 'panneau', p: 'tour' }); },
    tour(p) {
      const [x, y] = dehors(); if (p.m || Math.hypot(x * T - p.x, y * T - p.y) > 4 * T || p.pv <= 0) return this.dire(p, 'Va voir Eudes, à Valombre.'); const m = 1e9 + (this.nid++ % 7e6) * 1000 + 1, e = this.equipeDe(p), amis = e ? [...this.joueurs.values()].filter(q => q !== p && this.equipeDe(q) === e && !q.m && q.pv > 0 && Math.hypot(q.x - p.x, q.y - p.y) < 6 * T) : [];
      for (const q of [p, ...amis]) this.monterTour(q, m);
    },
  });
})(globalThis.V);

}).call(globalThis);
// www/js/shared/reflet.js
(function () {
// Le côté de l'Ombre : huit cartes ont un reflet sombre, où l'on entre par une faille. Chargé après tour.js.
(function (V) {
  const { T, C, O, N } = V, M = V.Monde.prototype, A = V.ACTIONS;
  Object.assign(V.DEFIS, { faille: 'Passer de l’autre côté', reflet: 'Vaincre ton reflet', reflets: 'Apaiser les huit reflets' }); Object.assign(V.HONNEUR, { reflet: 30 });
  V.MONSTRES.reflet = { pv: 20, v: 54, vue: 320, deg: 2, r: 7, or: 25, elan: 46, elanT: .42, tir: ['flamme', 100, 70, 190, 2.2], lourd: true };
  V.FAUNE.ombre = { jour: ['ombre', 'feufollet', 'ombre', 'archombre', 'souchot'], nuit: ['ombre', 'archombre', 'feufollet', 'ombre', 'araignee'] };
  // Trois souvenirs par reflet, lus dans l'ordre où on les trouve
  V.SOUVENIRS = [
    ['Le bois du dernier été', ['Ici, un enfant a gravé son nom sur un arbre. De ce côté, l’arbre s’en souvient encore.', 'Une balançoire bouge sans vent. Elle attend quelqu’un.', 'Le nom gravé, c’était celui du premier Gardien.']],
    ['La maison sans porte', ['Une table dressée pour deux. La soupe est encore tiède.', 'Sur le mur, une seule ombre, assise. Elle te fait signe d’approcher.', 'Elle n’était pas méchante. Elle avait oublié comment on sort.']],
    ['Le puits qui parle', ['« Ne lance pas de pièce, dit une voix au fond. Lance une histoire. »', 'Tu racontes ta première journée à Valombre. Le puits rit.', '« Merci. Il faisait si sombre, sans personne à écouter. »']],
    ['Le soldat qui veille', ['Une armure vide monte la garde. Ses gants sont usés jusqu’à la trame.', 'On lui avait dit d’attendre la relève. C’était il y a trois cents ans.', 'Tu dis : « Repos. » L’armure s’assoit enfin.']],
    ['Le marché de minuit', ['Les étals sont pleins de choses perdues : des clés, des dents de lait, des promesses.', 'Le marchand d’ombre ne prend pas d’or. Il veut savoir ce que tu regrettes.', 'Tu le lui dis. Il l’emballe avec soin, et te le rend plus léger.']],
    ['La lettre jamais lue', ['« Ma chère Maëlle, si tu lis ceci, c’est que j’ai trouvé le passage. »', '« De ce côté, les jours ne passent pas. Je t’attends, mais ne viens pas. »', 'Au dos, une autre écriture : « Je sais. Je t’ai entendu à chaque aube. »']],
    ['Le chien du passeur', ['Des traces de pattes tournent en rond autour d’une barque sans eau.', 'Il ne sait pas que son maître est passé de l’autre côté.', 'Il te suit jusqu’à la faille, s’arrête, puis court vers une lumière que tu ne vois pas.']],
    ['Le miroir de la Reine', ['Un miroir plus grand que toi. Il ne te montre pas, il te regarde.', '« J’avais un visage, dit-il. Je l’ai donné pour que la nuit ait des étoiles. »', 'Tu poses la main sur le verre. Pendant un instant, la Reine sans Visage sourit.']],
  ];
  V.REFLETS = {};
  V.monterReflets = l => l.forEach(([m, f, s], i) => { V.REFLETS[m] = { i, nom: V.SOUVENIRS[i][0], f }; V.ajouterLieu('faille' + m, m, f[0], f[1], 'faille'); V.ajouterLieu('retour' + m, m + 2000, f[0], f[1], 'faille'); s.forEach(([x, y], n) => V.ajouterLieu('souv' + m + '_' + n, m + 2000, x, y, 'souvenir')); });
  V.planReflet = (s, m) => {
    const cases = s.cases.slice(), obj = s.obj.slice(), mort = new Set([O.ARBRE, O.SAPIN, O.SAPINEIGE, O.PALMIER, O.CACTUS]);
    for (let k = 0; k < cases.length; k++) { const o = obj[k]; if (mort.has(o)) obj[k] = O.ARBREMORT; else if (o === O.PORTAIL) { obj[k] = 0; cases[k] = C.FALAISE; } else if ([O.TROU, O.BORNE, O.PILIER, O.LUEUR, O.MONUMENT, O.ANTRE, O.COFFRE].includes(o)) obj[k] = 0; if (cases[k] === C.PRE) cases[k] = C.MARAIS; }
    for (const l of V.lieux(m)) { for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const k = (l.y + b) * N + l.x + a; if (cases[k] <= C.EAU || cases[k] === C.FALAISE || cases[k] === C.LAVE) cases[k] = C.MARAIS; obj[k] = 0; } } for (const l of V.lieux(m)) obj[l.y * N + l.x] = l.vue === 'souvenir' ? O.LUEUR : O.MONUMENT;
    return { ...s, cases, obj, entrees: [] };
  };
  const { joindre, moiPlus, prise } = M, idS = m => [0, 1, 2].map(n => 'souv' + m + '_' + n), lus = (p, m) => idS(m).filter(i => p.trouv.includes(i)).length; V.souvenirsLus = (trouv, m) => idS(m).filter(i => trouv.includes(i)).length;
  Object.assign(M, {
    joindre(...a) { const p = joindre.apply(this, a); p.ref = p.ref || []; return p; },
    moiPlus(p) { return { ...moiPlus.call(this, p), ref: p.ref }; },
    traverser(p, l) {
      const som = V.sombre(p.m), b = som ? p.m - 2000 : p.m, R = V.REFLETS[b]; if (p.cdF > this.t) return; p.cdF = this.t + 1; if (som && lus(p, b) === 3 && !p.ref.includes(b) && ![...this.mobs.values()].some(o => o.k === 'reflet' && o.m === p.m)) return this.appelerReflet(p, l);
      if (!som && !p.eq.lanterne) return this.dire(p, 'La faille frémit, puis se referme. Il te faudrait une lanterne de veilleur, qui se fabrique à l’établi.'); this.descendre(p); this.fxA(p.m, p.x, p.y, ['l', p.id, 50]); this.poserEn(p, som ? b : b + 2000, l.x, l.y + 1); this.defi(p, 'faille');
      if (!som) p.envoyer({ k: 'fini', n: R.nom, d: 'De l’autre côté' });
    },
    appelerReflet(p, l) { const a = this.arrivee(p, p.m, l.x, l.y) || [p.x, p.y]; this.naitre('reflet', p.m, a[0], a[1] - 2, { st_t: 1.5, de: p.id }); this.fxA(p.m, a[0], a[1], ['q']); p.inv = this.t + 1.5; p.envoyer({ k: 'alerte', txt: 'Ton reflet sort de l’ombre !' }); },
    souvenir(p, l) {
      const b = p.m - 2000; if (!V.sombre(p.m) || p.trouv.includes(l.id)) return; p.trouv.push(l.id); const n = lus(p, b), [nom, t] = V.SOUVENIRS[V.REFLETS[b].i]; this.fxA(p.m, p.x, p.y, ['soin', p.id]); p.res.savoir += 4; this.maj(p); p.sale = true;
      p.envoyer({ k: 'dlg', nom, txt: t[n - 1] + (n < 3 ? ' (Souvenir ' + n + ' sur 3)' : ' (Les trois souvenirs sont réunis. Quelque chose approche…)') }); if (n === 3) this.appelerReflet(p, l);
    },
    prise(p, mob) {
      prise.call(this, p, mob); const b = mob.m - 2000; if (mob.k !== 'reflet' || !V.REFLETS[b] || p.ref.includes(b) || lus(p, b) < 3) return; p.ref.push(b); p.res.diamant += 2; p.sale = true; this.honorer(p, V.HONNEUR.reflet); this.defi(p, 'reflet'); const n = p.ref.length;
      if (n === 4 || n === 8) { p.pvMax += 2; p.pv = p.pvMax; } this.trouver(p, V.forger(mob.m, 0, n === 8 ? 4 : 3)); if (n === 8) this.defi(p, 'reflets'); p.envoyer({ k: 'fini', n: 'Reflet apaisé', d: V.REFLETS[b].nom }); this.dire(p, n + ' reflet' + (n > 1 ? 's' : '') + ' sur 8' + (n === 4 || n === 8 ? '. Tu gagnes un cœur !' : '. La faille te ramènera.'));
    },
  });
})(globalThis.V);
// carte, faille, souvenirs : chaque lieu est atteignable à pied
globalThis.V.monterReflets([
  [481,[164,129],[[204,142],[161,176],[105,177]]],
  [365,[87,139],[[164,91],[102,187],[140,110]]],
  [535,[86,125],[[49,91],[81,76],[128,179]]],
  [273,[131,130],[[49,159],[158,137],[163,106]]],
  [265,[134,121],[[117,66],[86,108],[146,71]]],
  [557,[100,145],[[53,115],[123,170],[160,153]]],
  [705,[155,94],[[89,125],[80,74],[167,140]]],
  [689,[157,110],[[148,166],[168,145],[101,123]]],
]);

}).call(globalThis);
// www/js/shared/conquete.js
(function () {
// La grande guerre : fronts, bourgs, machines de siège, raids, traités, banquets, seigneurs de l'Ombre et victoire. Chargé après reflet.js.
(function (V) {
  const { T, C } = V, M = V.Monde.prototype, A = V.ACTIONS, TAU = Math.PI * 2, alea = Math.random, ent = n => Math.floor(alea() * n), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const possede = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k), nomCamp = f => V.CAMPS[f][0], maj1 = s => s[0].toUpperCase() + s.slice(1), IDS = Object.keys(V.TERRITOIRES).map(Number);

  // ---- La carte de la guerre ----
  // Chaque carte du monde dépend du brasier le plus proche, sauf les quartiers généraux et Valombre
  const zones = new Map();
  V.territoireDe = m => {
    if (!V.surf(m) || V.sombre(m)) return 0; let z = zones.get(m); if (z !== undefined) return z; const [x, y] = V.region(m); z = 0;
    if (V.TERRITOIRES[m]) z = m; else if (!V.zoneFaction(m) && Math.max(Math.abs(x), Math.abs(y)) > 1) { let d = 12; for (const k of IDS) { const [a, b] = V.region(k), e = (a - x) ** 2 + (b - y) ** 2; if (e < d) { d = e; z = k; } } }
    zones.set(m, z); return z;
  };
  // Les territoires qui se touchent, et ceux qui bordent un quartier général ou la terre neutre
  V.VOISINS = {}; for (const k of IDS) V.VOISINS[k] = new Set();
  for (let y = -10; y <= 10; y++) for (let x = -10; x <= 10; x++) {
    const m = V.carteDe(x, y), z = V.territoireDe(m); if (!z) continue;
    for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = V.carteDe(x + i, y + j); if (n < 0) continue; const w = V.territoireDe(n), q = V.zoneFaction(n); if (w && w !== z) V.VOISINS[z].add(w); else if (q) V.VOISINS[z].add('qg:' + q); else if (Math.max(Math.abs(x + i), Math.abs(y + j)) < 2) V.VOISINS[z].add('centre'); }
  }
  V.touche = (f, m, de) => [...V.VOISINS[m]].some(v => v === 'centre' || v === 'qg:' + f || typeof v === 'number' && de(v) === f);

  V.VICTOIRE = 8;   // territoires à tenir pour gagner la guerre
  V.BOURG = {
    moulin: { nom: 'Moulin', cout: { bois: 60, pierre: 40 }, desc: 'Les richesses arrivent plus vite, et on peut en garder huit.' },
    infirmerie: { nom: 'Infirmerie', cout: { bois: 40, herbe: 20 }, desc: 'Près du brasier, tes cœurs reviennent, même en plein assaut.' },
    atelier: { nom: 'Atelier de siège', cout: { bois: 50, lingot: 6 }, desc: 'On y monte les machines sur place, à moitié prix.' },
    caserne: { nom: 'Caserne', cout: { pierre: 80, vivres: 40 }, desc: 'Six gardes au lieu de quatre, et ils frappent plus fort.' },
  };
  V.MACHINES = {
    belier: { nom: 'Bélier', cout: { bois: 40, lingot: 2 }, bien: 'boisdur', att: true, desc: 'À l’attaque : enfonce la porte, et la moitié des ennemis s’enfuit.' },
    catapulte: { nom: 'Catapulte', cout: { bois: 50, pierre: 30 }, bien: 'fer', desc: 'Bombarde les ennemis pendant tout l’assaut.' },
    etendard: { nom: 'Étendard', cout: { laine: 6, or: 30 }, bien: 'teinture', desc: 'Deux soldats de ton camp viennent t’aider, et tu reprends des forces.' },
  };
  V.PRIX_TRAITE = { or: 80, vivres: 30 }; V.DUREE_TRAITE = 2400;
  V.HONNEUR_BANQUET = [0, 5, 12, 20, 32, 45, 58, 70];
  Object.assign(V.HONNEUR, { raid: 10, bourg: 10, ronce: 25, fossoyeur: 30, reine: 60, guerre: 150 });
  Object.assign(V.DEFIS, { bien: 'Récolter une richesse de guerre', raid: 'Réussir un raid', bourg: 'Bâtir dans un bourg', machine: 'Utiliser une machine de siège', banquet: 'Donner un banquet', grandban: 'Donner un banquet à cinq mets', seigneur: 'Vaincre la Ronce ou le Fossoyeur', reine: 'Vaincre la Reine sans Visage', guerre: 'Gagner la guerre' });

  // ---- Les seigneurs de l'Ombre ----
  V.SEIGNEURS = {
    ronce: { nom: 'La Ronce', art: 'de la Ronce', fait: 'Ses racines bloquent les routes : plus aucune richesse n’arrive.', conseil: 'Elle s’enfonce sous terre : quitte les cercles rouges, puis frappe-la quand elle ressort.' },
    fossoyeur: { nom: 'Le Fossoyeur', art: 'du Fossoyeur', fait: 'Chaque nuit, un garde du fort disparaît.', conseil: 'Il appelle des squelettes. Laisse-le planter sa pelle, puis frappe.' },
    reine: { nom: 'La Reine sans Visage', art: 'de la Reine', fait: 'Elle aspire la flamme du brasier, jusqu’à l’éteindre.', conseil: 'Elle disparaît et revient ailleurs. Garde tes distances, puis frappe quand elle s’arrête.' },
  };
  Object.assign(V.MONSTRES, {
    ronce: { pv: 30, v: 58, vue: 230, deg: 2, r: 12, or: 35, chef: true, seig: true, lourd: true }, fossoyeur: { pv: 34, v: 44, vue: 230, deg: 3, r: 11, or: 35, chef: true, seig: true, lourd: true }, reine: { pv: 46, v: 40, vue: 260, deg: 2, r: 11, or: 60, chef: true, seig: true, lourd: true, vole: true },
  });
  Object.assign(V.BETES, { ronce: 'La Ronce', fossoyeur: 'Le Fossoyeur', reine: 'La Reine sans Visage' });
  Object.assign(V.MEUBLES, {
    t_ronce: { nom: 'Épine de la Ronce', cout: { or: 15 }, pts: 7, dur: 1, besoin: 'ronce', dit: 'Vaincs la Ronce' }, t_fossoyeur: { nom: 'Pelle du Fossoyeur', cout: { or: 15 }, pts: 7, dur: 1, besoin: 'fossoyeur', dit: 'Vaincs le Fossoyeur' },
    t_reine: { nom: 'Voile de la Reine', cout: { or: 25 }, pts: 9, dur: 1, besoin: 'reine', dit: 'Vaincs la Reine sans Visage' }, t_guerre: { nom: 'Statue de la victoire', cout: { or: 50 }, pts: 12, dur: 1, besoin: 'guerre', dit: 'Gagne la guerre' },
  });

  const { joindre, moiPlus, colosse, bilan, tic } = M;
  Object.assign(M, {
    joindre(...a) { const p = joindre.apply(this, a); p.biens = p.biens || {}; p.siege = p.siege || {}; return p; },
    moiPlus(p) { return { ...moiPlus.call(this, p), biens: p.biens, siege: p.siege }; },
    touche(f, m) { const t = this.g().t; return V.touche(f, m, k => t[k].de); },
    clePaix(a, b) { return [a, b].sort().join('|'); },
    enPaix(a, b) { return (this.g().paix[this.clePaix(a, b)] || 0) > this.t; },
    donnerBien(p, r, n) { p.biens[r] = (p.biens[r] || 0) + n; p.sale = true; this.dire(p, '+' + n + ' ' + V.RICHESSES[r].nom.toLowerCase()); },
    // Un soldat de la guerre : sa force suit les guerres gagnées, sans devenir écrasante loin de la cité
    soldat(k, m, x, y, plus) { const o = this.naitre(k, m, x, y, plus), n = Math.min(4, V.niveau(m)), s = V.MONSTRES[k]; o.pv = o.pvm = Math.round(s.pv * (1 + n * .3) * (1 + .25 * this.g().n)); o.plus = Math.floor(n / 3) + Math.min(2, Math.floor(this.g().n / 2)); return o; },

    // ---- Les factions du jeu avancent leurs pions ----
    strategie(g, actives, nb) {
      if (this.t < g.iaT) return; g.iaT = this.t + 240 + alea() * 200;
      const camps = [...Object.keys(V.FACTIONS).filter(f => !actives.has(f) && (nb[f] || 0) < 6), ...(this.estNuit() || alea() < .4 ? ['ombre', 'ombre'] : [])], qui = camps[ent(camps.length)]; if (!qui) return;
      const L = []; for (const m of IDS) {
        const q = g.t[m]; if (q.de === qui || q.as || q.treve > this.t || qui !== 'ombre' && !this.touche(qui, m) || q.de !== 'ombre' && qui !== 'ombre' && this.enPaix(qui, q.de)) continue;
        if (actives.has(q.de) ? nb[q.de] < 2 || this.t < g.marT || IDS.some(k => g.t[k].as && g.t[k].de === q.de) : this.sontLa(m).length || Object.values(q.br).some(n => n >= 20)) continue;
        for (let i = 0; i < 1 + (nb[q.de] || 0) + (actives.has(q.de) ? 2 : 0); i++) L.push(m);   // d'abord chez qui domine
      }
      if (!L.length) return; const m = L[ent(L.length)], q = g.t[m];
      if (actives.has(q.de)) { g.marT = this.t + (nb[q.de] < 4 ? 1100 : 700) + alea() * 420;   // le dernier fort d'un camp actif n'est jamais attaqué, et un petit camp a plus de répit
        return this.marcher(m, q, qui); }
      if (alea() < .6) this.changer(m, q, qui); else q.treve = this.t + 400;
    },

    // ---- Machines ----
    finMachines(m) { for (const k of [...this.gardes.keys()]) if (k.startsWith(m + ':e')) this.gardes.delete(k); },
    ticMachines(m, q, a, la) {
      const f = V.fort(m), X = (f.x + .5) * T, Y = (f.y + .5) * T, c = a.mach || {};
      if (c.catapulte && this.t > c.catapulte) {
        const l = a.l.filter(o => o.pv > 0 && this.mobs.has(o.id) && Math.hypot(o.x - X, o.y - Y) < 190); c.catapulte = this.t + 3.2;
        if (l.length) { const o = l[ent(l.length)], x = o.x, y = o.y; this.fxA(m, x, y, ['boum']); for (const e of a.l) if (e.pv > 0 && this.mobs.has(e.id) && Math.hypot(e.x - x, e.y - y) < 26) this.frapper(e, 4 + this.g().n, 0, -1, null, 'epee', 1); }
      }
      if ((c.etendard || q.bourg.includes('infirmerie') && a.sens === 'tenir') && this.t > (a.soin || 0)) { a.soin = this.t + 5; for (const p of la) if (p.pv > 0 && p.pv < p.pvMax && Math.hypot(p.x - X, p.y - Y) < 150) { p.pv++; p.sale = true; this.fxA(m, p.x, p.y, ['soin', p.id]); } }
    },
    gagnerRaid(m, q, a) {
      q.raid = this.t + 600; q.gardes = Math.max(0, q.gardes - 1); const r = V.TERRITOIRES[m].r, b = q.br[a.qui] || 0; q.br[a.qui] = Math.min(100, b + 35);
      for (const p of this.sontLa(m, a.qui)) { this.donnerBien(p, r, 2); p.res.or += 20; this.honorer(p, V.HONNEUR.raid); this.defi(p, 'raid'); p.envoyer({ k: 'fini', n: 'Raid réussi', d: V.RICHESSES[r].nom + ' : 2, et des braises pour ton camp' }); }
    },

    // ---- Seigneurs ----
    ticSeigneurs() {
      const g = this.g(), S = g.seig, act = [...this.joueurs.values()].filter(p => p.faction), camps = new Set(act.map(p => p.faction));
      if (this.t > g.seigT && act.length) {
        g.seigT = this.t + 900 + alea() * 500; const prises = new Set(Object.values(S).map(c => c.m)), libres = IDS.filter(m => camps.has(g.t[m].de) && !prises.has(m) && V.tresors(m)[0]);
        const forts = act.some(p => p.drap.ronce && p.drap.fossoyeur) || g.n > 0, k = Object.keys(V.SEIGNEURS).filter(k => !S[k] && (k !== 'reine' || forts));
        if (libres.length && k.length && Object.keys(S).length < 2) { const e = k[ent(k.length)], m = libres[ent(libres.length)]; S[e] = { m, n: 1, t: this.t }; this.gSale = true; this.direFac(g.t[m].de, V.SEIGNEURS[e].nom + ' s’installe à ' + V.nomCarte(m) + '. ' + V.SEIGNEURS[e].fait); }
      }
      for (const k in S) {
        const c = S[k], [x, y] = V.nidEn(c.m), q = g.t[c.m], la = [...this.joueurs.values()].filter(p => p.m === c.m && p.pv > 0 && Math.hypot((x + .5) * T - p.x, (y + .5) * T - p.y) < 13 * T);
        if (c.l) {
          if (c.chef.pv <= 0) { this.seigneurVaincu(k, c); continue; }
          if (!this.mobs.has(c.chef.id)) { for (const o of c.l) this.mobs.delete(o.id); c.l = null; } continue;
        }
        if (!camps.has(q.de)) { if (!la.length && act.length) { delete S[k]; this.gSale = true; continue; } }   // rien à dévorer ici : il repart
        if (la.length) {
          const sb = k === 'fossoyeur' ? 'squelette' : k === 'ronce' ? 'souchot' : 'archombre', l = [k]; for (let i = 0; i < c.n; i++) l.push(sb);
          c.l = l.map((e, i) => { const a = i / l.length * TAU, r = i ? 2.8 : 1.4; return this.soldat(e, c.m, (x + .5 + Math.cos(a) * r) * T, (y + .5 + Math.sin(a) * r) * T); }); c.chef = c.l[0]; c.chef.st_t = 1.6;
          c.chef.pv = c.chef.pvm = Math.round(V.MONSTRES[k].pv * (1 + Math.min(5, V.niveau(c.m)) * .2) * (.75 + .25 * c.n) * (1 + .5 * (la.length - 1))); c.chef.plus = Math.min(1, c.chef.plus); for (const p of la) p.envoyer({ k: 'alerte', txt: V.SEIGNEURS[k].nom + ' se dresse devant toi !' }); continue;
        }
        if (c.n < 3 && this.t - c.t > 900 * c.n) { c.n++; this.gSale = true; this.direFac(q.de, V.SEIGNEURS[k].nom + ' se renforce à ' + V.nomCarte(c.m) + '.'); }
        if (k === 'fossoyeur' && this.estNuit() && c.nuit !== Math.floor(this.t / V.JOUR)) { c.nuit = Math.floor(this.t / V.JOUR); if (q.gardes) { q.gardes--; this.gSale = true; this.direFac(q.de, 'Le Fossoyeur a emporté un garde de ' + V.nomCarte(c.m) + '.'); } }
      }
    },
    seigneurVaincu(k, c) {
      const g = this.g(), D = V.SEIGNEURS[k], or = 20 * c.n; delete g.seig[k]; g.seigT = Math.max(g.seigT, this.t + 700); this.gSale = true; for (const o of c.l) this.mobs.delete(o.id);
      for (const p of this.joueurs.values()) if (p.m === c.m && dist(p, c.chef) < 280) {
        const neuf = !p.drap[k]; p.drap[k] = 1; this.honorer(p, neuf ? V.HONNEUR[k] : Math.round(V.HONNEUR[k] / 2)); p.res.or += or; p.sale = true; if (k === 'reine' && neuf) { p.pvMax += 2; p.pv = p.pvMax; } this.trouver(p, V.forger(c.m, 0, k === 'reine' ? neuf ? 4 : 3 : Math.min(3, 1 + c.n))); this.donnerBien(p, V.TERRITOIRES[c.m].r, c.n); this.defi(p, k === 'reine' ? 'reine' : 'seigneur');
        p.envoyer({ k: 'fini', n: D.nom, d: 'Seigneur de l’Ombre vaincu' }); if (k === 'reine' && neuf) p.envoyer({ k: 'dlg', nom: 'La Reine sans Visage', txt: 'Son voile glisse au sol. Dessous, il n’y a que des étoiles. « Rallume-les, souffle-t-elle, puisque je n’ai pas su. » Tu gagnes un cœur, une légende et un trophée pour ta maison.' });
      }
    },
    colosse(o, s, dt, c, d, vers, aller) {
      if (!s.seig) return colosse.call(this, o, s, dt, c, d, vers, aller); const rage = o.pv < o.pvm / 2, passe = (st, t) => { o.st = st; o.st_t = t; }, deg = s.deg + o.plus;
      if (!c || d > 280 || Math.hypot(o.ox - o.x, o.oy - o.y) > 260) { if (o.pv < o.pvm) o.pv = Math.min(o.pvm, o.pv + dt * 2); if (Math.hypot(o.ox - o.x, o.oy - o.y) > 6) aller(Math.atan2(o.oy - o.y, o.ox - o.x), s.v * 1.5); passe('erre', 1); return; }
      if (o.st === 'sonne') { if (o.st_t <= 0) { o.coups = 0; passe('cherche', .9); } return; }
      const salve = (n, e, v, k) => { for (let i = 0; i < n; i++) this.tirer(o.m, o.x, o.y - 6, vers + (i - (n - 1) / 2) * e, v, 1 + o.plus, 0, k, 2.2); }, appeler = (k, n, max) => { let l = [...this.mobs.values()].filter(q => q.sbire === o.id).length; for (let i = 0; i < 12 && n > 0 && l < max; i++) { const a = alea() * TAU, x = o.x + Math.cos(a) * 36, y = o.y + Math.sin(a) * 36; if (this.esp.libre(o.m, x, y)) { this.naitre(k, o.m, x, y, { sbire: o.id }); n--; l++; } } };
      if (o.k === 'ronce') {   // crache des épines, puis court sous la terre
        if (o.st === 'vise') { if (o.st_t <= 0) { salve(rage ? 7 : 5, .3, 100, 'epine'); this.zone(o.m, c.x, c.y, 20, .8); o.pt = [c.x, c.y]; o.coups = (o.coups || 0) + 1; passe('frappe', .8); } return; }
        if (o.st === 'frappe') { if (o.st_t <= 0) { const [x, y] = o.pt; this.fxA(o.m, x, y, ['q']); for (const p of this.joueurs.values()) if (p.m === o.m && Math.hypot(p.x - x, p.y - y) < 20) this.blesser(p, deg, p.x - x, p.y - y); passe('cherche', .5); } return; }
        if (o.st === 'terre') { if (d > 5) aller(vers, s.v * (rage ? 1.35 : 1.1)); if (o.st_t <= 0) { passe('perce', .65); this.zone(o.m, o.x, o.y, 32, .65); } return; }
        if (o.st === 'perce') { if (o.st_t <= 0) { this.onde(o, 32, deg); passe('sonne', 2.5); } return; }
        if (o.st_t <= 0) (o.coups || 0) >= 2 ? passe('terre', 1.5) : passe('vise', .6); return;
      }
      if (o.k === 'fossoyeur') {   // marche droit, abat sa pelle, réveille les morts
        if (o.st === 'vise') { if (o.st_t <= 0) { this.onde(o, 40, deg); o.coups = (o.coups || 0) + 1; for (let i = 0, n = rage ? 10 : 6, z = alea(); i < n; i++) this.tirer(o.m, o.x, o.y - 4, (i + z) / n * TAU, 75, 1 + o.plus, 0, 'caillou', 1.8); if (o.coups % 2 === 0) appeler('squelette', rage ? 2 : 1, 3); passe('sonne', rage ? 1.6 : 2.2); } return; }
        o.st = 'cherche'; aller(vers, s.v * (rage ? 1.4 : 1)); if (o.st_t <= 0 && d < 46) { passe('vise', .85); this.zone(o.m, o.x, o.y, 40, .85); } return;
      }
      // La Reine : trois apparitions, trois couronnes de plumes, puis elle s'arrête
      if (o.st === 'vise') {
        if (o.st_t > 0) return; const n = rage ? 14 : 10, z = alea(); for (let i = 0; i < n; i++) this.tirer(o.m, o.x, o.y - 6, (i + z) / n * TAU, 72, 1 + o.plus, 0, 'plume', 2.4); if (rage) salve(3, .22, 120, 'glacon'); o.coups = (o.coups || 0) + 1;
        if (o.coups >= 3) { if (rage) appeler('archombre', 1, 2); return passe('sonne', 2.8); } return passe('cherche', .55);
      }
      o.st = 'cherche'; if (o.st_t > 0) return;
      for (let i = 0; i < 14; i++) { const a = alea() * TAU, r = 48 + alea() * 40, x = c.x + Math.cos(a) * r, y = c.y + Math.sin(a) * r; if (this.esp.libre(o.m, x, y, null, 8) && Math.hypot(x - o.ox, y - o.oy) < 220) { this.fxA(o.m, o.x, o.y, ['d', 'reine']); o.x = x; o.y = y; this.fxA(o.m, x, y, ['d', 'reine']); break; } } passe('vise', .75);
    },

    // ---- Entre joueurs : seulement pendant un assaut, sur la carte du brasier ----
    adverse(p, q) { const w = this.guerreDe(p.m), a = w && w.as; if (!a || a.sens === 'tenir' && !a.n || q === p || q.m !== p.m || q.pv <= 0 || q.terre || !p.faction || !q.faction || p.faction === q.faction) return false; const def = a.sens === 'tenir' ? w.de : a.contre, C2 = [a.qui, def]; return C2.includes(p.faction) && C2.includes(q.faction); },
    bilan(v) { const r = bilan.call(this, v); if ((v.fete || 0) > this.t) v.but = Math.min(100, v.but + 12); return r; },
    tic(dt) {
      for (const f of this.tirs.values()) { if (f.k !== 'fleche' && f.k !== 'boule') continue; const de = this.joueurs.get(f.de); if (!de) continue; for (const q of this.sontLa(f.m)) if (this.adverse(de, q) && Math.hypot(q.x - f.x, q.y - 4 - f.y) < 11) { this.blesserDuel(q, 2, f.vx, f.vy); f.fin = 0; break; } }
      tic.call(this, dt);
      if (this.guerre && (this.accConq = (this.accConq || 0) + dt) > 4) { this.accConq = 0; for (const p of this.joueurs.values()) { const q = this.guerreDe(p.m); if (q && !q.as && q.de === p.faction && q.bourg.includes('infirmerie') && p.pv > 0 && p.pv < p.pvMax && this.pres(p, 9)) { p.pv++; p.sale = true; this.fxA(p.m, p.x, p.y, ['soin', p.id]); } } }
    },
  });

  const aMoi = (w, p, d) => { const q = w.guerreDe(p.m); return q && p.faction && w.pres(p, d) ? q : null; }, moitie = c => Object.fromEntries(Object.entries(c).map(([r, n]) => [r, Math.ceil(n / 2)]));
  V.coutMachine = (k, atelier) => atelier ? moitie(V.MACHINES[k].cout) : V.MACHINES[k].cout;
  const atkA = A.atk;
  Object.assign(A, {
    atk(p, m) {
      const t = p.cdA; atkA.call(this, p, m); if (p.cdA === t || !p.faction || !V.TERRITOIRES[p.m]) return;
      for (const q of this.joueurs.values()) if (this.adverse(p, q)) { const e = dist(p, q); if (e > 30) continue; let da = Math.abs(Math.atan2(q.y - p.y, q.x - p.x) - m.a) % TAU; if (da > Math.PI) da = TAU - da; if (da < 1.3) this.blesserDuel(q, 2, q.x - p.x, q.y - p.y); }
    },
    raid(p) {
      const q = aMoi(this, p, 6), f = p.faction; if (!q || q.de === f || q.as) return; if (!this.touche(f, p.m)) return this.dire(p, 'Ton camp ne touche pas ce territoire.'); if (this.enPaix(f, q.de)) return this.dire(p, 'Un traité te lie à ' + nomCamp(q.de) + '.');
      if (q.raid > this.t) return this.dire(p, 'Les réserves sont vides. Reviens dans ' + Math.ceil((q.raid - this.t) / 60) + ' min.');
      q.as = { sens: 'raid', qui: f, contre: q.de, n: 1, fin: this.t + 150, l: [] }; this.vague(p.m, q.as);
    },
    bourg(p, m) {
      const q = aMoi(this, p, 6); if (!q || q.de !== p.faction || !possede(V.BOURG, m.b) || q.bourg.includes(m.b) || q.as) return; if (!this.payer(p, V.BOURG[m.b].cout)) return;
      q.bourg.push(m.b); this.gSale = true; this.honorer(p, V.HONNEUR.bourg); this.defi(p, 'bourg'); this.fxA(p.m, p.x, p.y, ['soin', p.id]); this.direFac(p.faction, V.BOURG[m.b].nom + ' : le bourg de ' + V.nomCarte(p.m) + ' grandit.');
      if (m.b === 'caserne') for (const [k, c] of this.gardes) if (k.startsWith(p.m + ':')) c.fort = 3;
    },
    machine(p, m) {   // la fabriquer
      const K = V.MACHINES, k = m.t; if (!possede(K, k)) return; const q = aMoi(this, p, 6), at = !!q && q.de === p.faction && q.bourg.includes('atelier'); if (!at && !this.batProche(p, 'forge', 7) && !this.blocProche(p, 6)) return this.dire(p, 'Il te faut un établi ou une forge à côté.');
      if ((p.siege[k] || 0) >= 5) return this.dire(p, 'Tu en as déjà cinq.'); if (!(p.biens[K[k].bien] > 0)) return this.dire(p, 'Il te faut une richesse : ' + V.RICHESSES[K[k].bien].nom.toLowerCase() + '.'); if (!this.payer(p, V.coutMachine(k, at))) return;
      p.biens[K[k].bien]--; p.siege[k] = (p.siege[k] || 0) + 1; p.sale = true; this.dire(p, K[k].nom + ' : prêt pour la bataille.');
    },
    engin(p, m) {   // s'en servir pendant l'assaut
      const q = this.guerreDe(p.m), a = q && q.as, k = m.t; if (!a || !p.faction || !possede(V.MACHINES, k) || !(p.siege[k] > 0) || a.sens === 'tenir' && !a.n) return; const att = a.sens !== 'tenir'; if (p.faction !== (att ? a.qui : q.de) || !this.pres(p, 22)) return; if (V.MACHINES[k].att && !att) return this.dire(p, 'Le bélier ne sert qu’à l’attaque.');
      a.mach = a.mach || {}; if (a.mach[k]) return this.dire(p, 'Elle sert déjà dans cet assaut.'); p.siege[k]--; a.mach[k] = this.t; p.sale = true; this.gSale = true; this.defi(p, 'machine'); const f = V.fort(p.m);
      if (k === 'belier') { const l = a.l.filter(o => o.pv > 0); for (const o of l.slice(Math.floor(l.length / 2))) { o.pv = 0; this.mobs.delete(o.id); this.fxA(p.m, o.x, o.y, ['d', o.k]); } this.fxA(p.m, (f.x + .5) * T, (f.y + .5) * T, ['boum']); }
      if (k === 'etendard') for (let i = 0; i < 2; i++) { const l = this.arrivee(p, p.m, Math.floor(p.x / T), Math.floor(p.y / T)) || [p.x, p.y]; this.gardes.set(p.m + ':e' + i, { id: this.nid++, m: p.m, nom: ('Soldat de ' + nomCamp(p.faction)).replace('de A', 'd’A'), look: i + 1, x: l[0], y: l[1], ox: (f.x + .5 + (i ? 3 : -3)) * T, oy: (f.y + 3) * T, dir: 1, marche: 0, cd: 0, fort: 2 }); }
      for (const o of this.sontLa(p.m)) o.envoyer({ k: 'alerte', txt: V.MACHINES[k].nom + ' : ' + { belier: 'la porte cède !', catapulte: 'les pierres volent !', etendard: 'des renforts arrivent !' }[k] });
    },
    traite(p, m) {
      const f = m.f, g = this.g(); if (!p.faction || !possede(V.FACTIONS, f) || f === p.faction || this.enPaix(p.faction, f)) return; if ([...this.joueurs.values()].some(q => q.faction === f)) return this.dire(p, 'Des joueurs mènent ' + nomCamp(f) + '. À vous de vous parler !');
      if (Object.values(g.t).some(q => q.as && [q.as.qui, q.de].includes(p.faction) && [q.as.qui, q.de].includes(f))) return this.dire(p, 'Trop tard : la bataille a commencé.'); if (!this.payer(p, V.PRIX_TRAITE)) return;
      g.paix[this.clePaix(p.faction, f)] = this.t + V.DUREE_TRAITE; this.gSale = true; this.direFac(p.faction, 'Traité signé avec ' + nomCamp(f) + ' : la paix pour ' + V.DUREE_TRAITE / 60 + ' min.');
    },
    // Deux richesses au choix contre une autre, chez un marchand
    changerBien(p, m) {
      if (!possede(V.RICHESSES, m.a) || !possede(V.RICHESSES, m.b) || m.a === m.b || !(p.biens[m.a] >= 2)) return; if (!this.batProche(p, 'marche', 6)) return this.dire(p, 'Approche-toi d’un marché.'); p.biens[m.a] -= 2; this.donnerBien(p, m.b, 1);
    },
    banquet(p) {
      const v = this.vil(p), b = this.batProche(p, 'foyer', 7); if (!v || !b || b.v !== v.id) return this.dire(p, 'Approche-toi de ton Foyer.'); const j = Math.floor(this.t / V.JOUR); if (v.banq === j) return this.dire(p, 'Tout le monde a le ventre plein. Reviens demain.');
      const mets = Object.keys(V.RICHESSES).filter(r => p.biens[r] > 0); if (!mets.length) return this.dire(p, 'Il te faut au moins une richesse de guerre.'); if (!this.payer(p, { vivres: 20 })) return;
      for (const r of mets) p.biens[r]--; v.banq = j; v.fete = this.t + V.JOUR; const h = V.HONNEUR_BANQUET[mets.length]; this.honorer(p, h); for (const q of this.joueurs.values()) if (q !== p && q.village === v.id) this.honorer(q, Math.ceil(h / 2)); p.sale = true; this.bilan(v); this.vMaj(v); this.defi(p, 'banquet'); if (mets.length >= 5) this.defi(p, 'grandban');
      p.envoyer({ k: 'fini', n: 'Banquet', d: mets.length + (mets.length > 1 ? ' mets rares' : ' mets rare') + ', +' + h + ' honneur' }); this.dit(v, 'Tout le village fait la fête jusqu’à demain.');
    },
    victoire(p) {
      const g = this.g(), f = p.faction; if (!f || IDS.filter(m => g.t[m].de === f).length < V.VICTOIRE) return; if (IDS.some(m => g.t[m].as)) return this.dire(p, 'Attends la fin de la bataille.'); g.n++; g.gagnants = [...(g.gagnants || []), f].slice(-20);
      for (const q of this.joueurs.values()) if (q.faction === f) { const neuf = !q.drap.guerre; q.drap.guerre = (q.drap.guerre || 0) + 1; this.honorer(q, neuf ? V.HONNEUR.guerre : 80); q.res.diamant += 5; q.sale = true; this.trouver(q, V.forger(0, g.n, 4)); this.defi(q, 'guerre'); q.envoyer({ k: 'fini', n: 'La guerre est gagnée', d: nomCamp(f) + ' triomphe' }); q.envoyer({ k: 'dlg', nom: 'Maëlle', txt: 'Les brasiers brûlent d’un bout à l’autre du monde ! On chantera ta victoire longtemps. Mais l’Ombre se retire toujours pour mieux revenir : une nouvelle guerre commence, plus rude. Tu reçois une légende, 5 diamants et une statue pour ta maison.' }); }
      this.annonce(maj1(nomCamp(f)) + ' gagne la guerre !'); for (const m of IDS) Object.assign(g.t[m], { de: V.TERRITOIRES[m].dep, br: {}, feu: 70, treve: this.t + 900, stock: 0, gardes: 0, plan: [], bourg: [], raid: 0, as: null }); g.seig = {}; g.paix = {}; g.seigT = g.iaT = g.marT = this.t + 900; this.gSale = true;
    },
  });
})(globalThis.V);

}).call(globalThis);
// www/js/shared/voies.js
(function () {
// Les grands choix d'un village : trois paires de voies, une seule par paire ; et les savoirs que l'on découvre en agissant. Chargé après conquete.js.
(function (V) {
  const M = V.Monde.prototype, A = V.ACTIONS, possede = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
  // savoirs : combien il faut en avoir étudié avant de choisir
  V.VOIES = {
    terre: { nom: 'La terre', savoirs: 2, choix: { moulin: ['Moulin à vent', 'Les fermes rapportent moitié plus.'], scierie: ['Scierie', 'Bûcherons et carriers rapportent moitié plus.'] } },
    esprit: { nom: 'L’esprit', savoirs: 3, choix: { universite: ['Université', 'Les savants rapportent le double.'], foire: ['Grande foire', 'Tes ventes rapportent un quart d’or en plus.'] } },
    rempart: { nom: 'Le rempart', savoirs: 4, choix: { veilleurs: ['Veilleurs de nuit', 'Les pillards n’osent plus attaquer.'], chevalerie: ['Chevalerie', 'Les membres gagnent un quart d’honneur en plus.'] } },
  };
  V.PRIX_VOIE = 20; V.PRIX_DETOUR = 40;
  // Faire quelque chose aide à le comprendre : le savoir coûte alors 40 % de moins
  V.ELANS = {
    roue: ['Bâtis cinq routes ou ponts', (p, v, w) => w && w.vaRoue(v)], outils: ['Sois bon bûcheron ou bon mineur (25)', p => p.met.bucheron >= 25 || p.met.mineur >= 25], charrue: ['Sois bon cueilleur (15)', p => p.met.cueilleur >= 15],
    herboristerie: ['Sois bon cueilleur (25)', p => p.met.cueilleur >= 25], fortification: ['Repousse un assaut ou réussis un raid', p => p.drap.d_tenir || p.drap.d_raid], metallurgie: ['Sois bon mineur (30)', p => p.met.mineur >= 30],
  };
  V.prixSavoir = (k, elan) => Math.ceil(V.SAVOIRS[k].cout * (elan ? .6 : 1));
  Object.assign(V.DEFIS, { voie: 'Choisir une voie pour ton village', voies: 'Choisir les trois voies' });
  const { bras, honorer, economie, detail } = M, { troc, etudier } = A, voie = (v, k) => !!v && !!v.voies && Object.values(v.voies).includes(k);
  Object.assign(M, {
    vaRoue(v) { let n = 0; for (const _ of this.esp.sols.de(v.m).keys()) if (++n >= 5) return true; return false; },
    elans(p, v) { return Object.keys(V.ELANS).filter(k => !v.savoirs.includes(k) && V.ELANS[k][1](p, v, this)); },
    detail(p, v) { return { ...detail.call(this, p, v), voies: v.voies || {}, elans: this.elans(p, v) }; },
    bras(v, r) { return bras.call(this, v, r) * (r === 'vivres' && voie(v, 'moulin') || (r === 'bois' || r === 'pierre') && voie(v, 'scierie') ? 1.5 : r === 'savoir' && voie(v, 'universite') ? 2 : 1); },
    honorer(p, n) { return honorer.call(this, p, voie(this.vil(p), 'chevalerie') ? Math.ceil(n * 1.25) : n); },
    economie() { for (const v of this.villages.values()) if (voie(v, 'veilleurs')) v.raid = this.t + 20; economie.call(this); },
  });
  Object.assign(A, {
    etudier(p, m) {
      const v = this.vil(p); if (!v || !possede(V.SAVOIRS, m.s) || v.savoirs.includes(m.s) || !this.elans(p, v).includes(m.s)) return etudier.call(this, p, m);
      if (!this.droit(p, 'gerer') || !this.payer(p, { savoir: V.prixSavoir(m.s, true) }, true)) return; v.savoirs.push(m.s); this.vMaj(v); this.dire(p, V.SAVOIRS[m.s].nom + ' : c’est acquis, grâce à ton expérience.');
    },
    voie(p, m) {
      const v = this.vil(p); if (!v || !possede(V.VOIES, m.v)) return; const D = V.VOIES[m.v]; if (!possede(D.choix, m.c)) return; v.voies = v.voies || {}; if (v.voies[m.v] === m.c || !this.droit(p, 'gerer')) return;
      if (v.savoirs.length < D.savoirs) return this.dire(p, 'Étudie d’abord ' + D.savoirs + ' savoirs.'); if (!this.payer(p, { savoir: v.voies[m.v] ? V.PRIX_DETOUR : V.PRIX_VOIE }, true)) return;
      v.voies[m.v] = m.c; this.defi(p, 'voie'); if (Object.keys(v.voies).length === Object.keys(V.VOIES).length) this.defi(p, 'voies'); this.vMaj(v); this.dit(v, v.nom + ' choisit sa voie : ' + D.choix[m.c][0] + '.');
    },
    troc(p, m) { const t = V.TROCS[m.i | 0], or = p.res.or; troc.call(this, p, m); if (t && t[1][0] === 'or' && p.res.or > or && voie(this.vil(p), 'foire')) this.gagner(p, 'or', Math.max(1, Math.round((p.res.or - or) * .25))); },
  });
})(globalThis.V);

}).call(globalThis);
// www/js/shared/entraide.js
(function () {
// Vivre ensemble en ligne : échanges entre joueurs, discussion surveillée, signalements et modération. Chargé en dernier.
(function (V) {
  const { T } = V, M = V.Monde.prototype, A = V.ACTIONS, possede = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  // Tout ce qui se donne de la main à la main : ressources, puis richesses de guerre (préfixe b_)
  V.ECHANGEABLES = [...Object.keys(V.RES).filter(r => r !== 'savoir'), ...Object.keys(V.RICHESSES).map(r => 'b_' + r)];
  V.nomEchange = r => r.startsWith('b_') ? V.RICHESSES[r.slice(2)].nom : V.RES[r];
  Object.assign(V.DEFIS, { echange: 'Faire un échange avec un autre joueur' });

  // ---- Des mots propres ----
  const MOTS = ['connard', 'connasse', 'salope', 'pute', 'putain', 'encule', 'enculer', 'fdp', 'ntm', 'batard', 'pede', 'negre', 'bougnoule', 'youpin', 'tapette', 'nique', 'niquer', 'suce', 'bite', 'couille', 'merde', 'fuck', 'bitch', 'nigger', 'faggot', 'cunt'], sansAccent = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's' }, nu = s => sansAccent(s).replace(/[013457@$]/g, c => LEET[c]).replace(/[^a-z]/g, '').replace(/(.)\1{2,}/g, '$1');
  V.vilain = mot => { const n = nu(mot); return MOTS.includes(n) || n.length > 3 && MOTS.includes(n.replace(/s$/, '')); };
  V.adoucir = txt => txt.replace(/\S+/g, m => V.vilain(m) ? '•'.repeat(Math.min(6, m.length)) : m);

  const { joindre, quitter, serialiser, moiPlus, tic } = M, { chat } = A;
  Object.assign(M, {
    joindre(cle, msg, envoyer) {
      if (msg && typeof msg.nom === 'string' && msg.nom.split(/\s+/).some(V.vilain)) msg = { ...msg, nom: 'Voyageur' }; if (!this.signal) this.signal = (this.sauveSignal || []).slice(-300);
      const p = joindre.call(this, cle, msg, envoyer); p.muetJ = p.muetJ || 0; p.dits = []; return p;
    },
    quitter(p) { this.finEchange(p, 'L’autre joueur est parti.'); quitter.call(this, p); },
    serialiser() { const s = serialiser.call(this); s.signal = this.signal || this.sauveSignal || []; return s; },
    moiPlus(p) { return { ...moiPlus.call(this, p), modo: p.modo ? 1 : 0 }; },
    // Le serveur demande ceci avant de laisser entrer
    banni(cle) { const f = this.fiches.get(cle); return !!f && (f.ban || 0) > Date.now(); },

    // ---- Échanges ----
    stockDe(p, r) { return Math.floor(r.startsWith('b_') ? (p.biens || {})[r.slice(2)] || 0 : p.res[r] || 0); },
    bouger1(p, r, n) { if (r.startsWith('b_')) { const k = r.slice(2); p.biens[k] = (p.biens[k] || 0) + n; } else p.res[r] += n; p.sale = true; },
    direEchange(e) { for (const [i, p] of e.j.entries()) { const q = e.j[1 - i]; p.envoyer({ k: 'echange', avec: q.nom, moi: e.o[i], lui: e.o[1 - i], okMoi: e.ok[i], okLui: e.ok[1 - i] }); } },
    finEchange(p, txt) { const e = p.ech; if (!e) return; for (const q of e.j) { q.ech = null; q.envoyer({ k: 'echange', fin: 1 }); if (txt && q !== p) this.dire(q, txt); } },
    tic(dt) { tic.call(this, dt); if ((this.accEnt = (this.accEnt || 0) + dt) > 1) { this.accEnt = 0; for (const p of this.joueurs.values()) if (p.ech) { const q = p.ech.j.find(o => o !== p); if (q.m !== p.m || dist(p, q) > 8 * T || p.pv <= 0) this.finEchange(p, 'Vous êtes trop loin l’un de l’autre.'); } } },
  });
  // Les signalements d'une ancienne sauvegarde
  const Ancien = V.Monde; V.Monde = class extends Ancien { constructor(s, ...a) { super(s, ...a); this.sauveSignal = s && s.signal || []; } };
  const autre = (w, p, id) => { const q = w.joueurs.get(id); return q && q !== p ? q : null; };
  Object.assign(A, {
    proposer(p, m) {
      const q = autre(this, p, m.id); if (!q) return; if (q.m !== p.m || dist(p, q) > 6 * T) return this.dire(p, 'Approche-toi de ' + q.nom + '.'); if (p.ech || q.ech) return this.dire(p, 'Un échange est déjà en cours.');
      if (q.veut && q.veut[0] === p.id && q.veut[1] > this.t) { q.veut = null; const e = { j: [p, q], o: [{}, {}], ok: [0, 0] }; p.ech = q.ech = e; return this.direEchange(e); }
      if (p.cdE > this.t) return; p.cdE = this.t + 5; p.veut = [q.id, this.t + 30]; q.envoyer({ k: 'veutEchange', id: p.id, nom: p.nom }); this.dire(p, 'Tu proposes un échange à ' + q.nom + '.');
    },
    offre(p, m) {
      const e = p.ech; if (!e || !V.ECHANGEABLES.includes(m.r)) return; const i = e.j.indexOf(p), n = Math.max(0, Math.min(this.stockDe(p, m.r), m.n | 0)); if (n) e.o[i][m.r] = n; else delete e.o[i][m.r];
      e.ok = [0, 0]; e.des = this.t + 1.5; this.direEchange(e);   // toute retouche annule les deux accords
    },
    accord(p) {
      const e = p.ech; if (!e || (e.des || 0) > this.t) return; e.ok[e.j.indexOf(p)] = 1; if (!e.ok[0] || !e.ok[1]) return this.direEchange(e);
      if (e.j.some((q, i) => Object.entries(e.o[i]).some(([r, n]) => this.stockDe(q, r) < n))) { e.ok = [0, 0]; for (const q of e.j) this.dire(q, 'L’un de vous n’a plus tout ce qu’il propose.'); return this.direEchange(e); }
      const donne = e.o.some(o => Object.keys(o).length); for (const [i, q] of e.j.entries()) for (const [r, n] of Object.entries(e.o[i])) { this.bouger1(q, r, -n); this.bouger1(e.j[1 - i], r, n); }
      for (const q of e.j) { if (donne) this.defi(q, 'echange'); this.dire(q, 'Échange conclu.'); } this.finEchange(p);
    },
    finir(p) { this.finEchange(p, p.nom + ' a annulé l’échange.'); },

    // ---- Discussion ----
    chat(p, m) {
      if (p.muetJ > Date.now()) return this.dire(p, 'Tu ne peux pas parler pendant encore ' + Math.ceil((p.muetJ - Date.now()) / 60000) + ' min.');
      const txt = V.adoucir(V.propre(m.txt, 120)), t = Date.now(); if (!txt) return; p.dits = p.dits.filter(d => t - d[0] < 600000).slice(-7);
      const proches = p.dits.filter(d => t - d[0] < 12000); if (proches.length >= 6 || proches.filter(d => d[1] === txt).length >= 2) { p.muetJ = t + 30000; return this.dire(p, 'Doucement ! Attends trente secondes avant de reparler.'); }
      p.dits.push([t, txt]); chat.call(this, p, { ...m, txt });
    },
    signaler(p, m) {
      const q = autre(this, p, m.id), t = Date.now(); if (!q || p.cdS > t) return; p.cdS = t + 20000; if (this.signal.some(s => s.par === p.cle && s.cle === q.cle && t - s.t < 3600000)) return this.dire(p, 'Tu as déjà signalé ce joueur.');
      this.signal.push({ t, par: p.cle, nomPar: p.nom, cle: q.cle, nom: q.nom, dits: q.dits.map(d => d[1]) }); if (this.signal.length > 300) this.signal.shift(); this.dire(p, 'Merci. Ce joueur est signalé, avec ses derniers messages.');
      if (new Set(this.signal.filter(s => s.cle === q.cle && t - s.t < 3600000).map(s => s.par)).size >= 3 && q.muetJ < t) { q.muetJ = t + 900000; q.sale = true; this.dire(q, 'Plusieurs joueurs t’ont signalé. Tu ne peux plus parler pendant 15 minutes.'); }
    },
    // Réservé aux modérateurs, désignés par le serveur
    moderer(p, m) {
      if (!p.modo) return; if (m.q === 'liste') return p.envoyer({ k: 'signal', l: this.signal.slice(-40).reverse().map((s, i) => ({ i, t: s.t, par: s.nomPar, nom: s.nom, dits: s.dits, cle: s.cle.slice(0, 12) })) });
      const cle = typeof m.cle === 'string' && m.cle.length >= 12 && [...this.fiches.keys(), ...[...this.joueurs.values()].map(q => q.cle)].find(c => c.startsWith(m.cle)); if (!cle || cle === p.cle) return; const q = [...this.joueurs.values()].find(o => o.cle === cle), f = q || this.fiches.get(cle), H = 3600000; if (!f) return;
      if (m.q === 'muet') f.muetJ = Date.now() + H; else if (m.q === 'ban') f.ban = Date.now() + 7 * 24 * H; else if (m.q === 'pardon') { f.muetJ = 0; f.ban = 0; this.signal = this.signal.filter(s => s.cle !== cle); } else return;
      this.dire(p, f.nom + ' : ' + { muet: 'muet pendant une heure.', ban: 'banni pendant sept jours.', pardon: 'pardonné.' }[m.q]); if (q) { q.sale = true; if (m.q === 'ban') q.envoyer({ k: 'fin', txt: 'Un modérateur t’a exclu pendant sept jours.' }); }
    },
  });
})(globalThis.V);

}).call(globalThis);
// www/js/shared/coffre.js
(function () {
// Coffre personnel, part des revenus du village et terrain à dégager. Chargé après entraide.js.
(function (V) {
  const { T, O } = V, M = V.Monde.prototype, A = V.ACTIONS, possede = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k), OBJETS = Object.keys(V.OBJETS);
  V.COFFRE_RARE = 60;                                 // objets rares au plus dans un coffre
  V.PARTS = [['Rien', 0], ['Un dixième', .1], ['Un quart', .25], ['La moitié', .5]];   // ce qui revient aux joueurs, sur ce que le village gagne
  V.OBJETS_COFFRE = OBJETS;
  Object.assign(V.DEFIS, { coffre: 'Ranger quelque chose dans ton coffre' });
  const vide = () => ({ res: {}, obj: {}, rar: [], recu: {} }), CHARGE = 1e6;
  const { joindre, detail, economie } = M;
  Object.assign(M, {
    coffreDe(f) { return f.coffre || (f.coffre = vide()); },
    joindre(...a) { const p = joindre.apply(this, a); this.coffreDe(p); return p; },
    // Le coffre s'ouvre à côté du meuble, dans la maison de son propre village
    coffreProche(p) {
      const v = this.vil(p); if (!v || p.m !== V.numMaison(v.id)) return false;
      return (v.meubles || []).some(([t, x, y]) => t === 'coffre' && Math.hypot((x + .5) * T - p.x, (y + .5) * T - p.y) < 3.2 * T);
    },
    direCoffre(p) { const c = this.coffreDe(p); p.envoyer({ k: 'coffre', c: { res: c.res, obj: c.obj, rar: c.rar, recu: p.recu || {} } }); },
    // Ceux qui touchent une part : à partir de Membre, et vus récemment
    ayants(v) {
      const la = new Map([...this.joueurs.values()].map(p => [p.cle, p])), t = Date.now();
      return v.membres.filter(c => v.grades[c] >= 1).map(c => la.get(c) || this.fiches.get(c)).filter(f => f && (f.envoyer || t - (f.vu || 0) < V.ABSENCE * 864e5));
    },
    partDe(v) { return v.cite || v.membres.length < 2 ? 0 : V.PARTS[v.part ?? 2][1]; },
    detail(p, v) { return { ...detail.call(this, p, v), part: v.part ?? 2 }; },
    economie() {
      const L = [...this.villages.values()].filter(v => !v.cite), avant = new Map(L.map(v => [v, { ...v.stock }])), max = V.AGES.map(a => a && a.plafond);
      // Le temps du calcul, la réserve n'a pas de plafond : une réserve pleine continue de verser leur part aux joueurs
      try { for (const a of V.AGES) if (a) a.plafond += CHARGE; economie.call(this); } finally { V.AGES.forEach((a, i) => { if (a) a.plafond = max[i]; }); }
      for (const v of L) {
        const q = this.partDe(v), G = q ? this.ayants(v) : [], b = avant.get(v);
        for (const r in v.stock) {
          const n = v.stock[r] - (b[r] || 0); if (!(n > 0)) continue; let garde = n;
          if (G.length && r !== 'savoir') { garde = n * (1 - q); for (const f of G) { const c = this.coffreDe(f), k = n * q / G.length; c.res[r] = (c.res[r] || 0) + k; c.recu[r] = (c.recu[r] || 0) + k; } }
          v.stock[r] = Math.max(b[r] || 0, Math.min(max[v.age], (b[r] || 0) + garde));
        }
      }
    },
    // Enlève les arbres, rochers et buissons de ces cases, et rend ce qu'il y avait à récolter : { bois: 3… }
    raser(m, cases) {
      const l = [], g = {}; for (const [x, y] of cases) { const o = this.esp.o(m, x, y); if (!V.DEGAGE.has(o)) continue; const c = this.esp.cle(m, x, y), r = V.RECOLTE[o][0]; this.esp.coupes.add(c); this.repousses.set(c, this.t + 240); this.pvObj.delete(c); l.push(c); if (o !== O.HERBE) g[r] = (g[r] || 0) + 1; }
      if (l.length) this.pour(m, { k: 'coupes', l }); g.n = l.length; return g;
    },
  });
  Object.assign(A, {
    coffreVoir(p) { if (!this.coffreProche(p)) return; const c = this.coffreDe(p); p.recu = c.recu; c.recu = {}; this.direCoffre(p); },
    // q : 'res', 'obj' ou 'rar' ; s : 1 pour mettre, -1 pour prendre
    coffre(p, m) {
      if (!this.coffreProche(p)) return this.dire(p, 'Approche-toi de ton coffre.'); const c = this.coffreDe(p), met = m.s > 0;
      if (m.q === 'rar') {
        const de = met ? p.rar : c.rar, vers = met ? c.rar : p.rar, i = de.findIndex(o => o.i === m.i), o = de[i]; if (!o) return; if (met && p.porte[o.t] === o.i) return this.dire(p, 'Ôte-le d’abord.');
        if (vers.length >= (met ? V.COFFRE_RARE : V.SAC_RARE)) return this.dire(p, met ? 'Ton coffre est plein d’objets rares.' : 'Ton sac d’objets est plein.');
        de.splice(i, 1); o.i = vers.reduce((a, q) => Math.max(a, q.i), 0) + 1; vers.push(o); this.sacRare(p);
      } else {
        const res = m.q === 'res'; if (!(res ? possede(V.RES, m.r) : OBJETS.includes(m.r))) return; const sac = res ? p.res : p.obj, bo = res ? c.res : c.obj, de = met ? sac : bo, vers = met ? bo : sac;
        const n = Math.min(Math.floor(de[m.r] || 0), Math.max(1, Math.min(1e6, m.n | 0))); if (n < 1) return; de[m.r] -= n; vers[m.r] = (vers[m.r] || 0) + n; p.sale = true;
      }
      if (met) this.defi(p, 'coffre'); this.direCoffre(p);
    },
    coffreTout(p) {   // toutes les ressources d'un coup ; les objets restent sur soi, prêts à servir
      if (!this.coffreProche(p)) return this.dire(p, 'Approche-toi de ton coffre.'); const c = this.coffreDe(p); let t = 0;
      for (const r in V.RES) { const n = Math.floor(p.res[r] || 0); if (n < 1) continue; p.res[r] -= n; c.res[r] = (c.res[r] || 0) + n; t += n; } if (!t) return; p.sale = true; this.defi(p, 'coffre'); this.direCoffre(p);
    },
    part(p, m) { const v = this.vil(p), n = m.n | 0; if (!v || n < 0 || n >= V.PARTS.length || !this.droit(p, 'gerer')) return; v.part = n; this.vSale(v); },
    // Les habitants dégagent le terrain : autour de soi, ou dans toute la zone du village
    degager(p, m) {
      const v = this.vil(p); if (!v || !this.droit(p, 'batir')) return; const cx = v.x + 1.5, cy = v.y + 1.5, px = p.x / T, py = p.y / T, R = V.ZONE;
      if (p.m !== v.m || Math.hypot(px - cx, py - cy) > R + 4) return this.dire(p, 'Reviens dans ton village.'); const l = [];
      for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) if (V.dansZone(v, x, y) && (m.tout || Math.hypot(x + .5 - px, y + .5 - py) < 5.5) && !this.esp.reserve(v.m, x, y)) l.push([x, y]);
      const g = this.raser(v.m, l); if (!g.n) return this.dire(p, 'Il n’y a rien à dégager ici.'); const pris = [];
      for (const r in g) if (r !== 'n') { v.stock[r] = Math.max(v.stock[r], Math.min(V.AGES[v.age].plafond, v.stock[r] + g[r])); pris.push(g[r] + ' ' + V.RES[r].toLowerCase()); } this.vSale(v);
      this.dire(p, 'Terrain dégagé.' + (pris.length ? ' Pour la réserve : ' + pris.join(', ') + '.' : ''));
    },
  });
})(globalThis.V);

}).call(globalThis);
// www/js/shared/confort.js
(function () {
// Difficulté choisie par chacun. Chargé après coffre.js.
(function (V) {
  const M = V.Monde.prototype, A = V.ACTIONS, alea = Math.random, { joindre, blesser, frapper, moiPlus } = M;
  // recu : coups reçus ; porte : coups donnés ; perte : part de l'or perdue en tombant
  V.DIFFICULTES = [
    { nom: 'Paisible', recu: .5, porte: 1.5, perte: 0, desc: 'Coups reçus deux fois plus faibles, les tiens plus forts, et tu ne perds pas d’or en tombant.' },
    { nom: 'Normale', recu: 1, porte: 1, perte: .2, desc: 'Le réglage de départ. Tomber coûte un cinquième de l’or que tu portes.' },
    { nom: 'Rude', recu: 1.5, porte: 1, perte: .3, desc: 'Des coups bien plus durs. Tomber coûte près d’un tiers de l’or que tu portes.' },
  ];
  V.difficulte = p => V.DIFFICULTES[p.diff] || V.DIFFICULTES[1];
  // Un demi-coup finit par compter : 1,5 donne 1 ou 2, à égalité
  const doser = n => { const f = Math.floor(n); return f + (alea() < n - f ? 1 : 0); };
  Object.assign(M, {
    joindre(...a) { const p = joindre.apply(this, a); p.diff = p.diff ?? 1; return p; },
    moiPlus(p) { return { ...moiPlus.call(this, p), diff: p.diff }; },
    blesser(p, d, dx, dy) {
      const k = this.enDuel ? 1 : V.difficulte(p).recu; if (k === 1) return blesser.call(this, p, d, dx, dy);
      const n = doser(d * k), v = p.pv; if (n > 0) blesser.call(this, p, n, dx, dy); else if (!(p.inv > this.t) && !(p.esq > this.t) && v > 0) { p.inv = this.t + .9; this.fxA(p.m, p.x, p.y, ['b', p.id]); }
    },
    // Entre joueurs, tout le monde est à égalité
    blesserDuel(...a) { this.enDuel = true; try { this.blesser(...a); } finally { this.enDuel = false; } },
    frapper(mob, d, ax, ay, p, ...r) { frapper.call(this, mob, p && V.difficulte(p).porte !== 1 ? Math.max(1, doser(d * V.difficulte(p).porte)) : d, ax, ay, p, ...r); },
  });
  A.difficulte = function (p, m) { const n = m.n | 0; if (!V.DIFFICULTES[n] || p.diff === n) return; p.diff = n; p.sale = true; this.dire(p, 'Difficulté : ' + V.DIFFICULTES[n].nom.toLowerCase() + '.'); };
})(globalThis.V);

}).call(globalThis);
// www/js/shared/cite.js
(function () {
// Une ville à son goût : déplacer un bâtiment, fermer le village d'un rempart, le décorer. Chargé après confort.js.
(function (V) {
  const { T, C, N } = V, M = V.Monde.prototype, A = V.ACTIONS, { detail } = M;
  V.REMPART = 12; V.HERSE = 13; V.DECOS = [14, 15, 16, 17, 18, 19]; V.RAYON_REMPART = 15;
  Object.assign(V.DEFIS, { rempart: 'Fermer ton village d’un rempart', deco: 'Poser six sortes de décorations dans ton village' });
  const PASSAGES = new Set([C.ROUTE, C.CHEMIN, C.PONT]);
  // Le tracé du rempart, un octogone autour du Foyer : f, ce qui reste à poser ; trous, ce qui doit rester ouvert ; ok, ce qui ferme déjà
  V.enceinte = (esp, v) => {
    const f = [], R = V.RAYON_REMPART, cx = v.x + 1, cy = v.y + 1; let trous = 0, ok = 0;
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
      const a = Math.abs(dx), b = Math.abs(dy); if (Math.max(a, b, Math.ceil((a + b) * .7)) !== R) continue; const x = cx + dx, y = cy + dy;
      if (!esp.refusBloc(V.REMPART, v.m, x, y)) f.push([x, y, !dx || !dy || PASSAGES.has(esp.c(v.m, x, y)) ? V.HERSE : V.REMPART]); else if (esp.dur(v.m, x, y, null)) ok++; else trous++;
    }
    return { f, trous, ok };
  };
  V.coutEnceinte = f => { const c = {}; for (const [, , b] of f) for (const [r, n] of Object.entries(V.BLOCS[b].cout)) c[r] = (c[r] || 0) + n; return c; };
  // Fermé : aucun monstre ne peut marcher du dehors jusqu'au Foyer. Les passages réservés du monde comptent comme gardés.
  V.estClos = (esp, v) => {
    let murs = 0; for (const [c, b] of esp.blocs.de(v.m)) if (b === V.REMPART || b === V.HERSE || b === 2) { const i = c - v.m * 1e6; if (Math.abs(i % N - v.x - 1) < 20 && Math.abs(Math.floor(i / N) - v.y - 1) < 20) murs++; }
    if (murs < 20) return false;
    const vu = new Set(), file = [], voir = (x, y) => { const k = y * N + x; if (!vu.has(k) && !esp.dur(v.m, x, y, null) && !esp.reserve(v.m, x, y)) { vu.add(k); file.push([x, y]); } };
    for (let i = 0; i < 3; i++) { voir(v.x + i, v.y - 1); voir(v.x + i, v.y + 3); voir(v.x - 1, v.y + i); voir(v.x + 3, v.y + i); }
    while (file.length) { const [x, y] = file.pop(); if (Math.abs(x - v.x - 1) > 20 || Math.abs(y - v.y - 1) > 20) return false; voir(x + 1, y); voir(x - 1, y); voir(x, y + 1); voir(x, y - 1); }
    return true;
  };
  Object.assign(M, {
    // Ce que le rempart et les décorations changent pour les habitants
    embellir(v) {
      v.clos = V.estClos(this.esp, v); const sortes = new Set(); for (const [c, b] of this.esp.blocs.de(v.m)) if (V.DECOS.includes(b)) { const i = c - v.m * 1e6; if (V.dansZone(v, i % N, Math.floor(i / N))) sortes.add(b); }
      v.beaute = sortes.size * 2; for (const p of this.joueurs.values()) if (p.village === v.id) { if (v.clos) this.defi(p, 'rempart'); if (sortes.size === V.DECOS.length) this.defi(p, 'deco'); }
    },
    detail(p, v) { return { ...detail.call(this, p, v), clos: !!v.clos, beaute: v.beaute || 0 }; },
    gene(m, x, y) { return [...this.joueurs.values(), ...this.mobs.values()].some(q => q.m === m && q.x > x * T - 5 && q.x < (x + 1) * T + 5 && q.y > y * T - 3 && q.y < (y + 1) * T + 4); },
  });
  Object.assign(A, {
    // Le bâtiment garde son étage, ses habitants et son troupeau ; déplacer ne coûte rien
    deplacer(p, m) {
      const b = this.esp.bats.get(m.id), v = this.vil(p), x = m.x | 0, y = m.y | 0; if (!b || !v || b.v !== v.id || b.t === 'foyer' || !this.droit(p, 'batir')) return;
      if (b.par !== p.cle && !this.droit(p, 'gerer')) return; if (p.m !== v.m || b.x === x && b.y === y) return; const d = V.BATIMENTS[b.t];
      if (Math.hypot(x + d.l / 2 - v.x - 1.5, y + d.h / 2 - v.y - 1.5) > 13) return this.dire(p, 'Trop loin du Foyer.');
      if (Math.hypot((x + d.l / 2) * T - p.x, (y + d.h / 2) * T - p.y) > 7 * T) return this.dire(p, 'Trop loin.');
      const non = this.esp.refus(p.m, b.t, x, y, b.id); if (non) return this.dire(p, non);
      for (const q of this.joueurs.values()) if (q.m === p.m && q.x > x * T - 6 && q.x < (x + d.l) * T + 6 && q.y > y * T - 5 && q.y < (y + d.h) * T + 6) return this.dire(p, 'Quelqu’un se tient là.');
      this.esp.oter(b); this.pour(b.m, { k: 'bat-', id: b.id });
      const sol = []; for (let j = 0; j < d.h; j++) for (let i = 0; i < d.l; i++) sol.push([x + i, y + j]); const g = this.raser(p.m, sol); for (const r in g) if (r !== 'n') this.gagner(p, r, g[r]);
      b.x = x; b.y = y; this.esp.poser(b); this.pour(b.m, { k: 'bat+', b: this.bPublic(b) }); if (!v.cite) this.bilan(v); this.vMaj(v); this.dire(p, d.nom + ' : c’est déplacé.');
    },
    // Pose d'un coup tout ce que la réserve permet, en commençant près de soi
    enceinte(p) {
      const v = this.vil(p); if (!v || !this.droit(p, 'batir') || p.cdU > this.t) return; if (p.m !== v.m || Math.hypot(p.x / T - v.x - 1.5, p.y / T - v.y - 1.5) > 22) return this.dire(p, 'Reviens dans ton village.'); p.cdU = this.t + .5;
      const { f, trous } = V.enceinte(this.esp, v), l = []; f.sort((a, b) => Math.hypot(a[0] * T - p.x, a[1] * T - p.y) - Math.hypot(b[0] * T - p.x, b[1] * T - p.y)); let pris = 0;
      const somme = {}; for (const c of f) { if (this.gene(p.m, c[0], c[1])) { pris++; continue; } const q = { ...somme }; for (const [r, n] of Object.entries(V.BLOCS[c[2]].cout)) q[r] = (q[r] || 0) + n; if (!this.peut(p, q, true)) break; Object.assign(somme, q); l.push(c); }
      if (!l.length) return this.dire(p, f.length ? pris ? 'Quelqu’un se tient sur le tracé.' : 'Il te manque de la pierre.' : 'Le rempart est complet.');
      this.payer(p, somme, true); const g = this.raser(p.m, l); for (const r in g) if (r !== 'n') this.gagner(p, r, g[r]); for (const [x, y, b] of l) this.mettreBloc(this.esp.cle(p.m, x, y), b);
      const reste = f.length - l.length; this.bilan(v); this.vMaj(v); this.dire(p, reste ? 'Rempart : ' + l.length + ' pans posés, encore ' + reste + '.' : v.clos ? 'Le rempart est fermé. Tes habitants dorment tranquilles.' : trous ? 'Le rempart est posé, mais il reste une ouverture à fermer.' : 'Le rempart est posé.');
    },
    demonter(p) {
      const v = this.vil(p); if (!v || !this.droit(p, 'gerer') || p.m !== v.m || Math.hypot(p.x / T - v.x - 1.5, p.y / T - v.y - 1.5) > 22) return; const l = [];
      for (const [c, b] of this.esp.blocs.de(v.m)) if (b === V.REMPART || b === V.HERSE) { const i = c - v.m * 1e6; if (Math.hypot(i % N - v.x - 1, Math.floor(i / N) - v.y - 1) < 17) l.push([c, b]); }
      for (const [c, b] of l) { this.mettreBloc(c, 0); for (const [r, n] of Object.entries(V.BLOCS[b].cout)) p.res[r] += n; } if (!l.length) return; p.sale = true; this.bilan(v); this.vMaj(v); this.dire(p, 'Rempart démonté : tu récupères tous les matériaux.');
    },
  });
})(globalThis.V);

}).call(globalThis);
// www/js/shared/epreuves.js
(function () {
// Les Épreuves : des salles pensées pour 2 à 5 joueurs, qui doivent s'entraider. Chargé après cite.js.
(function (V) {
  const { T, C, O } = V, M = V.Monde.prototype, A = V.ACTIONS, alea = Math.random, CX = 22, CY = 22, BASE = 9e9;
  V.epreuve = m => m >= BASE; V.tour = m => m >= 1e9 && m < BASE; V.eprDe = m => Math.floor(m / 10) % 10; V.salleDe = m => m % 10;
  // niv : danger ; lim : secondes pour l'étoile du temps
  V.EPREUVES = [
    { nom: 'Cloître des Deux Lunes', niv: 2, lim: 360, chef: 'ronceroi', salles: ['horde', 'dalles', 'cristaux', 'chef'], pool: ['gelee', 'gobelin', 'araignee', 'squelette'], teinte: '#a9c4ee', nuit: [128, 140, 190], desc: 'Pour débuter, avec une épée de fer et quelques repas.' },
    { nom: 'Creuset des Serments', niv: 5, lim: 540, chef: 'murene', salles: ['dalles', 'lune', 'horde', 'cristaux', 'chef'], pool: ['squelette', 'loup', 'crapaud', 'scorpion', 'guepe'], teinte: '#a8e0cf', nuit: [118, 158, 156], desc: 'Il te faut une armure et une bonne arme.' },
    { nom: 'Nef des Cendres', niv: 8, lim: 600, chef: 'titan', salles: ['cristaux', 'lune', 'dalles', 'horde', 'chef'], pool: ['momie', 'salamandre', 'givre', 'bouc', 'feufollet'], teinte: '#eab09a', nuit: [168, 118, 108], desc: 'Pour des héros équipés en diamant.' },
  ];
  Object.assign(V.DEFIS, { epr: 'Réussir une épreuve à plusieurs', epr9: 'Gagner les neuf étoiles des Épreuves' });
  V.MONSTRES.cristal = { pv: 6, v: 0, vue: 0, deg: 0, r: 8, or: 0, lourd: true };
  V.PNJ.push({ id: 'hermance', nom: 'Hermance, maîtresse des Épreuves', x: 136.5, y: 151.6, look: 19, m: 0 });
  V.etoiles = e => (e & 1) + (e >> 1 & 1) + (e >> 2 & 1);

  // ---- Le monde connaît ces cartes ----
  const { nomCarte, niveau, carteValable, salles } = V, sorte = m => V.EPREUVES[V.eprDe(m)] && V.EPREUVES[V.eprDe(m)].salles[V.salleDe(m)], taille = m => sorte(m) === 'chef' ? [5, 4] : [9, 6];
  V.nomCarte = m => V.epreuve(m) ? V.EPREUVES[V.eprDe(m)].nom + ', salle ' + (V.salleDe(m) + 1) : nomCarte(m);
  V.niveau = m => V.epreuve(m) ? V.EPREUVES[V.eprDe(m)].niv : niveau(m);
  V.carteValable = m => V.epreuve(m) ? Number.isInteger(m) && m < BASE + 7e6 && !!sorte(m) : carteValable(m);
  V.salles = m => V.epreuve(m) ? { gardien: { x: CX - 5, y: CY - 4, cx: CX, cy: CY } } : salles(m);
  V.sorteSalle = sorte;
  const COINS = [[-7, -4], [7, 4], [7, -4], [-7, 4]], LUNES = [[-7, -4], [0, -4], [7, -4], [7, 4], [0, 4], [-7, 4]], PRISMES = [[-6, 0], [6, 0], [0, -4], [0, 3]], SCEAUX = [[-4, 3], [4, -3]];
  V.planEpreuve = m => {
    const w = 46, h = 52, s = sorte(m), [rx, ry] = taille(m), cases = new Uint8Array(w * h).fill(C.MUR), obj = new Uint8Array(w * h), i = (x, y) => (CY + y) * w + CX + x;
    for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) cases[i(x, y)] = C.DALLE; for (const [a, b] of [[-rx, -ry], [rx, -ry], [-rx, ry], [rx, ry]]) obj[i(a, b)] = O.TORCHE;
    if (s === 'dalles') for (const x of [-3, 3]) for (const y of [-2, -1, 1, 2]) cases[i(x, y)] = C.FOSSE; if (s === 'lune') for (const [a, b] of [[-4, 0], [4, 0], [-3, 0], [3, 0]]) cases[i(a, b)] = C.MUR; if (s === 'horde') for (const x of [-5, 5]) for (const y of [-3, 3]) cases[i(x, y)] = C.MUR;
    if (s === 'chef' && V.EPREUVES[V.eprDe(m)].chef === 'murene') for (let y = -1; y <= 1; y++) for (let x = -2; x <= 2; x++) cases[i(x, y)] = C.EAU;
    for (const y of [-ry - 1, -ry - 2]) cases[i(0, y)] = C.DALLE; obj[i(0, -ry - 1)] = O.GRILLE; obj[i(0, -ry - 2)] = O.SORTIE; cases[i(0, ry + 1)] = C.DALLE; obj[i(0, ry + 1)] = O.SORTIE;
    return { w, h, cases, obj };
  };

  // ---- Les règles ----
  const { fiche, joindre, moiPlus, mourir, sortirPiece, penser, frapper, tic } = M, { parler } = A, px = a => (CX + a + .5) * T, py = b => (CY + b + .5) * T;
  const dehors = () => { const n = V.PNJ.find(q => q.id === 'hermance'); return [n.x * T, (n.y + 1.2) * T]; };
  const BUTS = { horde: 'Repoussez les vagues', dalles: 'Tenez toutes les dalles en même temps', lune: 'Courez sur la dalle allumée', cristaux: 'Brisez tous les cristaux presque en même temps', chef: 'Tenez les dalles pour briser le sceau du gardien' };
  const SEUL = { dalles: 'Tiens la dalle sans te laisser déborder', cristaux: 'Brise les cristaux très vite, l’un après l’autre', chef: 'Tiens la dalle pour briser le sceau du gardien', horde: 'Repousse les vagues', lune: 'Cours sur la dalle allumée' };
  Object.assign(M, {
    joindre(...a) { const p = joindre.apply(this, a); p.epr = p.epr || {}; return p; },
    fiche(p) { const f = fiche.call(this, p); if (V.epreuve(f.m)) { f.m = 0; [f.x, f.y] = dehors(); } return f; },
    moiPlus(p) { return { ...moiPlus.call(this, p), epr: p.epr }; },
    eprEn(m) { return this.eprs && this.eprs.get(Math.floor(m / 10) * 10); },
    quitterEpr(p, txt) { p.terre = 0; p.sauve = 0; p.pv = Math.max(p.pv, Math.ceil(p.pvMax / 2)); p.m = 0; [p.x, p.y] = dehors(); p.bud = 60; p.inv = this.t + 2; for (const k in p.drap) if (/^g9\d{9}$/.test(k)) delete p.drap[k]; p.sale = true; this.replacer(p); if (txt) this.dire(p, txt); },
    // Dans une épreuve, on tombe sans rien perdre, mais le groupe n'a qu'un nombre limité de secondes chances
    mourir(p) {
      if (!V.epreuve(p.m)) return mourir.call(this, p); const E = this.eprEn(p.m); if (!E) return this.quitterEpr(p);
      if (!E.fait) E.chutes++; const G = this.groupeEpr(E); if (E.chutes > E.vies) { for (const q of G) { this.quitterEpr(q); q.envoyer({ k: 'dlg', nom: 'Hermance', txt: 'L’épreuve se referme : trop de chutes, cette fois. Vous n’avez rien perdu. Reprenez votre souffle, et parlez-vous davantage.' }); } this.finirEpr(E); return; }
      p.terre = 0; p.sauve = 0; p.pv = Math.ceil(p.pvMax * .6); this.placerEpr(E, p, 0); const r = E.vies - E.chutes; for (const q of G) this.dire(q, p.nom + ' est tombé. ' + (r ? 'Encore ' + r + ' chute' + (r > 1 ? 's' : '') + ' permise' + (r > 1 ? 's' : '') + '.' : 'Plus aucune chute permise !'));
    },
    groupeEpr(E) { return [...this.joueurs.values()].filter(p => p.m === E.m); },
    placerEpr(E, p, i) { p.m = E.m; p.x = px(i * .9); p.y = py(taille(E.m)[1] - .3); p.bud = 60; p.inv = this.t + 2.5; this.replacer(p); E.vu = ''; },
    finirEpr(E) { this.eprs.delete(E.base); for (const o of [...this.mobs.values()]) if (Math.floor(o.m / 10) * 10 === E.base) this.mobs.delete(o.id); },
    salleSuivante(E, G) {
      for (const o of [...this.mobs.values()]) if (o.m === E.m) this.mobs.delete(o.id); E.s++; E.m = E.base + E.s; E.fait = false; E.prog = 0; E.t0 = this.t; E.crs = null; E.ouvert = 0; E.vague = 0; E.lune = -1; E.renf = this.t + 3; E.sorte = sorte(E.m);
      G.forEach((p, i) => { if (p.terre) { p.terre = 0; p.pv = Math.ceil(p.pvMax / 2); } this.placerEpr(E, p, i - (G.length - 1) / 2); });
      const n = G.length; if (E.sorte === 'cristaux') E.crs = PRISMES.slice(0, Math.max(2, Math.min(4, n))).map(q => ({ q, t: 0, id: this.cristal(E, q) }));
      if (E.sorte === 'chef') { const o = this.naitre(V.EPREUVES[E.k].chef, E.m, px(0), py(-1.5), { st_t: 2, sceau: 1 }); o.pv = o.pvm = Math.round(o.pv * .7 * (1 + .45 * (n - 1))); E.chef = o.id; }
    },
    cristal(E, [a, b]) { return this.naitre('cristal', E.m, px(a), py(b), {}).id; },
    renfort(E, max, tous) {
      const P = V.EPREUVES[E.k].pool, la = [...this.mobs.values()].filter(o => o.m === E.m && o.renf).length;
      for (let i = la; i < max; i++) for (let q = 0; q < 40; q++) { const a = Math.floor(alea() * 17) - 8, b = Math.floor(alea() * 11) - 5, x = px(a), y = py(b); if (!this.esp.libre(E.m, x, y, null, 7) || this.esp.c(E.m, CX + a, CY + b) !== C.DALLE || this.groupeEpr(E).some(p => Math.hypot(p.x - x, p.y - y) < 50)) continue; this.naitre(P[Math.floor(alea() * P.length)], E.m, x, y, { st_t: 1 + alea(), renf: 1 }); break; } return tous;
    },
    ticEpr(E, dt) {
      const G = this.groupeEpr(E); if (!G.length) return this.finirEpr(E); const up = G.filter(p => p.pv > 0 && !p.terre), n = Math.max(1, up.length), D = V.EPREUVES[E.k], sur = ([a, b]) => up.some(p => Math.hypot(p.x - px(a), p.y - py(b)) < 12), t = this.t; let d = [];
      if (!E.fait) switch (E.sorte) {
        case 'horde': { const la = [...this.mobs.values()].some(o => o.m === E.m); if (!la && t > E.renf) { if (E.vague === 3) { this.salleGagnee(E, G); break; } E.vague++; this.renfort(E, Math.min(12, 2 + E.vague + n)); E.renf = t + 1; for (const p of G) this.dire(p, 'Vague ' + E.vague + ' sur 3 !'); } E.prog = la ? (E.vague - 1) / 3 : E.vague / 3; break; }
        case 'dalles': { d = COINS.slice(0, Math.min(4, n)).map(q => [...q, sur(q)]); const tout = d.every(q => q[2]), dur = n > 1 ? 6 : 14; E.prog = Math.max(0, Math.min(1, E.prog + (tout ? dt / dur : -dt / 12))); if (t > E.renf) { this.renfort(E, Math.min(7, n + 1)); E.renf = t + 6; } if (E.prog >= 1) this.salleGagnee(E, G); break; }
        case 'lune': {
          const but = 4 + 2 * n, delai = n > 1 ? 5 : 7; if (E.lune < 0 || t > E.luneT) { if (E.lune >= 0) E.prog = Math.max(0, E.prog - 1 / but); this.nouvelleLune(E, t + delai); } else if (sur(LUNES[E.lune])) { E.prog += 1 / but; this.fxA(E.m, px(LUNES[E.lune][0]), py(LUNES[E.lune][1]), ['c', 0, 0]); this.nouvelleLune(E, t + delai); }
          if (t > E.renf) { this.renfort(E, Math.min(6, n + 1)); E.renf = t + 7; } if (E.prog > .999) this.salleGagnee(E, G); else d = LUNES.map((q, i) => [...q, i === E.lune]); break;
        }
        case 'cristaux': { for (const c of E.crs) if (!c.t && !this.mobs.has(c.id)) c.t = t; const morts = E.crs.filter(c => c.t); if (morts.length === E.crs.length) { this.salleGagnee(E, G); break; } if (morts.length && t - Math.min(...morts.map(c => c.t)) > (n > 1 ? 5 : 12)) { for (const c of morts) { c.t = 0; c.id = this.cristal(E, c.q); } for (const p of G) this.dire(p, 'Trop tard : les cristaux se reforment.'); } E.prog = E.crs.filter(c => c.t).length / E.crs.length; if (t > E.renf) { this.renfort(E, Math.min(5, n)); E.renf = t + 9; } break; }
        case 'chef': { const o = this.mobs.get(E.chef); if (!o) { this.salleGagnee(E, G); break; } if (E.ouvert > t) o.sceau = 0; else { o.sceau = 1; d = SCEAUX.slice(0, Math.min(2, n)).map(q => [...q, sur(q)]); E.tenu = d.every(q => q[2]) ? (E.tenu || 0) + dt : 0; if (E.tenu > .7) { E.tenu = 0; E.ouvert = t + 11; o.sceau = 0; d = []; for (const p of G) this.dire(p, 'Le sceau est brisé : frappez !'); this.fxA(E.m, o.x, o.y, ['q']); } } E.prog = 1 - o.pv / o.pvm; }
      }
      if (E.fait) for (const p of G) if (!p.drap['g' + E.m]) { p.drap['g' + E.m] = 1; p.sale = true; }
      const ordre = E.sorte === 'chef' && E.ouvert > t ? 'Le sceau est brisé : frappez !' : (n > 1 ? BUTS : SEUL)[E.sorte], txt = { k: 'epr', m: E.m, d, p: Math.round(E.prog * 50) / 50, b: E.fait ? E.fini ? 'Épreuve réussie ! Sortez par le nord' : 'Salle réussie ! Avancez ensemble vers le nord' : ordre, r: Math.max(0, E.vies - E.chutes), f: E.fait, o: E.ouvert > t, t: Math.round(t - E.deb) }, cle = JSON.stringify(txt); if (cle !== E.vu) { E.vu = cle; for (const p of G) p.envoyer(txt); }
    },
    nouvelleLune(E, fin) { let i; do i = Math.floor(alea() * 6); while (i === E.lune); E.lune = i; E.luneT = fin; },
    salleGagnee(E, G) {
      E.fait = true; E.prog = 1; for (const o of [...this.mobs.values()]) if (o.m === E.m) this.mobs.delete(o.id); const D = V.EPREUVES[E.k]; E.fini = E.s === D.salles.length - 1;
      for (const p of G) { if (p.terre) { p.terre = 0; p.pv = 2; } p.pv = Math.min(p.pvMax, p.pv + 4); p.drap['g' + E.m] = 1; p.sale = true; this.fxA(E.m, p.x, p.y, ['soin', p.id]); } if (!E.fini) return;
      const s = Math.round(this.t - E.deb), groupe = E.n > 1, e = 1 | (E.chutes ? 0 : 2) | (s <= D.lim ? 4 : 0);
      for (const p of G) {
        const a = p.epr[E.k] || { e: 0, n: 0, t: 0 }, neuves = groupe ? V.etoiles(e & ~a.e) : 0, or = groupe ? 40 + D.niv * 15 : 10 + D.niv * 3; p.res.or += or; let txt = 'Temps : ' + V.duree(s) + '. Tu gagnes ' + or + ' or';
        if (groupe) { p.epr[E.k] = { e: a.e | e, n: a.n + 1, t: a.t ? Math.min(a.t, s) : s }; this.trouver(p, V.forger(E.m, D.niv * 3, a.e ? 2 : 3)); if (neuves) this.honorer(p, 15 * neuves); this.defi(p, 'epr'); if ([0, 1, 2].every(k => p.epr[k] && p.epr[k].e === 7)) this.defi(p, 'epr9'); txt += ', un objet rare et ' + V.etoiles(e) + ' étoile' + (V.etoiles(e) > 1 ? 's' : '') + ' sur 3.'; } else txt += '. À deux ou plus, tu gagnerais aussi des étoiles et un objet rare.';
        p.sale = true; p.envoyer({ k: 'dlg', nom: D.nom, txt });
      }
    },
    sortirPiece(p) {
      if (!V.epreuve(p.m)) return sortirPiece.call(this, p); const E = this.eprEn(p.m); if (!E || !E.fait || E.fini || p.y > CY * T) return this.quitterEpr(p, E && E.fini ? '' : 'Tu quittes l’épreuve.');
      this.salleSuivante(E, this.groupeEpr(E));
    },
    penser(o, dt) { if (o.k !== 'cristal') penser.call(this, o, dt); },
    frapper(mob, ...a) { if (mob.sceau) return this.fxA(mob.m, mob.x, mob.y - 12, ['b', mob.id]); frapper.call(this, mob, ...a); },
    tic(dt) { if (this.eprs && this.eprs.size && (this.accEpr = (this.accEpr || 0) + dt) >= .2) { const d = this.accEpr; this.accEpr = 0; for (const E of [...this.eprs.values()]) this.ticEpr(E, d); } tic.call(this, dt); },
  });
  V.duree = s => Math.floor(s / 60) + ' min ' + String(s % 60).padStart(2, '0');
  Object.assign(A, {
    parler(p, m) { const n = m.id === 'hermance' && V.PNJ.find(q => q.id === m.id); if (!n) return parler.call(this, p, m); if (p.m === n.m && Math.hypot(n.x * T - p.x, n.y * T - p.y) < 3 * T) p.envoyer({ k: 'panneau', p: 'epreuves' }); },
    epreuve(p, m) {
      const k = m.n | 0, [x, y] = dehors(); if (!V.EPREUVES[k]) return; if (p.m || Math.hypot(x - p.x, y - p.y) > 4 * T || p.pv <= 0 || p.terre) return this.dire(p, 'Va voir Hermance, à Valombre.');
      const G = [p, ...this.equipiers(p).filter(q => !q.m && q.pv > 0 && !q.terre && Math.hypot(q.x - p.x, q.y - p.y) < 7 * T)].slice(0, V.EQUIPE_MAX), base = BASE + (this.nid++ % 69999) * 100 + k * 10, E = { base, k, s: -1, m: -1, n: G.length, vies: G.length + 1, chutes: 0, deb: this.t };
      (this.eprs || (this.eprs = new Map())).set(base, E); this.salleSuivante(E, G);
    },
  });
})(globalThis.V);

}).call(globalThis);
// www/js/shared/boutique.js
(function () {
// Mirabelle la colporteuse, les potions à effet, les nouvelles armes et l'allure des montures.
// Chargé en dernier. Tout se paie avec l'or gagné en jouant, toujours un peu plus cher que de fabriquer.
(function (V) {
  const { T } = V, M = V.Monde.prototype, A = V.ACTIONS, alea = Math.random, possede = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);

  // Potions : durée en secondes et effets. Boire de nouveau relance la durée, sans l'ajouter.
  V.POTIONS = {
    force: { d: 60, e: ['force'], txt: 'Tes coups portent un tiers de plus.' },
    vent: { d: 60, e: ['vent'], txt: 'Tu cours plus vite.' },
    ecorce: { d: 60, e: ['ecorce'], txt: 'Les coups te font moitié moins mal.' },
    seve: { d: 30, e: ['seve'], txt: 'Tes cœurs reviennent peu à peu.' },
    lynx: { d: 240, e: ['lynx'], txt: 'Tu vois dans le noir.' },
    elixir: { d: 45, e: ['force', 'vent', 'ecorce'], soin: 99, txt: 'La force de l’Aube coule en toi.' },
  };
  V.EFFETS_POTION = { force: 'Force', vent: 'Vent', ecorce: 'Écorce', seve: 'Sève', lynx: 'Lynx' };
  V.VENT = 1.3;

  // L'étal : potions et vivres d'un côté, armes de l'autre. Les plus belles armes ne se vendent pas, elles se forgent.
  V.ETAL = {
    repas: 7, potion: 12, fleche: 6, seve: 15, vent: 16, lynx: 14, force: 20, ecorce: 20, elixir: 70,
    epee: 45, acier: 130, lance: 18, lance2: 48, lance3: 135, masse: 20, masse2: 50, masse3: 140, arc2: 45, baton: 60, lanterne: 50,
  };
  V.PNJ.push({ id: 'mirabelle', nom: 'Mirabelle, colporteuse', x: 127.5, y: 154.6, look: 20, m: 0 });
  Object.assign(V.DEFIS, { marchande: 'Acheter à Mirabelle', potion: 'Boire une potion à effet', arme5: 'Forger une arme d’aurore' });

  const actif = (p, k, t) => !!(p.eff && p.eff[k] > t), { joindre, moiPlus, frapper, blesser, tic, tomber } = M, { manger, faire, parler } = A;
  Object.assign(M, {
    joindre(...a) { const p = joindre.apply(this, a); p.eff = {}; p.tSeve = 0; return p; },
    // Secondes restantes de chaque effet, pour l'affichage
    moiPlus(p) { const e = {}; for (const k in p.eff) if (p.eff[k] > this.t) e[k] = Math.ceil(p.eff[k] - this.t); return { ...moiPlus.call(this, p), eff: e }; },
    presMarchande(p) { const n = V.PNJ.find(q => q.id === 'mirabelle'); return p.m === n.m && Math.hypot(n.x * T - p.x, n.y * T - p.y) < 5 * T; },
    frapper(mob, d, ax, ay, p, ...r) { if (p && actif(p, 'force', this.t)) d = Math.floor(d * 1.34 + alea()); frapper.call(this, mob, d, ax, ay, p, ...r); },
    blesser(p, d, dx, dy) {
      if (actif(p, 'ecorce', this.t) && p.pv > 0 && !(p.inv > this.t) && !(p.esq > this.t)) { d = Math.floor(d / 2 + alea() * .99); if (d < 1) { p.inv = this.t + .9; this.fxA(p.m, p.x, p.y, ['b', p.id]); return; } }
      blesser.call(this, p, d, dx, dy);
    },
    tomber(p, ...a) { p.eff = {}; return tomber.call(this, p, ...a); },
    tic(dt) {
      tic.call(this, dt);
      for (const p of this.joueurs.values()) {
        for (const k in p.eff) if (p.eff[k] <= this.t) { delete p.eff[k]; p.sale = true; }
        if (p.eff.seve && this.t > p.tSeve) { p.tSeve = this.t + 2; if (p.pv > 0 && p.pv < p.pvMax) { p.pv++; p.sale = true; } }
      }
    },
  });
  Object.assign(A, {
    manger(p, m) {
      const q = possede(V.POTIONS, m.o) && V.POTIONS[m.o]; if (!q) return manger.call(this, p, m); if (!(p.obj[m.o] >= 1) || p.pv <= 0) return;
      if (q.e.every(k => (p.eff[k] || 0) - this.t > q.d * .8)) return this.dire(p, 'Son effet vient à peine de commencer.');
      p.obj[m.o]--; for (const k of q.e) p.eff[k] = Math.max(p.eff[k] || 0, this.t + q.d); if (q.soin) p.pv = p.pvMax; p.sale = true; this.fxA(p.m, p.x, p.y, ['soin', p.id]); this.dire(p, q.txt); this.defi(p, 'potion');
    },
    faire(p, m) { const n = { ...p.eq }; faire.call(this, p, m); for (const k of Object.keys(V.ARMES)) if (p.eq[k] > n[k] && p.eq[k] === V.NIV_ARME[k]) this.defi(p, 'arme5'); },
    parler(p, m) {
      if (m.id !== 'mirabelle') return parler.call(this, p, m); if (!this.presMarchande(p)) return;
      if (!p.drap.mirabelle) { p.drap.mirabelle = 1; p.sale = true; return p.envoyer({ k: 'dlg', nom: 'Mirabelle, colporteuse', txt: 'Approche, approche ! Des potions qui donnent des ailes, des lances, des masses, et du pain encore chaud. C’est un peu plus cher que de tout faire soi-même, mais c’est déjà prêt. Reviens me parler pour voir l’étal.' }); }
      p.envoyer({ k: 'panneau', p: 'etal' });
    },
    acheter(p, m) {
      if (!possede(V.ETAL, m.r)) return; if (!this.presMarchande(p)) return this.dire(p, 'Va voir Mirabelle, sur la place de Valombre.');
      const r = V.RECETTES[m.r], prix = V.ETAL[m.r];
      if (r.equip) { if (p.eq[r.equip] >= r.niv) return this.dire(p, 'Tu as déjà aussi bien.'); if (r.besoin && !(r.besoin === 'tir' ? V.tireur(p) : p.eq[r.besoin])) return this.dire(p, r.desc); }
      const n = r.equip ? 1 : Math.max(1, Math.min(10, m.n | 0, Math.floor(p.res.or / prix))); if (!this.payer(p, { or: prix * n })) return;
      if (r.equip) { p.eq[r.equip] = r.niv; p.exc[r.equip] = 0; p.sale = true; this.dire(p, r.nom + ' : à toi !'); this.quetes(p); } else this.gagner(p, r.objet, r.n * n); this.defi(p, 'marchande');
    },
  });
})(globalThis.V);

}).call(globalThis);
// www/js/shared/equipement.js
(function () {
// Casques, gants, bottes, boucliers et armures, et les caractéristiques de tout ce qui se porte.
// Chargé en dernier. Les mêmes calculs servent à la simulation et aux chiffres affichés.
(function (V) {
  const M = V.Monde.prototype, A = V.ACTIONS, alea = Math.random;

  // Dix points de protection enlèvent un demi-cœur à chaque coup reçu, qui en coûte toujours au moins un.
  // Le niveau 0,5 de l'armure est venu après les autres : 1 et 2 sont déjà dans les parties en cours.
  V.TENUE = {
    casque: { nom: 'Casque', niv: { 1: { prot: 2 }, 2: { prot: 4 }, 3: { prot: 6 }, 4: { prot: 8 } } },
    armure: { nom: 'Armure', niv: { .5: { prot: 5 }, 1: { prot: 10 }, 2: { prot: 20 }, 3: { prot: 28 } } },
    gants: { nom: 'Gants', niv: { 1: { force: 4 }, 2: { prot: 1, force: 7 }, 3: { prot: 2, force: 10 }, 4: { prot: 3, force: 14 } } },
    bottes: { nom: 'Bottes', niv: { 1: { prot: 1, vitesse: 2 }, 2: { prot: 2, vitesse: 3 }, 3: { prot: 3, vitesse: 4 }, 4: { prot: 4, vitesse: 5 } } },
    bouclier: { nom: 'Bouclier', niv: { 1: { parade: 33 }, 2: { parade: 37 }, 3: { parade: 41 }, 4: { parade: 45 } } },
  };
  // Deux autres familles par emplacement, chacune avec son point fort. On peut toutes les posséder et changer quand on veut.
  V.FAMILLES = {
    casque: { capuche: { nom: 'Capuche', fort: 'Coups doublés', niv: { 1: { prot: 1, crit: 3 }, 2: { prot: 2, crit: 5 }, 3: { prot: 3, crit: 7 }, 4: { prot: 4, crit: 9 } } }, chapeau: { nom: 'Chapeau', fort: 'Récolte', niv: { 1: { prot: 1, recolte: 10 }, 2: { prot: 2, recolte: 16 }, 3: { prot: 2, recolte: 22 }, 4: { prot: 3, recolte: 28 } } } },
    armure: { cotte: { nom: 'Cotte légère', fort: 'Vitesse', niv: { 1: { prot: 4, vitesse: 2 }, 2: { prot: 7, vitesse: 3 }, 3: { prot: 13, vitesse: 4 }, 4: { prot: 18, vitesse: 6 } } }, robe: { nom: 'Robe', fort: 'Guérison', niv: { 1: { prot: 3, regen: 2 }, 2: { prot: 6, regen: 3 }, 3: { prot: 11, regen: 5 }, 4: { prot: 16, regen: 7 } } } },
    gants: { mitaines: { nom: 'Mitaines', fort: 'Or', niv: { 1: { bourse: 12 }, 2: { bourse: 20, crit: 2 }, 3: { bourse: 28, crit: 3 }, 4: { bourse: 36, crit: 5 } } }, moufles: { nom: 'Gants de givre', fort: 'Ralentir', niv: { 1: { gel: 10 }, 2: { gel: 16, force: 2 }, 3: { gel: 22, force: 4 }, 4: { gel: 28, force: 6 } } } },
    bottes: { course: { nom: 'Souliers de course', fort: 'Vitesse', niv: { 1: { vitesse: 4 }, 2: { vitesse: 6 }, 3: { vitesse: 8 }, 4: { vitesse: 10 } } }, sabots: { nom: 'Sabots ferrés', fort: 'Protection', niv: { 1: { prot: 3 }, 2: { prot: 5 }, 3: { prot: 7 }, 4: { prot: 9 } } } },
    bouclier: { rondache: { nom: 'Rondache', fort: 'Dégâts', niv: { 1: { parade: 22, force: 4 }, 2: { parade: 25, force: 6 }, 3: { parade: 28, force: 9 }, 4: { parade: 31, force: 12 } } }, pavois: { nom: 'Pavois', fort: 'Bloquer', niv: { 1: { parade: 39, vitesse: -5 }, 2: { parade: 44, vitesse: -5 }, 3: { parade: 49, vitesse: -5 }, 4: { parade: 54, vitesse: -5 } } } },
  };
  // Ce qu'une pièce exceptionnelle a de plus
  V.EXCEPTION = { casque: { prot: 2 }, armure: { prot: 3 }, gants: { force: 3 }, bottes: { vitesse: 1 }, bouclier: { parade: 12 } };
  V.pieceTenue = (t, n, exc, fam) => { const r = { ...((fam ? V.FAMILLES[t][fam] : V.TENUE[t]).niv[n] || {}) }; if (exc && n) for (const k in V.EXCEPTION[t]) r[k] = (r[k] || 0) + V.EXCEPTION[t][k]; return r; };
  // Pièce portée à un emplacement, et niveau possédé dans une famille ('' pour la première)
  V.nivTenue = (p, t, fam) => fam ? ((p.cou || {})[t] || {})[fam] || [0, 0] : [p.eq[t] || 0, (p.exc || {})[t] || 0];
  V.pieceMise = (p, t) => { let fam = (p.mis || {})[t] || ''; if (fam && !V.nivTenue(p, t, fam)[0]) fam = ''; const [n, exc] = V.nivTenue(p, t, fam); return { fam, n, exc }; };
  // Total de la tenue portée
  V.tenueDe = p => { const r = { prot: 0, parade: 0 }; for (const t in V.TENUE) { const c = V.pieceMise(p, t), q = V.pieceTenue(t, c.n, c.exc, c.fam); for (const k in q) r[k] = (r[k] || 0) + q[k]; } return r; };

  const piece = (k, nom, equip, niv, cout, desc, plus) => { V.RECETTES[k] = { nom, cout, equip, niv, etabli: true, desc, ...plus }; }, forge = { etabli: false, forge: true };
  piece('casque1', 'Bonnet matelassé', 'casque', 1, { laine: 4 }, 'Mieux que rien sur la tête.');
  piece('casque2', 'Casque de fer', 'casque', 2, { lingot: 4 }, 'Solide et sans façon.');
  piece('casque3', 'Casque de diamant', 'casque', 3, { diamant: 3, lingot: 3 }, 'Il brille même sous terre.');
  piece('casque4', 'Heaume d’aurore', 'casque', 4, { diamant: 7, lingot: 10, or: 90 }, 'On le voit arriver de loin.', forge);
  piece('tunique', 'Tunique matelassée', 'armure', .5, { laine: 6 }, 'De la laine cousue bien serré.');
  piece('armure3', 'Armure d’aurore', 'armure', 3, { diamant: 12, lingot: 16, or: 160 }, 'La meilleure protection du royaume.', forge);
  piece('gants1', 'Gants de laine', 'gants', 1, { laine: 3 }, 'Une bonne prise sur ton arme.');
  piece('gants2', 'Gantelets de fer', 'gants', 2, { lingot: 4, laine: 1 }, 'Tes coups portent mieux, avec toutes les armes.');
  piece('gants3', 'Gantelets de diamant', 'gants', 3, { diamant: 3, lingot: 3 }, 'Une poigne de cristal.');
  piece('gants4', 'Gantelets d’aurore', 'gants', 4, { diamant: 7, lingot: 10, or: 90 }, 'La force de l’Aube au bout des doigts.', forge);
  piece('bottes1', 'Bottes fourrées', 'bottes', 1, { laine: 4 }, 'Légères et bien chaudes.');
  piece('bottes2', 'Bottes de fer', 'bottes', 2, { lingot: 4, laine: 1 }, 'Faites pour les longues routes.');
  piece('bottes3', 'Bottes de diamant', 'bottes', 3, { diamant: 3, lingot: 3 }, 'Rien ne les use.');
  piece('bottes4', 'Bottes d’aurore', 'bottes', 4, { diamant: 7, lingot: 10, or: 90 }, 'Elles touchent à peine le sol.', forge);
  piece('bouclier2', 'Bouclier d’acier', 'bouclier', 2, { lingot: 8, or: 15 }, 'Il encaisse sans plier.');
  piece('bouclier3', 'Bouclier de diamant', 'bouclier', 3, { diamant: 4, lingot: 4 }, 'Les coups glissent dessus.');
  piece('bouclier4', 'Bouclier d’aurore', 'bouclier', 4, { diamant: 9, lingot: 12, or: 120 }, 'Le rempart du royaume, à ton bras.', forge);
  // Les textes des premières pièces : le détail est désormais dans leurs chiffres
  V.RECETTES.bouclier.desc = 'Il bloque certains coups tout seul.'; V.RECETTES.armure.desc = 'Du bon fer, forgé pour durer.'; V.RECETTES.armurediam.desc = 'Très solide, et presque légère.';
  // Nom de chaque pièce portée
  V.NOMS_TENUE = {};   const MAT = [0, 'laine', 'fer', 'diamant', 'aurore'], COUTS = { casque: [0, { laine: 4 }, { lingot: 4 }, { diamant: 3, lingot: 3 }, { diamant: 7, lingot: 10, or: 90 }], armure: [0, { laine: 7 }, { lingot: 8 }, { diamant: 6, lingot: 4 }, { diamant: 12, lingot: 16, or: 160 }], bouclier: [0, { bois: 15, lingot: 2 }, { lingot: 8, or: 15 }, { diamant: 4, lingot: 4 }, { diamant: 9, lingot: 12, or: 120 }] }; COUTS.gants = COUTS.bottes = COUTS.casque;
  const NOMS = {
    capuche: ['Capuche de laine', 'Capuche de mailles', 'Capuche de diamant', 'Capuche d’aurore', 'Tes coups tombent plus souvent là où il faut.'], chapeau: ['Chapeau de paille', 'Chapeau du mineur', 'Chapeau de diamant', 'Chapeau d’aurore', 'Pour couper, creuser et cueillir.'],
    cotte: ['Gilet de voyage', 'Cotte de mailles', 'Cotte de diamant', 'Cotte d’aurore', 'Moins solide, mais tu cours mieux.'], robe: ['Robe de laine', 'Robe de guérisseur', 'Robe de cristal', 'Robe d’aurore', 'Tes cœurs reviennent tout seuls, peu à peu.'],
    mitaines: ['Mitaines de laine', 'Mitaines de filou', 'Mitaines de diamant', 'Mitaines d’aurore', 'Les monstres laissent plus d’or.'], moufles: ['Moufles de givre', 'Gantelets de givre', 'Gantelets de glace', 'Gantelets de l’hiver', 'Tes coups ralentissent les monstres.'],
    course: ['Souliers de laine', 'Souliers de course', 'Souliers de diamant', 'Souliers d’aurore', 'Rien que de la vitesse.'], sabots: ['Gros sabots', 'Sabots ferrés', 'Sabots de diamant', 'Sabots d’aurore', 'Lourds, mais très solides.'],
    rondache: ['Rondache de bois', 'Rondache d’acier', 'Rondache de diamant', 'Rondache d’aurore', 'Petite et vive, elle laisse frapper plus fort.'], pavois: ['Pavois de bois', 'Pavois d’acier', 'Pavois de diamant', 'Pavois d’aurore', 'Un mur portatif. Il pèse un peu.'],
  };
  for (const t in V.FAMILLES) for (const fam in V.FAMILLES[t]) for (let i = 1; i < 5; i++) piece(fam + i, NOMS[fam][i - 1], t, i, COUTS[t][i], NOMS[fam][4], { fam, mat: MAT[i], ...(i > 3 ? forge : {}) });
  for (const r of Object.values(V.RECETTES)) if (V.TENUE[r.equip] && !r.fam) (V.NOMS_TENUE[r.equip] = V.NOMS_TENUE[r.equip] || {})[r.niv] = r.nom;
  V.NOMS_TENUE.bouclier[1] = 'Bouclier de bois';

  // Mirabelle vend jusqu'au fer, un peu plus cher que de fabriquer
  Object.assign(V.ETAL, { casque1: 16, tunique: 22, gants1: 13, bottes1: 16, bouclier: 32, casque2: 38, armure: 70, gants2: 40, bottes2: 40, bouclier2: 85 });
  V.DEFIS.garde = 'Porter une pièce d’une autre famille'; V.DEFIS.tenue = 'Porter un casque, une armure, des gants, des bottes et un bouclier';

  /* Caractéristiques chiffrées. Chaque ligne : [clé, nom, valeur, unité] ; plus la valeur est grande, mieux c'est. */
  const r1 = x => Math.round(x * 10) / 10, U = { prot: ['Protection', ''], force: ['Dégâts', ' %'], vitesse: ['Vitesse', ' %'], parade: ['Coups bloqués', ' %'], crit: ['Coups doublés', ' %'], recolte: ['Récolte', ' %'], bourse: ['Or', ' %'], gel: ['Ralentir', ' %'], regen: ['Guérison', ' cœurs/min'] };
  V.caracs = (t, n, exc, fam) => {
    const e = exc ? 1 : 0; if (!n) return [];
    if (V.TENUE[t]) return Object.entries(V.pieceTenue(t, n, exc, fam)).map(([k, v]) => [k, U[k][0], k === 'regen' ? r1(v * .3) : v, U[k][1]]);
    if (V.CORPS[t]) { const K = V.CORPS[t], a = Math.ceil((n + e) * K.d), b = Math.ceil((n + e) * K.d * 1.5); return [...(K.crit ? [['crit', 'Coups doublés', K.crit, ' %']] : []), ['deg', 'Dégâts', a, ''], ['gros', '3e coup', b, ''], ['dps', 'Par seconde', r1((2 * a + b) / (2 * K.t[0] + K.t[1])), ''], ['por', 'Portée', r1(K.r[0] / V.T), ' cases']]; }
    if (V.TIR[t]) { const d = V.TIR[t](n + e), L = V.CADENCE[t]; return [['deg', 'Dégâts', d, ''], ['dps', 'Par seconde', r1(d / L), ''], ['por', 'Portée', r1(V.ARMES[t].portee / V.T), ' cases'], ...(t === 'baton' || t === 'sceptre' ? [['zone', 'Éclat', r1((t === 'baton' ? V.ECLAT : V.ECLAT_FROID)[n] / V.T), ' cases']] : []), ...(t === 'sceptre' ? [['lent', 'Ralentit', 3, ' s']] : [])]; }
    if (t === 'lanterne') return [['deg', 'Dégâts', n + e, ''], ['dps', 'Par seconde', r1((n + e) / V.CADENCE.lanterne), ''], ['por', 'Cercle', r1(V.CERCLE[n] / V.T), ' cases'], ['soin', 'Soin aux amis', (1 + n) / 2, ' cœurs']];
    if (t === 'hache' || t === 'pioche') return [['deg', t === 'hache' ? 'Force de coupe' : 'Force de creusage', n + e, '']];
    return [];
  };
  // Bilan de tout ce qui est porté, objets rares et talents de l'arme compris
  V.bilanTenue = (p, arme, actif = () => false) => { const w = { ...V.pouvoirs(p, arme) }; for (const e of V.pouvoirsPlus(p, actif)) for (const k in e) w[k] = (w[k] || 0) + e[k]; if (actif('force')) w.force = Math.round((100 + (w.force || 0)) * 1.34 - 100); const t = V.tenueDe(p), non = [t.parade, w.garde || 0, (p.dons || []).includes('amulette') ? 100 / 6 : 0].reduce((a, x) => a * (1 - x / 100), 1); return { prot: t.prot, parade: Math.round((1 - non) * 100), force: w.force || 0, crit: w.crit || 0, vitesse: w.vitesse || 0 }; };

  // Les gants et les bottes comptent avec les pouvoirs des objets rares, au-delà de leurs plafonds
  const { pouvoirs } = V;
  V.pouvoirs = (p, arme) => { const r = pouvoirs(p, arme); if (p.eq) { const t = V.tenueDe(p); for (const k in t) if (t[k] && k !== 'prot' && k !== 'parade') r[k] = (r[k] || 0) + t[k]; } return r; };

  const { joindre, carteVisite, moiPlus } = M, { faire, acheter } = A;
  // Pour l'affichage : niveau, plus dix fois le rang de la famille
  V.codeTenue = (p, t) => { const c = V.pieceMise(p, t); return c.n + (c.fam ? 10 * (1 + Object.keys(V.FAMILLES[t]).indexOf(c.fam)) : 0); };
  const change = (sim, p) => { p.pvr = null; p.sale = true; sim.redire(p); if (Object.keys(V.TENUE).every(k => V.pieceMise(p, k).n)) sim.defi(p, 'tenue'); };
  const suivre = f => function (p, m) {
    const r = typeof m.r === 'string' && Object.prototype.hasOwnProperty.call(V.RECETTES, m.r) && V.RECETTES[m.r];
    if (r && r.fam) {
      // Les règles de fabrication et d'achat lisent eq : on y met le temps d'un appel le niveau de cette famille
      const t = r.equip, eq = p.eq[t], ex = p.exc[t], q = V.nivTenue(p, t, r.fam); let n = q; p.eq[t] = q[0]; p.exc[t] = q[1];
      try { f.call(this, p, m); n = [p.eq[t], q[1] || p.exc[t] ? 1 : 0]; } finally { p.eq[t] = eq; p.exc[t] = ex; }
      if (n[0] === q[0]) return; (p.cou[t] = p.cou[t] || {})[r.fam] = n; p.mis[t] = r.fam; if (t === 'armure') this.defi(p, 'armure'); this.defi(p, 'garde'); return change(this, p);
    }
    const avant = { ...p.eq }, exc = { ...p.exc }; f.call(this, p, m); if (Object.keys(p.eq).every(k => p.eq[k] === avant[k])) return;
    // Une tenue exceptionnelle le reste quand on l'améliore : mieux ne doit jamais protéger moins
    for (const t in V.TENUE) if (exc[t] && avant[t]) p.exc[t] = 1;
    for (const t in V.TENUE) if (p.eq[t] !== avant[t]) p.mis[t] = ''; change(this, p); if (p.eq.armure !== avant.armure) this.defi(p, 'armure');
  };
  Object.assign(M, {
    joindre(...a) { const p = joindre.apply(this, a); for (const t in V.TENUE) p.eq[t] = p.eq[t] || 0; p.cou = p.cou || {}; p.mis = p.mis || {}; p.pvr = null; return p; },
    moiPlus(p) { return { ...moiPlus.call(this, p), cou: p.cou, mis: p.mis }; },
    // Les autres voient le casque et l'armure
    carteVisite(p) { return [...carteVisite.call(this, p), V.codeTenue(p, 'casque'), V.codeTenue(p, 'armure')]; },
    // Ce que la tenue enlève à un coup : les points qui restent sous dix comptent de temps en temps
    amortir(p, d) { const n = V.tenueDe(p).prot / 10, f = Math.floor(n); return Math.max(1, d - f - (alea() < n - f ? 1 : 0)); },
  });
  A.vetir = function (p, m) { const t = m.t, fam = m.f || ''; if (typeof t !== 'string' || !Object.prototype.hasOwnProperty.call(V.TENUE, t) || fam && !Object.prototype.hasOwnProperty.call(V.FAMILLES[t], fam) || !V.nivTenue(p, t, fam)[0]) return; p.mis[t] = fam; change(this, p); };
  A.faire = suivre(faire); A.acheter = suivre(acheter);
})(globalThis.V);

}).call(globalThis);
// www/js/shared/variete.js
(function () {
// Plus de variété : armes, potions et monstres en plus. Chargé après equipement.js.
(function (V) {
  const M = V.Monde.prototype, alea = Math.random;

  // ---- Armes ----
  Object.assign(V.ARMES, {
    dague: { nom: 'Dague', role: 'Rôdeur', portee: 28, desc: 'Des coups très rapides, qui frappent parfois deux fois plus fort.' },
    faux: { nom: 'Faux', role: 'Faucheur', portee: 42, desc: 'Un grand balayage qui touche tout devant toi.' },
    arbalete: { nom: 'Arbalète', role: 'Tireur', portee: 185, desc: 'Lente à recharger, mais chaque carreau fait très mal.' },
    sceptre: { nom: 'Sceptre de givre', role: 'Mage', portee: 130, desc: 'Une boule froide qui ralentit tout ce qu’elle touche.' },
  });
  V.CORPS.dague = { r: [20, 25], a: [1.1, 1.6], t: [.2, .3], d: .65, f: [.5, 1], crit: 8 };
  V.CORPS.faux = { r: [34, 40], a: [1.7, 2.4], t: [.42, .56], d: 1.2, f: [1.2, 1.8] };
  Object.assign(V.CADENCE, { arbalete: 1, sceptre: .66 }); V.ECLAT_FROID = [22, 22, 28, 34];
  // Dégâts d'un tir selon le niveau, pièce exceptionnelle comprise
  V.TIR = { arc: n => 1 + n, baton: n => 1 + n, arbalete: n => 2 * (1 + n), sceptre: n => n };
  V.tireur = p => !!(p.eq.arc || p.eq.arbalete);
  const arme = (k, nom, equip, niv, cout, desc, plus) => { V.RECETTES[k] = { nom, cout, equip, niv, desc, ...plus }; }, etabli = { etabli: true }, forge = { forge: true }, acier = { forge: true, savoir: 'metallurgie' };
  arme('dague1', 'Couteau', 'dague', 1, { pierre: 8, bois: 6 }, 'Petit, mais vif.'); arme('dague2', 'Dague de fer', 'dague', 2, { lingot: 4, bois: 4 }, 'Elle tient dans la manche.', etabli); arme('dague3', 'Dague d’acier', 'dague', 3, { lingot: 10, or: 30 }, 'Fine et bien équilibrée.', acier); arme('dague4', 'Dague de diamant', 'dague', 4, { diamant: 4, or: 15 }, 'Une pointe parfaite.', etabli); arme('dague5', 'Dague d’aurore', 'dague', 5, { diamant: 9, lingot: 13, or: 150 }, 'On ne voit qu’un éclair.', forge);
  arme('faux1', 'Vieille faux', 'faux', 1, { bois: 14, pierre: 6 }, 'Elle a surtout connu le blé.'); arme('faux2', 'Faux de fer', 'faux', 2, { lingot: 6, bois: 8 }, 'Une lame large et bien courbe.', etabli); arme('faux3', 'Faux d’acier', 'faux', 3, { lingot: 13, or: 30 }, 'Elle siffle en passant.', acier); arme('faux4', 'Faux de diamant', 'faux', 4, { diamant: 5, or: 20 }, 'Elle coupe même le vent.', etabli); arme('faux5', 'Faux d’aurore', 'faux', 5, { diamant: 11, lingot: 15, or: 150 }, 'Un arc de lumière.', forge);
  arme('arbalete1', 'Arbalète de bois', 'arbalete', 1, { bois: 20, lingot: 3 }, 'Elle tire les mêmes flèches que l’arc.', etabli); arme('arbalete2', 'Arbalète d’acier', 'arbalete', 2, { bois: 15, lingot: 8 }, 'Une corde qu’on tend au pied.', etabli); arme('arbalete3', 'Arbalète de cristal', 'arbalete', 3, { diamant: 5, lingot: 5 }, 'Elle vise presque toute seule.', etabli); arme('arbalete4', 'Arbalète d’aurore', 'arbalete', 4, { diamant: 11, lingot: 12, or: 130 }, 'Un seul carreau suffit souvent.', forge);
  arme('sceptre1', 'Sceptre de givre', 'sceptre', 1, { bois: 12, herbe: 8, or: 15 }, 'Il est froid même en été.', etabli); arme('sceptre2', 'Sceptre de glace', 'sceptre', 2, { diamant: 3, lingot: 4, or: 30 }, 'La glace ne fond jamais.', etabli); arme('sceptre3', 'Sceptre de l’hiver', 'sceptre', 3, { diamant: 10, lingot: 10, or: 120 }, 'Un hiver entier au bout du bras.', forge);
  for (const r of Object.values(V.RECETTES)) if (V.ARMES[r.equip]) { (V.NOMS_ARME[r.equip] = V.NOMS_ARME[r.equip] || {})[r.niv] = r.nom; V.NIV_ARME[r.equip] = Math.max(V.NIV_ARME[r.equip] || 0, r.niv); }

  // ---- Potions : leurs effets s'ajoutent à ceux des objets rares ----
  Object.assign(V.POTIONS, {
    rage: { d: 45, e: ['rage'], txt: 'Ton sang bout.' }, roc: { d: 45, e: ['roc'], txt: 'Ta peau devient dure comme la pierre.' }, frimas: { d: 60, e: ['frimas'], txt: 'Tes mains fument de froid.' },
    fortune: { d: 180, e: ['fortune'], txt: 'Tu te sens en veine.' }, moisson: { d: 180, e: ['moisson'], txt: 'Tes gestes deviennent sûrs.' }, discret: { d: 60, e: ['discret'], txt: 'Tes pas ne font plus de bruit.' },
  });
  Object.assign(V.EFFETS_POTION, { rage: 'Rage', roc: 'Roc', frimas: 'Frimas', fortune: 'Fortune', moisson: 'Moisson', discret: 'Discret' });
  V.POUVOIR_POTION = { rage: { crit: 25 }, roc: { garde: 25 }, frimas: { gel: 60 }, fortune: { bourse: 60, flair: 60 }, moisson: { recolte: 60 } };
  const potion = (k, nom, cout, desc) => { V.RECETTES[k] = { nom, cout, objet: k, n: 1, desc }; };
  potion('rage', 'Potion de rage', { herbe: 4, vivres: 6 }, 'Un coup sur quatre frappe deux fois plus fort, pendant 45 secondes.'); potion('roc', 'Potion de roc', { herbe: 3, pierre: 10 }, 'Pare un coup sur quatre, pendant 45 secondes.'); potion('frimas', 'Potion de frimas', { herbe: 3, laine: 1 }, 'Tes coups ralentissent souvent les monstres, pendant une minute.');
  potion('fortune', 'Potion de fortune', { herbe: 4, or: 8 }, 'Plus d’or et d’objets rares sur les monstres, pendant 3 minutes.'); potion('moisson', 'Potion de moisson', { herbe: 3, bois: 6 }, 'Tu récoltes souvent une ressource de plus, pendant 3 minutes.'); potion('discret', 'Potion de discrétion', { herbe: 3, charbon: 3 }, 'Les monstres te voient de beaucoup moins loin, pendant une minute.');
  // Potions en cours et animal qui accompagne
  V.pouvoirsPlus = (p, actif) => { const l = Object.keys(V.POUVOIR_POTION).filter(actif).map(k => V.POUVOIR_POTION[k]), f = V.FAMILIERS[p.fam && p.fam.c]; if (f && f.e) l.push(f.e); return l; };
  const { pouvoir, frapper, joindre } = M;
  Object.assign(M, {
    // Une ancienne partie n'a ni ces armes ni ces potions
    joindre(...a) { const p = joindre.apply(this, a); for (const k in V.ARMES) p.eq[k] = p.eq[k] || 0; for (const k in V.POTIONS) p.obj[k] = p.obj[k] || 0; return p; },
    pouvoir(p, a) { const c = pouvoir.call(this, p, a), l = V.pouvoirsPlus(p, k => !!p.eff && p.eff[k] > this.t); if (!l.length) return c; const r = { ...c }; for (const e of l) for (const k in e) r[k] = (r[k] || 0) + e[k]; return r; },
    // La grosse gelée se sépare en petites
    frapper(mob, ...r) { frapper.call(this, mob, ...r); const d = V.MONSTRES[mob.k].divise; if (!d || mob.pv > 0 || mob.div || this.mobs.has(mob.id)) return; mob.div = 1; for (let i = 0; i < d[1]; i++) { const a = i / d[1] * 6.28 + alea(), x = mob.x + Math.cos(a) * 12, y = mob.y + Math.sin(a) * 12, ok = this.esp.libre(mob.m, x, y); this.naitre(d[0], mob.m, ok ? x : mob.x, ok ? y : mob.y); } },
  });

  // ---- Mirabelle : jusqu'à l'acier, toujours plus cher que de fabriquer ----
  const VAL = { bois: .6, pierre: .6, laine: 1.8, lingot: 4, herbe: 3, or: 1, vivres: .5, charbon: .8 };
  for (const [k, r] of Object.entries(V.RECETTES)) if (!(k in V.ETAL) && !r.cout.diamant && (r.objet || r.fam || ['dague', 'faux', 'arbalete', 'sceptre'].includes(r.equip))) V.ETAL[k] = Math.round(Object.entries(r.cout).reduce((s, [a, n]) => s + n * VAL[a], 0) * 1.6 + 6);

  // ---- Monstres ----
  Object.assign(V.MONSTRES, {
    taupe: { pv: 5, v: 46, vue: 95, deg: 2, r: 7, or: 3, terre: true }, epouvantail: { pv: 7, v: 32, vue: 100, deg: 2, r: 6, or: 5, elan: 32, elanT: .4 }, grossegelee: { pv: 9, v: 20, vue: 85, deg: 2, r: 11, or: 3, lourd: true, divise: ['gelee', 3] },
    champi: { pv: 5, v: 16, vue: 110, deg: 1, r: 7, or: 4, tir: ['spore', 72, 24, 110, 2] }, grizzli: { pv: 12, v: 46, vue: 75, deg: 3, r: 10, or: 5, viande: 6, elan: 42, elanT: .6, lourd: true },
    sangsue: { pv: 3, v: 52, vue: 90, deg: 1, r: 5, or: 2, meute: 3 }, sorciere: { pv: 7, v: 34, vue: 135, deg: 1, r: 6, or: 9, tir: ['spore', 98, 40, 135, 1.7] }, yeti: { pv: 14, v: 36, vue: 115, deg: 3, r: 11, or: 10, lourd: true, elan: 90, elanT: .75, charge: .6 },
    vautour: { pv: 4, v: 68, vue: 125, deg: 2, r: 7, or: 3, vole: true, elan: 56, elanT: .35 }, chacal: { pv: 4, v: 74, vue: 130, deg: 1, r: 6, or: 3, elan: 46, elanT: .3, meute: 3 }, troll: { pv: 16, v: 26, vue: 105, deg: 3, r: 11, or: 12, lourd: true, saute: 88 },
    pirate: { pv: 7, v: 48, vue: 115, deg: 2, r: 6, or: 9, elan: 36, elanT: .34 }, meduse: { pv: 4, v: 26, vue: 105, deg: 2, r: 7, or: 3, vole: true }, diablotin: { pv: 5, v: 56, vue: 130, deg: 2, r: 6, or: 6, vole: true, tir: ['flamme', 104, 36, 125, 1.9] }, magma: { pv: 8, v: 24, vue: 95, deg: 3, r: 9, or: 6, feu: true, lourd: true },
    rampant: { pv: 6, v: 48, vue: 95, deg: 2, r: 8, or: 5, elan: 34, elanT: .4 },
  });
  V.SOUTERRAINS = ['taupe', 'rampant', 'champi', 'rampant'];
  const F = (b, jour, nuit) => { V.FAUNE[b].jour.push(...jour); V.FAUNE[b].nuit.push(...nuit); };
  F('plaine', ['taupe', 'grossegelee'], ['epouvantail', 'taupe']); F('foret', ['champi', 'grizzli'], ['champi', 'grizzli']); F('marais', ['sangsue', 'grossegelee'], ['sorciere', 'sangsue']); F('neige', ['yeti'], ['yeti']);
  F('desert', ['vautour', 'chacal'], ['chacal', 'epouvantail']); F('monts', ['troll', 'vautour'], ['troll']); F('iles', ['pirate', 'meduse'], ['pirate', 'meduse']); F('volcan', ['diablotin', 'magma'], ['diablotin', 'magma']);
  Object.assign(V.NOMS_MOB, { taupe: 'taupes', epouvantail: 'épouvantails', grossegelee: 'grosses gelées', champi: 'champignards', grizzli: 'grizzlis', sangsue: 'sangsues', sorciere: 'sorcières', yeti: 'yétis', vautour: 'vautours', chacal: 'chacals', troll: 'trolls', pirate: 'pirates', meduse: 'méduses volantes', diablotin: 'diablotins', magma: 'gelées de lave', rampant: 'mille-pattes' });
  Object.assign(V.BETES, { taupe: 'Taupe géante', epouvantail: 'Épouvantail', grossegelee: 'Grosse gelée', champi: 'Champignard', grizzli: 'Grizzli', sangsue: 'Sangsue', sorciere: 'Sorcière des marais', yeti: 'Yéti', vautour: 'Vautour', chacal: 'Chacal', troll: 'Troll des cimes', pirate: 'Pirate', meduse: 'Méduse volante', diablotin: 'Diablotin', magma: 'Gelée de lave', rampant: 'Mille-pattes' });
  V.DEFIS.arsenal = 'Posséder six armes différentes';
  const A = V.ACTIONS; for (const k of ['faire', 'acheter']) { const f = A[k]; A[k] = function (p, m) { f.call(this, p, m); if (Object.keys(V.ARMES).filter(a => p.eq[a]).length > 5) this.defi(p, 'arsenal'); }; }
})(globalThis.V);

}).call(globalThis);
// www/js/shared/niveaux.js
(function () {
// Niveaux du joueur et des monstres. Chargé en dernier.
(function (V) {
  const M = V.Monde.prototype;
  V.NIV_MAX = 99;
  // Expérience totale pour atteindre un niveau, et niveau atteint avec une expérience
  V.xpPour = n => 14 * (n - 1) * (n + 2);
  V.nivXp = xp => { let n = 1; while (n < V.NIV_MAX && xp >= V.xpPour(n + 1)) n++; return n; };
  // Ce que le niveau apporte : dégâts, protection, cœurs. Après 50, les gains sont deux fois plus lents, sauf les cœurs.
  V.gainNiveau = n => { const a = Math.min(n, 50), b = n - a; return { force: a - 1 + (b >> 1), prot: Math.floor(a / 5) + Math.floor(b / 10), coeurs: Math.floor(n / 10) }; };
  V.texteNiveau = n => { const a = V.gainNiveau(n - 1), b = V.gainNiveau(n), l = []; if (b.force > a.force) l.push('Dégâts +1 %'); if (b.prot > a.prot) l.push('Protection +1'); if (b.coeurs > a.coeurs) l.push('Un cœur de plus'); return l.join(', ') || 'Un pas de plus vers le niveau suivant'; };

  // Niveau d'un monstre : trois par cran de danger près de la cité, sept au loin, plus ce que vaut son espèce
  const espece = s => (s.geant ? 10 : s.chef ? 6 : 0) + Math.min(6, Math.floor(Math.max(0, s.pv - 3) / 4) + Math.max(0, s.deg - 1));
  V.nivMob = (k, danger, id = 0) => 1 + Math.min(danger, 4) * 3 + Math.max(0, danger - 4) * 7 + espece(V.MONSTRES[k]) + id % 3;
  // Un monstre bien plus faible que soi n'apprend plus grand-chose
  V.xpMob = (mob, n) => { const s = V.MONSTRES[mob.k], e = n - mob.niv, marge = Math.max(0, n - 50) / 2; return !s.deg || s.doux ? 0 : Math.max(1, Math.round((2 + mob.niv * 1.2) * (s.geant ? 15 : s.chef ? 8 : 1) * (mob.sbire ? .3 : 1) * (e > 10 + marge ? .2 : e > 5 + marge ? .5 : 1))); };

  // Une partie d'avant les niveaux part de ce qu'elle a accompli : honneur, savoir-faire, cartes vues et tour
  V.xpAcquise = p => Math.round((p.honneur || 0) * 1.5 + Object.values(p.met || {}).reduce((a, b) => a + b, 0) * 6 + Math.max(0, (p.vus || []).length - 1) * 5 + (p.tourR || 0) * 20);

  const { joindre, moiPlus, carteVisite, honorer, pratiquer, prise, naitre, soldat, amortir } = M, { pouvoirsPlus, bilanTenue } = V, COMBAT = ['epee', 'arc', 'magie'];
  V.pouvoirsPlus = (p, actif) => { const l = pouvoirsPlus(p, actif), n = V.nivXp(p.xp || 0); if (n > 1) l.push({ force: V.gainNiveau(n).force }); return l; };
  V.bilanTenue = (p, ...a) => { const b = bilanTenue(p, ...a); b.prot += V.gainNiveau(V.nivXp(p.xp || 0)).prot; return b; };
  Object.assign(M, {
    joindre(...a) {
      const p = joindre.apply(this, a), neuf = p.xp === undefined; if (neuf) p.xp = V.xpAcquise(p); p.niv = V.nivXp(p.xp); this.coeursNiveau(p); p.sale = true;
      if (neuf && p.niv > 1) p.envoyer({ k: 'niveau', n: p.niv, d: 'Selon tout ce que tu as déjà accompli' }); return p;
    },
    // Les cœurs déjà donnés sont notés dans la partie : jamais deux fois le même
    coeursNiveau(p) { const n = V.gainNiveau(p.niv).coeurs - (p.nivC || 0); if (n <= 0) return; p.nivC = (p.nivC || 0) + n; p.pvMax += 2 * n; if (p.pv > 0) p.pv = Math.min(p.pvMax, p.pv + 2 * n); },
    apprendre(p, xp) {
      if (!(xp > 0) || p.xp === undefined) return; p.xp += Math.round(xp); p.sale = true; const n = V.nivXp(p.xp); if (n <= p.niv) return;
      const d = n - p.niv > 1 ? 'Tu deviens plus fort' : V.texteNiveau(n); p.niv = n; this.coeursNiveau(p); if (p.pv > 0) p.pv = p.pvMax; this.fxA(p.m, p.x, p.y, ['soin', p.id]); p.envoyer({ k: 'niveau', n, d }); this.redire(p);
    },
    moiPlus(p) { return { ...moiPlus.call(this, p), xp: p.xp || 0 }; },
    carteVisite(p) { return [...carteVisite.call(this, p), p.niv || 1]; },
    honorer(p, n) { const r = honorer.call(this, p, n); this.apprendre(p, n * 1.5); return r; },
    pratiquer(p, m) { pratiquer.call(this, p, m); if (!COMBAT.includes(m)) this.apprendre(p, 1); },
    prise(p, mob) { prise.call(this, p, mob); this.apprendre(p, V.xpMob(mob, p.niv)); },
    naitre(k, m, ...a) { const o = naitre.call(this, k, m, ...a); o.niv = V.nivMob(k, V.niveau(m), o.id); if (o.id % 3 && V.MONSTRES[k].deg) o.pv = o.pvm = Math.round(o.pv * (1 + .05 * (o.id % 3))); return o; },
    // Un soldat est moins fort que les bêtes des terres lointaines : son niveau le dit
    soldat(k, m, ...a) { const o = soldat.call(this, k, m, ...a); o.niv = V.nivMob(k, Math.min(4, V.niveau(m)), o.id) + Math.min(6, this.g().n); return o; },
    // Entre joueurs, le niveau ne protège pas
    amortir(p, d) { const n = this.enDuel ? 0 : V.gainNiveau(p.niv || 1).prot, r = amortir.call(this, p, d); return n && r > 1 && Math.random() < n / 10 ? r - 1 : r; },
  });
})(globalThis.V);

}).call(globalThis);
// www/js/shared/domaine.js
(function () {
// Le domaine : cultures à planter, plans de construction, style de faction et gardes à commander. Chargé en dernier.
(function (V) {
  const { T, C, N } = V, M = V.Monde.prototype, A = V.ACTIONS, alea = Math.random, dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const possede = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k), entier = (x, max) => Number.isInteger(x) && x >= 0 && x < max;

  // ---- Cultures : un bloc par étape, de la graine à la récolte ------------
  V.CULTURES = {
    20: { k: 'ble', nom: 'Blé', res: 'vivres', n: 3, t: 100, saison: 'ete', cout: { vivres: 2 } },
    24: { k: 'carotte', nom: 'Carottes', res: 'vivres', n: 2, t: 60, saison: 'printemps', cout: { vivres: 2 } },
    28: { k: 'citrouille', nom: 'Citrouilles', res: 'vivres', n: 8, t: 240, saison: 'automne', cout: { vivres: 4 } },
    32: { k: 'simples', nom: 'Herbes à potion', res: 'herbe', n: 2, t: 160, saison: 'printemps', cout: { herbe: 1 } },
    36: { k: 'coton', nom: 'Coton', res: 'laine', n: 2, t: 200, saison: 'ete', cout: { vivres: 3 } },
  };
  V.CULT_MAX = 40; V.graine = b => b >= 20 && b < 40 ? b - b % 4 : 0;   // 0 : ce bloc n'est pas une culture
  for (const [b, c] of Object.entries(V.CULTURES)) for (let i = 0; i < 4; i++) V.BLOCS[+b + i] = { nom: c.nom, cout: i ? {} : c.cout };
  const INCULTE = new Set([C.PONT, C.ROUTE, C.PLACE, C.DALLE]), { refusBloc } = V.Espace.prototype;
  V.Espace.prototype.refusBloc = function (b, m, x, y) {
    if (b && V.graine(b) && V.graine(b) !== b) return 'Impossible.'; const non = refusBloc.call(this, b, m, x, y); if (non || !b || !V.graine(b)) return non;
    if (INCULTE.has(this.c(m, x, y))) return 'Rien ne pousse ici.';
    for (const f of this.bats.values()) if (f.t === 'foyer' && f.m === m && V.dansZone(f, x, y)) return null; return 'Les cultures se plantent dans un village, autour du Foyer.';
  };

  // ---- Plans : [décalage x, décalage y, bloc] ------------------------------
  const cadre = (w, h, mur, porte, dedans) => { const l = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!x || !y || x === w - 1 || y === h - 1) l.push([x, y, y === h - 1 && x === w >> 1 ? porte : mur]); return [...l, ...dedans]; };
  V.PLANS = [
    { nom: 'Cabane', l: cadre(5, 5, 1, 3, [[1, 1, 8], [3, 1, 6], [3, 3, 5]]) },
    { nom: 'Atelier de pierre', l: cadre(6, 5, 2, 3, [[1, 1, 7], [2, 1, 6], [4, 1, 5], [1, 3, 5]]) },
    { nom: 'Potager clos', l: cadre(6, 6, 10, 3, [0, 1, 2, 3].flatMap(x => [[x + 1, 1, 20], [x + 1, 2, 24], [x + 1, 3, 32]])) },
    { nom: 'Petite place', l: [[0, 0, 15], [4, 0, 15], [0, 4, 15], [4, 4, 15], [2, 2, 18], [1, 0, 16], [3, 4, 16], [2, 0, 17], ...[1, 2, 3].flatMap(y => [1, 2, 3].filter(x => x !== 2 || y !== 2).map(x => [x, y, 11]))] },
  ];
  V.PLANS_MAX = 6; V.taillePlan = l => [Math.max(...l.map(q => q[0])) + 1, Math.max(...l.map(q => q[1])) + 1];
  V.miroirPlan = l => { const [w] = V.taillePlan(l); return l.map(([x, y, b]) => [w - 1 - x, y, b]); };
  V.coutPlan = l => { const c = {}; for (const [, , b] of l) for (const [r, n] of Object.entries(V.BLOCS[b].cout)) c[r] = (c[r] || 0) + n; return c; };
  // L'état d'une case du plan : 0 à poser, 1 déjà faite, 2 gênée
  V.etatPlan = (esp, m, x, y, b) => (V.BLOCS[b].sol ? esp.c(m, x, y) === V.BLOCS[b].sol : V.blocBase(esp.bloc(m, x, y)) === b || V.graine(b) && V.graine(esp.bloc(m, x, y)) === b) ? 1 : esp.refusBloc(b, m, x, y) && !(V.BLOCS[b].sol && esp.sols.has(esp.cle(m, x, y))) ? 2 : 0;

  // ---- Style de faction ----------------------------------------------------
  Object.assign(V.BATIMENTS, {
    halle: { nom: 'Halle des mineurs', l: 3, h: 2, age: 2, cout: { bois: 40, pierre: 60 }, service: 'loisirs', rayon: 14, fac: 'givrefer', aide: 'pierre', desc: 'Propre à Givrefer, une seule par village. Loisirs à 14 pas, et les carriers rapportent un cinquième de plus.' },
    serre: { nom: 'Serre des brumes', l: 3, h: 2, age: 2, cout: { bois: 60, pierre: 20, herbe: 5 }, service: 'loisirs', rayon: 14, fac: 'vertebrume', aide: 'vivres', desc: 'Propre à Vertebrume, une seule par village. Loisirs à 14 pas, et tes cultures poussent moitié plus vite.' },
    caravane: { nom: 'Caravansérail', l: 3, h: 2, age: 2, cout: { bois: 40, pierre: 40, or: 10 }, service: 'loisirs', rayon: 14, fac: 'ambre', aide: 'or', desc: 'Propre à Ambre, un seul par village. Loisirs à 14 pas, et les impôts rapportent un cinquième de plus.' },
  });

  // ---- Gardes --------------------------------------------------------------
  V.ORDRES = [['Suivre', 'Ils restent près de toi et te défendent.'], ['Tenir', 'Ils gardent l’endroit où tu te trouves.'], ['Attaquer', 'Ils vont chercher les monstres autour de toi.']];
  V.PRIX_ESCORTE = { vivres: 15, or: 5 }; V.REPOS_GARDE = 180; V.escorteMax = v => v ? v.age : 0;
  const NOMS = ['Aubin', 'Brune', 'Cyr', 'Doria', 'Elrick', 'Flore', 'Gaspard', 'Hermine', 'Isaure', 'Joss', 'Lubin', 'Mahaut', 'Norbert', 'Oriane', 'Perrin', 'Sidonie'], PLACE = [[-15, 12], [15, 12], [0, 20]];

  Object.assign(V.DEFIS, { semis: 'Récolter les cinq cultures', plan: 'Garder un plan et le reposer', escorte: 'Partir avec trois gardes' });
  const { joindre, moiPlus, vPublic, serialiser, rattraper, tic, bras, grandir, quitter } = M, { bloc, batir } = A;
  Object.assign(M, {
    joindre(...a) {
      const p = joindre.apply(this, a); p.plans = p.plans || []; p.esc = p.esc || []; p.ord = p.ord || 0; this.styleAuto(p); p.sale = true; p.envoyer({ k: 'plans', l: p.plans }); return p;
    },
    moiPlus(p) { return { ...moiPlus.call(this, p), esc: p.esc.map(e => [e.n, e.l, e.r > this.t ? 1 : 0]), ord: p.ord }; },
    vPublic(v) { return { ...vPublic.call(this, v), style: v.cite ? V.zoneFaction(v.m) || '' : v.style || '' }; },
    serialiser() { const s = serialiser.call(this); s.cult = [...this.champs()]; return s; },
    rattraper(fin) { rattraper.call(this, fin); const s = (Date.now() - fin) / 1000; if (s > 0) this.pousser(Math.min(7200, s)); },
    quitter(p) { this.finEscorte(p); quitter.call(this, p); },

    // Le village prend le style de la faction de son Capitaine, tant que personne n'en a décidé autrement
    styleAuto(p) { const v = this.vil(p); if (v && !v.cite && v.style === undefined && p.faction && v.grades && v.grades[p.cle] === 4) { v.style = p.faction; this.vMaj(v); } },
    bonusFac(v, quoi) { if (!v.style) return false; for (const b of this.esp.bats.values()) if (b.v === v.id) { const d = V.BATIMENTS[b.t]; if (d.fac === v.style && d.aide === quoi) return true; } return false; },
    bras(v, r) { return bras.call(this, v, r) * (r === 'pierre' && this.bonusFac(v, 'pierre') ? 1.2 : 1); },
    grandir(v, f) { const a = v.stock.or; grandir.call(this, v, f); const g = v.stock.or - a; if (g > 0 && this.bonusFac(v, 'or')) v.stock.or += g * .2; },

    // ---- Les cultures poussent ---------------------------------------------
    champs() {
      if (this.cult) return this.cult; const s = new Map(Array.isArray(this.cultS) ? this.cultS : []); this.cult = new Map(); this.cultS = null;
      for (const [c, b] of this.esp.blocs) if (V.graine(b)) this.cult.set(c, +s.get(c) || 0); return this.cult;
    },
    pousser(dt) {
      const l = this.champs(); if (!l.size) return; const vite = new Map(), sais = V.saison(this.t).k;
      for (const [c, s] of l) {
        const b = this.esp.blocs.get(c) || 0, g = V.graine(b); if (!g) { l.delete(c); continue; } if (b - g > 2) continue;
        const D = V.CULTURES[g], m = Math.floor(c / 1e6); if (!vite.has(m)) vite.set(m, (this.mouille(m) ? 1.5 : 1) * ([...this.villages.values()].some(v => v.m === m && this.bonusFac(v, 'vivres')) ? 1.5 : 1));
        let e = b, q = s + dt * vite.get(m) * (D.saison === sais ? 1.5 : 1); while (q >= D.t && e - g < 3) { q -= D.t; e++; } l.set(c, e - g > 2 ? 0 : q); if (e !== b) this.semer(c, e);
      }
    },
    semer(c, b) { this.esp.blocs.set(c, b); this.pour(Math.floor(c / 1e6), { k: 'bloc', c, b, s: 1 }); },
    // Marcher sur une culture mûre suffit ; une part est gardée pour resemer
    moissonner(p) {
      if (V.interieur(p.m)) return; const x = Math.floor(p.x / T), y = Math.floor(p.y / T), b = this.esp.bloc(p.m, x, y), g = V.graine(b); if (!g || b - g < 3 || !this.aDroit(p, x, y)) return;
      const D = V.CULTURES[g], c = this.esp.cle(p.m, x, y); this.champs().set(c, 0); this.semer(c, g); this.gagner(p, D.res, D.n, (x + .5) * T, y * T); this.pratiquer(p, 'cueilleur');
      if (!p.drap['cu_' + D.k]) { p.drap['cu_' + D.k] = 1; if (Object.values(V.CULTURES).every(q => p.drap['cu_' + q.k])) this.defi(p, 'semis'); }
    },

    // ---- L'escorte ----------------------------------------------------------
    finEscorte(p) { if (this.escorte) for (const [k, c] of this.escorte) if (c.pid === p.id) this.escorte.delete(k); },
    ticEscorte(dt) {
      const G = this.escorte = this.escorte || new Map(); for (const [k, c] of G) if (!this.joueurs.has(c.pid)) G.delete(k);
      for (const p of this.joueurs.values()) {
        if (!p.esc.length) continue; const v = this.vil(p), dehors = !V.interieur(p.m) && !p.drap.vogue && v;
        if (p.ord === 1 && (!p.poste || p.poste.m !== p.m)) { if (p.poste) { p.ord = 0; p.sale = true; } p.poste = p.poste ? null : { m: p.m, x: p.x, y: p.y }; }
        p.esc.forEach((e, i) => {
          const k = p.id + ':' + i; let c = G.get(k); if (e.r && e.r <= this.t) { e.r = 0; p.sale = true; this.dire(p, e.n + ' est de nouveau sur pied.'); }
          if (!dehors || e.r) { if (c) G.delete(k); return; }
          if (!c) G.set(k, c = { id: this.nid++, pid: p.id, nom: e.n, look: 10 + e.l, m: -1, x: 0, y: 0, dir: 1, marche: 0, cd: 0, pv: 0 }); const max = 14 + p.niv / 4;
          const [a, b] = PLACE[i], ancre = p.ord === 1 && p.poste ? p.poste : p, loin = p.ord === 1 ? 260 : p.ord === 2 ? 230 : 150;
          if (c.m !== p.m || dist(c, ancre) > loin) { const l = this.arrivee(p, p.m, Math.floor(p.x / T), Math.floor(p.y / T)); c.m = p.m; [c.x, c.y] = l || [p.x, p.y]; if (!c.pv) c.pv = max; }
          let o = null, d = [85, 110, 200][p.ord]; for (const q of this.mobs.values()) { const s = V.MONSTRES[q.k]; if (q.m !== p.m || !s.deg || s.fuit || s.doux || s.cache && q.st === 'erre' || q.st === 'terre' || q.st === 'saut' || dist(q, ancre) > [100, 120, 210][p.ord]) continue; const r = dist(q, c); if (r < d) { d = r; o = q; } }
          const bx = o ? o.x : ancre.x + a, by = o ? o.y : ancre.y + b, arret = o ? 12 + V.MONSTRES[o.k].r : 5, dx = bx - c.x, dy = by - c.y, L = Math.hypot(dx, dy); c.marche = 0;
          if (o && L < arret + 5) {
            if (c.cd < this.t) { c.cd = this.t + 1.3; const an = Math.atan2(dy, dx); this.fxA(c.m, c.x, c.y, ['s', c.id, Math.round(an * 100) / 100, 'epee']); this.frapper(o, 2 + Math.floor(p.niv / 12), Math.cos(an), Math.sin(an), p, 'epee', .5); }
            c.pv -= dt * .35 * (V.MONSTRES[o.k].deg + (o.plus || 0)); if (c.pv <= 0) { e.r = this.t + V.REPOS_GARDE; p.sale = true; G.delete(k); this.dire(p, e.n + ' est blessé et rentre se soigner. Retour dans trois minutes.'); return; }
          } else if (c.pv < max) c.pv = Math.min(max, c.pv + dt * .7);
          if (L > arret) { const w = Math.min(L - arret + 2, (L > 55 ? 130 : 90) * dt), ox = c.x, oy = c.y; this.esp.bouger(c, dx / L * w, dy / L * w, p.drap, 4, true); if (Math.abs(c.x - ox) + Math.abs(c.y - oy) > .3) { c.marche = 1; c.bloque = 0; } else if ((c.bloque = (c.bloque || 0) + dt) > 1.5 && dist(c, ancre) > 40) { c.m = -1; c.bloque = 0; } }
          if (L > 1 && (c.marche || o)) c.dir = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 0 : 2) : dy > 0 ? 1 : 3;
        });
      }
    },
    tic(dt) { tic.call(this, dt); this.ticEscorte(dt); for (const p of this.joueurs.values()) if (p.pv > 0) this.moissonner(p); if ((this.accCult = (this.accCult || 0) + dt) > 2) { this.pousser(this.accCult); this.accCult = 0; } },
  });

  const { fonder, repondre } = A;
  Object.assign(A, {
    fonder(p, m) { fonder.call(this, p, m); this.styleAuto(p); },
    repondre(p, m) { repondre.call(this, p, m); this.styleAuto(p); },
    bloc(p, m) {
      const b = m.b | 0, x = m.x | 0, y = m.y | 0; if (V.graine(b) && V.graine(b) !== b) return;
      if (!b) {   // arracher une culture ne rend rien, sauf si elle est mûre
        const q = this.esp.bloc(p.m, x, y); if (!V.graine(q)) return bloc.call(this, p, m); if (p.cdU > this.t || Math.hypot((x + .5) * T - p.x, (y + .5) * T - p.y) > 2.6 * T || !this.aDroit(p, x, y)) return; p.cdU = this.t + .1;
        const c = this.esp.cle(p.m, x, y), D = V.CULTURES[V.graine(q)]; if (q - V.graine(q) > 2) this.gagner(p, D.res, D.n, (x + .5) * T, y * T); this.champs().delete(c); return this.mettreBloc(c, 0);
      }
      if (V.graine(b)) { const non = this.refusSemis(p, x, y); if (non) return this.dire(p, non); }
      bloc.call(this, p, m); if (V.graine(b) && this.esp.bloc(p.m, x, y) === b) { const l = this.champs(), c = this.esp.cle(p.m, x, y); if (!l.has(c)) l.set(c, 0); }
    },
    batir(p, m) {
      const v = this.vil(p), d = v && possede(V.BATIMENTS, m.t) && V.BATIMENTS[m.t]; if (d && d.fac) { if (d.fac !== v.style) return this.dire(p, 'Ce bâtiment demande un village au style de ' + V.FACTIONS[d.fac].nom + '.'); if (this.compter(v, m.t)) return this.dire(p, 'Ton village en a déjà un.'); }
      batir.call(this, p, m);
    },
    style(p, m) {
      const v = this.vil(p), f = m.f; if (!v || !this.droit(p, 'gerer') || f !== '' && !possede(V.FACTIONS, f)) return; if (f && f !== p.faction) return this.dire(p, 'Rejoins d’abord cette faction.');
      v.style = f; this.vMaj(v); this.dire(p, f ? 'Ton village prend le style de ' + V.FACTIONS[f].nom + '.' : 'Ton village reprend le style commun.');
    },

    // ---- Plans --------------------------------------------------------------
    planGarder(p, m) {
      const r = m.r | 0; if (r < 2 || r > 5 || V.interieur(p.m)) return; if (p.plans.length >= V.PLANS_MAX) return this.dire(p, 'Tu as déjà ' + V.PLANS_MAX + ' plans. Efface-en un.');
      const cx = Math.floor(p.x / T), cy = Math.floor(p.y / T), l = []; for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) { if (x < 0 || y < 0 || x >= N || y >= N) continue; const c = this.esp.sols.get(this.esp.cle(p.m, x, y)), b = this.esp.bloc(p.m, x, y); if (c === C.PONT) l.push([x, y, 4]); if (c === C.ROUTE) l.push([x, y, 11]); if (b && b !== 9) l.push([x, y, V.graine(b) || V.blocBase(b)]); }
      if (l.length < 3) return this.dire(p, 'Il n’y a presque rien de bâti ici. Place-toi au milieu de ta construction.'); const a = Math.min(...l.map(q => q[0])), b = Math.min(...l.map(q => q[1]));
      p.plans.push(l.map(([x, y, q]) => [x - a, y - b, q])); p.envoyer({ k: 'plans', l: p.plans }); this.dire(p, 'Plan gardé : ' + l.length + ' blocs.');
    },
    planOter(p, m) { if (!entier(m.i, p.plans.length)) return; p.plans.splice(m.i, 1); p.envoyer({ k: 'plans', l: p.plans }); },
    planPoser(p, m) {
      const mien = entier(m.i, p.plans.length), L = mien ? p.plans[m.i] : entier(m.i - 100, V.PLANS.length) ? V.PLANS[m.i - 100].l : null, x0 = m.x | 0, y0 = m.y | 0; if (!L || p.cdU > this.t || V.interieur(p.m)) return; p.cdU = this.t + .5;
      const l = m.v ? V.miroirPlan(L) : L, [w, h] = V.taillePlan(l); if (Math.hypot((x0 + w / 2) * T - p.x, (y0 + h / 2) * T - p.y) > 11 * T) return this.dire(p, 'Trop loin.');
      const v = this.vil(p), commun = !!v && v.m === p.m && V.dansZone(v, x0 + (w >> 1), y0 + (h >> 1)) && this.droit(p, 'batir', true); let n = 0, gene = 0, pauvre = 0, interdit = 0;
      for (const [dx, dy, b] of [...l].sort((a, q) => !!V.BLOCS[q[2]].sol - !!V.BLOCS[a[2]].sol)) {
        const x = x0 + dx, y = y0 + dy, D = V.BLOCS[b], e = V.etatPlan(this.esp, p.m, x, y, b); if (e === 1) continue; if (e === 2 || (D.dur || D.porte) && this.gene(p.m, x, y) || V.graine(b) && this.refusSemis(p, x, y)) { gene++; continue; }
        if (!this.aDroit(p, x, y)) { interdit++; continue; } if (!this.peut(p, D.cout, commun)) { pauvre++; continue; } this.payer(p, D.cout, commun);
        if (V.surf(p.m)) { const g = this.raser(p.m, [[x, y]]); for (const r in g) if (r !== 'n') this.gagner(p, r, g[r]); }
        const c = this.esp.cle(p.m, x, y); if (D.sol) this.mettreSol(c, D.sol); else { this.mettreBloc(c, b); if (V.graine(b)) this.champs().set(c, 0); } n++;
      }
      if (n && mien) this.defi(p, 'plan'); if (v) { this.bilan(v); this.vSale(v); }
      this.dire(p, interdit && !n ? 'Ces terres appartiennent à un autre village.' : pauvre ? (n ? n + ' blocs posés. ' : '') + 'Il manque des ressources pour ' + pauvre + ' autre' + (pauvre > 1 ? 's' : '') + ' : reviens au même endroit pour finir.' : gene ? (n ? n + ' blocs posés, ' : 'Rien à poser : ') + gene + ' case' + (gene > 1 ? 's' : '') + ' gênée' + (gene > 1 ? 's' : '') + '.' : n ? 'C’est bâti !' : 'Tout est déjà en place.');
    },

    // ---- Gardes -------------------------------------------------------------
    engager(p) {
      const v = this.vil(p); if (!v || !this.droit(p, 'batir')) return; if (p.m !== v.m || !V.dansZone(v, p.x / T, p.y / T)) return this.dire(p, 'On engage les gardes dans son village.');
      if (p.esc.length >= V.escorteMax(v)) return this.dire(p, v.age < 3 ? 'Ton village doit changer d’âge pour en former un de plus.' : 'Trois gardes, c’est déjà une belle escorte.'); if (!this.payer(p, V.PRIX_ESCORTE)) return;
      const libres = NOMS.filter(n => !p.esc.some(e => e.n === n)), e = { n: libres[Math.floor(alea() * libres.length)], l: p.esc.length % 3, r: 0 }; p.esc.push(e); p.sale = true; this.dire(p, e.n + ' prend les armes à tes côtés.'); if (p.esc.length === 3) this.defi(p, 'escorte');
    },
    renvoyer(p, m) { if (!entier(m.i, p.esc.length)) return; const [e] = p.esc.splice(m.i, 1); this.finEscorte(p); p.sale = true; this.dire(p, e.n + ' retourne au village.'); },
    ordonner(p, m) { if (!entier(m.o, 3) || !p.esc.length) return; p.ord = m.o; p.poste = m.o === 1 ? { m: p.m, x: p.x, y: p.y } : null; p.sale = true; },
  });
  Object.assign(M, {
    refusSemis(p, x, y) {
      const v = this.vil(p); if (!v || v.m !== p.m || !V.dansZone(v, x, y)) return 'Les cultures se plantent dans ton village, autour du Foyer.';
      let n = 0; for (const c of this.champs().keys()) if (Math.floor(c / 1e6) === v.m) { const i = c - v.m * 1e6; if (V.dansZone(v, i % N, Math.floor(i / N))) n++; } return n >= V.CULT_MAX ? 'Ton village a déjà ' + V.CULT_MAX + ' cultures, c’est le maximum.' : null;
    },
  });
})(globalThis.V);

}).call(globalThis);
// www/js/shared/mecanique.js
(function () {
// Mécanismes à poser (levier, dalle, herse, piège) et feu qui court sur le bois. Chargé après domaine.js.
(function (V) {
  const { T, N, O } = V, M = V.Monde.prototype, A = V.ACTIONS, alea = Math.random;

  // ---- Les blocs. « de » : l'état d'un autre bloc, qu'on ne pose pas soi-même ----
  V.MECA = { LEVIER: 40, TIRE: 41, DALLE: 42, HERSE: 43, OUVERTE: 44, PIEGE: 45, RENTRE: 46 }; V.PORTEE_MECA = 6;
  const { LEVIER, TIRE, DALLE, HERSE, OUVERTE, PIEGE, RENTRE } = V.MECA;
  Object.assign(V.BLOCS, {
    40: { nom: 'Levier', cout: { bois: 2, pierre: 2 }, dur: 1, bas: 1, solide: 1 }, 41: { nom: 'Levier', cout: { bois: 2, pierre: 2 }, dur: 1, bas: 1, solide: 1, de: 40 },
    42: { nom: 'Dalle à ressort', cout: { pierre: 3 }, solide: 1 },
    43: { nom: 'Herse', cout: { lingot: 1, bois: 2 }, dur: 1, solide: 1 }, 44: { nom: 'Herse', cout: { lingot: 1, bois: 2 }, solide: 1, de: 43 },
    45: { nom: 'Piège à pics', cout: { lingot: 1, pierre: 2 }, solide: 1 }, 46: { nom: 'Piège à pics', cout: { lingot: 1, pierre: 2 }, solide: 1, de: 45 },
  });
  V.blocBase = b => V.BLOCS[b] && V.BLOCS[b].de || b;
  Object.assign(V.DEFIS, { herse: 'Ouvrir une herse avec un mécanisme', piege: 'Prendre un monstre dans un piège', feu: 'Éteindre un feu' });

  // ---- Le feu ----
  V.BRULE = new Set([1, 3, 6, 8, 10, 14, 17, 19]); V.DUREE_FEU = 9; V.RAYON_EAU = 9;

  const xy = c => { const i = c % 1e6; return [i % N, Math.floor(i / N)]; }, { mettreBloc, tic, exploser, vPublic, bouger } = M, { bloc } = A;
  Object.assign(M, {
    // Toutes les pièces de mécanisme, carte par carte
    mecas() { if (!this.meca) { this.meca = new Map(); for (const [c, b] of this.esp.blocs) if (b >= LEVIER && b <= RENTRE) this.noterMeca(c, b); } return this.meca; },
    noterMeca(c, b) { const m = Math.floor(c / 1e6); let l = this.meca.get(m); if (b >= LEVIER && b <= RENTRE) { if (!l) this.meca.set(m, l = new Map()); l.set(c, b); } else if (l && l.delete(c) && !l.size) this.meca.delete(m); },
    mettreBloc(c, b) { this.mecas(); mettreBloc.call(this, c, b); this.noterMeca(c, b); if (this.feux && this.feux.has(c)) this.feux.delete(c); },
    basculer(c, b) { this.esp.blocs.set(c, b); this.noterMeca(c, b); this.pour(Math.floor(c / 1e6), { k: 'bloc', c, b, s: 1 }); },
    autourMeca(m, x, y, types) { const l = this.mecas().get(m), r = []; if (l) for (const [c, b] of l) if (types.includes(b)) { const [a, q] = xy(c); if (Math.hypot(a - x, q - y) <= V.PORTEE_MECA) r.push([c, b, a, q]); } return r; },
    ticMeca() {
      this.presses = this.presses || new Map(); const J = [...this.joueurs.values()];
      // Une dalle tient les herses ouvertes tant qu'un joueur du village est dessus, et deux secondes encore
      for (const p of J) { const x = Math.floor(p.x / T), y = Math.floor(p.y / T); if (this.esp.bloc(p.m, x, y) !== DALLE || p.terre || !this.mecas().has(p.m) || !this.passe(p, x, y)) continue; for (const [c, b] of this.autourMeca(p.m, x, y, [HERSE, OUVERTE])) { this.presses.set(c, this.t + 2); if (b === HERSE) { this.basculer(c, OUVERTE); this.fxA(p.m, p.x, p.y, ['herse']); this.defi(p, 'herse'); } } }
      for (const [c, f] of this.presses) if (f < this.t) { const m = Math.floor(c / 1e6), [x, y] = xy(c); if (this.esp.bloc(m, x, y) !== OUVERTE || this.autourMeca(m, x, y, [TIRE]).length) { this.presses.delete(c); continue; } if (this.gene(m, x, y)) continue; this.presses.delete(c); this.basculer(c, HERSE); this.fxA(m, (x + .5) * T, (y + .5) * T, ['herse']); }
      // Un piège pique tout monstre hostile qui passe
      const pieges = this.pieges = this.pieges || new Map(); for (const [c, f] of pieges) if (f < this.t) pieges.delete(c);
      for (const o of [...this.mobs.values()]) { if (!this.mecas().has(o.m)) continue; const s = V.MONSTRES[o.k]; if (s.doux || s.vole || !s.deg) continue; const x = Math.floor(o.x / T), y = Math.floor(o.y / T); if (this.esp.bloc(o.m, x, y) !== PIEGE) continue; const c = this.esp.cle(o.m, x, y); if (pieges.has(c)) continue; pieges.set(c, this.t + 1.6); this.fxA(o.m, (x + .5) * T, (y + .5) * T, ['pic']); this.frapper(o, 4, 0, 0, null); for (const p of J) if (p.m === o.m && Math.hypot(p.x - o.x, p.y - o.y) < 250 && this.aDroit(p, x, y)) this.defi(p, 'piege'); }
    },
    // Dans un village, seuls ses membres font marcher les mécanismes ; ailleurs, tout le monde
    passe(p, x, y) { for (const v of this.villages.values()) if (v.m === p.m && v.id !== p.village && V.dansZone(v, x, y)) return false; return true; },

    // ---- Le feu : il prend, court de proche en proche, et s'éteint ----
    // Raison qui empêche une case de brûler, ou rien
    ignifuge(m, x, y) {
      if (!V.surf(m) || this.mouille(m)) return true; for (const b of this.esp.bats.values()) if (b.t === 'fontaine' && b.m === m && Math.hypot(b.x - x, b.y - y) <= V.RAYON_EAU) return true;
      for (const v of this.villages.values()) if (v.m === m && V.dansZone(v, x, y)) return !!v.cite || v.feu === false || ![...this.joueurs.values()].some(p => p.village === v.id); return false;
    },
    allumer(m, x, y) { const c = this.esp.cle(m, x, y); this.feux = this.feux || new Map(); if (this.feux.size > 120 || this.feux.has(c) || !V.BRULE.has(this.esp.bloc(m, x, y)) || this.ignifuge(m, x, y)) return false; this.feux.set(c, { fin: this.t + V.DUREE_FEU * (.8 + alea() * .4), saut: this.t + 2.5 }); this.feuMaj = true; return true; },
    eteindre(c) { if (this.feux && this.feux.delete(c)) this.feuMaj = true; },
    ticFeu() {
      const F = this.feux; if (F && F.size) {
        const prev = new Set(); for (const [c, f] of [...F]) {
          const m = Math.floor(c / 1e6), [x, y] = xy(c); if (!V.BRULE.has(this.esp.bloc(m, x, y)) || this.ignifuge(m, x, y)) { this.eteindre(c); continue; }
          for (const v of this.villages.values()) if (v.m === m && V.dansZone(v, x, y)) { prev.add(v); break; }
          for (const q of [...this.joueurs.values(), ...this.mobs.values()]) if (q.m === m && Math.hypot(q.x - (x + .5) * T, q.y - (y + .5) * T) < 13) q.cle ? this.t > (q.brule || 0) && (q.brule = this.t + 1.5, this.blesser(q, 1, q.x - (x + .5) * T, q.y - (y + .5) * T)) : !V.MONSTRES[q.k].doux && !V.MONSTRES[q.k].feu && alea() < .3 && this.frapper(q, 1, 0, 0, null);
          if (f.saut < this.t) { f.saut = this.t + 1.6; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if ((a || b) && alea() < (a && b ? .22 : .45)) this.allumer(m, x + a, y + b); }
          if (f.fin < this.t) { const b = this.esp.bloc(m, x, y); this.mettreBloc(c, 0); this.feuMaj = true; for (const v of this.villages.values()) if (v.m === m && V.dansZone(v, x, y)) { v.cendres = [...(v.cendres || []).filter(q => q[0] !== c), [c, b]].slice(-80); this.vSale(v); } }
        }
        for (const v of prev) if (!(v.alarme > this.t)) { v.alarme = this.t + 60; for (const p of this.joueurs.values()) if (p.village === v.id) this.dire(p, 'Au feu ! Ton village brûle. Va éteindre les flammes.'); }
        this.feuMaj = true;
      }
      if (!this.feuMaj) return; this.feuMaj = false; const par = new Map(); for (const c of F ? F.keys() : []) { const m = Math.floor(c / 1e6); if (!par.has(m)) par.set(m, []); par.get(m).push(c); }
      for (const p of this.joueurs.values()) { const l = par.get(p.m) || []; if (l.length || p.voitFeu) p.envoyer({ k: 'feux', l }); p.voitFeu = l.length > 0; }
    },
    // Une vesse qui éclate met le feu au bois qu'elle n'a pas emporté
    exploser(o) { const { m } = o, x = Math.floor(o.x / T), y = Math.floor(o.y / T); exploser.call(this, o); for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) if (Math.hypot(a, b) < 4.3 && alea() < .3) this.allumer(m, x + a, y + b); },
    // Un tir de feu enflamme le bois ; celui d'un joueur jamais dans un village
    tirsDeFeu(dt) {
      for (const f of this.tirs.values()) {
        if (f.k !== 'flamme' && (f.k !== 'boule' || f.froid) || !V.surf(f.m)) continue; const x = Math.floor((f.x + f.vx * dt * 1.5) / T), y = Math.floor((f.y + f.vy * dt * 1.5) / T); if (!V.BRULE.has(this.esp.bloc(f.m, x, y))) continue;
        const p = this.joueurs.get(f.de); if (p) { if ([...this.villages.values()].some(v => v.m === f.m && V.dansZone(v, x, y))) continue; const q = this.guerreDe(f.m); if (q && q.de === p.faction) continue; } else if (alea() > .5) continue; this.allumer(f.m, x, y);
      }
    },
    vPublic(v) { return { ...vPublic.call(this, v), feu: v.feu === false ? 0 : 1, cendres: (v.cendres || []).length }; },
    tic(dt) { this.tirsDeFeu(dt); tic.call(this, dt); if ((this.accMec = (this.accMec || 0) + dt) > .2) { this.accMec = 0; this.ticMeca(); } if ((this.accFeu = (this.accFeu || 0) + dt) > .5) { this.accFeu = 0; this.ticFeu(); } },
  });

  Object.assign(A, {
    bloc(p, m) { if (V.BLOCS[m.b | 0] && V.BLOCS[m.b | 0].de) return; bloc.call(this, p, m); },
    levier(p, m) {
      const x = m.x | 0, y = m.y | 0, b = this.esp.bloc(p.m, x, y); if (b !== LEVIER && b !== TIRE || p.cdU > this.t || Math.hypot((x + .5) * T - p.x, (y + .5) * T - p.y) > 2.6 * T) return; p.cdU = this.t + .4; if (!this.passe(p, x, y)) return this.dire(p, 'Ce levier appartient à un autre village.');
      const tire = b === LEVIER; this.basculer(this.esp.cle(p.m, x, y), tire ? TIRE : LEVIER); this.fxA(p.m, (x + .5) * T, (y + .5) * T, ['levier']); let n = 0, gene = 0, reste = 0;
      for (const [c, q, a, d] of this.autourMeca(p.m, x, y, [HERSE, OUVERTE, PIEGE, RENTRE])) { const veut = q === HERSE || q === OUVERTE ? tire ? OUVERTE : HERSE : tire ? RENTRE : PIEGE; if (q === veut) continue; if (!tire && this.autourMeca(p.m, a, d, [TIRE]).length) { reste++; continue; } if (veut === HERSE && this.gene(p.m, a, d)) { gene++; this.presses = this.presses || new Map(); this.presses.set(c, this.t + 1); continue; } this.basculer(c, veut); if (veut === OUVERTE) this.defi(p, 'herse'); n++; }
      if (!n && !gene) this.dire(p, reste ? 'Un autre levier est encore tiré à côté.' : 'Rien à commander à moins de ' + V.PORTEE_MECA + ' cases.');
    },
    eteindre(p) {
      if (!this.feux || p.cdU > this.t) return; p.cdU = this.t + .35; let n = 0; for (const c of [...this.feux.keys()]) { const [x, y] = xy(c); if (Math.floor(c / 1e6) === p.m && Math.hypot((x + .5) * T - p.x, (y + .5) * T - p.y) < 2.6 * T) { this.eteindre(c); this.fxA(p.m, (x + .5) * T, (y + .5) * T, ['vapeur']); n++; } }
      if (n) { this.defi(p, 'feu'); this.feuMaj = true; }
    },
    feuVillage(p, m) { const v = this.vil(p); if (!v || !this.droit(p, 'gerer')) return; v.feu = !!m.n; this.vMaj(v); this.dire(p, v.feu ? 'Le feu peut de nouveau prendre dans ton village.' : 'Le feu ne prendra plus dans ton village.'); },
    // Rebâtir ce que le feu a pris, au même endroit
    rebatir(p) {
      const v = this.vil(p); if (!v || !(v.cendres || []).length || !this.droit(p, 'batir') || p.m !== v.m) return; let n = 0, pauvre = false; const reste = [];
      for (const [c, b] of v.cendres) { const [x, y] = xy(c), D = V.BLOCS[b]; if (this.esp.refusBloc(b, v.m, x, y)) continue; if (this.gene(v.m, x, y)) { reste.push([c, b]); continue; } if (!this.peut(p, D.cout, true)) { pauvre = true; reste.push([c, b]); continue; } this.payer(p, D.cout, true); this.mettreBloc(c, b); n++; }
      v.cendres = reste; this.bilan(v); this.vMaj(v); this.dire(p, n ? n + (n > 1 ? ' blocs rebâtis.' : ' bloc rebâti.') + (pauvre ? ' Il manque des ressources pour le reste.' : '') : pauvre ? 'Il manque des ressources.' : 'La place est déjà prise.');
    },
  });
})(globalThis.V);

}).call(globalThis);
// www/js/shared/partage.js
(function () {
// Ce que les joueurs se laissent les uns aux autres : ouvrages signés, étals, trésors cachés, échos et la Merveille. Chargé en dernier.
(function (V) {
  const { T, N } = V, M = V.Monde.prototype, A = V.ACTIONS, alea = Math.random, ent = n => Math.floor(alea() * n), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const possede = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k), entier = (x, max) => Number.isInteger(x) && x >= 0 && x < max;
  Object.assign(V.DEFIS, { ouvrage: 'Signer un ouvrage', vente: 'Vendre à ton étal', enigme: 'Trouver un trésor caché', cachette: 'Cacher un trésor', echo: 'Appeler un écho', merveille: 'Aider à bâtir la Merveille' });

  // ---- Ouvrages signés : [niveau demandé, coût] par qualité ----
  V.OUVRAGES = [null, [5, { lingot: 2, or: 8 }], [15, { lingot: 5, laine: 3, or: 18 }], [30, { lingot: 8, diamant: 2, or: 40 }]];
  const nomObjet = V.nomObjet; V.nomObjet = o => o.s ? V.PORTER[o.t] + ' signé' + (o.t === 'cape' ? 'e ' : ' ') + o.s : nomObjet(o);

  // ---- Étals : ce qu'un voyageur paierait au mieux, par lot ----
  V.ETAL_JOUEUR = 47; V.ETALS_MAX = 2; V.LOTS_MAX = 6; V.PRIX_MAX = 2000;
  V.BLOCS[47] = { nom: 'Étal', cout: { bois: 10, laine: 1 }, dur: 1, solide: 1 };
  V.LOTS = { bois: [10, 4], pierre: [10, 5], vivres: [10, 4], minerai: [5, 8], charbon: [6, 4], laine: [5, 6], herbe: [3, 4], lingot: [2, 6], diamant: [1, 15] };
  V.LOTS_OBJ = { potion: [1, 6], repas: [1, 3], fleche: [5, 2] }; for (const k in V.POTIONS) V.LOTS_OBJ[k] = [1, Math.round((V.ETAL[k] || 14) * .6)];
  V.valeurLot = l => l.o ? [0, 8, 18, 42, 100][l.o.q] : V.LOTS[l.r] ? V.LOTS[l.r][1] : V.LOTS_OBJ[l.r][1];

  // ---- Trésors cachés ----
  V.CACHES_MAX = 3; V.CACHES_JEU = 3;
  // ---- Échos : d'anciens héros répondent quand aucun joueur n'est passé ----
  const HEROS = [['Alaric', 0], ['Ysolde', 1], ['Théobald', 2], ['Mélisande', 3]]; V.REPOS_ECHO = 600; V.DUREE_ECHO = 45;
  // ---- La Merveille ----
  V.MERV = { x: 120, y: 160, l: 4, h: 3 };
  V.ETAGES = [
    { nom: 'Les fondations', cout: { bois: 80, pierre: 120 } }, { nom: 'Les colonnes', cout: { pierre: 200, bois: 120, charbon: 40 } }, { nom: 'La grande salle', cout: { pierre: 300, bois: 200, lingot: 30 } },
    { nom: 'La tour', cout: { pierre: 350, lingot: 50, laine: 40 } }, { nom: 'La Flamme de l’Aube', cout: { lingot: 40, or: 300, diamant: 12 } },
  ];
  const POIDS = { bois: 1, pierre: 1, charbon: 1.5, laine: 2, lingot: 4, or: 1, diamant: 12 };
  V.PNJ.push({ id: 'eustache', nom: 'Eustache, bâtisseur', x: 125.5, y: 163.6, look: 12, m: 0 });

  const { joindre, moiPlus, serialiser, mettreBloc, tic, prise, apprendre, naitre } = M, { parler, bloc } = A;
  Object.assign(M, {
    part() {
      if (this.partage) return this.partage; const s = this.partS || {};
      return this.partage = { etals: new Map(s.etals || []), caches: s.caches || [], echos: s.echos || {}, merv: s.merv || { e: 0, d: {}, g: {} }, nc: s.nc || 1, cacheT: 0 };
    },
    serialiser() { const s = serialiser.call(this), q = this.part(); s.part = JSON.parse(JSON.stringify({ etals: [...q.etals], caches: q.caches, echos: q.echos, merv: q.merv, nc: q.nc })); return s; },
    joindre(...a) {
      const p = joindre.apply(this, a), r = p.recu; p.recu = null; p.echT = p.echT || 0; p.sale = true; if (r) this.verser(p, r); this.direMerv(p); this.direCaches(p); return p;
    },
    moiPlus(p) { return { ...moiPlus.call(this, p), pres: p.pres || 0, ech: p.ech1 || 0 }; },

    // Remettre quelque chose à quelqu'un, même absent : il le trouve en revenant
    recevoir(cle, q) {
      const p = [...this.joueurs.values()].find(o => o.cle === cle); if (p) return this.verser(p, q); const f = this.fiches.get(cle); if (!f) return;
      const r = f.recu || (f.recu = { or: 0, hon: 0, lots: [], txt: [] }); r.or += q.or || 0; r.hon += q.hon || 0; r.lots.push(...q.lots || []); r.txt = [...r.txt, ...q.txt || []].slice(-4);
    },
    verser(p, q) {
      if (q.or) this.gagner(p, 'or', q.or); for (const l of q.lots || []) this.donnerLot(p, l); if (q.hon) this.honorer(p, q.hon); for (const t of q.txt || []) this.dire(p, t); p.sale = true;
    },
    donnerLot(p, l) { if (l.o) { const o = { ...l.o }; delete o.i; this.trouver(p, o); } else if (V.LOTS[l.r]) p.res[l.r] += l.n; else p.obj[l.r] = (p.obj[l.r] || 0) + l.n; p.sale = true; },

    // ---- Étals ----
    etalPres(p, m) { const x = m.x | 0, y = m.y | 0; return this.esp.bloc(p.m, x, y) === V.ETAL_JOUEUR && Math.hypot((x + .5) * T - p.x, (y + .5) * T - p.y) < 3 * T ? this.esp.cle(p.m, x, y) : 0; },
    direEtal(p, c, ouvre) { const e = this.part().etals.get(c); if (!e) return; const i = c % 1e6; p.envoyer({ k: 'etal', ouvre: ouvre ? 1 : 0, e: { x: i % N, y: Math.floor(i / N), nom: e.nom, moi: e.par === p.cle ? 1 : 0, l: e.l, or: e.par === p.cle ? e.or : 0 } }); },
    // Un étal démonté ou détruit rend tout à son marchand
    mettreBloc(c, b) { const E = this.part().etals, e = E.get(c); if (e && b !== V.ETAL_JOUEUR) { E.delete(c); if (e.l.length || e.or) this.recevoir(e.par, { or: e.or, lots: e.l, txt: ['Ton étal a été démonté : tout ce qu’il contenait te revient.'] }); } mettreBloc.call(this, c, b); },
    vendre(c, e, l, a) { e.l.splice(e.l.indexOf(l), 1); e.or += l.prix; const p = [...this.joueurs.values()].find(q => q.cle === e.par); if (p) { this.dire(p, a + ' a acheté à ton étal pour ' + l.prix + ' or.'); this.defi(p, 'vente'); this.direEtal(p, c); } if (l.o && l.o.s && l.o.c === e.par) this.recevoir(e.par, { hon: 1 }); },
    // De temps en temps, un voyageur s'arrête, si un prix lui plaît
    voyageurs() { const la = new Set([...this.joueurs.values()].map(p => p.cle)); for (const [c, e] of this.part().etals) { if (!e.l.length || !la.has(e.par) || alea() < .5) continue; const l = e.l.filter(q => q.prix <= V.valeurLot(q)); if (l.length) this.vendre(c, e, l[ent(l.length)], 'Un voyageur'); } },

    // ---- Trésors ----
    direCaches(p) { p.envoyer({ k: 'caches', l: this.part().caches.map(c => ({ id: c.id, m: c.m, nom: c.nom, txt: c.txt, moi: c.par === p.cle ? 1 : 0 })) }); },
    sitePropre(m, x, y) { if (!V.surf(m) || V.sombre(m) || x < 2 || y < 2 || x > N - 3 || y > N - 3) return false; const e = this.esp; if (m === 0 && Math.hypot(x - V.CITE.x, y - V.CITE.y) < 26) return false; if ([...this.villages.values()].some(v => v.m === m && Math.hypot(v.x - x, v.y - y) < 18)) return false; return !e.o(m, x, y) && !e.bloc(m, x, y) && !e.dur(m, x, y, null) && ![V.C.EAU, V.C.MER, V.C.LAVE].includes(e.c(m, x, y)); },
    // Une cachette du jeu : on part d'une borne et on compte ses pas
    cacherSeul() {
      const q = this.part(), r = 1 + ent(3), a = ent(2 * r + 1) - r, b = ent(2 * r + 1) - r, m = V.carteDe(a, b); if (q.caches.some(c => c.m === m)) return false; const [x0, y0] = V.borne(m), atteint = new Set([x0 + ',' + (y0 + 1)]), file = [[x0, y0 + 1]];
      for (let i = 0; i < file.length && file.length < 900; i++) { const [x, y] = file[i]; for (const [u, w] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + u) + ',' + (y + w); if (atteint.has(k) || Math.abs(x + u - x0) > 15 || Math.abs(y + w - y0) > 15 || this.esp.dur(m, x + u, y + w, null) || [V.C.EAU, V.C.MER, V.C.LAVE].includes(this.esp.c(m, x + u, y + w))) continue; atteint.add(k); file.push([x + u, y + w]); } }
      const l = file.filter(([x, y]) => Math.abs(x - x0) > 2 && Math.abs(y - y0) > 2 && Math.hypot(x - x0, y - y0) > 7 && this.sitePropre(m, x, y)); if (!l.length) return false; const [x, y] = l[ent(l.length)], dx = x - x0, dy = y - y0, L = [`${Math.abs(dx)} pas vers ${dx > 0 ? 'le soleil levant' : 'le soleil couchant'}`, `${Math.abs(dy)} pas vers ${dy > 0 ? 'le midi' : 'l’étoile du nord'}`]; if (alea() < .5) L.reverse();
      const n = V.niveau(m); q.caches.push({ id: q.nc++, m, x, y, par: '', nom: ['Grimaud', 'La vieille Odile', 'Le capitaine Roc'][ent(3)], txt: `Dos à la borne de pierre, compte ${L[0]}, puis ${L[1]}. C’est là que tu creuseras.`, or: 25 + 12 * n, o: alea() < .5 ? V.forger(m, 0, 2) : null }); return true;
    },

    // ---- Échos ----
    gardienPres(p) { if (V.tour(p.m) || V.epreuve(p.m)) return null; for (const o of this.mobs.values()) if (o.m === p.m && V.MONSTRES[o.k].chef && o.pv > 0 && dist(o, p) < 300) return o; return null; },
    prise(p, mob) {
      prise.call(this, p, mob); if (!V.MONSTRES[mob.k].chef || V.tour(p.m) || V.epreuve(p.m)) return; const E = this.part().echos, l = (E[mob.k] || []).filter(e => e.cle !== p.cle); l.unshift({ cle: p.cle, nom: p.nom, look: p.look, niv: p.niv || 1 }); E[mob.k] = l.slice(0, 6);
    },
    ticEchos(dt) {
      const G = this.escorte; if (!G) return;
      for (const [k, c] of G) {
        if (!c.echo) continue; const p = this.joueurs.get(c.pid); if (!p || c.fin < this.t || p.m !== c.m) { G.delete(k); this.fxA(c.m, c.x, c.y, ['echo']); continue; }
        let o = null, d = 260; for (const q of this.mobs.values()) { const s = V.MONSTRES[q.k]; if (q.m !== c.m || !s.deg || s.doux || s.cache && q.st === 'erre' || q.st === 'terre' || q.st === 'saut') continue; const r = dist(q, c) - (s.chef ? 60 : 0); if (r < d) { d = r; o = q; } }
        const but = o || p, L = Math.hypot(but.x - c.x, but.y - c.y) || 1, arret = o ? 12 + V.MONSTRES[o.k].r : 24; c.marche = 0;
        if (o && L < arret + 5) { if (c.cd < this.t) { c.cd = this.t + 1.1; const a = Math.atan2(o.y - c.y, o.x - c.x); this.fxA(c.m, c.x, c.y, ['s', c.id, Math.round(a * 100) / 100, 'epee']); this.frapper(o, 3 + Math.floor(c.niv / 12), Math.cos(a), Math.sin(a), p, 'epee', .6); } }
        else if (L > arret) { const w = Math.min(L - arret + 2, 105 * dt), x = (but.x - c.x) / L, y = (but.y - c.y) / L; this.esp.bouger(c, x * w, y * w, p.drap, 4, true); c.marche = 1; }
        c.dir = Math.abs(but.x - c.x) >= Math.abs(but.y - c.y) ? (but.x > c.x ? 0 : 2) : but.y > c.y ? 1 : 3;
      }
    },

    // ---- Merveille ----
    direMerv(p) { const q = this.part().merv, top = Object.values(q.g).sort((a, b) => b[1] - a[1]).slice(0, 5).map(g => [g[0], Math.floor(g[1])]); p.envoyer({ k: 'merv', e: q.e, d: q.d, top, moi: Math.floor((q.g[p.cle] || [0, 0])[1]) }); },
    apprendre(p, xp) { apprendre.call(this, p, xp * (1 + .03 * this.part().merv.e)); },

    tic(dt) {
      tic.call(this, dt); this.ticEchos(dt); if ((this.accPart = (this.accPart || 0) + dt) < .5) return; this.accPart = 0; const q = this.part();
      for (const p of this.joueurs.values()) {
        const c = q.caches.find(o => o.m === p.m && Math.hypot((o.x + .5) * T - p.x, (o.y + .5) * T - p.y) < 1.7 * T), pres = c ? c.id : 0, e = p.echT < Date.now() && this.gardienPres(p) && ![...(this.escorte || new Map()).values()].some(o => o.echo && o.pid === p.id) ? 1 : 0; if (pres !== (p.pres || 0) || e !== (p.ech1 || 0)) { p.pres = pres; p.ech1 = e; p.sale = true; }
      }
      if (!this.joueurs.size) return; if (this.t > (this.voyT || 0)) { if (this.voyT) this.voyageurs(); this.voyT = this.t + 60; }
      if (this.t > q.cacheT) { const n = q.caches.filter(c => !c.par).length; let ok = n >= V.CACHES_JEU; if (!ok && (ok = this.cacherSeul())) for (const p of this.joueurs.values()) this.direCaches(p); q.cacheT = this.t + (n + 1 >= V.CACHES_JEU && ok ? 20 : 2); }
    },
  });

  const vide = p => p.pv > 0 && !p.terre;
  Object.assign(A, {
    // Chaque effet choisi, le reste au hasard ; l'ouvrage garde le nom de son auteur
    ciseler(p, m) {
      const q = m.q | 0, D = V.OUVRAGES[q], E = possede(V.EFFETS, m.e) && V.EFFETS[m.e]; if (!D || !possede(V.PORTER, m.t) || !E || !E[2].includes(m.t)) return; if (p.niv < D[0]) return this.dire(p, 'Il faut être au niveau ' + D[0] + '.'); if (!this.batProche(p, 'forge') && !this.blocProche(p, 6)) return this.dire(p, 'Il te faut un établi ou une forge à côté.');
      if (p.rar.length >= V.SAC_RARE) return this.dire(p, 'Ton sac d’objets est plein.'); if (!this.payer(p, D[1])) return; const n = Math.min(10, Math.floor(p.niv / 9)), l = Object.keys(V.EFFETS).filter(k => k !== m.e && V.EFFETS[k][2].includes(m.t)), e = {}, met = k => { e[k] = Math.max(1, Math.round(V.EFFETS[k][1] * (.85 + alea() * .3) * (1 + n * .08))); };
      met(m.e); for (let i = 1; i < q; i++) met(l.splice(ent(l.length), 1)[0]); this.pratiquer(p, 'artisan'); this.trouver(p, { t: m.t, q, b: 'plaine', n, e, s: p.nom, c: p.cle }); this.defi(p, 'ouvrage');
    },

    // ---- Étals ----
    etalVoir(p, m) {
      const c = this.etalPres(p, m), E = this.part().etals; if (!c) return; if (!E.has(c)) { const x = m.x | 0, y = m.y | 0; if (!this.aDroit(p, x, y)) return this.dire(p, 'Cet étal n’a pas encore de marchand.'); if ([...E.values()].filter(e => e.par === p.cle).length >= V.ETALS_MAX) return this.dire(p, 'Tu tiens déjà ' + V.ETALS_MAX + ' étals.'); E.set(c, { par: p.cle, nom: p.nom, l: [], or: 0 }); } this.direEtal(p, c, true);
    },
    etalMettre(p, m) {
      const c = this.etalPres(p, m), e = this.part().etals.get(c); if (!e || e.par !== p.cle) return; if (e.l.length >= V.LOTS_MAX) return this.dire(p, 'Ton étal est plein.'); let l;
      if (m.i !== undefined) { const i = p.rar.findIndex(o => o.i === m.i), o = p.rar[i]; if (!o || p.porte[o.t] === o.i) return; p.rar.splice(i, 1); this.sacRare(p); l = { o }; }
      else if (possede(V.LOTS, m.r)) { const n = V.LOTS[m.r][0]; if (!(p.res[m.r] >= n)) return; p.res[m.r] -= n; l = { r: m.r, n }; } else if (possede(V.LOTS_OBJ, m.r)) { const n = V.LOTS_OBJ[m.r][0]; if (!(p.obj[m.r] >= n)) return; p.obj[m.r] -= n; l = { r: m.r, n }; } else return;
      l.prix = V.valeurLot(l); l.id = this.part().nc++; e.l.push(l); p.sale = true; this.direEtal(p, c);
    },
    etalPrix(p, m) { const c = this.etalPres(p, m), e = this.part().etals.get(c), l = e && e.par === p.cle && e.l.find(q => q.id === m.id); if (!l || !Number.isInteger(m.prix) || m.prix < 1 || m.prix > V.PRIX_MAX) return; l.prix = m.prix; this.direEtal(p, c); },
    etalOter(p, m) { const c = this.etalPres(p, m), e = this.part().etals.get(c), l = e && e.par === p.cle && e.l.find(q => q.id === m.id); if (!l) return; if (l.o && p.rar.length >= V.SAC_RARE) return this.dire(p, 'Ton sac d’objets est plein.'); e.l.splice(e.l.indexOf(l), 1); this.donnerLot(p, l); this.direEtal(p, c); },
    etalCaisse(p, m) { const c = this.etalPres(p, m), e = this.part().etals.get(c); if (!e || e.par !== p.cle || !e.or) return; this.gagner(p, 'or', e.or); e.or = 0; this.direEtal(p, c); },
    etalAcheter(p, m) {
      const c = this.etalPres(p, m), e = this.part().etals.get(c), l = e && e.par !== p.cle && e.l.find(q => q.id === m.id); if (!l) { if (e) this.direEtal(p, c); return; } if (l.prix !== m.prix) { this.direEtal(p, c); return this.dire(p, 'Le prix vient de changer.'); }
      if (l.o && p.rar.length >= V.SAC_RARE) return this.dire(p, 'Ton sac d’objets est plein.'); if (!this.payer(p, { or: l.prix })) return; this.vendre(c, e, l, p.nom); this.donnerLot(p, l); this.direEtal(p, c);
    },

    // ---- Trésors ----
    cacher(p, m) {
      const q = this.part(), x = Math.floor(p.x / T), y = Math.floor(p.y / T), or = m.or | 0, txt = V.adoucir(V.propre(m.txt, 140)); if (!vide(p)) return; if (![0, 20, 50, 100].includes(or)) return; const i = m.i === undefined ? -1 : p.rar.findIndex(o => o.i === m.i && p.porte[o.t] !== o.i), o = i < 0 ? null : p.rar[i]; if (!or && !o) return this.dire(p, 'Choisis de l’or ou un objet à cacher.');
      if (txt.length < 8) return this.dire(p, 'Écris une énigme un peu plus longue.'); if (q.caches.filter(c => c.par === p.cle).length >= V.CACHES_MAX) return this.dire(p, 'Tu as déjà ' + V.CACHES_MAX + ' trésors cachés.'); if (!this.sitePropre(p.m, x, y) || q.caches.some(c => c.m === p.m && Math.hypot(c.x - x, c.y - y) < 4)) return this.dire(p, 'On ne peut rien enterrer ici. Cherche un coin de nature, loin des villages.');
      if (or && !this.payer(p, { or })) return; if (o) { p.rar.splice(i, 1); this.sacRare(p); } q.caches.push({ id: q.nc++, m: p.m, x, y, par: p.cle, nom: p.nom, txt, or, o }); this.fxA(p.m, p.x, p.y, ['vapeur']); this.defi(p, 'cachette'); for (const j of this.joueurs.values()) this.direCaches(j); this.dire(p, 'Ton trésor est caché. Aux autres de le trouver !');
    },
    creuser(p) {
      const q = this.part(), i = q.caches.findIndex(c => c.m === p.m && Math.hypot((c.x + .5) * T - p.x, (c.y + .5) * T - p.y) < 2 * T), c = q.caches[i]; if (!c || !vide(p)) return; if (c.o && p.rar.length >= V.SAC_RARE) return this.dire(p, 'Ton sac d’objets est plein.'); q.caches.splice(i, 1); if (!c.par) q.cacheT = this.t + 900;
      if (c.or) this.gagner(p, 'or', c.or); if (c.o) this.donnerLot(p, { o: c.o }); this.fxA(p.m, p.x, p.y, ['vapeur']); p.pres = 0; p.sale = true; for (const j of this.joueurs.values()) this.direCaches(j);
      if (c.par === p.cle) return this.dire(p, 'Tu déterres ton propre trésor.'); this.dire(p, 'Tu as trouvé le trésor de ' + c.nom + ' !'); this.honorer(p, c.par ? 6 : 4); this.defi(p, 'enigme'); if (c.par) this.recevoir(c.par, { hon: 8, txt: [p.nom + ' a percé ton énigme et trouvé ton trésor. Honneur +8.'] });
    },

    // ---- Échos ----
    echo(p) {
      const o = this.gardienPres(p); if (!o || !vide(p)) return; if (p.echT > Date.now()) return this.dire(p, 'Les échos se reposent encore ' + Math.ceil((p.echT - Date.now()) / 60000) + ' min.'); const G = this.escorte = this.escorte || new Map(), k = p.id + ':e'; if (G.has(k)) return;
      const l = (this.part().echos[o.k] || []).filter(e => e.cle !== p.cle), h = HEROS[ent(HEROS.length)], e = l.length ? l[ent(l.length)] : { nom: h[0], look: h[1], niv: Math.max(5, p.niv) }, pos = this.arrivee(p, p.m, Math.floor(p.x / T), Math.floor(p.y / T)) || [p.x, p.y];
      G.set(k, { id: this.nid++, pid: p.id, echo: 1, nom: 'Écho de ' + e.nom, look: 30 + e.look % 8, niv: Math.min(e.niv, p.niv + 15), m: p.m, x: pos[0], y: pos[1], dir: 1, marche: 0, cd: 0, fin: this.t + V.DUREE_ECHO }); p.echT = Date.now() + V.REPOS_ECHO * 1000; p.ech1 = 0; p.sale = true;
      this.fxA(p.m, pos[0], pos[1], ['echo']); this.defi(p, 'echo'); this.dire(p, 'L’écho de ' + e.nom + ' combat à tes côtés.'); if (e.cle) this.recevoir(e.cle, { hon: 2, txt: [p.nom + ' a appelé ton écho au combat. Honneur +2.'] });
    },

    // ---- Merveille ----
    parler(p, m) { const n = m.id === 'eustache' && V.PNJ.find(q => q.id === m.id); if (!n) return parler.call(this, p, m); if (p.m === n.m && Math.hypot(n.x * T - p.x, n.y * T - p.y) < 3 * T) { this.direMerv(p); p.envoyer({ k: 'panneau', p: 'merveille' }); } },
    mervDon(p, m) {
      const q = this.part().merv, E = V.ETAGES[q.e], n = V.PNJ.find(o => o.id === 'eustache'); if (!E || !possede(E.cout, m.r) || !Number.isInteger(m.n) || m.n < 1) return; if (p.m !== 0 || Math.hypot(n.x * T - p.x, n.y * T - p.y) > 6 * T) return this.dire(p, 'Va voir Eustache, au sud de la place de Valombre.');
      const x = Math.min(m.n, E.cout[m.r] - (q.d[m.r] || 0), Math.floor(p.res[m.r])); if (x < 1) return; p.res[m.r] -= x; q.d[m.r] = (q.d[m.r] || 0) + x; const g = q.g[p.cle] || (q.g[p.cle] = [p.nom, 0]), av = Math.floor(g[1] / 25); g[0] = p.nom; g[1] += x * POIDS[m.r]; const h = Math.floor(g[1] / 25) - av; if (h) this.honorer(p, h); p.sale = true; this.defi(p, 'merveille');
      if (Object.entries(E.cout).every(([r, k]) => (q.d[r] || 0) >= k)) {
        q.e++; q.d = {}; const fini = q.e === V.ETAGES.length; for (const j of this.joueurs.values()) j.envoyer({ k: 'etage', n: q.e, nom: E.nom }); this.fxA(0, (V.MERV.x + 2) * T, V.MERV.y * T, ['echo']);
        if (fini) for (const cle in q.g) this.recevoir(cle, { hon: 30, lots: [{ o: V.forger(V.carteDe(5, 0), 0, 3) }], txt: ['La Merveille est achevée ! Voici ta part de gloire.'] });
      }
      for (const j of this.joueurs.values()) this.direMerv(j);
    },
  });
})(globalThis.V);

}).call(globalThis);
// pc/serveur.js
(function () {
// Le monde du PC : il tourne sans écran de jeu, et les téléphones du même réseau le trouvent dans « Jouer en Wi-Fi ».
// Il parle comme un appareil qui héberge (Wifi.java et www/js/wifi.js), et à la fenêtre par des lignes de texte :
// « mot<TAB>valeur… » dans les deux sens.
const fs = require('fs'), path = require('path'), net = require('net'), dgram = require('dgram'), os = require('os'), crypto = require('crypto');
const { donnees, recu, valable, fiche } = globalThis.SERVEUR, V = globalThis.V;
const PORT = +process.env.VALOMBRE_PORT || 47115, PLACES = 16, LIGNE = 4096, TAMPON = 65536, FILE_MAX = 6 << 20, MUET = 25000;
const SOURCE = process.env.VALOMBRE_SOURCE || 'https://raw.githubusercontent.com/Dugabar/valombre/main/telechargement/';
const F = { monde: path.join(donnees, 'monde.json'), reglages: path.join(donnees, 'reglages.json'), copies: path.join(donnees, 'copies') };
const dire = (...l) => process.stdout.write(l.map(x => String(x).replace(/[\t\r\n]+/g, ' ')).join('\t') + '\n');
fs.mkdirSync(F.copies, { recursive: true });

// ---- Sauvegarde ----
const ecrire = (f, t) => { const tmp = f + '.tmp', d = fs.openSync(tmp, 'w'); try { fs.writeSync(d, t); fs.fsyncSync(d); } finally { fs.closeSync(d); } fs.renameSync(tmp, f); };
const copies = () => fs.readdirSync(F.copies).filter(n => /^monde-.*\.json$/.test(n)).sort();
const date = () => { const d = new Date(), z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; };
const reglages = { id: crypto.randomBytes(6).toString('hex'), nouveaux: true, bloques: {} };
try { Object.assign(reglages, JSON.parse(fs.readFileSync(F.reglages, 'utf8'))); } catch { /* premier lancement */ }
const garder = () => ecrire(F.reglages, JSON.stringify(reglages)); garder();

let monde, souci = '';
function ouvrir() {
  if (!fs.existsSync(F.monde)) { monde = new V.Monde(null, 42); return; }
  try { monde = new V.Monde(JSON.parse(fs.readFileSync(F.monde, 'utf8')), 42); return; } catch (e) { console.error('monde', e); }
  // Sauvegarde illisible : on la met de côté, et on repart de la copie la plus récente. Jamais d'un monde vide sans le dire.
  const abime = path.join(donnees, 'monde-abime-' + Date.now() + '.json');
  for (const n of copies().reverse()) try { monde = new V.Monde(JSON.parse(fs.readFileSync(path.join(F.copies, n), 'utf8')), 42); fs.renameSync(F.monde, abime); dire('info', 'La sauvegarde était abîmée. Le monde reprend à la copie du ' + n.slice(6, 16) + '.'); return; } catch (e) { console.error(n, e); }
  throw new Error('La sauvegarde du monde est illisible, et aucune copie ne marche. Rien n’a été effacé.');
}
function sauver() {
  try {
    const t = JSON.stringify(monde.serialiser()); ecrire(F.monde, t); souci = '';
    const n = path.join(F.copies, 'monde-' + date() + '.json'); if (!fs.existsSync(n)) { ecrire(n, t); for (const v of copies().slice(0, -7)) fs.unlinkSync(path.join(F.copies, v)); }
  } catch (e) { console.error('sauvegarde', e); souci = 'Impossible de sauvegarder : vérifie la place libre sur le disque.'; }
}
ouvrir();

// ---- Réseau local ----
const nombre = a => a.split('.').reduce((n, x) => n * 256 + +x, 0);
const cartes = () => Object.entries(os.networkInterfaces()).flatMap(([nom, l]) => l.filter(a => a.family === 'IPv4' && !a.internal && !a.address.startsWith('169.254.')).map(a => ({ ...a, nom })));
// Les réseaux virtuels (machines virtuelles, VPN) passent après le vrai Wi-Fi ou le vrai câble
const adresses = () => cartes().map(a => ({ a: a.address, r: /virtual|vethernet|vmware|vbox|docker|wsl|hyper|vpn|tap|tun|tailscale|zerotier/i.test(a.nom) ? 2 : a.address.startsWith('192.168.') ? 0 : 1 })).sort((x, y) => x.r - y.r).map(x => x.a);
const proche = brut => {
  const ip = String(brut || '').replace(/^::ffff:/, ''); if (!net.isIPv4(ip)) return ip === '::1'; const n = nombre(ip);
  return ip.startsWith('127.') || ip.startsWith('10.') || ip.startsWith('192.168.') || ip.startsWith('169.254.') || n >= nombre('172.16.0.0') && n < nombre('172.32.0.0') || cartes().some(c => { const m = nombre(c.netmask); return m >= nombre('255.255.0.0') && Math.floor(n / (2 ** 32 - m)) === Math.floor(nombre(c.address) / (2 ** 32 - m)); });
};

// ---- Joueurs ----
const liens = new Set(); let porte = null, guet = null, arret = false;
const horloge = () => performance.now(), fin = (l, txt) => { envoyer(l, { k: 'fin', txt }); couper(l); };
function envoyer(l, m) {
  if (l.clos || m.k === 's' && l.s.writableLength > TAMPON) return; l.s.write(JSON.stringify(m) + '\n'); if (m.k === 'fin') couper(l); else if (l.s.writableLength > FILE_MAX) l.s.destroy();
}
function couper(l) { if (l.clos) return; l.clos = true; liens.delete(l); l.s.end(); setTimeout(() => l.s.destroy(), 3000).unref(); if (l.p) { const p = l.p; l.p = null; monde.quitter(p); } }
function recu1(l, t) {
  const h = horloge(); l.credit = Math.min(60, l.credit + (h - l.vu) * .04); l.vu = h; if (--l.credit < 0) return; let m; try { m = JSON.parse(t); } catch { return; } if (!m || typeof m !== 'object' || m.k === 'la') return;
  if (l.p) return monde.message(l.p, m);
  if (m.k !== 'salut' || typeof m.jeton !== 'string' || !/^[0-9a-f]{40}$/.test(m.jeton)) return couper(l);
  if (m.v !== V.VERSION) { if (m.v > V.VERSION) chercher(); return fin(l, m.v > V.VERSION ? 'Ton jeu est plus récent que le serveur du PC. Il se met à jour : réessaie dans une minute.' : 'Mets le jeu à jour pour rejoindre le serveur du PC.'); }
  const cle = 'w' + crypto.createHash('sha256').update(m.jeton).digest('hex');
  if (Object.hasOwn(reglages.bloques, cle)) return fin(l, 'Tu as été retiré de ce monde.');
  if (!monde.fiches.has(cle) && !reglages.nouveaux) return fin(l, 'Ce serveur n’accepte pas de nouveau joueur pour l’instant.');
  if (monde.joueurs.size >= PLACES && ![...monde.joueurs.values()].some(p => p.cle === cle)) return fin(l, 'La partie est complète.');
  l.p = monde.joindre(cle, { nom: m.nom, look: m.look }, q => envoyer(l, q)); etat();
}
function accueillir(s) {
  if (!proche(s.remoteAddress) || liens.size >= PLACES + 8) return s.destroy(); s.setNoDelay(true); s.on('error', () => {});
  const h = horloge(), l = { s, p: null, clos: false, credit: 60, vu: h, ne: h }; let reste = Buffer.alloc(0); liens.add(l);
  s.on('data', b => {
    let d = 0, i; while (!l.clos && (i = b.indexOf(10, d)) >= 0) { const t = Buffer.concat([reste, b.subarray(d, i)]); reste = Buffer.alloc(0); d = i + 1; if (t.length > LIGNE) return couper(l); try { recu1(l, t.toString('utf8')); } catch (e) { console.error('message', e); } }
    reste = Buffer.concat([reste, b.subarray(d)]); if (reste.length > LIGNE) couper(l);
  });
  s.on('close', () => { couper(l); etat(); }); envoyer(l, { k: 'monde', id: reglages.id, v: V.VERSION });
}
function ecouter(port) {
  porte = net.createServer(accueillir); porte.on('error', e => { console.error('porte', e.code); if (port && e.code === 'EADDRINUSE') ecouter(0); else if (!arret) { dire('erreur', 'Impossible d’ouvrir le serveur (' + e.code + ').'); quitter(3); } });
  porte.listen(port, '0.0.0.0', () => { guetter(); etat(); });
}
// Répond aux téléphones qui cherchent une partie
function guetter() {
  if (arret) return; const d = guet = dgram.createSocket({ type: 'udp4', reuseAddr: true });
  d.on('message', (b, de) => {
    if (b.toString() !== 'VALOMBRE?' || !proche(de.address)) return; if (Date.now() - cherche > 120000) chercher();
    d.send(`VALOMBRE! ${porte.address().port} ` + JSON.stringify({ id: reglages.id, nom: 'ton PC', n: monde.joueurs.size, max: PLACES, v: V.VERSION }), de.port, de.address, () => {});
  });
  d.on('error', e => { console.error('guet', e.code); try { d.close(); } catch { /* déjà fermé */ } setTimeout(guetter, 5000); }); d.bind(PORT);
}

// ---- Rester à la même version que les téléphones ----
let cherche = 0, prete = null, occupe = false;
async function chercher() {
  if (occupe || prete || arret || SOURCE === 'non') return; occupe = true; cherche = Date.now();
  try {
    const prendre = async n => { const r = await fetch(SOURCE + n, { signal: AbortSignal.timeout(60000), cache: 'no-store' }); if (!r.ok) throw new Error(n + ' ' + r.status); return Buffer.from(await r.arrayBuffer()); };
    const f = JSON.parse(await prendre('serveur.json')); if (!(f.code > fiche.code)) return;
    const js = await prendre('serveur.js?v=' + f.code); if (!valable(f, js)) throw new Error('signature refusée');
    fs.mkdirSync(recu, { recursive: true }); fs.rmSync(path.join(recu, 'serveur.json'), { force: true }); ecrire(path.join(recu, 'serveur.js'), js.toString('utf8')); ecrire(path.join(recu, 'serveur.json'), JSON.stringify(f)); prete = f;
  } catch (e) { console.error('mise à jour', e.message); } finally { occupe = false; etat(); }
}

// ---- La fenêtre ----
let dernier = '';
function etat(tout) {
  if (!monde || !porte || !porte.address()) return; const la = [...monde.joueurs.values()], port = porte.address().port;
  const l = ['etat', 'version=' + fiche.nom, 'adresses=' + adresses().map(a => a + (port === PORT ? '' : ':' + port)).join(' '), 'nouveaux=' + (reglages.nouveaux ? 1 : 0), 'prete=' + (prete ? prete.nom : ''), 'souci=' + souci, 'connus=' + monde.fiches.size,
    ...la.map(p => `j=${p.cle}|1|${p.niv || 1}|${p.nom}`), ...Object.entries(reglages.bloques).map(([c, n]) => `j=${c}|0|0|${n}`)], t = l.join('\t'); if (t !== dernier || tout) { dernier = t; dire(...l); }
}
const ORDRES = {
  etat: () => etat(true), arreter: () => quitter(0),
  nouveaux: n => { reglages.nouveaux = n === '1'; garder(); },
  retirer: c => { for (const l of [...liens]) if (l.p && l.p.cle === c) { reglages.bloques[c] = l.p.nom; garder(); fin(l, 'Tu as été retiré de ce monde.'); } },
  rendre: c => { delete reglages.bloques[c]; garder(); },
  // L'ancien monde est gardé à côté. Un nouvel identifiant fait oublier leur ancienne carte aux téléphones.
  recommencer: () => { for (const l of [...liens]) fin(l, 'Le monde du PC recommence du début.'); sauver(); if (souci) return; fs.renameSync(F.monde, path.join(donnees, `ancien-monde-${date()}-${Date.now()}.json`)); reglages.id = crypto.randomBytes(6).toString('hex'); reglages.bloques = {}; garder(); monde = new V.Monde(null, 42); sauver(); },
};
let entree = ''; process.stdin.setEncoding('utf8');
process.stdin.on('data', t => { entree += t; let i; while ((i = entree.indexOf('\n')) >= 0) { const [k, a] = entree.slice(0, i).trim().split('\t'); entree = entree.slice(i + 1); if (Object.hasOwn(ORDRES, k)) try { ORDRES[k](a); etat(); } catch (e) { console.error(k, e); } } });
process.stdin.on('end', () => quitter(0));   // la fenêtre a disparu : on sauvegarde et on s'arrête

function quitter(code) {
  if (arret) return; arret = true; clearInterval(coeur); for (const l of [...liens]) fin(l, code === 75 ? 'Le serveur du PC se met à jour. Reviens dans quelques secondes.' : 'Le serveur du PC est arrêté. Votre monde est gardé dessus.');
  sauver(); if (porte) porte.close(); if (guet) try { guet.close(); } catch { /* déjà fermé */ } setTimeout(() => process.exit(code), 400);
}
for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => quitter(0));
process.on('uncaughtException', e => { console.error('imprévu', e); }); process.stdout.on('error', () => quitter(0));

let avant = horloge(), sauve = Date.now(), seconde = 0;
const coeur = setInterval(() => {
  const h = horloge(), ecart = h - avant, dt = Math.min(.2, ecart / 1000); avant = h; if (ecart > 4000) for (const l of liens) l.vu = l.ne = h;   // le PC sort de veille
  try { if (monde.joueurs.size) monde.tic(dt); else { monde.t += dt; if ((monde.accEco += dt) > 10) { monde.accEco = 0; monde.economie(); } } } catch (e) { console.error('tic', e); }
  if (h - seconde < 1000) return; seconde = h;
  for (const l of [...liens]) if (h - l.vu > MUET || !l.p && h - l.ne > 10000) couper(l);
  if (Date.now() - sauve > 30000) { sauve = Date.now(); sauver(); } if (Date.now() - cherche > 900000) chercher(); if (prete && !monde.joueurs.size) return quitter(75); etat();
}, 1000 / 15);
ecouter(PORT);

}).call(globalThis);
