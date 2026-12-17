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