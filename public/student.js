const socket = io();
const app = document.getElementById('studentApp');
let currentState = null;
let myResult = null;
const studentId = localStorage.getItem('studentVibeStudentId') || crypto.randomUUID();
localStorage.setItem('studentVibeStudentId', studentId);
let nickname = localStorage.getItem('studentVibeNickname') || '';

function renderIntroForm() {
  app.innerHTML = `
    <div class="card mobile-card">
      <div class="pill">SUNY Geneseo Live Activity</div>
      <h1>Join the session</h1>
      <p class="lead">Type your first name or nickname. Then wait for the presenter to begin.</p>
      <label class="label">Nickname</label>
      <input id="nicknameInput" class="text-input" maxlength="25" placeholder="Example: Maya" value="${nickname}" />
      <button id="joinBtn" class="primary-btn">Join</button>
    </div>
  `;

  document.getElementById('joinBtn').onclick = () => {
    nickname = document.getElementById('nicknameInput').value.trim();
    if (!nickname) return alert('Please enter a nickname.');
    localStorage.setItem('studentVibeNickname', nickname);
    socket.emit('register:student', { studentId, nickname });
  };
}

function renderWaiting(message = 'Please wait for the presenter to start the next step.') {
  app.innerHTML = `
    <div class="card mobile-card center-card">
      <div class="pulse-dot"></div>
      <h1>${message}</h1>
      <p>Your phone will update automatically when the presenter changes the screen.</p>
    </div>
  `;
}

function renderQuestion() {
  const q = currentState.currentQuestion;
  if (!q) return renderWaiting();

  const selected = JSON.parse(localStorage.getItem('studentAnswers') || '{}')[q.id];

  app.innerHTML = `
    <div class="card mobile-card">
      <div class="pill">Question ${currentState.questionIndex + 1} of ${currentState.questions.length}</div>
      <h1>${q.prompt}</h1>
      <div class="options-list">
        ${q.options.map((option, index) => `
          <button class="answer-btn ${selected === index ? 'selected' : ''}" data-index="${index}">
            <span class="answer-letter">${String.fromCharCode(65 + index)}</span>
            <span>${option}</span>
          </button>
        `).join('')}
      </div>
      <p class="muted">You can change your answer at any time before the presenter moves on.</p>
    </div>
  `;

  document.querySelectorAll('.answer-btn').forEach((btn) => {
    btn.onclick = () => {
      const optionIndex = Number(btn.dataset.index);
      const answers = JSON.parse(localStorage.getItem('studentAnswers') || '{}');
      answers[q.id] = optionIndex;
      localStorage.setItem('studentAnswers', JSON.stringify(answers));
      socket.emit('student:answer', { questionId: q.id, optionIndex });
      renderQuestion();
    };
  });
}

function renderResult() {
  if (!myResult || !myResult.profile) {
    return renderWaiting('Building your result...');
  }

  const greeting = nickname ? `Hi ${nickname},` : 'Hi there,';

  app.innerHTML = `
    <div class="card mobile-card">
      <div class="pill">${greeting}</div>
      <h1>${myResult.type} — ${myResult.profile.title}</h1>
      <p class="lead">This is your Student Vibe reflection based on how you answered today.</p>

      <div class="result-block">
        <h3>Your strengths</h3>
        <ul>
          ${myResult.profile.strengths.map((s) => `<li>${s}</li>`).join('')}
        </ul>
      </div>

      <div class="result-block">
        <h3>Your school team superpower</h3>
        <p>${myResult.profile.superpower}</p>
      </div>

      <div class="result-block">
        <h3>Your growth tip</h3>
        <p>${myResult.profile.growth}</p>
      </div>
    </div>
  `;
}

socket.on('connect', () => {
  if (nickname) {
    socket.emit('register:student', { studentId, nickname });
  } else {
    renderIntroForm();
  }
});

socket.on('state:update', (state) => {
  currentState = state;
  if (!nickname) return renderIntroForm();

  if (state.phase === 'welcome') {
    myResult = null;
    localStorage.removeItem('studentAnswers');
    renderWaiting('You are connected. Please wait for the presenter to begin.');
  } else if (state.phase === 'questions') {
    renderQuestion();
  } else if (state.phase === 'results' || state.phase === 'visuals') {
    renderResult();
  }
});

socket.on('student:result', (result) => {
  myResult = result;
  if (currentState && (currentState.phase === 'results' || currentState.phase === 'visuals')) {
    renderResult();
  }
});
