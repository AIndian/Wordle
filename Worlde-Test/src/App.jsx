import { useState, useEffect } from 'react'
import './App.css'
import './index.css'

const API_URL = 'https://random-word-api.vercel.app/api?words=5&length=5';
const GUESS_LENGTH = 5;

function App() {
  const [word, setWord] = useState('');
  const [guesses, setGuesses] = useState(Array(6).fill(null));
  const [currentGuess, setCurrentGuess] = useState('');
  const [isGameOver, setIsGameOver] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event) => {
      const key = event.key;
      if (key === 'Enter') {
        if (currentGuess.length !== GUESS_LENGTH) {
          alert(`Guess must be ${GUESS_LENGTH} letters`);
          return;
        }
        if (guesses.includes(currentGuess)) {
          alert('You already guessed that word');
          return;
        }
        setGuesses(prev => {
          const next = [...prev];
          const nextIndex = next.findIndex(g => g == null);
          if (nextIndex === -1) {
            alert('No more guesses left');
            return prev;
          }
          next[nextIndex] = currentGuess;
          if (currentGuess === word) {
            alert('Congratulations! You guessed the word!');
            setIsGameOver(true);
          } else if (nextIndex === prev.length - 1) {
            alert(`Game over! The word was "${word}".`);
            setIsGameOver(true);
          }
          return next;
        });
        setCurrentGuess('');
        return;
      }

      if (key === 'Backspace') {
        setCurrentGuess(g => g.slice(0, -1));
        return;
      }
      // accept single alphabetic characters only
      if (/^[a-zA-Z]$/.test(key)) {
        setCurrentGuess(g => (g + key.toLowerCase()).slice(0, GUESS_LENGTH));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentGuess, guesses, word, isGameOver]); // removed undefined identifiers

  useEffect(() => {
    const fetchWord = async () => {
      try {
        const res = await fetch(API_URL);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        setWord(data[0] || '');
        console.log('word', data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchWord();
  }, []); // run once on mount

  return (
    <div className="board">
      {guesses.map((guess, idx) => {
        const isCurrentGuess = idx === guesses.findIndex(g => g == null);
        const isFinal = !isCurrentGuess && guess != null;
        return (
          <Line
            key={idx}
            guess={isCurrentGuess ? currentGuess : guess}
            isFinal={isFinal}
            word={word}
          />
        );
      })}
    </div>
  );
}

function Line({ guess, isFinal, word }) {
  const tiles = [];
  for (let i = 0; i < GUESS_LENGTH; i++) {
    const char = guess?.[i] ?? "";
    let className = "tile";
    if (isFinal && char) {
      if (word && char === word[i]) {
        className += " correct";
      } else if (word && word.includes(char)) {
        className += " present";
      } else {
        className += " absent";
      }
    }
    tiles.push(
      <div key={i} className={className}>
        {char}
      </div>
    );
  }
  return <div className="line">{tiles}</div>;
}

export default App;