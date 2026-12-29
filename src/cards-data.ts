// What the Meet the Cards pages say. "look" describes the picture itself; "tale" is history, and always names its sources.
import { FONTI, NOTE, STORIE, TESTI, VOCI } from './cards-it';
import { tr } from './lang';
export type Src = 'met' | 'wikiTarot' | 'wikiTrionfi' | 'wikiReading' | 'wikiMarseille' | 'wikiPopess' | 'wikiTower' | 'wikiHanged' | 'heritage' | 'forum' | 'artuk' | 'history' | 'ipcs' | 'wopc' | 'stencil' | 'artisan' | 'sbiro' | 'sbiroPinch' | 'pagat' | 'commons' | 'gallica';
const SOURCES_EN: Record<Src, [string, string]> = {
  met: ['The Met: Before Fortune-Telling', 'https://www.metmuseum.org/en/perspectives/tarot-2'],
  wikiTarot: ['Wikipedia: Tarot', 'https://en.wikipedia.org/wiki/Tarot'],
  wikiTrionfi: ['Wikipedia: Trionfi', 'https://en.wikipedia.org/wiki/Trionfi_(cards)'],
  wikiReading: ['Wikipedia: Tarot card reading', 'https://en.wikipedia.org/wiki/Tarot_card_reading'],
  wikiMarseille: ['Wikipedia: Tarot of Marseilles', 'https://en.wikipedia.org/wiki/Tarot_of_Marseilles'],
  wikiPopess: ['Wikipedia: The High Priestess', 'https://en.wikipedia.org/wiki/The_High_Priestess'],
  wikiTower: ['Wikipedia: The Tower', 'https://en.wikipedia.org/wiki/The_Tower_(tarot_card)'],
  wikiHanged: ['Wikipedia: The Hanged Man', 'https://en.wikipedia.org/wiki/The_Hanged_Man_(tarot_card)'],
  heritage: ['Tarot Heritage: Strength', 'https://tarot-heritage.com/from-trionfi-to-majorarcana/la-forza-la-force-strength/'],
  forum: ['Tarot History Forum, on Michael Dummett', 'https://forum.tarothistory.com/viewtopic.php?p=15367'],
  artuk: ['Art UK: Demystifying tarot art', 'https://artuk.org/discover/stories/art-matters-podcast-demystifying-tarot-art'],
  history: ['History.com: Tarot cards in the Renaissance', 'https://www.history.com/articles/tarot-cards-renaissance'],
  ipcs: ['International Playing-Card Society: Early Piedmontese Tarot', 'https://i-p-c-s.org/pattern/ps-30.html'],
  wopc: ['World of Playing Cards: Solesio tarot', 'https://wopc.co.uk/italy/solesio-vf'],
  stencil: ['World of Playing Cards: stencilling', 'https://wopc.co.uk/playing-cards/stencilling'],
  artisan: ['Artisan Tarot: Who is F. F. Solesio?', 'https://artisantarot.com/blog/who-is-f-f-solesio'],
  sbiro: ['sbiro.eu: Ligurian card games', 'https://sbiro-eu.pages.dev/eng.html'],
  sbiroPinch: ['sbiro.eu: Tarocchi a pizzico', 'https://sbiro-eu.pages.dev/eng/pinch-ligurian-tarot'],
  pagat: ['Pagat: Minchiate', 'https://www.pagat.com/tarot/minchiate.html'],
  commons: ['Wikimedia Commons: this pack', 'https://commons.wikimedia.org/wiki/Category:Piedmontese_tarot_deck_-_Solesio_-_1865'],
  gallica: ['Gallica, French national library: this pack', 'https://gallica.bnf.fr/ark:/12148/btv1b10513772t'],
};
/** Words in {braces} anywhere in the text open one of these. */
const TERMS_EN: Record<string, string> = {
  tarocchi: 'The Italian name for tarot, both the cards and the games played with them. The oldest name was trionfi, or triumphs.',
  trionfi: 'Triumphs, the old Italian name for the trumps. The English word “trump” comes from it. In this game, trionfi is also the combination of ten or more trumps.',
  trump: 'One of 21 picture cards that beat every suit. In Italian they were called trionfi, or triumphs.',
  gatti: 'The Matto, the 1 and the 21 in one hand, worth 10 points. The word means “cats” in Italian.',
  family: 'All four court cards of one suit in one hand, worth 10 points. In Italian, famiglia.',
  'court cards': 'The jack, knight, queen and king of a suit. Ordinary Italian packs have three of these. Tarot packs have four.',
  'Bagatto ultimo': 'Playing the 1 to the very last trick. Whoever wins that trick scores 20 points.',
  stencil: 'A sheet with holes cut in it. Color was brushed through the holes, with one stencil for each color. It rarely lined up perfectly, and that is why the colors here stray over the lines.',
  woodblock: 'A block of wood carved so that the lines stand up. Inked and pressed on paper, it prints the drawing.',
  'Piedmontese pattern': 'The style of tarot picture used in Piedmont, next door to Liguria. It grew out of the Tarot de Marseille.',
  'Tarot de Marseille': 'The best-known traditional style of tarot picture, common in France from the 1600s. Its roots are in northern Italy.',
  minchiate: 'A larger tarot game from Florence, with 97 cards. In Genoa it was called ganellini.',
};
export interface Info { it: string; say: string; look: string; tale?: string; src?: Src[] }
const T = (it: string, say: string, look: string, tale?: string, ...src: Src[]): Info => ({ it, say, look, tale, src });

const INFO_EN: Record<string, Info> = {
  t0: T('Il Matto', 'eel MAHT-toh', 'A traveler strides along with his bundle on a stick over his shoulder. A striped animal, much like a cat, claws at his leg. He doesn’t seem to notice.', 'Most Piedmontese packs swapped the animal for a butterfly. This one kept its claws. The Matto has no number, because he stands outside the order of the {trump}s.', 'wikiMarseille'),
  t1: T('Il Bagatto', 'eel bah-GAHT-toh', 'A man in a wide hat stands at a table covered with odds and ends: a knife, some rings, a small cup, an inkwell with its quill. He holds up a short wand.', 'In early lists he is a mountebank, a street performer. Some Piedmontese card makers called him il Ciabattino, the cobbler, perhaps because of all those tools. The hand pinching the wand is the icon of this app, since pizzico means a pinch.', 'met', 'ipcs'),
  t2: T('La Papessa', 'lah pah-PESS-sah', 'A woman in a papal crown sits before a curtain, with an open book in her lap.', 'A female pope has always caused talk. She is often linked with the legend of Pope Joan. For the oldest painted version, scholars have suggested Sister Manfreda, a relative of the Visconti family of Milan whose followers chose her as pope. She was burned in 1300. In some later packs, card makers replaced her with Juno or a Spanish captain.', 'wikiPopess', 'wikiMarseille'),
  t3: T('L’Imperatrice', 'leem-peh-rah-TREE-cheh', 'The Empress faces you, crowned, one hand on a big golden shield. Behind her shoulder is a scepter topped with a globe and cross.', 'She and the Emperor come low in the order of {trump}s. In the Visconti-Sforza pack of about 1450 she ranks second from the bottom.', 'met'),
  t4: T('L’Imperatore', 'leem-peh-rah-TOH-reh', 'The Emperor sits in profile, holding his scepter upright. Look at the side of his seat for a rather scruffy eagle, the imperial bird.', 'Look at his number: IIII, not IV. The numerals on these cards simply add up, so 9 is VIIII and 14 is XIIII.', 'commons'),
  t5: T('Il Papa', 'eel PAH-pah', 'The Pope raises a hand in blessing over two small kneeling figures, seen from behind.', 'Not everyone was happy to see a pope on a playing card. One maker in Liège, in 1693, put Bacchus, the god of wine, in his place. Other packs used Jupiter.', 'wikiMarseille'),
  t6: T('Gli Amanti', 'lyee ah-MAHN-tee', 'A young man stands between two women, each reaching toward him. Above them, Cupid flies out of a cloud with his bow drawn.', 'The old Italian name was simply l’Amore, Love.', 'wikiMarseille'),
  t7: T('La Carossa', 'lah kah-ROSS-sah', 'A crowned driver rides toward you under a canopy, pulled by two horses. The big wheels stand high on either side.', 'High wheels are a mark of the {Piedmontese pattern}, and so is the name Carossa. Elsewhere in Italy the card is il Carro.', 'ipcs'),
  t8: T('La Giustizia', 'lah joo-STEE-tsyah', 'Justice sits with a sword in one hand and scales in the other. The back of her throne spreads out behind her like a pair of wings.', 'That wing-shaped throne is typical of Piedmontese packs. In some, she has real wings. The card spells her name GIUSTISIA.', 'ipcs'),
  t9: T('L’Eremita', 'leh-reh-MEE-tah', 'An old man in a heavy blue cloak lifts a lantern. Its light falls in yellow rays over his shoulder.', 'The first players knew him by other names: il Vecchio, the old man; il Gobbo, the hunchback; or il Tempo, Time.', 'wikiMarseille', 'met'),
  t10: T('Ruota di Fortuna', 'RWOH-tah dee for-TOO-nah', 'A wheel stands in a frame by the water. A winged creature sits crowned on top. One figure is climbing up, and another is falling off head first.', 'The turning wheel was a favorite picture of luck in the Middle Ages, and it was in the pack from early on. It appears in the Visconti-Sforza cards of about 1450.', 'met'),
  t11: T('La Forza', 'lah FOR-tsah', 'A figure in a sweeping hat bends over a shaggy lion and takes hold of its head.', 'She began as Fortitude, one of the virtues, and was called la Fortezza. The oldest cards show her either with a lion, like this, or with a broken pillar.', 'heritage', 'wikiMarseille'),
  t12: T('L’Appeso', 'lahp-PEH-zoh', 'A man hangs by one foot between two trees with their branches cut off. His face is quite calm.', 'The first players called him il Traditore, the traitor. Italian cities shamed traitors and swindlers with public paintings of them hanging upside down. Those were called pitture infamanti, paintings of disgrace.', 'met', 'wikiHanged', 'wikiMarseille'),
  t13: T('(no name)', '', 'A skeleton works through a field with a scythe. Faces and a foot lie among the grass, with new plants growing between them.', 'This is the only {trump} without a name, and that isn’t a mistake. Card makers generally left number 13 blank. Everyone knew who he was.', 'wikiMarseille'),
  t14: T('La Temperanza', 'lah tem-peh-RAHN-tsah', 'A winged woman pours from one jug into another without spilling a drop.', 'Temperance is another of the virtues in the pack, along with Justice and Strength. Her N is carved backward, an easy slip when you have to cut letters in mirror image.', 'met'),
  t15: T('Il Diavolo', 'eel DYAH-voh-loh', 'A winged devil holds a pitchfork, with a second face on his belly. Two little devils stand below, tied by the neck to his block.', 'The face on the belly is one of the surest signs of the {Piedmontese pattern}. The famous painted cards made for the dukes of Milan have no Devil at all, so nobody knows whether it was lost or never there.', 'ipcs', 'artuk'),
  t16: T('La Torre', 'lah TOR-reh', 'Fire strikes a tower and knocks off its top, shaped like a crown. One man falls head first. Another is already on the ground.', 'No card had more names: la Saetta, lightning; il Fuoco, fire; l’Inferno, hell; and la Casa del Diavolo, the Devil’s house. Like the Devil, it is missing from the famous Visconti-Sforza cards of about 1450.', 'wikiMarseille', 'wikiTower', 'artuk'),
  t17: T('Le Stelle', 'leh STEL-leh', 'A woman kneels by a stream and empties two jugs. Over her are nine stars, one of them large and golden. A bird watches from a tree.', 'Most packs name this card for a single star. This one says le Stelle, the stars. In the restoration, the V in XVII was borrowed from the Chariot, because the original had worn away.', 'commons'),
  t18: T('La Luna', 'lah LOO-nah', 'Two dogs lift their heads to a moon with a face, between two towers. In the pool below, something with claws is creeping up.', 'The creature is a crayfish. With the Star and the Sun, the Moon is one of three lights near the top of the pack, each brighter than the last.', 'met'),
  t19: T('Il Sole', 'eel SOH-leh', 'A great sun with a human face shines on two children in front of a wall.', 'The Sun was already near the top of the order in the 1450s, just under the angels and the World.', 'met'),
  t20: T('Il Giudizio', 'eel joo-DEE-tsyoh', 'An angel leans out of the clouds and blows a long trumpet with a banner. Below, three people rise from a tomb.', 'The old name was l’Angelo, the angel. In Bologna and Florence the angel was the highest card of all. Piedmont and Liguria kept that habit even after they took up packs that number the World higher, and so 20 still beats 21. The modern Genoese pack gives the card a motto as a reminder: superiorem non recognoscens, “recognizing no one above.”', 'wikiTarot', 'sbiroPinch', 'forum'),
  t21: T('Il Mondo', 'eel MOHN-doh', 'A dancer with a flying sash steps through a wreath. In the corners are an angel, an eagle, a lion and a bull.', 'Those four are the traditional signs of the evangelists Matthew, John, Mark and Luke. In Milan the World was the highest {trump}. Here it bows to one card, the 20.', 'met', 'forum'),

  d1: T('Asso di danari', 'AHSS-soh dee dah-NAH-ree', 'One great coin, as intricate as a rose window, between curling flowers. SOLESIO is printed above it and GENOVA below.', 'The maker signed all four aces with his name and his city.', 'wopc'),
  d2: T('Due di danari', 'DOO-eh dee dah-NAH-ree', 'Two big coins with red centers and a ring of red points. They are quite unlike the coins on the other cards.'),
  d3: T('Tre di danari', 'treh dee dah-NAH-ree', 'Three coins held in a climbing vine, with something like a little crown at the top.'),
  d4: T('Quattro di danari', 'KWAHT-troh dee dah-NAH-ree', 'Four coins around a framed picture of a red tulip.'),
  d5: T('Cinque di danari', 'CHEEN-kweh dee dah-NAH-ree', 'Five coins in a tangle of blue leaves, one of them right in the middle.'),
  d6: T('Sei di danari', 'say dee dah-NAH-ree', 'Six coins in three pairs, with red flowers fanning out between them.'),
  d7: T('Sette di danari', 'SET-teh dee dah-NAH-ree', 'Seven coins: four at the top, three at the bottom. The odd one out is low in the middle.'),
  d8: T('Otto di danari', 'OT-toh dee dah-NAH-ree', 'Eight coins in two straight columns, with two stems winding around each other between them.'),
  d9: T('Nove di danari', 'NOH-veh dee dah-NAH-ree', 'Eight coins down the sides and one in the middle, in a diamond of fine lines.'),
  d10: T('Dieci di danari', 'DYEH-chee dee dah-NAH-ree', 'Ten coins around a small red diamond. Some are printed dark and some very pale, as if the block had been running out of ink.'),
  d11: T('Fante di danari', 'FAHN-teh dee dah-NAH-ree', 'A young man in green stockings holds up his coin to look at it. The maker’s name, SOLESI, runs down the edge of his jacket.', 'In Piedmontese packs he wears a jacket instead of the older tunic. The jacks are the only {court cards} with no name printed below.', 'ipcs'),
  d12: T('Cavaliere di danari', 'kah-vah-LYEH-reh dee dah-NAH-ree', 'He rides to the right on a gray horse, with his coin floating in the sky ahead. SOLESI is written on the edge of his coat.'),
  d13: T('Regina di danari', 'reh-JEE-nah dee dah-NAH-ree', 'She sits in profile and studies her coin. Little stars stand out from her crown, and her scepter ends in an arrowhead.'),
  d14: T('Re di danari', 'reh dee dah-NAH-ree', 'The king lounges with his legs crossed. He has two coins, one in his hand and one in the air. A crown is perched on the brim of his hat.'),

  c1: T('Asso di coppe', 'AHSS-soh dee KOP-peh', 'Less a cup than a castle, with seven spires on a fancy stand. SOLESIO is printed on one side and GENOVA on the other.', 'The maker signed all four aces with his name and his city.', 'wopc'),
  c2: T('Due di coppe', 'DOO-eh dee KOP-peh', 'Two cups beside a red stem, with two fish-headed creatures curling away at the top. The banner reads F. F. SOLESIO, GENOVA.', 'This is the maker’s main signature. What the letters F. F. stand for is still argued over. It may be the Faustino Solesio factory, or the Solesio brothers’ factory.', 'artisan', 'wopc'),
  c3: T('Tre di coppe', 'treh dee KOP-peh', 'One cup above and two below, joined by a spreading plant.'),
  c4: T('Quattro di coppe', 'KWAHT-troh dee KOP-peh', 'Four large cups with a tall flower growing straight up between them.'),
  c5: T('Cinque di coppe', 'CHEEN-kweh dee KOP-peh', 'Four cups in the corners and one in the middle, with sprays of blue flowers.'),
  c6: T('Sei di coppe', 'say dee KOP-peh', 'Six cups in two columns on either side of a red stem with thorns.'),
  c7: T('Sette di coppe', 'SET-teh dee KOP-peh', 'Six cups down the sides, and a seventh in a frame of leaves.'),
  c8: T('Otto di coppe', 'OT-toh dee KOP-peh', 'Eight cups and nothing else. No flowers at all, which makes it one of the plainest cards here.'),
  c9: T('Nove di coppe', 'NOH-veh dee KOP-peh', 'Three neat rows of three, with leaves growing from the bottom.'),
  c10: T('Dieci di coppe', 'DYEH-chee dee KOP-peh', 'Four small cups down each side and two between them.'),
  c11: T('Fante di coppe', 'FAHN-teh dee KOP-peh', 'He walks along carrying his cup under a long veil, and holds the lid in his other hand.'),
  c12: T('Cavaliere di coppe', 'kah-vah-LYEH-reh dee KOP-peh', 'He rides to the left and carries his cup out in front on the palm of his hand. His horse has its eyes on it too.'),
  c13: T('Regina di coppe', 'reh-JEE-nah dee KOP-peh', 'She sits beside a curtain with a tall covered cup and a short scepter. Look at her belt: it says SOLESI.', 'Seven of the {court cards} in this pack carry the maker’s name somewhere in the picture.', 'commons'),
  c14: T('Re di coppe', 'reh dee KOP-peh', 'A bearded king with his crown on a wide hat sits with an enormous cup at his side. The band around the cup says SOLESI.'),

  s1: T('Asso di spade', 'AHSS-soh dee SPAH-deh', 'A hand comes out of a frilled cloud, holding a red sword that passes through a crown. A branch hangs on each side.', 'The maker signed all four aces with his name and his city.', 'wopc'),
  s2: T('Due di spade', 'DOO-eh dee SPAH-deh', 'Two curved blades make an oval around a flower with four blue leaves.'),
  s3: T('Tre di spade', 'treh dee SPAH-deh', 'Two curved blades with one straight sword between them.'),
  s4: T('Quattro di spade', 'KWAHT-troh dee SPAH-deh', 'Four curved blades around a red flower, hanging head down.'),
  s5: T('Cinque di spade', 'CHEEN-kweh dee SPAH-deh', 'Four curved blades and a straight sword, whose point reaches past the crossing at the top.'),
  s6: T('Sei di spade', 'say dee SPAH-deh', 'Six curved blades woven together, with a small red flower inside.'),
  s7: T('Sette di spade', 'SET-teh dee SPAH-deh', 'Six curved blades and one straight sword, pointing down this time.'),
  s8: T('Otto di spade', 'OT-toh dee SPAH-deh', 'Eight curved blades around a small red flower like a daisy.'),
  s9: T('Nove di spade', 'NOH-veh dee SPAH-deh', 'Eight curved blades and one straight sword pointing down, its red grip in a white guard.'),
  s10: T('Dieci di spade', 'DYEH-chee dee SPAH-deh', 'Eight curved blades and two straight swords, which cross near the bottom.', 'The tens of swords and batons break the pattern. They have two of the straight kind, not one.', 'wikiMarseille'),
  s11: T('Fante di spade', 'FAHN-teh dee SPAH-deh', 'He rests his sword on his shoulder and leans on a stick. SOLESI is written down the length of the stick.'),
  s12: T('Cavaliere di spade', 'kah-vah-LYEH-reh dee SPAH-deh', 'A knight in armor charges to the left on a horse dressed for war. The hem of his coat says SOLESI.'),
  s13: T('Regina di spade', 'reh-JEE-nah dee SPAH-deh', 'She holds her sword bolt upright and wears a cloak lined with ermine, the white fur with black tails.'),
  s14: T('Re di spade', 'reh dee SPAH-deh', 'A king in armor under a huge hat. He holds up his sword in one hand, and in the other what may be its scabbard.'),

  b1: T('Asso di bastoni', 'AHSS-soh dee bah-STOH-nee', 'A hand grips a rough green club, freshly cut, with the stumps of two branches.', 'The maker signed all four aces with his name and his city. On this one the name is almost lost under a smear of ink.', 'wopc'),
  b2: T('Due di bastoni', 'DOO-eh dee bah-STOH-nee', 'Two thin batons cross in the middle, with a red rose above and another below.'),
  b3: T('Tre di bastoni', 'treh dee bah-STOH-nee', 'Two crossed batons with a third straight up the middle. Feathery leaves fan out on both sides.'),
  b4: T('Quattro di bastoni', 'KWAHT-troh dee bah-STOH-nee', 'Four batons in two crossed pairs, with a red rose at each end.'),
  b5: T('Cinque di bastoni', 'CHEEN-kweh dee bah-STOH-nee', 'Four crossed batons and one upright. There are no flowers.'),
  b6: T('Sei di bastoni', 'say dee bah-STOH-nee', 'Six crossed batons, with a rose at each end and curly red leaves at the sides.'),
  b7: T('Sette di bastoni', 'SET-teh dee bah-STOH-nee', 'Six crossed batons and one upright, with a green patch where they cross.'),
  b8: T('Otto di bastoni', 'OT-toh dee bah-STOH-nee', 'Eight crossed batons, with a yellow flower above and a red one below.'),
  b9: T('Nove di bastoni', 'NOH-veh dee bah-STOH-nee', 'Eight crossed batons with a thin one standing upright between them.'),
  b10: T('Dieci di bastoni', 'DYEH-chee dee bah-STOH-nee', 'Eight crossed batons and two upright, side by side. It is the fullest card in the suit.', 'The tens of swords and batons break the pattern. They have two of the straight kind, not one.', 'wikiMarseille'),
  b11: T('Fante di bastoni', 'FAHN-teh dee bah-STOH-nee', 'He stands in profile with both hands on a green club nearly as tall as he is.'),
  b12: T('Cavaliere di bastoni', 'kah-vah-LYEH-reh dee bah-STOH-nee', 'He sits on a gray horse in a wide hat and holds up a knobbly branch. His cloak trails to the ground.'),
  b13: T('Regina di bastoni', 'reh-JEE-nah dee bah-STOH-nee', 'She rests a heavy blue club on her shoulder. Both the Ns in her title are carved backward.'),
  b14: T('Re di bastoni', 'reh dee bah-STOH-nee', 'A young-looking king sits with a long club between his knees. SOLESI is on his belt.'),
};
/** Where the maker's name is hidden, apart from the aces and the 2 of cups. */
export const HIDDEN = ['d11', 'd12', 'c13', 'c14', 's11', 's12', 'b14'];
const NOTES_EN = [
  'Coins and cups have no numbers printed on them, so you count the pictures. The tab in the corner is there to help.',
  'Coins and cups have no numbers printed on them, so you count the pictures. The tab in the corner is there to help.',
  'Curved blades make the oval. Even numbers have only curved blades, and odd numbers add a straight sword. There is a Roman numeral at each side. The curves may go back to the scimitars on the playing cards of Mamluk Egypt.',
  'Crossed batons make a lattice. Odd numbers add one standing upright. There is a Roman numeral at each side. On the playing cards of Mamluk Egypt, batons were polo sticks.',
];
export interface Story { id: string; name: string; about: string; parts: ({ p: string } | { show: string[]; note?: string } | { compare: string } | { hunt: true })[]; src: Src[] }
const STORIES_EN: Story[] = [
  { id: 'began', name: 'How tarot began', about: 'A card game, long before fortune-telling', src: ['met', 'history', 'wikiTrionfi', 'wikiReading', 'wikiTarot'], parts: [
    { p: 'Tarot was invented to play with. In northern Italy, in the first half of the 1400s, someone took an ordinary pack of four suits and added a set of picture cards that could beat all the rest. They were called {trionfi}, triumphs, and gave us the word “trump.”' },
    { p: 'The oldest mention we know of is from September 1440. Giusto Giusti, a legal official, wrote down that he had given a special pack made in Florence to Sigismondo Malatesta, the lord of Rimini.' }, { show: ['t4', 't10', 't21'], note: 'Emperor, Wheel and World: pictures people of the time knew well' },
    { p: 'The pictures weren’t secret codes. They showed things people already knew: emperors and popes, virtues, love, luck, death, the stars and the Last Judgment. Nobody has a proven explanation for why these ones were chosen, or in this order.' },
    { p: 'By the early 1500s the name had changed to {tarocchi}. Where that word comes from is still unknown.' },
    { p: 'And the fortune-telling? It came more than three hundred years later. In 1781 a French clergyman, Court de Gébelin, claimed that tarot held the wisdom of ancient Egypt. There was no evidence for it, but the idea caught on.' } ] },
  { id: 'liguria', name: 'Tarot in Liguria', about: 'Nearly lost, and written down in time', src: ['sbiro', 'sbiroPinch', 'pagat', 'wikiTarot'], parts: [
    { p: 'For centuries tarot was one of the most popular games in Liguria. Genoa also played {minchiate}, the larger Florentine game with 97 cards. The Solesio factory was still making those cards around 1930.' }, { show: ['t20', 't21'], note: 'The Ligurian order: 20 above 21' },
    { p: 'Ligurian players have a habit of their own, shared with neighboring Piedmont: the 20 beats the 21. In Bologna and Florence, the angel on the 20 was always the highest card.' },
    { p: 'Then the players grew fewer, and the rules almost disappeared. A group of enthusiasts tracked down some of the last people who knew them and wrote down what they said. Romano Romani and Patrizia Cuneo of Genoa were among those who shared the rules of tarocchi a pizzico.' },
    { p: 'Their work is on the website sbiro.eu, and this app is built on it. Every time you play, you help keep the game going.' } ] },
  { id: 'pack', name: 'This pack', about: 'F. F. Solesio, Genoa, about 1865', src: ['gallica', 'commons', 'wopc', 'artisan', 'ipcs', 'stencil', 'wikiMarseille'], parts: [
    { p: 'The Solesio family made playing cards from the early 1600s until the 1980s, with branches in Italy and Spain. The French national library, which owns this pack, dates it to 1865.' }, { show: ['c2'], note: 'The maker’s signature, on the 2 of cups' },
    { p: 'The outlines were printed in blue ink. The other colors were brushed on through {stencil}s, one for each color. If you see red or yellow straying over a line, that is a stencil that slipped.' },
    { p: 'The pictures follow the {Piedmontese pattern}, which grew out of the {Tarot de Marseille}. Its signs include the face on the Devil’s belly, the high wheels of the Chariot and the wing-shaped throne of Justice.' }, { show: ['t15', 't7', 't8'] },
    { p: 'The maker had some fun, too. The name SOLESI is hidden on seven of the {court cards}: on belts, a cup, a jacket, even a walking stick. Can you find it? Tap a card to look closer.' }, { hunt: true } ] },
  { id: 'restored', name: 'The restoration', about: 'What we cleaned, and what we left alone', src: ['commons', 'gallica'], parts: [
    { p: 'After more than 150 years the paper had yellowed and the ink had faded. For this app, the cards were restored from the library’s scans, by computer.' }, { compare: 't17' },
    { p: 'The paper was evened out, most of the age spots were removed, and the colors were deepened. Where printed lines had broken into dots, the surviving ink was joined up again. The pictures were not redrawn.' },
    { p: 'The lettering needed more help. On 14 cards some letters were too worn to save, so they were replaced with the same letter from another card in this pack. On the king of coins and a few others, the old smudges were left as they are.' }, { compare: 't14' },
    { p: 'You can see the original of any card. Open its page and tap Original.' } ] },
];

const HOME: Partial<Record<Src, string>> = { sbiro: 'https://sbiro-eu.pages.dev/ita.html', sbiroPinch: 'https://sbiro-eu.pages.dev/ita/tarocchi-a-pizzico.html' };
export interface Texts { sources: Record<Src, [string, string]>; terms: Record<string, string>; info: Record<string, Info>; notes: string[]; stories: Story[] }
export const ENGLISH: Texts = { sources: SOURCES_EN, terms: TERMS_EN, info: INFO_EN, notes: NOTES_EN, stories: STORIES_EN };
export const ITALIAN: Texts = {
  sources: Object.fromEntries(Object.entries(SOURCES_EN).map(([k, [, u]]) => [k, [FONTI[k]!, HOME[k as Src] ?? u]])) as Record<Src, [string, string]>, terms: VOCI, notes: NOTE,
  info: Object.fromEntries(Object.entries(INFO_EN).map(([k, i]) => [k, { ...i, look: TESTI[k]![0], tale: TESTI[k]![1] }])),
  stories: STORIES_EN.map(t => { const w = STORIE[t.id]!, text = w.text.slice(); return { ...t, name: w.name, about: w.about, parts: t.parts.map(p => ('p' in p ? { p: text.shift()! } : 'show' in p && p.note ? { ...p, note: text.shift()! } : p)) }; }),
};
export const { sources: SOURCES, terms: TERMS, info: INFO, notes: SUIT_NOTES, stories: STORIES } = tr(ENGLISH, ITALIAN);
