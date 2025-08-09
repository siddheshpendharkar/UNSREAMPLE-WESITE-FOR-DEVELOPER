let teamA = [], teamB = [];
let teamAName = "", teamBName = "", oversLimit = 2;
let currentTeam = "A", currentPlayers = [];
let battingTeam = "", bowlingTeam = "";
let tossWinner = "", tossDecision = "";
let battingTeamPlayers = [], bowlingTeamPlayers = [];
let striker = "", nonStriker = "", bowler = "";
let score = 0, wickets = 0, balls = 0, overs = 0;
let target = null, innings = 1;

let playersOut = new Set();
let lastBowler = "";
let waitingForChange = false;

let playerRuns = {};
let playerWickets = {};
let bowlerRuns = {};

const startMatchBtn = document.getElementById("startMatchBtn");

// Match Setup Form Submit
document.getElementById("matchSetupForm").addEventListener("submit", (e) => {
  e.preventDefault();
  teamAName = document.getElementById("teamA").value.trim();
  teamBName = document.getElementById("teamB").value.trim();
  oversLimit = parseInt(document.getElementById("overs").value);

  if (!teamAName || !teamBName || !oversLimit || oversLimit <= 0) {
    alert("Please enter valid team names and overs.");
    return;
  }

  teamA = [];
  teamB = [];
  currentTeam = "A";
  currentPlayers = teamA;

  document.getElementById("teamName").textContent = teamAName;
  document.getElementById("matchSetupForm").style.display = "none";
  document.getElementById("playerEntry").style.display = "block";
  document.getElementById("playerList").innerHTML = "";

  startMatchBtn.style.display = "none";
  document.getElementById("switchTeamBtn").style.display = "inline-block";
});

// Add Player Button
document.getElementById("addPlayerBtn").addEventListener("click", () => {
  const nameInput = document.getElementById("playerNameInput");
  const name = nameInput.value.trim();
  if (!name) {
    alert("Please enter a player name.");
    return;
  }
  if (currentPlayers.length >= 11) {
    alert(`Maximum 11 players allowed for Team ${currentTeam}`);
    return;
  }

  currentPlayers.push(name);
  const li = document.createElement("li");
  li.textContent = name;
  document.getElementById("playerList").appendChild(li);
  nameInput.value = "";
  nameInput.focus();
});

// Switch Team Button
document.getElementById("switchTeamBtn").addEventListener("click", () => {
  if (currentPlayers.length < 2) {
    alert("Please add at least 2 players to continue.");
    return;
  }

  if (currentTeam === "A") {
    currentTeam = "B";
    currentPlayers = teamB;
    document.getElementById("teamName").textContent = teamBName;

    document.getElementById("playerList").innerHTML = "";

    startMatchBtn.style.display = "inline-block";
    document.getElementById("switchTeamBtn").style.display = "none";
  }
});

// Start Match Button
startMatchBtn.addEventListener("click", () => {
  if (teamB.length < 2) {
    alert("Please add at least 2 players for Team B before proceeding.");
    return;
  }
  document.getElementById("playerEntry").style.display = "none";
  startMatchBtn.style.display = "none";

  document.getElementById("tossSection").style.display = "block";
  document.getElementById("tossTeamABtn").textContent = teamAName;
  document.getElementById("tossTeamBBtn").textContent = teamBName;
});

// Toss buttons
document.getElementById("tossTeamABtn").addEventListener("click", () => handleToss(teamAName));
document.getElementById("tossTeamBBtn").addEventListener("click", () => handleToss(teamBName));

function handleToss(winner) {
  tossWinner = winner;
  document.getElementById("batOrBowlSection").style.display = "block";
  document.getElementById("tossTeamABtn").style.display = "none";
  document.getElementById("tossTeamBBtn").style.display = "none";
}

// Toss decision buttons
document.getElementById("batBtn").addEventListener("click", () => handleTossDecision("bat"));
document.getElementById("bowlBtn").addEventListener("click", () => handleTossDecision("bowl"));

function handleTossDecision(decision) {
  tossDecision = decision;

  if (decision === "bat") {
    battingTeam = tossWinner;
    bowlingTeam = (tossWinner === teamAName) ? teamBName : teamAName;
  } else {
    bowlingTeam = tossWinner;
    battingTeam = (tossWinner === teamAName) ? teamBName : teamAName;
  }

  battingTeamPlayers = (battingTeam === teamAName) ? teamA : teamB;
  bowlingTeamPlayers = (bowlingTeam === teamAName) ? teamA : teamB;

  // Reset stats
  playerRuns = {};
  playerWickets = {};
  bowlerRuns = {};
  playersOut.clear();
  lastBowler = "";
  waitingForChange = false;
  score = 0;
  wickets = 0;
  balls = 0;
  innings = 1;
  target = null;

  // Initialize runs and wickets for players
  battingTeamPlayers.forEach(p => playerRuns[p] = 0);
  bowlingTeamPlayers.forEach(p => { playerWickets[p] = 0; bowlerRuns[p] = 0; });

  populatePlayerSelection();

  document.getElementById("tossSection").style.display = "none";
  document.getElementById("playerSelectionScreen").style.display = "block";
}

function populatePlayerSelection() {
  const batsman1Select = document.getElementById("batsman1Select");
  const batsman2Select = document.getElementById("batsman2Select");
  const bowlerSelect = document.getElementById("bowlerSelect");

  batsman1Select.innerHTML = "";
  batsman2Select.innerHTML = "";
  bowlerSelect.innerHTML = "";

  battingTeamPlayers.forEach(player => {
    batsman1Select.innerHTML += `<option value="${player}">${player}</option>`;
    batsman2Select.innerHTML += `<option value="${player}">${player}</option>`;
  });

  bowlingTeamPlayers.forEach(player => {
    bowlerSelect.innerHTML += `<option value="${player}">${player}</option>`;
  });

  document.getElementById("battingTeamName").textContent = battingTeam;
  document.getElementById("bowlingTeamName").textContent = bowlingTeam;
}

// Confirm Players button
document.getElementById("confirmPlayersBtn").addEventListener("click", confirmPlayers);

function confirmPlayers() {
  striker = document.getElementById("batsman1Select").value;
  nonStriker = document.getElementById("batsman2Select").value;
  bowler = document.getElementById("bowlerSelect").value;

  if (striker === nonStriker) {
    alert("Batsmen must be different!");
    return;
  }

  lastBowler = bowler;

  document.getElementById("playerSelectionScreen").style.display = "none";
  document.getElementById("scoreSection").style.display = "block";

  updateScoreDisplay();
  updateBatsmenBowlerInfo();

  if (innings === 2) {
    document.getElementById("targetDisplay").style.display = "block";
    document.getElementById("targetDisplay").textContent = `Target: ${target}`;
  }
}

function addRun(run) {
  score += run;
  balls++;

  // Update runs for striker and bowler
  playerRuns[striker] += run;
  bowlerRuns[bowler] += run;

  // Check if over finished
  const maxBalls = oversLimit * 6;
  const overBalls = balls % 6;
  if (overBalls === 0 && balls < maxBalls && !waitingForChange && wickets < battingTeamPlayers.length - 1) {
    waitingForChange = true;
    showChangePlayersScreen(true); // true means only bowler selection on over end
  }

  // Swap strike on odd runs
  if (run % 2 === 1) {
    [striker, nonStriker] = [nonStriker, striker];
  }

  updateScoreDisplay();
  updateBatsmenBowlerInfo();
  checkInningsOver();
}

function addWicket() {
  wickets++;
  balls++;

  // Mark the current striker as out
  playersOut.add(striker);

  // Update bowler wicket count
  playerWickets[bowler]++;

  waitingForChange = true;
  showChangePlayersScreen();
}

function updateScoreDisplay() {
  overs = Math.floor(balls / 6);
  const ballsLeft = balls % 6;

  document.getElementById("scoreDisplay").textContent = `${battingTeam}: ${score}/${wickets}`;
  document.getElementById("overDisplay").textContent = `Overs: ${overs}.${ballsLeft}`;
}

function updateBatsmenBowlerInfo() {
  const batsmenDiv = document.getElementById("batsmenInfo");
  batsmenDiv.innerHTML = `<strong>Striker:</strong> ${striker} (${playerRuns[striker]} runs) &nbsp;&nbsp; <strong>Non-Striker:</strong> ${nonStriker} (${playerRuns[nonStriker]} runs)`;

  const bowlerDiv = document.getElementById("bowlerInfo");
  const ballsBowled = balls - overs * 6 + (overs * 6); // total balls bowled so far
  const currentOverBalls = balls % 6;
  bowlerDiv.innerHTML = `<strong>Bowler:</strong> ${bowler} | Runs Conceded: ${bowlerRuns[bowler]} | Wickets: ${playerWickets[bowler]} | Over: ${overs}.${currentOverBalls}`;
}

function checkInningsOver() {
  const maxBalls = oversLimit * 6;
  const allOut = wickets >= battingTeamPlayers.length - 1;
  const overFinished = balls >= maxBalls;
  const targetReached = innings === 2 && score >= target;

  if (targetReached || allOut || overFinished) {
    if (innings === 1) {
      alert("Innings Over! Switching sides...");
      startSecondInnings();
    } else {
      declareResult();
    }
  }
}

function startSecondInnings() {
  innings = 2;
  target = score + 1;

  [battingTeam, bowlingTeam] = [bowlingTeam, battingTeam];
  battingTeamPlayers = (battingTeam === teamAName) ? teamA : teamB;
  bowlingTeamPlayers = (bowlingTeam === teamAName) ? teamA : teamB;

  score = 0;
  wickets = 0;
  balls = 0;

  playersOut.clear();
  lastBowler = "";
  waitingForChange = false;

  // Reset runs and wickets
  playerRuns = {};
  playerWickets = {};
  bowlerRuns = {};
  battingTeamPlayers.forEach(p => playerRuns[p] = 0);
  bowlingTeamPlayers.forEach(p => { playerWickets[p] = 0; bowlerRuns[p] = 0; });

  document.getElementById("scoreSection").style.display = "none";
  document.getElementById("targetDisplay").style.display = "none";

  populatePlayerSelection();
  document.getElementById("playerSelectionScreen").style.display = "block";
}

function declareResult() {
  document.getElementById("scoreSection").style.display = "none";

  // Find top scorer and top wicket taker from all players
  let maxRuns = -1, topScorer = "";
  for (const player in playerRuns) {
    if (playerRuns[player] > maxRuns) {
      maxRuns = playerRuns[player];
      topScorer = player;
    }
  }

  let maxWickets = -1, topWicketTaker = "";
  for (const player in playerWickets) {
    if (playerWickets[player] > maxWickets) {
      maxWickets = playerWickets[player];
      topWicketTaker = player;
    }
  }

  let resultText = "";
  if (score >= target) {
    resultText = `<strong>${battingTeam}</strong> won the match!`;
  } else {
    resultText = `<strong>${bowlingTeam}</strong> won the match!`;
  }

  const totalOvers = Math.floor(balls / 6);
  const ballsInCurrentOver = balls % 6;
  const oversPlayed = `${totalOvers}.${ballsInCurrentOver}`;

  // Remove old summary if any
  const existingSummary = document.getElementById("matchSummary");
  if (existingSummary) existingSummary.innerHTML = "";

  const summaryHTML = `
      <h2>🏆 Match Result</h2>
      <p style="font-size:1.4rem;">${resultText}</p>
      <hr style="border-color:#b71c1c66;" />
      <h3>Match Stats</h3>
      <p><strong>Total Runs Scored:</strong> ${score}</p>
      <p><strong>Wickets Fallen:</strong> ${wickets}</p>
      <p><strong>Overs Played:</strong> ${oversPlayed}</p>
      <hr style="border-color:#b71c1c66;" />
      <h3>Top Performers</h3>
      <p><strong>Top Scorer:</strong> ${topScorer} (${maxRuns} runs)</p>
      <p><strong>Top Wicket Taker:</strong> ${topWicketTaker} (${maxWickets} wickets)</p>
  `;

  existingSummary.innerHTML = summaryHTML;
}

function showChangePlayersScreen(overEnded = false) {
  document.getElementById("scoreSection").style.display = "none";
  document.getElementById("changePlayersSection").style.display = "block";

  const newBatsmanSelect = document.getElementById("newBatsmanSelect");
  const newBowlerSelect = document.getElementById("newBowlerSelect");

  newBatsmanSelect.innerHTML = "";
  newBowlerSelect.innerHTML = "";

  if (!overEnded) {
    battingTeamPlayers.forEach(player => {
      if (!playersOut.has(player) && player !== striker && player !== nonStriker) {
        const option = document.createElement("option");
        option.value = player;
        option.textContent = player;
        newBatsmanSelect.appendChild(option);
      }
    });
    newBatsmanSelect.disabled = false;
  } else {
    newBatsmanSelect.innerHTML = '<option value="">-- No Change --</option>';
    newBatsmanSelect.disabled = true;
  }

  bowlingTeamPlayers.forEach(player => {
    if (player !== lastBowler) {
      const option = document.createElement("option");
      option.value = player;
      option.textContent = player;
      newBowlerSelect.appendChild(option);
    }
  });
}

document.getElementById("confirmChangePlayersBtn").addEventListener("click", () => {
  const newBatsmanSelect = document.getElementById("newBatsmanSelect");
  const newBowlerSelect = document.getElementById("newBowlerSelect");

  const selectedBatsman = newBatsmanSelect.value;
  const selectedBowler = newBowlerSelect.value;

  if (!selectedBowler) {
    alert("Please select a new bowler.");
    return;
  }

  if (!newBatsmanSelect.disabled && !selectedBatsman) {
    alert("Please select a new batsman.");
    return;
  }

  if (!newBatsmanSelect.disabled) {
    striker = selectedBatsman;
  }

  bowler = selectedBowler;
  lastBowler = bowler;

  document.getElementById("changePlayersSection").style.display = "none";
  document.getElementById("scoreSection").style.display = "block";

  waitingForChange = false;

  updateScoreDisplay();
  updateBatsmenBowlerInfo();
});
