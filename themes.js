/* Les thèmes du jeu : une ligne = un thème.
   Ajoute, change ou supprime des lignes entre les accents graves (`).
   N'utilise pas d'accent grave dans un thème. Garde au moins 8 thèmes par paquet.
   n : le nom du grand thème, d : la petite phrase affichée en dessous. */
const PACKS={
tranquille:{n:"Tranquille",d:"Pour tous, même en famille",t:`
Qui survivrait le plus longtemps seul en forêt ?
Qui ferait le meilleur prof de maternelle ?
Qui arrive le plus souvent en retard ?
Qui a le plus de vêtements ?
Qui pourrait vivre un mois sans téléphone ?
Qui cuisine le mieux ?
Qui donnerait son dernier morceau de pizza ?
Qui pleure le plus facilement devant un film ?
Qui gagnerait un marathon ?
Qui serait le meilleur voisin ?
Qui a le rire le plus reconnaissable ?
Qui retient le mieux les anniversaires ?
Qui met le plus de temps à répondre aux messages ?
Qui ferait le tour du monde en vélo ?
Qui dort le plus ?
Qui est le plus maladroit ?
Qui range le mieux sa chambre ?
Qui adopterait dix chats ?
Qui aurait le plus de patience avec un enfant ?
Qui se perd le plus, même avec un GPS ?
Qui gagnerait un quiz de culture générale ?
Qui prend le plus de photos ?
Qui a le plus peur des araignées ?
Qui passe le plus de temps sous la douche ?
Qui pourrait écrire un roman ?
Qui conduit le mieux ?
Qui achète le plus de trucs inutiles ?
Qui ferait la meilleure surprise d'anniversaire ?
Qui vieillira le mieux ?
Qui serait le plus à l'aise à la ferme ?
Qui parle le plus fort au téléphone ?
Qui organise le mieux les vacances ?
Qui lit vraiment les conditions générales ?
Qui sera à la retraite en premier ?
Qui est de la meilleure humeur le matin ?
`},
soiree:{n:"Soirée",d:"Fête, danse et lendemains difficiles",t:`
Qui s'endort en premier en soirée ?
Qui finit toujours sur la table à danser ?
Qui choisit la meilleure musique ?
Qui dit « je bois pas ce soir » sans y croire ?
Qui vide le frigo à 4 h du matin ?
Qui perd ses affaires à chaque sortie ?
Qui se fait des amis dans la file des toilettes ?
Qui part sans dire au revoir ?
Qui lance un débat philosophique à 3 h ?
Qui envoie des messages regrettables la nuit ?
Qui a la pire gueule de bois ?
Qui chante le plus fort et le plus faux ?
Qui se fait refouler à l'entrée ?
Qui raccompagne tout le monde ?
Qui raconte dix fois la même histoire ?
Qui triche aux jeux de société ?
Qui est le plus mauvais perdant ?
Qui drague le mieux ?
Qui drague le plus mal ?
Qui propose un after quand tout le monde veut dormir ?
Qui annule à la dernière minute ?
Qui a le meilleur déhanché ?
Qui oublie toujours de rembourser ?
Qui finirait en story sans son accord ?
Qui ferait un discours gênant à un mariage ?
Qui tient le mieux un secret en soirée ?
Qui casse un verre à chaque fois ?
Qui mettrait l'ambiance à un enterrement ?
Qui embrasserait un inconnu sur un pari ?
Qui se déguise même quand ce n'est pas demandé ?
Qui ramène la bouteille la moins chère ?
Qui devient le plus tactile après minuit ?
Qui ferait le meilleur DJ ?
Qui appelle son ex à 2 h du matin ?
Qui aide à ranger le lendemain ?
`},
dossiers:{n:"Dossiers",d:"Petits secrets et gros défauts",t:`
Qui ment le mieux ?
Qui a déjà fouillé un téléphone qui n'était pas le sien ?
Qui a le plus gros ego ?
Qui se remettrait avec son ex ?
Qui stalke le plus sur les réseaux ?
Qui balancerait ses potes à la police ?
Qui est le plus rancunier ?
Qui parle le plus dans le dos des gens ?
Qui ferait le pire coloc ?
Qui se marierait pour l'argent ?
Qui a le pire goût en amour ?
Qui a l'historique de recherche le plus suspect ?
Qui tomberait amoureux en deux jours ?
Qui serait infidèle dans une télé-réalité ?
Qui est le plus radin ?
Qui a les pires excuses ?
Qui ghoste le plus ?
Qui passe le plus de temps devant le miroir ?
Qui est le plus jaloux en couple ?
Qui craquerait en premier dans un interrogatoire ?
Qui a la vie secrète la plus chargée ?
Qui se vante le plus ?
Qui ferait semblant d'aimer un cadeau ?
Qui boude le plus longtemps ?
Qui ne s'excuse jamais ?
Qui finira célibataire avec un perroquet ?
Qui a déjà pleuré au travail ou en cours ?
Qui se prend le plus pour le chef ?
Qui a le plus changé depuis le lycée ?
Qui vendrait un pote pour mille euros ?
Qui a le plus de crushs en même temps ?
Qui a la pire photo de profil ?
Qui donne les pires conseils amoureux ?
Qui dit « j'arrive » sous la douche ?
Qui serait le plus gênant à présenter à ses parents ?
`},
absurde:{n:"Absurde",d:"N'importe quoi assumé",t:`
Qui mourrait en premier dans un film d'horreur ?
Qui dirigerait une secte ?
Qui ferait le meilleur pigeon ?
Qui perdrait un combat contre une oie ?
Qui serait président par accident ?
Qui épouserait un fantôme ?
Qui braquerait une banque avec une banane ?
Qui parlerait à ses plantes en public ?
Qui négocierait avec des extraterrestres ?
Qui serait le méchant du dessin animé ?
Qui mangerait un insecte pour cinq euros ?
Qui survivrait à une invasion de zombies ?
Qui deviendrait célèbre pour une raison honteuse ?
Qui se ferait tatouer un jambon ?
Qui a sûrement été un poisson dans une autre vie ?
Qui vendrait du sable dans le désert ?
Qui se coincerait la tête dans une rambarde ?
Qui gagnerait un concours de grimaces ?
Qui ferait un procès à un distributeur ?
Qui ouvrirait un musée de la chaussette ?
Qui serait le pire super-héros ?
Qui parlerait couramment le dauphin ?
Qui s'évaderait de prison avec une cuillère ?
Qui serait le chouchou du dragon ?
Qui prendrait un escalator en panne pour une épreuve ?
Qui ferait peur à un ours ?
Qui remplacerait le Père Noël au pied levé ?
Qui saluerait un mannequin de vitrine ?
Qui se noierait dans une piscine à balles ?
Qui ferait carrière dans le lancer de tartes ?
Qui serait élu roi des gobelins ?
Qui oublierait son propre mariage ?
Qui lancerait une mode totalement ridicule ?
Qui rirait en plein cambriolage ?
Qui ferait le meilleur fromage humain ?
`},
noir:{n:"Humour noir",d:"Trash, cruel, zéro limite",t:`
Qui baiserait à l'enterrement de sa propre grand-mère ?
Qui snifferait les cendres de papi en croyant que c'est de la coke ?
Qui se branlerait une dernière fois sur son lit de mort ?
Qui crèverait en chiant, le téléphone à la main ?
Qui boufferait un pote avant même d'avoir faim ?
Qui débrancherait sa mère pour toucher l'héritage plus vite ?
Qui pisserait sur la tombe de son ex ?
Qui a déjà souhaité la mort de quelqu'un dans cette pièce ?
Qui découperait un cadavre en écoutant un podcast ?
Qui finira seul, bouffé par ses chats, et sans manquer à personne ?
Qui vendrait les organes d'un pote encore tiède ?
Qui filmerait un accident mortel au lieu d'appeler les secours ?
Qui draguerait la veuve devant le cercueil ?
Qui coucherait avec le croque-mort pour avoir une ristourne ?
Qui ferait le plus de victimes avant de se faire choper ?
Qui profanerait une tombe pour récupérer une montre ?
Qui serait enterré dans un sac poubelle par manque de budget ?
Qui aurait trois personnes à son enterrement, dont le curé ?
Qui claquerait d'une overdose le jour de sa sortie de désintox ?
Qui chierait dans l'urne en la prenant pour un pot de chambre ?
Qui boirait l'eau du bain d'un mort pour cent balles ?
Qui laisserait crever tout le groupe pour une bière fraîche ?
Qui garderait un doigt du mort en souvenir ?
Qui ferait un gosse juste pour avoir un donneur de rein ?
Qui se taperait la Faucheuse pour gagner dix ans ?
Qui roulerait sur un piéton puis râlerait pour le pare-chocs ?
Qui mériterait le plus d'aller cramer en enfer ?
Qui aurait la mort la plus humiliante aux urgences, un objet dans le cul ?
Qui gerberait dans le cercueil ouvert ?
Qui aurait fait le meilleur bourreau, et avec le sourire ?
Qui mettrait un cadavre sur la voie de covoiturage ?
Qui rirait en apprenant la mort de son patron ?
Qui trinquerait à la mort de sa belle-mère ?
Qui revendrait le fauteuil roulant de mamie avant qu'elle soit froide ?
Qui manquerait le moins au groupe s'il crevait demain ?
`},
adulte:{n:"Humour +18",d:"Cru et sans filtre, adultes seulement",t:`
Qui suce le mieux ?
Qui lèche le mieux ?
Qui baise le mieux ?
Qui est le plus mauvais coup ?
Qui jouit le plus vite ?
Qui simule le plus ?
Qui gueule le plus fort en jouissant ?
Qui se masturbe le plus ?
Qui s'est déjà touché en pensant à quelqu'un dans cette pièce ?
Qui a le porno le plus dégueulasse dans son historique ?
Qui a déjà baisé dans des toilettes publiques ?
Qui avale sans discuter ?
Qui adore se faire attacher et claquer le cul ?
Qui serait le plus dominateur au pieu ?
Qui serait le plus soumis au pieu ?
Qui a la plus grosse collection de sextoys ?
Qui tenterait la sodomie dès le premier soir ?
Qui a le plus beau cul ?
Qui a déjà envoyé le plus de nudes ?
Qui finirait dans une partouze sans connaître un seul prénom ?
Qui coucherait avec l'ex d'un pote sans aucun remords ?
Qui a déjà baisé avec le plus de monde ?
Qui se ferait payer pour baiser, et ferait fortune ?
Qui baiserait avec n'importe qui après trois verres ?
Qui a déjà chopé une saloperie en baisant ?
Qui péterait en plein cunni ?
Qui débanderait ou sécherait au pire moment ?
Qui a la touffe la moins entretenue ?
Qui tournerait un porno amateur sans hésiter ?
Qui aimerait mater les autres en train de baiser ?
Qui baiserait dans la chambre d'amis pendant la soirée ?
Qui tromperait son couple pour un seul bon coup ?
Qui tiendrait le moins longtemps sans baiser ?
Qui a le fantasme le plus tordu ?
Qui coucherait avec deux personnes de cette pièce en même temps ?
`},
amour:{n:"Drague et couple",d:"Crushs, rencards et vie à deux",t:`
Qui dit « je t'aime » en premier ?
Qui prépare le meilleur premier rendez-vous ?
Qui a la pire phrase d'accroche ?
Qui choisit déjà les prénoms des enfants au bout d'une semaine ?
Qui met trois jours à répondre pour avoir l'air détaché ?
Qui tombe toujours amoureux de la mauvaise personne ?
Qui ferait la demande en mariage la plus folle ?
Qui pique toute la couette ?
Qui se marierait à Las Vegas ?
Qui oublie l'anniversaire de rencontre ?
Qui montre ses messages à tout le groupe avant de répondre ?
Qui dit « on est juste amis » sans convaincre ?
Qui donnerait le surnom le plus ridicule ?
Qui se vexe pour un « ok » sans emoji ?
Qui ferait fuir quelqu'un en cinq minutes ?
Qui séduit sans s'en rendre compte ?
Qui ne remarque jamais qu'on le drague ?
Qui partage un seul dessert à contrecœur ?
Qui rencontre les parents dès le deuxième rendez-vous ?
Qui est le plus romantique ?
Qui écrit encore des lettres d'amour ?
Qui a le type le plus prévisible ?
Qui regarde la série sans attendre l'autre ?
Qui gagnerait une émission de rencontre ?
Qui inventerait une urgence pour fuir un rencard ?
Qui finirait avec un ami d'enfance ?
Qui se remet le plus vite d'une rupture ?
Qui écoute des chansons tristes pendant six mois ?
Qui parle de son ex au premier rendez-vous ?
Qui ferait le meilleur témoin de mariage ?
Qui vivrait très bien seul toute sa vie ?
Qui se marierait le plus de fois ?
Qui adopte un chien au bout d'un mois de couple ?
Qui serait le plus collant en couple ?
Qui a toujours raison pendant les disputes ?
`},
boulot:{n:"École et boulot",d:"Collègues, profs et réunions",t:`
Qui dort en réunion les yeux ouverts ?
Qui copiait le plus à l'école ?
Qui rendait ses devoirs avec les pires excuses ?
Qui serait le pire patron ?
Qui serait le meilleur patron ?
Qui démissionnerait sur un coup de tête ?
Qui gagnera le plus d'argent ?
Qui vole les stylos du bureau ?
Qui répond à tous en se trompant de destinataire ?
Qui finit le travail des autres ?
Qui était le chouchou des profs ?
Qui a passé le plus de temps chez le directeur ?
Qui met « très bon niveau d'anglais » sans le parler ?
Qui fait semblant d'écrire pendant la réunion ?
Qui prend la plus longue pause café ?
Qui commence tout à la dernière minute ?
Qui serait viré dès le premier jour ?
Qui mange le plat des collègues dans le frigo ?
Qui se plaint le plus de son travail ?
Qui bosserait même en vacances ?
Qui lancerait une entreprise complètement folle ?
Qui oublie de couper son micro en visio ?
Qui bosse en pyjama ?
Qui ferait un prof terrifiant ?
Qui aurait le plus de retenues aujourd'hui ?
Qui organiserait une grève pour du meilleur café ?
Qui mentirait le mieux sur son CV ?
Qui impressionne toujours aux entretiens ?
Qui met dix alarmes et arrive quand même en retard ?
Qui connaît tous les potins du bureau ?
Qui deviendrait chef par hasard ?
Qui range son bureau une fois par an ?
Qui dit « on en reparle » et n'en reparle jamais ?
Qui réviserait le matin de l'examen ?
Qui changera le plus souvent de métier ?
`},
vacances:{n:"Vacances entre potes",d:"Route, plage et valises perdues",t:`
Qui fait sa valise dix minutes avant le départ ?
Qui prend trois valises pour un week-end ?
Qui rate son avion ?
Qui prend un coup de soleil dès le premier jour ?
Qui veut tout visiter en une journée ?
Qui ne quitte pas sa serviette de plage ?
Qui se fait arnaquer par le premier vendeur ?
Qui choisit la musique pendant tout le trajet ?
Qui demande « on arrive quand ? » en premier ?
Qui a besoin d'une pause pipi toutes les demi-heures ?
Qui oublie son passeport ?
Qui parle la langue du pays après deux verres ?
Qui ronfle le plus dans la tente ?
Qui monterait la tente à l'envers ?
Qui se lève à six heures en vacances ?
Qui prend la meilleure chambre sans demander ?
Qui ne participe jamais aux courses ?
Qui tient les comptes au centime près ?
Qui nourrirait un animal sauvage ?
Qui se ferait voler son goûter par un singe ?
Qui serait malade à cause d'un fruit de mer ?
Qui tomberait du bateau ?
Qui ferait du stop sans hésiter ?
Qui resterait vivre sur place ?
Qui gagnerait le karaoké du camping ?
Qui se plaint du lit dès la première nuit ?
Qui mange la même chose qu'à la maison ?
Qui ramène les souvenirs les plus moches ?
Qui publie cent photos par jour ?
Qui aurait un amour de vacances en deux jours ?
Qui se perdrait dans l'ownerl ?
Qui sauterait du plus haut rocher ?
Qui refuse d'entrer dans l'eau froide ?
Qui organise un planning minute par minute ?
Qui aurait déjà besoin de vacances en rentrant ?
`},
apocalypse:{n:"Fin du monde",d:"Zombies, bunker et système D",t:`
Qui prendrait la tête des survivants ?
Qui se ferait mordre en cachant la morsure ?
Qui gaspillerait la dernière goutte d'eau ?
Qui a déjà un plan en cas d'apocalypse ?
Qui ouvrirait la porte du bunker par curiosité ?
Qui mangerait toutes les conserves la première nuit ?
Qui échangerait un pote contre un paquet de chips ?
Qui trouverait l'amour en pleine fin du monde ?
Qui trahirait le groupe pour sauver sa peau ?
Qui se sacrifierait pour les autres ?
Qui apprivoiserait un zombie ?
Qui réparerait une voiture avec un trombone ?
Qui chercherait du réseau avant de chercher à manger ?
Qui crierait en pleine partie de cache-cache avec un monstre ?
Qui survivrait par pure chance ?
Qui deviendrait un tyran au bout de trois jours ?
Qui ferait pousser des légumes dans une baignoire ?
Qui dormirait pendant l'impact de la météorite ?
Qui prendrait son fer à lisser dans le sac de survie ?
Qui serait choisi pour repeupler la planète ?
Qui serait le dernier à croire à la catastrophe ?
Qui aurait tout prédit depuis des années ?
Qui serait le meilleur cuisinier de rats grillés ?
Qui ferait alliance avec les robots ?
Qui partirait en fusée sans prévenir personne ?
Qui tomberait en panne d'essence devant les zombies ?
Qui tiendrait le journal de bord du bunker ?
Qui rendrait le bunker invivable en deux jours ?
Qui ferait la meilleure armure en carton ?
Qui partirait seul et reviendrait au bout d'une heure ?
Qui se battrait à la poêle à frire ?
Qui perdrait la carte ?
Qui demanderait la permission avant de piller un magasin ?
Qui trouverait la fin du monde plutôt reposante ?
Qui raconterait tout ça à ses petits-enfants en exagérant ?
`}};
