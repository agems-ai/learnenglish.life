import React, { useState, useEffect, useCallback } from 'react';

type Level = 'A1-A2' | 'B1-B2' | 'C1-C2';

interface WordEntry {
  word: string;
  hint: string;
  category: string;
}

const wordBank: Record<Level, WordEntry[]> = {
  'A1-A2': [
    { word: 'elephant', hint: 'The largest land animal on Earth', category: 'Animals' },
    { word: 'breakfast', hint: 'The first meal of the day', category: 'Food' },
    { word: 'library', hint: 'A place full of books you can borrow', category: 'Places' },
    { word: 'teacher', hint: 'A person who helps you learn', category: 'Jobs' },
    { word: 'umbrella', hint: 'You use this when it rains', category: 'Objects' },
    { word: 'sandwich', hint: 'Food between two pieces of bread', category: 'Food' },
    { word: 'birthday', hint: 'The day you were born, celebrated every year', category: 'Events' },
    { word: 'holiday', hint: 'Time off from work or school', category: 'Events' },
    { word: 'mountain', hint: 'A very tall natural formation', category: 'Nature' },
    { word: 'kitchen', hint: 'The room where you cook food', category: 'Places' },
    { word: 'pencil', hint: 'You write with this', category: 'Objects' },
    { word: 'weekend', hint: 'Saturday and Sunday', category: 'Time' },
  ],
  'B1-B2': [
    { word: 'adventure', hint: 'An exciting or unusual experience', category: 'Abstract' },
    { word: 'curious', hint: 'Wanting to know or learn something', category: 'Adjectives' },
    { word: 'environment', hint: 'The natural world around us', category: 'Abstract' },
    { word: 'journey', hint: 'Travel from one place to another', category: 'Abstract' },
    { word: 'neighbour', hint: 'A person who lives next to you', category: 'People' },
    { word: 'opportunity', hint: 'A chance to do something good', category: 'Abstract' },
    { word: 'laughter', hint: 'The sound you make when something is funny', category: 'Abstract' },
    { word: 'memory', hint: 'Something you remember from the past', category: 'Abstract' },
    { word: 'imagination', hint: 'The ability to form mental pictures', category: 'Abstract' },
    { word: 'knowledge', hint: 'Information and understanding', category: 'Abstract' },
    { word: 'experience', hint: 'Something that has happened to you', category: 'Abstract' },
    { word: 'achievement', hint: 'Something important you have done', category: 'Abstract' },
  ],
  'C1-C2': [
    { word: 'serendipity', hint: 'A lucky coincidence', category: 'Abstract' },
    { word: 'ephemeral', hint: 'Lasting for a very short time', category: 'Adjectives' },
    { word: 'ubiquitous', hint: 'Present everywhere at the same time', category: 'Adjectives' },
    { word: 'quintessential', hint: 'The perfect example of something', category: 'Adjectives' },
    { word: 'perseverance', hint: 'Continuing despite difficulties', category: 'Abstract' },
    { word: 'eloquent', hint: 'Fluent and persuasive in speech or writing', category: 'Adjectives' },
    { word: 'ambiguous', hint: 'Open to more than one interpretation', category: 'Adjectives' },
    { word: 'juxtaposition', hint: 'Placing two things side by side for contrast', category: 'Abstract' },
    { word: 'paradigm', hint: 'A typical example or pattern', category: 'Abstract' },
    { word: 'resilience', hint: 'The ability to recover from setbacks', category: 'Abstract' },
  ],
};

const MAX_WRONG = 7;
const ALPHABET = 'abcdefghijklmnopqrstuvwxyz'.split('');

export default function Hangman() {
  const [level, setLevel] = useState<Level>('A1-A2');
  const [entry, setEntry] = useState<WordEntry | null>(null);
  const [guessed, setGuessed] = useState<Set<string>>(new Set());
  const [wrong, setWrong] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [streak, setStreak] = useState(0);

  const pickWord = useCallback((lvl: Level) => {
    const pool = wordBank[lvl];
    const next = pool[Math.floor(Math.random() * pool.length)];
    setEntry(next);
    setGuessed(new Set());
    setWrong(0);
    setShowHint(false);
  }, []);

  useEffect(() => {
    pickWord(level);
  }, [level, pickWord]);

  const guess = useCallback((letter: string) => {
    if (!entry || guessed.has(letter) || wrong >= MAX_WRONG) return;
    const next = new Set(guessed);
    next.add(letter);
    setGuessed(next);
    if (!entry.word.includes(letter)) {
      setWrong(w => w + 1);
    }
  }, [entry, guessed, wrong]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (key.length === 1 && key >= 'a' && key <= 'z') {
        guess(key);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [guess]);

  if (!entry) return null;

  const letters = entry.word.split('');
  const revealed = letters.every(l => guessed.has(l));
  const lost = wrong >= MAX_WRONG;
  const finished = revealed || lost;
  const remaining = MAX_WRONG - wrong;

  return (
    <div className="min-h-screen bg-neutral-950 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Level + stats */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex gap-2">
            {(['A1-A2', 'B1-B2', 'C1-C2'] as Level[]).map(l => (
              <button
                key={l}
                onClick={() => { setStreak(0); setLevel(l); }}
                className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                  level === l ? 'bg-emerald-600 text-white' : 'bg-neutral-800 text-slate-300 hover:bg-neutral-700'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-400">Streak: <span className="text-emerald-400 font-bold">{streak}</span></span>
            <button
              onClick={() => { setStreak(0); pickWord(level); }}
              className="text-sm text-slate-400 hover:text-white underline"
            >
              Skip word
            </button>
          </div>
        </div>

        {/* Lives */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-slate-400">Guesses remaining</span>
            <span className={`font-bold ${remaining <= 2 ? 'text-red-400' : remaining <= 4 ? 'text-amber-400' : 'text-emerald-400'}`}>
              {remaining} / {MAX_WRONG}
            </span>
          </div>
          <div className="w-full bg-neutral-800 rounded-full h-3 overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                remaining <= 2 ? 'bg-red-500' : remaining <= 4 ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${(remaining / MAX_WRONG) * 100}%` }}
            />
          </div>
        </div>

        {/* Category + hint */}
        <div className="flex flex-wrap gap-2 mb-6 justify-center">
          <span className="px-3 py-1 bg-neutral-800 text-slate-300 text-xs rounded-full uppercase tracking-wider">{entry.category}</span>
          {!showHint && !finished && (
            <button
              onClick={() => setShowHint(true)}
              className="px-3 py-1 bg-amber-900/40 text-amber-300 text-xs rounded-full hover:bg-amber-900/60 transition-colors"
            >
              Show hint (costs 1 life)
            </button>
          )}
          {showHint && (
            <span className="px-3 py-1 bg-amber-900/40 text-amber-200 text-xs rounded-full italic">{entry.hint}</span>
          )}
        </div>

        {/* Word display */}
        <div className="bg-neutral-900 rounded-2xl p-8 md:p-12 border border-neutral-800 mb-8">
          <div className="flex flex-wrap justify-center gap-2 md:gap-3">
            {letters.map((l, i) => (
              <div
                key={i}
                className={`w-10 h-12 md:w-12 md:h-14 flex items-center justify-center border-b-4 text-2xl md:text-3xl font-bold uppercase ${
                  guessed.has(l)
                    ? 'border-emerald-500 text-emerald-400'
                    : lost
                    ? 'border-red-500 text-red-400'
                    : 'border-neutral-600 text-transparent'
                }`}
              >
                {guessed.has(l) || lost ? l : '_'}
              </div>
            ))}
          </div>
        </div>

        {/* Result */}
        {finished && (
          <div className={`rounded-2xl p-6 mb-6 border-2 ${
            revealed ? 'bg-emerald-900/30 border-emerald-600' : 'bg-red-900/30 border-red-600'
          }`}>
            <h3 className={`text-2xl font-bold mb-2 ${revealed ? 'text-emerald-300' : 'text-red-300'}`}>
              {revealed ? 'You got it!' : 'Out of guesses'}
            </h3>
            <p className="text-slate-200 mb-1">The word was <span className="font-bold text-white uppercase">{entry.word}</span></p>
            <p className="text-slate-400 text-sm mb-4">{entry.hint}</p>
            <button
              onClick={() => {
                if (revealed) setStreak(s => s + 1);
                else setStreak(0);
                pickWord(level);
              }}
              className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg transition-colors"
            >
              Next word →
            </button>
          </div>
        )}

        {/* Keyboard */}
        <div className="grid grid-cols-7 sm:grid-cols-9 md:grid-cols-13 gap-2">
          {ALPHABET.map(l => {
            const used = guessed.has(l);
            const correct = used && entry.word.includes(l);
            return (
              <button
                key={l}
                onClick={() => guess(l)}
                disabled={used || finished}
                className={`aspect-square min-h-[40px] rounded-lg font-bold text-sm uppercase transition-all ${
                  correct
                    ? 'bg-emerald-600 text-white'
                    : used
                    ? 'bg-red-900/40 text-red-400 line-through cursor-not-allowed'
                    : finished
                    ? 'bg-neutral-800 text-slate-500 cursor-not-allowed'
                    : 'bg-neutral-800 text-white hover:bg-neutral-700 active:scale-95'
                }`}
              >
                {l}
              </button>
            );
          })}
        </div>

        <p className="text-center text-xs text-slate-500 mt-4">Tip: you can also type letters on your keyboard</p>
      </div>
    </div>
  );
}
