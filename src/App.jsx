import { useState, useRef, useEffect } from "react"
import Die from "./Die"
import { nanoid } from "nanoid"
import Confetti from "react-confetti"

export default function App() {

  const [dice,setDice] = useState(() => generateAllNewDice())
  const [timeLeft, setTimeLeft] = useState(20)   
  const [gameOver, setGameOver] = useState(false) 
  const [gameStarted, setGameStarted] = useState(false) // 👈 جديد
  const buttonRef = useRef(null)
  
  const gameWon = dice.every(die => die.isHeld) && dice.every(die => die.value === dice[0].value)

  // فوكس على الزر عند الفوز
  useEffect(() => {
    if (gameWon) {
      buttonRef.current.focus()
    }
  }, [gameWon])

  // تايمر العد التنازلي
  useEffect(() => {
    if (!gameStarted || gameWon || gameOver) return   // 👈 ما يشتغل إلا بعد الضغط على Start

    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(interval)
          setGameOver(true)
          setGameStarted(false)
          setDice(generateAllNewDice()) 
          return 20
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [gameStarted, gameWon, gameOver])

  function generateAllNewDice() {
    return new Array(10)
      .fill(0)
      .map(() => ({
        value: Math.ceil(Math.random() * 6),
        isHeld: false,
        id: nanoid()
      }))
  }

  function hold(id){
    if (gameWon || gameOver || !gameStarted) return 
    setDice(oldDice => oldDice.map(die =>
      die.id === id ?
        {...die, isHeld:!die.isHeld} :
        die
    ))
  }

  const diceElements = dice.map(dieObj =>
    <Die
      key={dieObj.id} 
      value={dieObj.value} 
      isHeld={dieObj.isHeld}
      hold={()=> hold(dieObj.id)}
    />
  )

  function rollDice(){
    if (!gameStarted) {
      setGameStarted(true)   // 👈 يبدأ اللعبة والعد التنازلي
      setGameOver(false)
      setDice(generateAllNewDice())
      setTimeLeft(20)
      return
    }

    if (gameOver) {
      setGameOver(false)
      setGameStarted(false)
      setDice(generateAllNewDice())
      setTimeLeft(20)
      return
    }

    if(!gameWon){
      setDice(oldDice => oldDice.map(die => (
        die.isHeld ? die : {...die,value:Math.ceil(Math.random()*6)}
      )))
    } else {
      setDice(generateAllNewDice())
      setTimeLeft(20)
      setGameStarted(false)
    }
  }


  return (
    <>
    <main>
      {gameWon && <Confetti />}

      <div aria-live="polite" className="sr-only">
        {gameWon && <p>Congratulations! You won! Press "New Game" to start again.</p>}
        {gameOver && <p>Game Over! Time ran out. Press "New Game" to try again.</p>}
      </div>

      <h1 className="title">Tenzies</h1>
      <p className="instructions">
        Roll until all dice are the same. Click each die
        to freeze it at its current value between rolls.
      </p>

      {gameStarted && <h2>⏳ Time Left: {timeLeft} seconds</h2>}

      <div className="container">
        {diceElements}
      </div>

      <button 
        className="roll-dice" 
        ref={buttonRef} 
        onClick={rollDice}
      >
        {!gameStarted 
          ? "Start Game" 
          : gameWon || gameOver 
            ? "New Game" 
            : "Roll"}
      </button>
    
    </main>
<footer className="footer-copyright">
    <p>
        © {new Date().getFullYear()} Tenzies Game by {' '}
        <a href="https://www.instagram.com/omarsebah1/" target="_blank" rel="noopener noreferrer">
            Omar
        </a>
        .
    </p>
</footer>
  </>
  )
}
