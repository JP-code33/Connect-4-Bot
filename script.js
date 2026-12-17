const gameBaord = document.getElementById("gameBoard")
const gameMessage = document.getElementById("gameMessage")
const humanCard = document.getElementById("humanCard")
const botCard = document.getElementById("botCard")
const humanStatus = document.getElementById("humanStatus")
const botStatus = document.getElementById("botStatus")
const restartButton = document.getElementById("restartButton")
const humanScoreDisplay = document.getElementById("humanScore")
const botScoreDisplay = document.getElementById("botScore")
const drawScoreDisplay = document.getElementById("drawScore")
const rows = 6
const columns = 7
const HUMAN = 1
const BOT = 2
let board = []
let currentPlayer = HUMAN
let gameOver = false
let scores = {human: 0, bot: 0, draws: 0}

function createBoard() {
    board = []
    for (let row = 0; row < rows; row++) {
        board[row] = []
        for(let col = 0; col < columns; col++) {
            board[row][col] = 0
        }
    }
    renderBoard()
}

function renderBoard() {
    gameBaord.innerHTML = ""
    for(let row = 0; row < rows; row++) {
        for(let col = 0; col < columns; col++) {
            const cell = document.createElement("div")
            cell.classList.add("gameCell")
            if(board[row][col] === HUMAN) {
                cell.classList.add("red")
            } else if (board[row][col] === BOT) {
                cell.classList.add("yellow")
            }
            cell.dataset.row = row
            cell.dataset.col = col
            cell.addEventListener("click", () => {
                handlePlayerMove(col)
            })
            gameBaord.appendChild(cell)
        }
    }
}

function handlePlayerMove(col) {
    if(gameOver || currentPlayer !== HUMAN) {
        return
    }
    if(!makeMove(col, HUMAN)) {
        return
    }
    if(checkWin(HUMAN)) {
        endGame(HUMAN)
        return
    }
    if(isBoardFull()) {
        endGame(0)
        return
    }
    currentPlayer = BOT
    updateTurnDisplay()
    gameMessage.textContent = "The bot is thinking"
    setTimeout(() => {
        botMove()
    }, 500)
}

function makeMove(col, player) {
    for(let row = rows - 1; row >= 0; row--) {
        if(board[row][col] === 0) {
            board[row][col] = player
            renderBoard()
            return true
        }
    }
    return false
}

function botMove() {
    if(gameOver) {
        return
    }
    const availableColumns = []
    
    for(let col = 0; col < columns; col++) {
        if(board[0][col] === 0) {
            availableColumns.push(col)
        }
    }

    if(availableColumns.length === 0) {
        endGame(0)
        return
    }
    const randomIndex = Math.floor(Math.random() * availableColumns.length)
    makeMove(availableColumns[randomIndex], BOT)
    if(checkWin(BOT)) {
        endGame(BOT)
        return
    }
    if(isBoardFull()) {
        endGame(0)
        return
    }
    currentPlayer = HUMAN
    updateTurnDisplay()
    gameMessage.textContent = "Your turn"
}

function checkWin(player) {
    const directions = [[0,1], [1,0], [1,1], [1,-1]]
    for (let row = 0; row < rows; row++) {
        for(let col = 0; col < columns; col++) {
            if(board[row][col] !== player) {
                continue
            }
            for(const[rowDirection, colDirection] of directions){
                let count = 1
                for(let i = 1; i < 4; i++) {
                    const nextRow = row + rowDirection * i
                    const nextCol = col + colDirection * i
                    if(nextRow >= 0 && nextRow < rows && nextCol >= 0 && board[nextRow][nextCol] === player) {
                        count++;
                    } else {
                        break
                    }
                }
                if (count === 4) {
                    return true
                }
            }
        }
    }
    return false
}

function isBoardFull() {
    return board[0].every(cell => cell !== 0)
}

function endGame(winner) {
    gameOver = true
    if(winner === HUMAN) {
        scores.human++
        gameMessage.textContent = "You won! Congrats"
    } else if (winner === BOT) {
        scores.bot++
        gameMessage.textContent = "The bot won!"
    } else {
        scores.draws++
        gameMessage.textContent = "Draw"
    }
    updateScores()
    updateTurnDisplay()
}

function updateScores() {
    humanScoreDisplay.textContent = scores.human
    botScoreDisplay.textContent = scores.bot
    drawScoreDisplay.textContent = scores.draws
}

function updateTurnDisplay() {
    humanCard.classList.toggle("active", currentPlayer === HUMAN)
    botCard.classList.toggle("active", currentPlayer === BOT)
    humanStatus.textContent = currentPlayer === HUMAN ? "Your turn" : "Waiting"
    botStatus.textContent = currentPlayer === BOT ? "Thinking" : "Waiting"
    if(gameOver) {
        humanStatus.textContent = "Game Over"
        botStatus.textContent = "Game Over"
    }
}

function newGame() {
    gameOver = false
    currentPlayer = HUMAN
    createBoard()
    updateTurnDisplay()
    gameMessage.textContent = "Choose a column to make your move"
}

restartButton.addEventListener("click", newGame)
newGame()