// ============================================
// Battleship RL Blog - Interactive Visualizations
// ============================================

// Global configuration
const BOARD_SIZE = 5;
const COLORS = {
  water: '#3498db',
  hit: '#e74c3c',
  miss: '#95a5a6',
  optimal: '#27ae60',
  candidate: '#f39c12',
  sunk: '#c0392b',
  hover: '#2980b9'
};

// ============================================
// Utility Functions
// ============================================

function createBoard(containerId, size, onClick) {
  const container = document.getElementById(containerId);
  if (!container) return null;
  
  container.innerHTML = '';
  container.style.gridTemplateColumns = `repeat(${size}, 40px)`;
  
  const cells = [];
  for (let i = 0; i < size * size; i++) {
    const cell = document.createElement('div');
    cell.className = 'cell';
    cell.dataset.index = i;
    cell.dataset.row = Math.floor(i / size);
    cell.dataset.col = i % size;
    
    if (onClick) {
      cell.addEventListener('click', () => onClick(i, cell));
    }
    
    container.appendChild(cell);
    cells.push(cell);
  }
  
  return cells;
}

function getAdjacentCells(index, size) {
  const row = Math.floor(index / size);
  const col = index % size;
  const adjacent = [];
  
  if (row > 0) adjacent.push(index - size);        // up
  if (row < size - 1) adjacent.push(index + size); // down
  if (col > 0) adjacent.push(index - 1);           // left
  if (col < size - 1) adjacent.push(index + 1);    // right
  
  return adjacent;
}

function placeShipsRandomly(size, shipLengths) {
  const ships = [];
  const occupied = new Set();
  
  for (const length of shipLengths) {
    let placed = false;
    let attempts = 0;
    
    while (!placed && attempts < 100) {
      attempts++;
      const horizontal = Math.random() < 0.5;
      const maxRow = horizontal ? size : size - length + 1;
      const maxCol = horizontal ? size - length + 1 : size;
      
      const startRow = Math.floor(Math.random() * maxRow);
      const startCol = Math.floor(Math.random() * maxCol);
      
      const cells = [];
      let valid = true;
      
      for (let i = 0; i < length; i++) {
        const row = horizontal ? startRow : startRow + i;
        const col = horizontal ? startCol + i : startCol;
        const index = row * size + col;
        
        if (occupied.has(index)) {
          valid = false;
          break;
        }
        cells.push(index);
      }
      
      if (valid) {
        cells.forEach(c => occupied.add(c));
        ships.push({ cells, hits: new Set(), sunk: false });
        placed = true;
      }
    }
  }
  
  return ships;
}

// ============================================
// 1. Play Game Demo
// ============================================

let playGameState = {
  cells: null,
  ships: null,
  shots: 0,
  hits: 0,
  gameOver: false
};

function initPlayGame() {
  const size = BOARD_SIZE;
  playGameState.ships = placeShipsRandomly(size, [3, 2]);
  playGameState.shots = 0;
  playGameState.hits = 0;
  playGameState.gameOver = false;
  
  playGameState.cells = createBoard('play-board', size, handlePlayClick);
  updatePlayMetrics();
  document.getElementById('game-message').textContent = 'Click cells to find the hidden ships!';
}

function handlePlayClick(index, cell) {
  if (playGameState.gameOver || cell.classList.contains('hit') || cell.classList.contains('miss')) {
    return;
  }
  
  playGameState.shots++;
  
  // Check if hit
  let isHit = false;
  for (const ship of playGameState.ships) {
    if (ship.cells.includes(index)) {
      isHit = true;
      ship.hits.add(index);
      
      // Check if sunk
      if (ship.hits.size === ship.cells.length) {
        ship.sunk = true;
        ship.cells.forEach(c => {
          playGameState.cells[c].classList.remove('hit');
          playGameState.cells[c].classList.add('sunk');
        });
      }
      break;
    }
  }
  
  if (isHit) {
    playGameState.hits++;
    cell.classList.add('hit');
    cell.textContent = '💥';
  } else {
    cell.classList.add('miss');
    cell.textContent = '•';
  }
  
  updatePlayMetrics();
  
  // Check win
  if (playGameState.ships.every(s => s.sunk)) {
    playGameState.gameOver = true;
    const efficiency = Math.round((playGameState.hits / playGameState.shots) * 100);
    document.getElementById('game-message').textContent = 
      `🎉 You won in ${playGameState.shots} shots! (${efficiency}% efficiency)`;
  }
}

function updatePlayMetrics() {
  document.getElementById('shots-taken').textContent = playGameState.shots;
  document.getElementById('hits-count').textContent = playGameState.hits;
  document.getElementById('ships-remaining').textContent = 
    playGameState.ships.filter(s => !s.sunk).length;
}

function resetPlayGame() {
  initPlayGame();
}

// ============================================
// 2. Parity Pattern Explorer
// ============================================

let parityState = {
  cells: null,
  size: BOARD_SIZE
};

function initParityDemo() {
  parityState.cells = createBoard('parity-board', parityState.size);
  updateParityPattern(2);
}

function updateParityPattern(minLength) {
  minLength = parseInt(minLength);
  document.getElementById('parity-value').textContent = minLength;
  
  let optimalCount = 0;
  const size = parityState.size;
  
  for (let i = 0; i < size * size; i++) {
    const row = Math.floor(i / size);
    const col = i % size;
    const cell = parityState.cells[i];
    
    // Reset
    cell.className = 'cell';
    cell.textContent = '';
    
    // Check if on parity pattern
    // For length L, we check cells where (row + col) % L == 0
    if ((row + col) % minLength === 0) {
      cell.classList.add('optimal');
      optimalCount++;
    }
  }
  
  document.getElementById('cells-to-check').textContent = optimalCount;
  document.getElementById('coverage-percent').textContent = 
    Math.round((optimalCount / (size * size)) * 100) + '%';
}

// ============================================
// 3. Target Mode Demo
// ============================================

let targetDemoState = {
  cells: null,
  step: 0,
  hitCell: 12, // Center of 5x5
  ship: [11, 12, 13], // Horizontal ship through center
  phases: []
};

function initTargetDemo() {
  const size = BOARD_SIZE;
  targetDemoState.cells = createBoard('target-board', size);
  targetDemoState.step = 0;
  
  // Define the phases
  targetDemoState.phases = [
    {
      description: "<strong>Phase 1:</strong> Initial hit! The ship could extend in any direction. Try all adjacent cells.",
      hits: [12],
      candidates: [7, 11, 13, 17],
      misses: []
    },
    {
      description: "<strong>Phase 2:</strong> Tried up (7) - miss! Still 3 directions to check.",
      hits: [12],
      candidates: [11, 13, 17],
      misses: [7]
    },
    {
      description: "<strong>Phase 3:</strong> Tried left (11) - HIT! Now we know: ship is horizontal.",
      hits: [11, 12],
      candidates: [10, 13], // Only horizontal neighbors now
      misses: [7]
    },
    {
      description: "<strong>Phase 4:</strong> Following the line right (13) - HIT! Ship sunk! 🎉",
      hits: [11, 12, 13],
      candidates: [],
      misses: [7],
      sunk: true
    }
  ];
  
  renderTargetPhase(0);
}

function renderTargetPhase(phaseIndex) {
  const phase = targetDemoState.phases[phaseIndex];
  const size = BOARD_SIZE;
  
  // Reset all cells
  targetDemoState.cells.forEach(cell => {
    cell.className = 'cell';
    cell.textContent = '';
  });
  
  // Render misses
  phase.misses.forEach(i => {
    targetDemoState.cells[i].classList.add('miss');
    targetDemoState.cells[i].textContent = '•';
  });
  
  // Render hits
  phase.hits.forEach(i => {
    if (phase.sunk) {
      targetDemoState.cells[i].classList.add('sunk');
    } else {
      targetDemoState.cells[i].classList.add('hit');
    }
    targetDemoState.cells[i].textContent = '💥';
  });
  
  // Render candidates
  phase.candidates.forEach(i => {
    targetDemoState.cells[i].classList.add('candidate');
    targetDemoState.cells[i].textContent = '?';
  });
  
  document.getElementById('target-explanation').innerHTML = phase.description;
}

function targetModeStep() {
  targetDemoState.step = (targetDemoState.step + 1) % targetDemoState.phases.length;
  renderTargetPhase(targetDemoState.step);
}

function resetTargetDemo() {
  targetDemoState.step = 0;
  renderTargetPhase(0);
}

// ============================================
// 4. Probability Heatmap Demo
// ============================================

let probDemoState = {
  cells: null,
  ships: null,
  revealed: new Set(),
  shots: 0
};

function initProbDemo() {
  const size = BOARD_SIZE;
  probDemoState.ships = placeShipsRandomly(size, [3, 2]);
  probDemoState.revealed = new Set();
  probDemoState.shots = 0;
  
  probDemoState.cells = createBoard('probability-board', size);
  updateProbHeatmap();
  document.getElementById('prob-shots').textContent = '0';
  document.getElementById('prob-efficiency').textContent = '-';
}

function computeProbabilities() {
  const size = BOARD_SIZE;
  const probs = new Array(size * size).fill(0);
  const revealed = probDemoState.revealed;
  
  // Get remaining ship lengths (simplified - assume we know exact ships)
  const remainingShips = probDemoState.ships
    .filter(s => !s.sunk)
    .map(s => s.cells.length);
  
  // For each remaining ship length, count valid placements
  for (const length of remainingShips) {
    // Horizontal placements
    for (let row = 0; row < size; row++) {
      for (let col = 0; col <= size - length; col++) {
        let valid = true;
        const cells = [];
        
        for (let i = 0; i < length; i++) {
          const index = row * size + col + i;
          cells.push(index);
          
          // Check if this cell is a miss
          if (revealed.has(index) && !isHit(index)) {
            valid = false;
            break;
          }
        }
        
        if (valid) {
          cells.forEach(c => { if (!revealed.has(c)) probs[c]++; });
        }
      }
    }
    
    // Vertical placements
    for (let row = 0; row <= size - length; row++) {
      for (let col = 0; col < size; col++) {
        let valid = true;
        const cells = [];
        
        for (let i = 0; i < length; i++) {
          const index = (row + i) * size + col;
          cells.push(index);
          
          if (revealed.has(index) && !isHit(index)) {
            valid = false;
            break;
          }
        }
        
        if (valid) {
          cells.forEach(c => { if (!revealed.has(c)) probs[c]++; });
        }
      }
    }
  }
  
  // Normalize
  const maxProb = Math.max(...probs, 1);
  return probs.map(p => p / maxProb);
}

function isHit(index) {
  for (const ship of probDemoState.ships) {
    if (ship.cells.includes(index)) return true;
  }
  return false;
}

function updateProbHeatmap() {
  const probs = computeProbabilities();
  
  probDemoState.cells.forEach((cell, i) => {
    cell.className = 'cell';
    cell.textContent = '';
    
    if (probDemoState.revealed.has(i)) {
      if (isHit(i)) {
        // Check if sunk
        const ship = probDemoState.ships.find(s => s.cells.includes(i));
        if (ship && ship.sunk) {
          cell.classList.add('sunk');
        } else {
          cell.classList.add('hit');
        }
        cell.textContent = '💥';
      } else {
        cell.classList.add('miss');
        cell.textContent = '•';
      }
    } else {
      // Show probability as color intensity
      const intensity = probs[i];
      if (intensity > 0) {
        const green = Math.round(46 + (1 - intensity) * 100);
        const blue = Math.round(204 - intensity * 100);
        cell.style.background = `rgb(39, ${green}, ${blue})`;
        
        // Show percentage for high-prob cells
        if (intensity > 0.5) {
          cell.textContent = Math.round(intensity * 100);
          cell.style.fontSize = '12px';
        }
      }
    }
  });
}

function probDemoShoot() {
  const probs = computeProbabilities();
  
  // Find highest probability unrevealed cell
  let maxProb = -1;
  let maxIndex = -1;
  
  probs.forEach((p, i) => {
    if (!probDemoState.revealed.has(i) && p > maxProb) {
      maxProb = p;
      maxIndex = i;
    }
  });
  
  if (maxIndex === -1) return; // All cells revealed
  
  // Reveal the cell
  probDemoState.revealed.add(maxIndex);
  probDemoState.shots++;
  
  // Check if ship sunk
  for (const ship of probDemoState.ships) {
    if (ship.cells.includes(maxIndex)) {
      ship.hits = ship.hits || new Set();
      ship.hits.add(maxIndex);
      if (ship.hits.size === ship.cells.length) {
        ship.sunk = true;
      }
    }
  }
  
  updateProbHeatmap();
  document.getElementById('prob-shots').textContent = probDemoState.shots;
  
  // Check if all sunk
  if (probDemoState.ships.every(s => s.sunk)) {
    const efficiency = Math.round((probDemoState.ships.reduce((sum, s) => sum + s.cells.length, 0) / probDemoState.shots) * 100);
    document.getElementById('prob-efficiency').textContent = efficiency + '%';
  }
}

function resetProbDemo() {
  initProbDemo();
}

// ============================================
// 5. Training Progression Visualization
// ============================================

function updateTrainingViz(value) {
  const step = parseInt(value);
  const stepK = Math.round(step * 20); // 0-2000K
  
  document.getElementById('training-step').textContent = 
    stepK >= 1000 ? (stepK / 1000).toFixed(1) + 'M' : stepK + 'K';
  
  // Simulate learning curves
  // Adjacency: starts low, rises quickly
  // Miss-adjacent: starts high (~75%), drops slowly
  
  let adjRate, missAdjRate, description;
  
  if (step < 10) {
    adjRate = 20 + step * 3;
    missAdjRate = 75 - step * 2;
    description = "Early training: Mostly random behavior, minimal strategy.";
  } else if (step < 30) {
    adjRate = 50 + (step - 10) * 2.5;
    missAdjRate = 55 - (step - 10) * 1;
    description = "Learning begins: Agent starts following up on hits.";
  } else if (step < 60) {
    adjRate = 100;
    missAdjRate = 35 - (step - 30) * 0.3;
    description = "Target mode mastered: 100% adjacency rate achieved!";
  } else {
    adjRate = 100;
    missAdjRate = Math.max(21.5, 26 - (step - 60) * 0.1);
    description = "Hunt mode emerging: Parity patterns being discovered.";
  }
  
  if (step >= 95) {
    description = "Fully trained: Both hunt mode (parity) and target mode (adjacency) learned!";
  }
  
  document.getElementById('adj-rate').textContent = Math.round(adjRate) + '%';
  document.getElementById('miss-adj-rate').textContent = missAdjRate.toFixed(1) + '%';
  document.getElementById('training-description').textContent = description;
}

// ============================================
// 6. Convolution Filter Visualization
// ============================================

function initConvFilterViz() {
  // Create filter visualization
  const filterBoard = document.getElementById('filter-board');
  if (!filterBoard) return;
  
  filterBoard.innerHTML = '';
  filterBoard.style.gridTemplateColumns = 'repeat(3, 40px)';
  
  // Checkerboard detector filter
  const filterValues = [1, -1, 1, -1, 2, -1, 1, -1, 1];
  
  filterValues.forEach(v => {
    const cell = document.createElement('div');
    cell.className = 'cell';
    cell.style.background = v > 0 ? '#27ae60' : '#e74c3c';
    cell.textContent = v > 0 ? '+' : '-';
    filterBoard.appendChild(cell);
  });
  
  // Create detected pattern
  const patternBoard = document.getElementById('detected-pattern');
  if (!patternBoard) return;
  
  patternBoard.innerHTML = '';
  patternBoard.style.gridTemplateColumns = 'repeat(3, 40px)';
  
  for (let i = 0; i < 9; i++) {
    const cell = document.createElement('div');
    cell.className = 'cell';
    cell.style.background = (Math.floor(i/3) + i%3) % 2 === 0 ? '#27ae60' : '#3498db';
    patternBoard.appendChild(cell);
  }
}

// ============================================
// 7. Play Against Agent Demo
// ============================================

let vsAgentState = {
  cells: null,
  playerShips: new Set(),
  agentShots: new Set(),
  placing: true,
  gameRunning: false,
  shots: 0,
  hits: 0
};

function initVsAgentGame() {
  const size = BOARD_SIZE;
  vsAgentState.playerShips = new Set();
  vsAgentState.agentShots = new Set();
  vsAgentState.placing = true;
  vsAgentState.gameRunning = false;
  vsAgentState.shots = 0;
  vsAgentState.hits = 0;
  
  vsAgentState.cells = createBoard('vs-agent-board', size, handleVsAgentClick);
  document.getElementById('agent-status').textContent = 
    'Click 5 cells to place your ships, then click "Start Game"';
  document.getElementById('agent-shots').textContent = '0';
  document.getElementById('agent-hits').textContent = '0';
}

function handleVsAgentClick(index, cell) {
  if (!vsAgentState.placing) return;
  
  if (vsAgentState.playerShips.has(index)) {
    vsAgentState.playerShips.delete(index);
    cell.classList.remove('optimal');
    cell.textContent = '';
  } else if (vsAgentState.playerShips.size < 5) {
    vsAgentState.playerShips.add(index);
    cell.classList.add('optimal');
    cell.textContent = '🚢';
  }
  
  document.getElementById('agent-status').textContent = 
    `Ships placed: ${vsAgentState.playerShips.size}/5. ${vsAgentState.playerShips.size === 5 ? 'Click "Start Game"!' : ''}`;
}

function startAgentGame() {
  if (vsAgentState.playerShips.size < 5) {
    document.getElementById('agent-status').textContent = 'Place 5 ship cells first!';
    return;
  }
  
  vsAgentState.placing = false;
  vsAgentState.gameRunning = true;
  document.getElementById('agent-status').textContent = 'Agent is thinking...';
  
  // Start agent playing
  agentPlay();
}

function agentPlay() {
  if (!vsAgentState.gameRunning) return;
  
  const size = BOARD_SIZE;
  
  // Simple "smart" agent: random with adjacency follow-up
  let target = -1;
  
  // First, check for unsunk hits to follow up
  const hits = [];
  vsAgentState.agentShots.forEach(shot => {
    if (vsAgentState.playerShips.has(shot)) {
      hits.push(shot);
    }
  });
  
  // Find adjacent cells to hits that haven't been shot
  for (const hit of hits) {
    const adj = getAdjacentCells(hit, size);
    for (const a of adj) {
      if (!vsAgentState.agentShots.has(a)) {
        target = a;
        break;
      }
    }
    if (target !== -1) break;
  }
  
  // If no adjacency target, use parity pattern
  if (target === -1) {
    const candidates = [];
    for (let i = 0; i < size * size; i++) {
      if (!vsAgentState.agentShots.has(i)) {
        const row = Math.floor(i / size);
        const col = i % size;
        if ((row + col) % 2 === 0) {
          candidates.push(i);
        }
      }
    }
    
    // If no parity candidates, use any remaining
    if (candidates.length === 0) {
      for (let i = 0; i < size * size; i++) {
        if (!vsAgentState.agentShots.has(i)) {
          candidates.push(i);
        }
      }
    }
    
    if (candidates.length > 0) {
      target = candidates[Math.floor(Math.random() * candidates.length)];
    }
  }
  
  if (target === -1) {
    document.getElementById('agent-status').textContent = 'Agent has shot everywhere!';
    return;
  }
  
  // Make the shot
  vsAgentState.agentShots.add(target);
  vsAgentState.shots++;
  
  const cell = vsAgentState.cells[target];
  
  if (vsAgentState.playerShips.has(target)) {
    cell.classList.remove('optimal');
    cell.classList.add('hit');
    cell.textContent = '💥';
    vsAgentState.hits++;
  } else {
    cell.classList.add('miss');
    cell.textContent = '•';
  }
  
  document.getElementById('agent-shots').textContent = vsAgentState.shots;
  document.getElementById('agent-hits').textContent = vsAgentState.hits;
  
  // Check win
  if (vsAgentState.hits === vsAgentState.playerShips.size) {
    vsAgentState.gameRunning = false;
    document.getElementById('agent-status').textContent = 
      `Agent found all ships in ${vsAgentState.shots} shots!`;
    return;
  }
  
  document.getElementById('agent-status').textContent = `Agent shot cell (${Math.floor(target/size)}, ${target%size})`;
  
  // Continue playing
  setTimeout(agentPlay, 500);
}

function resetAgentGame() {
  initVsAgentGame();
}

// ============================================
// Initialize all demos on page load
// ============================================

document.addEventListener('DOMContentLoaded', function() {
  initPlayGame();
  initParityDemo();
  initTargetDemo();
  initProbDemo();
  initConvFilterViz();
  initVsAgentGame();
  updateTrainingViz(100);
});

// Also try to init after a short delay (for Quarto rendering)
setTimeout(function() {
  if (!document.getElementById('play-board')?.children.length) {
    initPlayGame();
  }
  if (!document.getElementById('parity-board')?.children.length) {
    initParityDemo();
  }
  if (!document.getElementById('target-board')?.children.length) {
    initTargetDemo();
  }
  if (!document.getElementById('probability-board')?.children.length) {
    initProbDemo();
  }
  if (!document.getElementById('filter-board')?.children.length) {
    initConvFilterViz();
  }
  if (!document.getElementById('vs-agent-board')?.children.length) {
    initVsAgentGame();
  }
}, 500);
