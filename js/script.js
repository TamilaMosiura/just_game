const NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const TOTAL_SUM = NUMBERS.reduce((a, b) => a + b, 0); // 55

let randomSum;
let missingNumber;
let playerSum;
let computerSum;
let gameOver;
let playerTurn;

const cardGrid = document.getElementById('card-grid');
const playerScoreEl = document.getElementById('player-score');
const computerScoreEl = document.getElementById('computer-score');
const targetSumEl = document.getElementById('target-sum');
const statusEl = document.getElementById('status-message');
const playAgainBtn = document.getElementById('play-again-btn');
const missingHintEl = document.getElementById('missing-hint');

playAgainBtn.addEventListener('click', initGame);

function initGame() {
  randomSum = Math.floor(Math.random() * TOTAL_SUM) + 1;
  missingNumber = NUMBERS[Math.floor(Math.random() * NUMBERS.length)];
  playerSum = 0;
  computerSum = 0;
  gameOver = false;
  playerTurn = true;

  playerScoreEl.textContent = '0';
  computerScoreEl.textContent = '0';
  targetSumEl.textContent = randomSum;
  missingHintEl.textContent = `One card is hidden! (missing: ${missingNumber})`;
  statusEl.textContent = 'Your turn — pick a card!';
  statusEl.className = 'status-message';
  playAgainBtn.classList.remove('visible');

  renderCards();
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function renderCards() {
  cardGrid.innerHTML = '';
  const available = NUMBERS.filter((n) => n !== missingNumber);
  const shuffled = shuffle(available);

  shuffled.forEach((num) => {
    const btn = document.createElement('button');
    btn.className = 'card';
    btn.textContent = num;
    btn.dataset.value = num;
    btn.addEventListener('click', () => onCardClick(btn, num));
    cardGrid.appendChild(btn);
  });
}

function onCardClick(btn, value) {
  if (gameOver || !playerTurn || btn.disabled) return;

  playerSum += value;
  playerScoreEl.textContent = playerSum;
  btn.disabled = true;
  btn.classList.add('player-picked');

  if (checkGameEnd()) return;

  playerTurn = false;
  statusEl.textContent = 'Computer is thinking...';

  setTimeout(computerMove, 600);
}

function computerMove() {
  const available = getAvailableCards();
  if (available.length === 0) {
    endGame('draw', 'No cards left — it\'s a draw!');
    return;
  }

  const btn = pickComputerCard(available);
  const value = parseInt(btn.dataset.value);

  computerSum += value;
  computerScoreEl.textContent = computerSum;
  btn.disabled = true;
  btn.classList.add('computer-picked');

  if (checkGameEnd()) return;

  playerTurn = true;
  statusEl.textContent = 'Your turn — pick a card!';
}

function pickComputerCard(available) {
  const needed = randomSum - computerSum;

  // Try to pick exact match to win
  const exact = available.find((b) => parseInt(b.dataset.value) === needed);
  if (exact) return exact;

  // Pick cards that don't bust, prefer closer to needed
  const safe = available
    .filter((b) => parseInt(b.dataset.value) <= needed)
    .sort((a, b) => parseInt(b.dataset.value) - parseInt(a.dataset.value));

  if (safe.length > 0) return safe[0];

  // All cards bust — pick the smallest to minimize damage
  return available.sort(
    (a, b) => parseInt(a.dataset.value) - parseInt(b.dataset.value)
  )[0];
}

function getAvailableCards() {
  return Array.from(cardGrid.querySelectorAll('.card:not(:disabled)'));
}

function checkGameEnd() {
  const noCards = getAvailableCards().length === 0;

  if (playerSum === randomSum && computerSum === randomSum) {
    endGame('draw', "Both hit the target — it's a draw!");
    return true;
  }
  if (playerSum === randomSum) {
    endGame('win', 'You hit the target! You win!');
    return true;
  }
  if (computerSum === randomSum) {
    endGame('lose', 'Computer hit the target! You lose.');
    return true;
  }
  if (playerSum > randomSum && computerSum > randomSum) {
    endGame('draw', 'Both went over — it\'s a draw!');
    return true;
  }
  if (playerSum > randomSum) {
    endGame('lose', `You went over (${playerSum} > ${randomSum}). You lose!`);
    return true;
  }
  if (computerSum > randomSum) {
    endGame('win', `Computer went over (${computerSum} > ${randomSum}). You win!`);
    return true;
  }

  if (noCards) {
    const playerDiff = Math.abs(randomSum - playerSum);
    const compDiff = Math.abs(randomSum - computerSum);
    if (playerDiff < compDiff) {
      endGame('win', `No cards left! You\'re closer (${playerSum} vs ${computerSum}). You win!`);
    } else if (compDiff < playerDiff) {
      endGame('lose', `No cards left! Computer is closer (${computerSum} vs ${playerSum}). You lose.`);
    } else {
      endGame('draw', "No cards left — it's a draw!");
    }
    return true;
  }

  return false;
}

function endGame(result, message) {
  gameOver = true;
  statusEl.textContent = message;
  statusEl.className = `status-message ${result}`;
  playAgainBtn.classList.add('visible');

  // Disable remaining cards
  cardGrid.querySelectorAll('.card:not(:disabled)').forEach((btn) => {
    btn.disabled = true;
  });
}

// Start
initGame();
