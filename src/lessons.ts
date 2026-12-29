// The seven lessons, as plain data. tests/lessons.test.ts checks every trick in them against the real rules.
import { tr } from './lang';
import { LEZIONI } from './lessons-it';
export interface Step {
  big: string; text: string;
  /** Cards laid out to look at, with an optional caption. */ show?: string[]; note?: string;
  /** The computer's card on the table. */ led?: string;
  /** Cards to choose from, and which are right. `all`: every right card has to be found. */
  ask?: { hand: string[]; right: string[]; all?: boolean; yes: string; no: Record<string, string>; /** the rule being practised, for the tests */ rule?: 'legal' | 'wins' };
}
export interface Lesson { id: string; name: string; about: string; steps: Step[] }

const ENGLISH: Lesson[] = [
  { id: 'pack', name: 'Meet the pack', about: 'Suits, trumps and the Matto', steps: [
    { big: 'Tarot is a card game', text: 'People were playing it in northern Italy in the 1400s, long before anyone told fortunes with it. These cards were printed in Genoa in 1865.', show: ['t19', 'c13', 'd2'] },
    { big: 'Four suits', text: 'Coins, cups, swords and batons. Each has 14 cards.', show: ['d1', 'c1', 's1', 'b1'], note: 'The four aces' },
    { big: 'Four court cards', text: 'At the top of each suit come the king, queen, knight and jack. Below them the numbers run from 10 down to the ace, which is the lowest.', show: ['c11', 'c12', 'c13', 'c14'], note: 'Jack, knight, queen and king of cups' },
    { big: 'Which is the highest?', text: 'All four of these are cups. Tap the highest.', ask: { hand: ['c10', 'c1', 'c12', 'c11'], right: ['c12'], yes: 'The knight beats the jack, the 10 and the ace.', no: { c10: 'The 10 is the highest number, but the court cards are above it.', c1: 'The ace is the lowest card here.', c11: 'Close. The knight ranks above the jack.' } } },
    { big: 'And 21 trumps', text: 'Trumps are a fifth group that beats every suit. They go from 1 to 21, in Roman numerals. The old printers wrote 9 as VIIII and 14 as XIIII.', show: ['t1', 't9', 't14', 't21'] },
    { big: 'Find the trump', text: 'One of these isn’t in any suit.', ask: { hand: ['b14', 's13', 't8', 'd10'], right: ['t8'], yes: 'Justice, number 8. A name and a numeral together mean a trump.', no: { b14: 'That is the king of batons.', s13: 'That is the queen of swords.', d10: 'That is the 10 of coins.' } } },
    { big: 'And one Matto', text: 'The Matto, or Fool, is neither a suit card nor a trump. It has rules of its own, which come in lesson 6. That makes 78 cards.', show: ['t0'] },
  ] },
  { id: 'trick', name: 'Winning a trick', about: 'Follow suit, or trump', steps: [
    { big: 'One card each', text: 'A trick is one card from each of you. If you have the suit that was led, you must follow it. The higher card of that suit wins.' },
    { big: 'Win this trick', text: 'The computer leads the 8 of coins. You have coins, so you must play one.', led: 'd8', ask: { hand: ['d3', 'd12', 'c14', 't5'], right: ['d12'], rule: 'wins', yes: 'The knight beats the 8. The trick is yours, and you lead next.', no: { d3: 'You may play the 3, but it loses to the 8.', c14: 'You have coins, so a cup isn’t allowed, not even the king.', t5: 'You can’t trump while you still have coins.' } } },
    { big: 'No coins this time', text: 'If you can’t follow suit, you must play a trump.', led: 'd8', ask: { hand: ['t5', 'c14', 's6', 'b9'], right: ['t5'], rule: 'wins', yes: 'The Pope takes it. Any trump beats any suit card.', no: { c14: 'Even a king can’t be played here. You have a trump, so you must use it.', s6: 'You have a trump, so you must play it.', b9: 'You have a trump, so you must play it.' } } },
    { big: 'Trump against trump', text: 'When a trump is led, answer with a trump if you have one. The higher number wins.', led: 't9', ask: { hand: ['t4', 't16', 's14', 'b2'], right: ['t16'], rule: 'wins', yes: '16 beats 9. The 4 was allowed too, but it would have lost.', no: { t4: 'That is allowed, but 4 loses to 9. You can win this one.', s14: 'A trump was led and you have trumps, so play one.', b2: 'A trump was led and you have trumps, so play one.' } } },
    { big: 'The one exception', text: 'The 20, Judgment, beats the 21, the World. It’s the only time a lower number wins.', led: 't21', ask: { hand: ['t19', 't20', 't12', 'c5'], right: ['t20'], rule: 'wins', yes: 'Nothing beats Judgment.', no: { t19: '19 loses to 21.', t12: '12 loses to 21.', c5: 'You have trumps, so you must play one.' } } },
    { big: 'Neither suit nor trump', text: 'Now you may play any card, but you can’t win. Give away as little as you can.', led: 'd8', ask: { hand: ['c14', 's6', 'b13'], right: ['s6'], rule: 'legal', yes: 'The 6 is worth nothing, so little is lost.', no: { c14: 'Allowed, but the king is worth 4 points to the computer.', b13: 'Allowed, but the queen is worth 3 points to the computer.' } } },
  ] },
  { id: 'points', name: 'What’s worth points', about: 'Courts, the 1, the 21 and the Matto', steps: [
    { big: 'Four points each', text: 'The kings, the Matto, the 1 and the 21 are the most valuable cards.', show: ['d14', 't0', 't1', 't21'] },
    { big: 'The other courts', text: 'Queens are worth 3, knights 2 and jacks 1.', show: ['s13', 's12', 's11'], note: 'Three, two and one' },
    { big: 'Nothing at all', text: 'The other trumps and all the plain number cards are worth nothing in themselves. They are there to win the cards that count.', show: ['t20', 'b10', 't13'] },
    { big: 'Which is worth most?', text: 'Think of points, not of strength.', ask: { hand: ['t19', 'c13', 'd10', 'b12'], right: ['c13'], yes: 'The queen is worth 3.', no: { t19: 'The Sun is strong, but it is worth nothing.', d10: 'Plain number cards are worth nothing.', b12: 'The knight is worth 2. One card here beats that.' } } },
    { big: 'Tricks count too', text: 'Every trick you win adds 1 point, whatever is in it. Between the two of you, tricks and cards always make 91 points in a hand.' },
    { big: 'Lose it cheaply', text: 'The computer leads the king of batons. You must follow and can’t win.', led: 'b14', ask: { hand: ['b13', 'b3', 't10', 'c2'], right: ['b3'], rule: 'legal', yes: 'The computer gets its own king and the trick, but nothing from you.', no: { b13: 'Allowed, but it hands over 3 more points.', t10: 'You have batons, so you can’t trump.', c2: 'You have batons, so follow with one.' } } },
  ] },
  { id: 'pinch', name: 'The pinch', about: 'Draw, show and remember', steps: [
    { big: 'Pizzico means a pinch', text: 'You each start with 15 cards, and the other 48 are the stock. After every trick you both take one card from it, the winner first.', show: ['back'] },
    { big: 'Everyone sees', text: 'You show each card you draw before it goes into your hand. So does the computer. Watch what it draws now.', show: ['c14', 't3', 's7'], note: 'The computer’s last three cards' },
    { big: 'What did it draw?', text: 'One of these went into the computer’s hand.', ask: { hand: ['b14', 'c14', 'd7', 't4'], right: ['c14'], yes: 'The king of cups. The game keeps drawn cards in view for you, unless you turn that off in Options.', no: { b14: 'It was a king, but not this one.', d7: 'It drew a 7, but of another suit.', t4: 'It drew a trump, but a lower one.' } } },
    { big: 'Use what you know', text: 'The computer holds the king of cups. You are leading. Which of your queens would you be giving away?', ask: { hand: ['c13', 'd13'], right: ['c13'], yes: 'The king of cups would take her. Keep her back until that king is gone.', no: { d13: 'You haven’t seen the king of coins, so that one might be safe. The computer’s king of cups is certain.' } } },
    { big: 'The stock runs out', text: 'After 24 tricks nothing is left to draw. You then play out your last 15 cards.' },
  ] },
  { id: 'combos', name: 'Combinations', about: 'Show cards for extra points', steps: [
    { big: 'Points before you play', text: 'Some sets of cards score as soon as you show them. You can do this before the first card of the hand, or after you draw, while the whole set is still in your hand.' },
    { big: 'Gatti', text: 'The Matto, the 1 and the 21 together score 10. Tap all three.', ask: { hand: ['t1', 'd12', 't21', 's9', 't0', 't20'], right: ['t0', 't1', 't21'], all: true, yes: 'Gatti! Ten points, and you still have the cards to play.', no: { d12: 'That one isn’t part of the gatti.', s9: 'That one isn’t part of the gatti.', t20: 'Judgment is strong, but the gatti need the 21.' } } },
    { big: 'A family', text: 'All four court cards of one suit score 10. Which card completes this one?', show: ['s11', 's12', 's14'], ask: { hand: ['s10', 'c13', 's13', 'd13'], right: ['s13'], yes: 'The queen of swords completes the family.', no: { s10: 'The 10 is a sword, but not a court card.', c13: 'A queen, but of cups.', d13: 'A queen, but of coins.' } } },
    { big: 'Three or four alike', text: 'Three of the same court card score 5, and four score 10. If you show three and draw the fourth later, you get the other 5.', show: ['d13', 'c13', 's13', 'b13'] },
    { big: 'A handful of trumps', text: 'Ten trumps or more score a point each. The Matto doesn’t count as one. If you draw more, you can add a point for each.', show: ['t2', 't5', 't7', 't12', 't16'] },
    { big: 'One card, two jobs', text: 'A queen can be in a family and in four of a kind at once. The game spots every combination and offers it to you, so you only need to say yes.' },
  ] },
  { id: 'matto', name: 'The Matto', about: 'A free pass, with a price', steps: [
    { big: 'Play it any time', text: 'The Matto ignores every rule about following. It never wins a trick, but it comes back to you, so its 4 points are safe.', show: ['t0'] },
    { big: 'Save your queen', text: 'The computer leads the king of coins. Your only coin is the queen, worth 3. How can you keep her?', led: 'd14', ask: { hand: ['d13', 't0', 't15', 'c4'], right: ['t0'], rule: 'legal', yes: 'The computer wins the trick, but your queen stays home.', no: { d13: 'That is what you want to avoid.', t15: 'You have a coin, so you can’t trump.', c4: 'You have a coin, so you can’t throw a cup.' } } },
    { big: 'Then you owe a card', text: 'In return you must give the computer one card from a trick you win later. The game pays for you, with the cheapest card it can.' },
    { big: 'What would you give?', text: 'You have won this trick since you played the Matto. Which card is the better payment?', ask: { hand: ['b12', 'b5'], right: ['b5'], yes: 'The 5 is worth nothing, so the debt costs you nothing.', no: { b12: 'The knight is worth 2 points. The other card is free.' } } },
    { big: 'Don’t wait too long', text: 'If you win no trick after the Matto, you have nothing to pay with, and the Matto itself goes to the computer. So never save it for the very last trick.' },
  ] },
  { id: 'last', name: 'The last 15 tricks', about: 'Work out the hidden cards', steps: [
    { big: 'No more secrets', text: 'Once the stock is empty, every card is in your hand, in the computer’s, or already played. If you haven’t seen it, the computer has it.' },
    { big: 'Where is the king?', text: 'The stock is empty. These two kings have been played, and you hold the king of swords. Which king must the computer have?', show: ['d14', 'c14'], ask: { hand: ['s14', 'b14', 'd14', 'c14'], right: ['b14'], yes: 'It’s the only one left. Now you can plan around it.', no: { s14: 'You’re holding that one yourself.', d14: 'The king of coins has been played.', c14: 'The king of cups has been played.' } } },
    { big: 'Bagatto ultimo', text: 'The 1 is the weakest trump, so it rarely wins anything. But if it is played to the very last trick, whoever wins that trick scores 20.', show: ['t1'] },
    { big: 'Bring it home', text: 'Two tricks left. The computer holds these two cards. You lead. How do you win the last trick with the 1?', show: ['t20', 'b3'], note: 'The computer’s last two cards', ask: { hand: ['t1', 't15'], right: ['t15'], yes: 'The computer has to answer with Judgment. Then it leads the 3 of batons, and your little 1 trumps it for 20 points.', no: { t1: 'A trump lead forces out Judgment, and your 1 would be lost.' } } },
    { big: 'You’re ready', text: 'That is the whole game. Your first hand comes next, with a few words of advice along the way. The Hint button is always there too.', show: ['t0', 't1', 't21'] },
  ] },
];
export const ITALIAN: Lesson[] = ENGLISH.map(l => { const w = LEZIONI[l.id]!; return { ...l, name: w.name, about: w.about, steps: l.steps.map((s, i) => { const x = w.steps[i]!; return { ...s, big: x.big, text: x.text, note: x.note, ask: s.ask && { ...s.ask, yes: x.yes!, no: x.no! } }; }) }; });
export { ENGLISH };
export const LESSONS = tr(ENGLISH, ITALIAN);
