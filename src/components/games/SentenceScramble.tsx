import React, { useState, useEffect, useCallback } from 'react';

type Level = 'A1-A2' | 'B1' | 'B2-C1';

interface Sentence {
  text: string;
  level: Level;
  translation?: string;
}

const sentences: Sentence[] = [
  // A1-A2
  { text: 'I go to school every day.', level: 'A1-A2' },
  { text: 'She has two brothers and one sister.', level: 'A1-A2' },
  { text: 'We are learning English together.', level: 'A1-A2' },
  { text: 'The cat is sleeping on the sofa.', level: 'A1-A2' },
  { text: 'My favourite colour is blue.', level: 'A1-A2' },
  { text: 'He plays football on weekends.', level: 'A1-A2' },
  { text: 'They live in a small house.', level: 'A1-A2' },
  { text: 'I would like a cup of coffee.', level: 'A1-A2' },
  // B1
  { text: 'If it rains tomorrow we will stay home.', level: 'B1' },
  { text: 'She has been studying French for three years.', level: 'B1' },
  { text: 'The book that I borrowed from you was excellent.', level: 'B1' },
  { text: 'I was walking to work when I met my old friend.', level: 'B1' },
  { text: 'He told me he would call later that evening.', level: 'B1' },
  { text: 'We should have booked the tickets earlier.', level: 'B1' },
  { text: 'The new restaurant downtown is surprisingly affordable.', level: 'B1' },
  // B2-C1
  { text: 'Had I known about the meeting I would have attended.', level: 'B2-C1' },
  { text: 'Not only was she tired but she was also hungry.', level: 'B2-C1' },
  { text: 'The longer you wait the harder it becomes.', level: 'B2-C1' },
  { text: 'It is essential that every student submits the assignment.', level: 'B2-C1' },
  { text: 'Having finished his work he went home early.', level: 'B2-C1' },
  { text: 'Under no circumstances should you share this password.', level: 'B2-C1' },
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface Chip {
  id: number;
  word: string;
}

export default function SentenceScramble() {
  const [level, setLevel] = useState<Level>('A1-A2');
  const [current, setCurrent] = useState<Sentence | null>(null);
  const [pool, setPool] = useState<Chip[]>([]);
  const [answer, setAnswer] = useState<Chip[]>([]);
  const [checked, setChecked] = useState<null | 'correct' | 'wrong'>(null);
  const [score, setScore] = useState(0);
  const [rounds, setRounds] = useState(0);

  const nextSentence = useCallback((lvl: Level) => {
    const pool = sentences.filter(s => s.level === lvl);
    const next = pool[Math.floor(Math.random() * pool.length)];
    const words = next.text.replace(/\.$/, '').split(/\s+/);
    const chips: Chip[] = shuffle(words.map((w, i) => ({ id: i, word: w })));
    setCurrent(next);
    setPool(chips);
    setAnswer([]);
    setChecked(null);
  }, []);

  useEffect(() => {
    nextSentence(level);
  }, [level, nextSentence]);

  const pick = (chip: Chip) => {
    if (checked) return;
    setPool(p => p.filter(c => c.id !== chip.id));
    setAnswer(a => [...a, chip]);
  };

  const unpick = (chip: Chip) => {
    if (checked) return;
    setAnswer(a => a.filter(c => c.id !== chip.id));
    setPool(p => [...p, chip]);
  };

  const check = () => {
    if (!current) return;
    const userSentence = answer.map(c => c.word).join(' ');
    const correctSentence = current.text.replace(/\.$/, '');
    const isCorrect = userSentence.toLowerCase() === correctSentence.toLowerCase();
    setChecked(isCorrect ? 'correct' : 'wrong');
    setRounds(r => r + 1);
    if (isCorrect) setScore(s => s + 1);
  };

  const reset = () => {
    if (!current) return;
    setPool(shuffle([...pool, ...answer]));
    setAnswer([]);
  };

  if (!current) return null;

  const accuracy = rounds === 0 ? 0 : Math.round((score / rounds) * 100);

  return (
    <div className="min-h-screen bg-neutral-950 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex gap-2">
            {(['A1-A2', 'B1', 'B2-C1'] as Level[]).map(l => (
              <button
                key={l}
                onClick={() => { setScore(0); setRounds(0); setLevel(l); }}
                className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                  level === l ? 'bg-emerald-600 text-white' : 'bg-neutral-800 text-slate-300 hover:bg-neutral-700'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
          <div className="text-sm text-slate-400">
            Score: <span className="text-emerald-400 font-bold">{score}</span> / {rounds}
            {rounds > 0 && <span className="text-slate-500 ml-2">({accuracy}%)</span>}
          </div>
        </div>

        {/* Instruction */}
        <p className="text-slate-400 text-sm mb-4 text-center">Click the words in order to build a correct sentence.</p>

        {/* Answer slot */}
        <div className="bg-neutral-900 border-2 border-dashed border-neutral-700 rounded-xl p-6 mb-6 min-h-[100px]">
          {answer.length === 0 ? (
            <p className="text-slate-500 text-center italic">Your sentence will appear here...</p>
          ) : (
            <div className="flex flex-wrap gap-2 justify-center">
              {answer.map(chip => (
                <button
                  key={chip.id}
                  onClick={() => unpick(chip)}
                  disabled={checked !== null}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    checked === 'correct'
                      ? 'bg-emerald-600 text-white'
                      : checked === 'wrong'
                      ? 'bg-red-900/40 text-red-300 border border-red-600'
                      : 'bg-emerald-900/40 text-emerald-200 border border-emerald-700 hover:bg-emerald-900/60'
                  }`}
                >
                  {chip.word}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Feedback */}
        {checked && (
          <div className={`rounded-xl p-5 mb-6 border-2 ${
            checked === 'correct'
              ? 'bg-emerald-900/30 border-emerald-600 text-emerald-200'
              : 'bg-red-900/30 border-red-600 text-red-200'
          }`}>
            <p className="font-bold mb-1">{checked === 'correct' ? 'Correct!' : 'Not quite.'}</p>
            {checked === 'wrong' && (
              <p className="text-sm">The correct sentence is: <span className="font-semibold text-white">{current.text}</span></p>
            )}
          </div>
        )}

        {/* Word pool */}
        {pool.length > 0 && !checked && (
          <div className="mb-6">
            <p className="text-xs text-slate-500 uppercase tracking-wider mb-3">Available words</p>
            <div className="flex flex-wrap gap-2 justify-center">
              {pool.map(chip => (
                <button
                  key={chip.id}
                  onClick={() => pick(chip)}
                  className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded-lg font-medium transition-all active:scale-95"
                >
                  {chip.word}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 justify-center">
          {!checked ? (
            <>
              <button
                onClick={reset}
                disabled={answer.length === 0}
                className="px-5 py-3 bg-neutral-800 hover:bg-neutral-700 text-slate-300 rounded-lg font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Reset
              </button>
              <button
                onClick={check}
                disabled={pool.length > 0}
                className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Check
              </button>
            </>
          ) : (
            <button
              onClick={() => nextSentence(level)}
              className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg transition-colors"
            >
              Next sentence →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
