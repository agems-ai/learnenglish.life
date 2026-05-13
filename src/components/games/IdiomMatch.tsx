import React, { useState, useEffect, useCallback } from 'react';

interface IdiomPair {
  idiom: string;
  meaning: string;
}

const idiomBank: IdiomPair[] = [
  { idiom: 'Break the ice', meaning: 'Start a conversation with strangers' },
  { idiom: 'Hit the sack', meaning: 'Go to bed' },
  { idiom: 'Piece of cake', meaning: 'Very easy task' },
  { idiom: 'Cost an arm and a leg', meaning: 'Be very expensive' },
  { idiom: 'Under the weather', meaning: 'Feeling a little ill' },
  { idiom: 'Spill the beans', meaning: 'Reveal a secret' },
  { idiom: 'Bite the bullet', meaning: 'Accept something unpleasant bravely' },
  { idiom: 'Once in a blue moon', meaning: 'Very rarely' },
  { idiom: 'Let the cat out of the bag', meaning: 'Accidentally reveal a secret' },
  { idiom: 'Hit the nail on the head', meaning: 'Describe something exactly right' },
  { idiom: 'Cut corners', meaning: 'Do something cheaply or carelessly' },
  { idiom: 'Pull yourself together', meaning: 'Calm down and act sensibly' },
];

type CardType = 'idiom' | 'meaning';

interface Card {
  id: number;
  pairId: number;
  type: CardType;
  text: string;
  matched: boolean;
  flipped: boolean;
}

const ROUND_SIZE = 6;

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function IdiomMatch() {
  const [cards, setCards] = useState<Card[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [startTime, setStartTime] = useState<number>(Date.now());
  const [elapsed, setElapsed] = useState(0);
  const [won, setWon] = useState(false);

  const newRound = useCallback(() => {
    const picked = shuffle(idiomBank).slice(0, ROUND_SIZE);
    const fresh: Card[] = [];
    picked.forEach((pair, i) => {
      fresh.push({ id: i * 2, pairId: i, type: 'idiom', text: pair.idiom, matched: false, flipped: false });
      fresh.push({ id: i * 2 + 1, pairId: i, type: 'meaning', text: pair.meaning, matched: false, flipped: false });
    });
    setCards(shuffle(fresh));
    setSelected([]);
    setMoves(0);
    setStartTime(Date.now());
    setElapsed(0);
    setWon(false);
  }, []);

  useEffect(() => {
    newRound();
  }, [newRound]);

  useEffect(() => {
    if (won) return;
    const iv = setInterval(() => setElapsed(Math.floor((Date.now() - startTime) / 1000)), 1000);
    return () => clearInterval(iv);
  }, [startTime, won]);

  const click = (cardId: number) => {
    if (selected.length === 2) return;
    const card = cards.find(c => c.id === cardId);
    if (!card || card.matched || card.flipped) return;

    const next = cards.map(c => c.id === cardId ? { ...c, flipped: true } : c);
    const nextSelected = [...selected, cardId];
    setCards(next);
    setSelected(nextSelected);

    if (nextSelected.length === 2) {
      setMoves(m => m + 1);
      const [aId, bId] = nextSelected;
      const a = next.find(c => c.id === aId)!;
      const b = next.find(c => c.id === bId)!;
      if (a.pairId === b.pairId && a.type !== b.type) {
        // match
        setTimeout(() => {
          setCards(cs => cs.map(c => c.pairId === a.pairId ? { ...c, matched: true } : c));
          setSelected([]);
          setCards(cs => {
            const allMatched = cs.every(c => c.pairId === a.pairId ? true : c.matched);
            if (allMatched) setWon(true);
            return cs;
          });
        }, 400);
      } else {
        // miss
        setTimeout(() => {
          setCards(cs => cs.map(c => c.id === aId || c.id === bId ? { ...c, flipped: false } : c));
          setSelected([]);
        }, 1000);
      }
    }
  };

  // Check win whenever cards change
  useEffect(() => {
    if (cards.length > 0 && cards.every(c => c.matched)) {
      setWon(true);
    }
  }, [cards]);

  const minutes = Math.floor(elapsed / 60);
  const seconds = elapsed % 60;

  return (
    <div className="min-h-screen bg-neutral-950 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Stats bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-6">
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wider">Moves</p>
              <p className="text-2xl font-bold text-white">{moves}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wider">Time</p>
              <p className="text-2xl font-bold text-white">{minutes}:{seconds.toString().padStart(2, '0')}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wider">Matched</p>
              <p className="text-2xl font-bold text-emerald-400">{cards.filter(c => c.matched).length / 2} / {ROUND_SIZE}</p>
            </div>
          </div>
          <button
            onClick={newRound}
            className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-slate-300 rounded-lg text-sm font-medium transition-colors"
          >
            Shuffle new round
          </button>
        </div>

        <p className="text-slate-400 text-sm mb-6 text-center">Flip two cards to find matching pairs: the idiom and its meaning.</p>

        {/* Win banner */}
        {won && (
          <div className="bg-gradient-to-r from-emerald-900/40 to-teal-900/40 border-2 border-emerald-600 rounded-2xl p-6 mb-6 text-center">
            <h3 className="text-2xl font-bold text-emerald-300 mb-2">All pairs matched!</h3>
            <p className="text-slate-200 mb-4">You finished in <span className="font-bold text-white">{moves}</span> moves, time <span className="font-bold text-white">{minutes}:{seconds.toString().padStart(2, '0')}</span>.</p>
            <button
              onClick={newRound}
              className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg transition-colors"
            >
              Play another round
            </button>
          </div>
        )}

        {/* Card grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {cards.map(card => (
            <button
              key={card.id}
              onClick={() => click(card.id)}
              disabled={card.matched || card.flipped}
              className={`aspect-[4/3] rounded-xl p-3 text-sm font-medium transition-all flex items-center justify-center text-center ${
                card.matched
                  ? card.type === 'idiom'
                    ? 'bg-emerald-700/60 text-white border-2 border-emerald-500'
                    : 'bg-teal-700/60 text-white border-2 border-teal-500'
                  : card.flipped
                  ? card.type === 'idiom'
                    ? 'bg-emerald-900/40 text-emerald-200 border-2 border-emerald-600'
                    : 'bg-teal-900/40 text-teal-200 border-2 border-teal-600'
                  : 'bg-neutral-800 hover:bg-neutral-700 text-slate-400 border-2 border-neutral-700 hover:scale-[1.03] active:scale-95'
              }`}
            >
              {card.flipped || card.matched ? (
                <span className="leading-tight">{card.text}</span>
              ) : (
                <span className="text-2xl">?</span>
              )}
            </button>
          ))}
        </div>

        <p className="text-center text-xs text-slate-500 mt-6">
          <span className="inline-block w-3 h-3 rounded bg-emerald-700 mr-1 align-middle"></span> Idiom &nbsp;·&nbsp;
          <span className="inline-block w-3 h-3 rounded bg-teal-700 mr-1 align-middle"></span> Meaning
        </p>
      </div>
    </div>
  );
}
