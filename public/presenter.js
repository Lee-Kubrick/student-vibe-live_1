const socket = io();
const app = document.getElementById('presenterApp');
let currentState = null;
let config = null;
let presenterKey = localStorage.getItem('presenterKey') || '';

const dimensionGuide = [
  {
    title: 'I vs E',
    left: 'I = Introversion: recharge with quiet time, reflection, and smaller social settings.<br><br><strong>Examples:</strong> Billie Eilish, Emma Watson.',
    right: 'E = Extraversion: recharge through talking, activity, and being around other people.<br><br><strong>Examples:</strong> Taylor Swift, Dwayne Johnson.'
  },
  {
    title: 'S vs N',
    left: 'S = Sensing: focus on facts, details, examples, and what is happening right now.<br><br><strong>Examples:</strong> Simone Biles, Serena Williams.',
    right: 'N = Intuition: focus on patterns, possibilities, imagination, and big-picture ideas.<br><br><strong>Examples:</strong> Steve Jobs, Walt Disney.'
  },
  {
    title: 'T vs F',
    left: 'T = Thinking: make decisions by logic, consistency, and what seems fair or effective.<br><br><strong>Examples:</strong> Mark Cuban, Gordon Ramsay.',
    right: 'F = Feeling: make decisions by values, empathy, and how choices affect people.<br><br><strong>Examples:</strong> Oprah Winfrey, Princess Diana.'
  },
  {
    title: 'J vs P',
    left: 'J = Judging: prefer structure, planning, clear decisions, and knowing the path ahead.<br><br><strong>Examples:</strong> Beyoncé, Michelle Obama.',
    right: 'P = Perceiving: prefer flexibility, openness, spontaneity, and adapting as things change.<br><br><strong>Examples:</strong> Bruno Mars, Miley Cyrus.'
  }
];

fetch('/api/config').then((r) => r.json()).then((data) => {
  config = data;
  renderLogin();
});

function getLetter(index) {
  return String.fromCharCode(65 + index);
}

function makeClusterDots(count, label) {
  const safeCount = Math.min(count, 40);

  return `
    <div class="cluster-card">
      <div class="cluster-header">
        <span class="cluster-letter">${label}</span>
        <strong>${count}</strong>
      </div>
      <div class="cluster-field">
        ${Array.from({ length: safeCount }).map((_, i) => {
          const angle = i * 0.95;
          const radius = Math.min(24, 3 + Math.sqrt(i) * 3.4);

          const x = 50 + Math.cos(angle) * radius;
          const y = 50 + Math.sin(angle) * radius;

          const side = i % 4;
          const start =
            side === 0 ? '--start-x:-120%; --start-y:50%;' :
            side === 1 ? '--start-x:220%; --start-y:50%;' :
            side === 2 ? '--start-x:50%; --start-y:-120%;' :
                         '--start-x:50%; --start-y:220%;';

          const delay = Math.min(i * 0.04, 1.2);

          return `
            <span
              class="vibe-dot fly-in-dot"
              style="
                left:calc(${x}% - 6px);
                top:calc(${y}% - 6px);
                ${start}
                animation-delay:${delay}s;
              ">
            </span>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

function makeJoinDots(count) {
  const safeCount = Math.min(count, 120);

  return Array.from({ length: safeCount }).map((_, i) => {
    const angle = i * 0.9;
    const radius = Math.min(40, 3 + Math.sqrt(i) * 4.2);

    const x = 50 + Math.cos(angle) * radius;
    const y = 50 + Math.sin(angle) * radius;

    const side = i % 4;
    const start =
      side === 0 ? '--start-x:-120%; --start-y:50%;' :
      side === 1 ? '--start-x:220%; --start-y:50%;' :
      side === 2 ? '--start-x:50%; --start-y:-120%;' :
                   '--start-x:50%; --start-y:220%;';

    const delay = Math.min(i * 0.04, 1.5);

    return `
      <span 
        class="join-dot fly-in-dot" 
        style="
          left:calc(${x}% - 7px);
          top:calc(${y}% - 7px);
          ${start}
          animation-delay:${delay}s;
        ">
      </span>
    `;
  }).join('');
}

function dualBar(left, right, leftLabel, rightLabel) {
  const total = Math.max(1, left + right);
  const leftPct = (left / total) * 100;
  const rightPct = (right / total) * 100;

  return `
    <div class="dimension-bar">
      <div class="dimension-bar-top">
        <span>${leftLabel}</span>
        <strong>${left} vs ${right}</strong>
        <span>${rightLabel}</span>
      </div>
      <div class="bar-track split-track">
        <div class="bar-fill left-fill" style="width:${leftPct}%"></div>
        <div class="bar-fill right-fill" style="width:${rightPct}%"></div>
      </div>
    </div>
  `;
}

function renderLogin() {
  app.innerHTML = `
    <div class="card presenter-card narrow">
      <div class="pill">Presenter access</div>
      <h1>Presenter Login</h1>
      <p>Enter your presenter key. In your local project it is stored in server.js or an environment variable.</p>
      <label class="label">Presenter key</label>
      <input id="presenterKeyInput" class="text-input" value="${presenterKey}" placeholder="Example: geneseo-demo" />
      <button id="loginBtn" class="primary-btn">Open Presenter Screen</button>
      <p class="muted">Join link: ${config ? config.joinUrl : 'Loading...'}</p>
    </div>
  `;
  document.getElementById('loginBtn').onclick = () => {
    presenterKey = document.getElementById('presenterKeyInput').value.trim();
    localStorage.setItem('presenterKey', presenterKey);
    socket.emit('register:presenter', { key: presenterKey });
  };
}

function renderWelcome() {
  app.innerHTML = `
    <div class="presenter-layout welcome-layout">
      <section class="hero-panel">
        <div class="geneseo-tag">Welcome to SUNY Geneseo!</div>
        <h1>Scan to join the live Student Vibe session</h1>
        <p>Students open the camera on their phones, scan the QR code, and enter a nickname. You can begin when the room is ready.</p>
        <div class="button-row">
          <button id="nextBtn" class="primary-btn">Start Question 1</button>
          <button id="resetBtn" class="ghost-btn">Reset Session</button>
        </div>
      </section>

      <section class="qr-panel">
        <img class="qr-image" src="${config.qrDataUrl}" alt="QR code to join" />
        <div class="join-link">${config.joinUrl}</div>
        <h2>${currentState.studentCount} students joined</h2>
      </section>

      <section class="join-viz-panel">
        <h3>Live join energy</h3>
        <div class="join-field">${makeJoinDots(currentState.studentCount)}</div>
      </section>
    </div>
  `;
  bindControls();
}

function renderQuestion() {
  const q = currentState.currentQuestion;
  const tallies = currentState.tallies;
  const total = tallies.reduce((a, b) => a + b, 0);

  app.innerHTML = `
    <div class="presenter-layout question-layout">
      <section class="question-panel">
        <div class="pill">Question ${currentState.questionIndex + 1} / ${currentState.questions.length}</div>
        <h1>${q.prompt}</h1>
        <div class="option-grid">
          ${q.options.map((option, index) => `
            <div class="option-card">
              <div class="option-top">
                <span class="cluster-letter">${getLetter(index)}</span>
                <strong>${tallies[index]}</strong>
              </div>
              <p>${option}</p>
            </div>
          `).join('')}
        </div>
        <div class="button-row top-space">
          <button id="prevBtn" class="ghost-btn">Previous</button>
          <button id="nextBtn" class="primary-btn">Next</button>
          <button id="resetBtn" class="ghost-btn">Reset</button>
        </div>
        <p class="muted">Responses received on this question: ${total}</p>
      </section>

      <section class="clusters-panel">
        ${tallies.map((count, index) => makeClusterDots(count, getLetter(index))).join('')}
      </section>
    </div>
  `;
  bindControls();
}

function renderResults() {
  const summary = currentState.summary;
  const sortedTypes = Object.entries(summary.typeCounts).sort((a, b) => b[1] - a[1]);
  const dim = summary.dimensionCounts;

  app.innerHTML = `
    <div class="presenter-layout results-layout">
      <section class="results-main">
        <div class="pill">Class Summary</div>
        <h1>What this room looks like today</h1>
        <p>Total students with results: ${summary.totalStudents}</p>

        <div class="summary-grid">
          <div class="summary-card"><h3>I vs E</h3><p>${dim.I} / ${dim.E}</p></div>
          <div class="summary-card"><h3>S vs N</h3><p>${dim.S} / ${dim.N}</p></div>
          <div class="summary-card"><h3>T vs F</h3><p>${dim.T} / ${dim.F}</p></div>
          <div class="summary-card"><h3>J vs P</h3><p>${dim.J} / ${dim.P}</p></div>
        </div>

        <h2>Most common profiles</h2>
        <div class="type-list">
          ${sortedTypes.length ? sortedTypes.slice(0, 8).map(([type, count]) => `
            <div class="type-row"><span>${type}</span><strong>${count}</strong></div>
          `).join('') : '<p>No results yet.</p>'}
        </div>

        <div class="button-row top-space">
          <button id="prevBtn" class="ghost-btn">Back to Last Question</button>
          <button id="nextBtn" class="primary-btn">Open Visualization Page</button>
          <button id="resetBtn" class="ghost-btn">Reset Session</button>
        </div>
      </section>

      <section class="insight-panel">
        <div class="summary-card tall">
          <h3>What the letters mean</h3>
          <div class="definition-list">
            ${dimensionGuide.map((item) => `
              <div class="definition-item">
                <h4>${item.title}</h4>
                <p><strong>${item.left.split(':')[0]}:</strong>${item.left.split(':').slice(1).join(':')}</p>
                <p><strong>${item.right.split(':')[0]}:</strong>${item.right.split(':').slice(1).join(':')}</p>
              </div>
            `).join('')}
          </div>
        </div>
      </section>
    </div>
  `;
  bindControls();
}

function renderVisuals() {
  const summary = currentState.summary;
  const dim = summary.dimensionCounts;
  const quadrants = summary.quadrantCounts;
  const sortedTypes = Object.entries(summary.typeCounts).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const bubbleMax = Math.max(1, ...sortedTypes.map(([, count]) => count));

  app.innerHTML = `
    <div class="presenter-layout visuals-layout">
      <section class="visuals-main">
        <div class="pill">Live visualization page</div>
        <h1>Patterns and energy in the room</h1>
        <p>Use this page after the summary to show the class a more visual read on the room.</p>

        <div class="visuals-grid">
          <div class="viz-card wide-card">
            <h3>Dimension balance bars</h3>
            ${dualBar(dim.I, dim.E, 'Introversion', 'Extraversion')}
            ${dualBar(dim.S, dim.N, 'Sensing', 'Intuition')}
            ${dualBar(dim.T, dim.F, 'Thinking', 'Feeling')}
            ${dualBar(dim.J, dim.P, 'Judging', 'Perceiving')}
          </div>

          <div class="viz-card bubble-card">
            <h3>Top profile bubble wall</h3>
            <div class="bubble-wall">
              ${sortedTypes.length ? sortedTypes.map(([type, count], index) => {
                const size = 88 + Math.round((count / bubbleMax) * 56);
                const top = (index * 47) % 220;
                const left = (index * 109) % 520;
                return `
                  <div class="type-bubble" style="width:${size}px;height:${size}px;top:${top}px;left:${left}px;">
                    <span>${type}</span>
                    <strong>${count}</strong>
                  </div>
                `;
              }).join('') : '<p class="muted">No profile data yet.</p>'}
            </div>
          </div>

          <div class="viz-card quadrant-card">
            <h3>Energy × structure map</h3>
              <div class="quadrant-shell">
                <div class="quadrant-y-label">Structured ↕ Flexible</div>

                <div class="quadrant-map">
                  <div class="quad quad-tl"><span>Quiet planners</span><strong>${quadrants.IJ}</strong></div>
                  <div class="quad quad-tr"><span>Social organizers</span><strong>${quadrants.EJ}</strong></div>
                  <div class="quad quad-bl"><span>Quiet explorers</span><strong>${quadrants.IP}</strong></div>
                  <div class="quad quad-br"><span>Social explorers</span><strong>${quadrants.EP}</strong></div>
                  <div class="axis axis-horizontal">Quiet ↔ Social</div>
                </div>
              </div>
          </div>

          <div class="viz-card spark-card">
            <h3>How to explain this page</h3>
            <ul>
              <li>The bars show which side of each dimension showed up more strongly in this class.</li>
              <li>The bubble wall makes the most common profiles easy to spot at a glance.</li>
              <li>The map shows whether the room leans more quiet or social, and more structured or flexible.</li>
              <li>Invite students to think about how mixed teams can balance different strengths.</li>
            </ul>
          </div>
        </div>

        <div class="button-row top-space">
          <button id="prevBtn" class="ghost-btn">Back to Summary Page</button>
          <button id="resetBtn" class="primary-btn">Reset Session</button>
        </div>
      </section>
    </div>
  `;
  bindControls();
}

function bindControls() {
  const nextBtn = document.getElementById('nextBtn');
  const prevBtn = document.getElementById('prevBtn');
  const resetBtn = document.getElementById('resetBtn');

  if (nextBtn) nextBtn.onclick = () => socket.emit('presenter:next');
  if (prevBtn) prevBtn.onclick = () => socket.emit('presenter:previous');
  if (resetBtn) resetBtn.onclick = () => {
    if (confirm('Reset all answers and return to the welcome screen?')) {
      localStorage.removeItem('studentAnswers');
      socket.emit('presenter:reset');
    }
  };
}

socket.on('connect', () => {
  if (presenterKey) {
    socket.emit('register:presenter', { key: presenterKey });
  }
});

socket.on('presenter:error', (payload) => {
  alert(payload.message);
  renderLogin();
});

socket.on('state:update', (state) => {
  currentState = state;
  if (!presenterKey || !config) return renderLogin();
  if (state.phase === 'welcome') return renderWelcome();
  if (state.phase === 'questions') return renderQuestion();
  if (state.phase === 'results') return renderResults();
  if (state.phase === 'visuals') return renderVisuals();
});
