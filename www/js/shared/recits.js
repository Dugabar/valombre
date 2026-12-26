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
