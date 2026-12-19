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
let winningCells = []
let lastMove = null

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
            if(winningCells.some(position => position.row === row && position.col === col)) {
                cell.classList.add("winningCell")
            }
            if(lastMove && lastMove.row === row && lastMove.col === col) {
                cell.classList.add("dropPiece")
            }
            
            cell.dataset.col = col
            cell.addEventListener("mouseenter", () => {
                const columnCells = gameBaord.querySelectorAll(`[data-col="${col}"]`)
                columnCells.forEach(columnCell => {
                    columnCell.classList.add("columnHover")
                })
            })
           
            cell.addEventListener("mouseenter", () => {
                const columnCells = gameBaord.querySelectorAll(`[data-col="${col}"]`)
                columnCells.forEach(columnCell => {
                    columnCell.classList.remove("columnHover")
                })
            })

            cell.addEventListener("click", () => {
                handlePlayerMove(col)
            })
            
            gameBaord.appendChild(cell)
        }
    }
    lastMove = null
}

function handlePlayerMove(col) {
    if(gameOver || currentPlayer !== HUMAN) {
        return
    }
    if(!makeMove(col, HUMAN)) {
        return
    }
    const result = checkWin(HUMAN)
    if(result) {
        winningCells = result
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
            lastMove = {row, col}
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
    const difficulty = document.getElementById("difficulty").value 
    let botColumn

    if(difficulty === "easy") {
        const availableColumns = getValidLocations()
        const randomIndex = Math.floor(Math.random() * availableColumns.length)
        botColumn = availableColumns[randomIndex]
    } else {
        let depth = difficulty === "medium" ? 3 : 5
        const bestMove = minimax(depth, -Infinity, Infinity, true)
        botColumn = bestMove.column
    }

    if(botColumn === null || botColumn === undefined) {
        endGame(0)
        return
    }
    makeMove(botColumn, BOT)
    const result = checkWin(BOT)
    if(result) {
        winningCells = result
        endGame(BOT)
        return
    }
    if(isBoardFull()) {
        endGame(0)
        return
    }
    currentPlayer = HUMAN
    updateTurnDisplay()
    gameMessage.textContent = "Your Turn"
}

function checkWin(player) {
    const directions = [[0,1], [1,0], [1,1], [1,-1]]
    for (let row = 0; row < rows; row++) {
        for(let col = 0; col < columns; col++) {
            if(board[row][col] !== player) {
                continue
            }
            for(const [rowDirection, colDirection] of directions) {
                let winningCells = [{row, col}]
                for(let i = 1; i < 4; i++) {
                    const nextRow = row + rowDirection * i
                    const nextCol = col + colDirection * i
                    if(nextRow >= 0 && nextRow < rows && nextCol >= 0 && nextCol < columns && board[nextRow][nextCol] === player) {
                        winningCells.push({row: nextRow, col: nextCol})
                    } else {
                        break
                    }
                }
                if(winningCells.length === 4) {
                    return winningCells
                }
            }
        }
    }
    return null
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
    renderBoard()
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
    winningCells = []
    createBoard()
    updateTurnDisplay()
    gameMessage.textContent = "Choose a column to make your move"
}

function getValidLocations() {
    const validColumns = [3, 2, 4, 1, 5, 0, 6]
    const availableColumns = []
    for(const col of validColumns) {
        if(board[0][col] === 0) {
            availableColumns.push(col)
        }
    }
    return availableColumns
}

function getNextOpenRow(col) {
    for (let row = rows - 1; row >= 0; row--) {
        if(board[row][col] === 0) {
            return row
        }
    }
    return -1
}

function minimax(depth, alpha, beta, maximizingPlayer) {
    const availableColumns = getValidLocations()
    const humanWon = checkWin(HUMAN)
    const botWon = checkWin(BOT)
    if(botWon) {
        return {column: null, score: 1000000 + depth}
    }
    if(humanWon) {
        return {column: null, score: -1000000 - depth}
    }
    if(availableColumns.length === 0) {
        return{column: null, score: 0}
    }
    if(depth === 0) {
        return {column: null, score: evaluatePosition()}
    }
    if(maximizingPlayer) {
        let bestScore = -Infinity
        let bestColumn = availableColumns[0]
        for(const col of availableColumns) {
            const row = getNextOpenRow(col)
            board[row][col] = BOT
            const result = minimax(depth -1, alpha, beta, false)
            board[row][col] = 0
            if(result.score > bestScore) {
                bestScore = result.score
                bestColumn = col
            }
            alpha = Math.max(alpha, bestScore)
            if(alpha >= beta) {
                break
            }
        }
        return {column: bestColumn, score: bestScore}
    } else {
        let bestScore = Infinity
        let bestColumn = availableColumns[0]
        for(const col of availableColumns) {
            const row =getNextOpenRow(col)
            board[row][col] = HUMAN
            const result = minimax(depth - 1, alpha, beta, true)
            board[row][col] = 0
            if(result.score < bestScore) {
                bestScore = result.score
                bestColumn = col
            }
            beta = Math.min(beta, bestScore)
            if(alpha >= beta) {
                break
            }
        }
        return {column: bestColumn, score: bestScore}
    }
}

function evaluatePosition() {
    let score = 0
    for(let row = 0; row < rows; row++) {
        if(board[row][3] === BOT) {
            score += 6
        }
    }
    for(let row = 0; row < rows; row++) {
        for(let col = 0; col < columns - 3; col++) {
            const group = [board[row][col], board[row][col + 1], board[row][col + 2], board[row][col + 3]]
            score += evaluateGroup(group)
        }
    }
    for(let row = 0; row < rows - 3; row++) {
        for(let col = 0; col < columns; col++) {
            const group = [board[row][col], board[row + 1][col], board[row + 2][col], board[row + 3][col]]
            score += evaluateGroup(group)
        }
    }
    for (let row = 0; row < rows - 3; row++) {
        for(let col = 0; col < columns - 3; col++) {
            const group = [board[row][col], board[row + 1][col + 1], board[row + 2][col + 2], board[row + 3][col + 3]]
            score += evaluateGroup(group)
        }
    }
    for(let row = 3; row < rows; row++) {
        for(let col = 0; col < columns - 3; col++) {
            const group = [board[row][col], board[row - 1][col + 1], board[row - 2][col + 2], board[row - 3][col + 3]]
            score += evaluateGroup(group)
        } 
    }
    return score
}

function evaluateGroup(group) {
    let score = 0
    const botPieces = group.filter(cell => cell === BOT).length
    const humanPieces = group.filter(cell => cell === HUMAN).length
    const emptySpaces = group.filter(cell => cell === 0).length

    if(botPieces === 4) {
        score += 100000
    } else if (botPieces === 3 && emptySpaces === 1) {
        score += 100
    } else if(botPieces === 2 && emptySpaces === 2) {
        score += 10
    }

    if(humanPieces === 3 && emptySpaces === 1) {
        score -= 120
    } else if(humanPieces === 2 && emptySpaces === 2) {
        score -= 10
    }

    return score
}

restartButton.addEventListener("click", newGame)
newGame()