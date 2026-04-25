const express = require('express');
const http = require('http');
const path = require('path');
const QRCode = require('qrcode');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;
const PRESENTER_KEY = process.env.PRESENTER_KEY || 'geneseo-demo';
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;

const questions = [
  {
    id: 'q1',
    dimension: 'IE',
    prompt: 'After a long school week, what sounds best?',
    options: [
      'Quiet time alone with music, games, or a book',
      'Hanging with one close friend',
      'Meeting a group and doing something fun',
      'A busy social event with lots of people'
    ],
    scores: [{ I: 2 }, { I: 1 }, { E: 1 }, { E: 2 }]
  },
  {
    id: 'q2',
    dimension: 'IE',
    prompt: 'In class discussion, you usually...',
    options: [
      'Think first and speak only when ready',
      'Prefer smaller discussion over whole-class talking',
      'Like jumping in when the topic is interesting',
      'Feel energized talking ideas out loud'
    ],
    scores: [{ I: 2 }, { I: 1 }, { E: 1 }, { E: 2 }]
  },
  {
    id: 'q3',
    dimension: 'IE',
    prompt: 'At a school event, you are most likely to...',
    options: [
      'Stay near a few familiar people',
      'Observe first, then join slowly',
      'Bounce between groups',
      'Meet lots of new people quickly'
    ],
    scores: [{ I: 2 }, { I: 1 }, { E: 1 }, { E: 2 }]
  },
  {
    id: 'q4',
    dimension: 'SN',
    prompt: 'When a teacher gives a project, you want...',
    options: [
      'Clear steps and examples',
      'A practical model to copy at first',
      'Room to try your own idea',
      'Freedom to do something original and unexpected'
    ],
    scores: [{ S: 2 }, { S: 1 }, { N: 1 }, { N: 2 }]
  },
  {
    id: 'q5',
    dimension: 'SN',
    prompt: 'Which sounds more like you?',
    options: [
      'Give me the facts',
      'Show me how it works in real life',
      'Tell me the bigger meaning',
      'What else could this become?'
    ],
    scores: [{ S: 2 }, { S: 1 }, { N: 1 }, { N: 2 }]
  },
  {
    id: 'q6',
    dimension: 'SN',
    prompt: 'In a museum or on a trip, you notice...',
    options: [
      'Specific facts and concrete details',
      'Real objects, places, and how things were made',
      'Hidden patterns and themes',
      'Big ideas, imagination, and possibilities'
    ],
    scores: [{ S: 2 }, { S: 1 }, { N: 1 }, { N: 2 }]
  },
  {
    id: 'q7',
    dimension: 'TF',
    prompt: 'Two teammates are arguing. Your first instinct is to...',
    options: [
      'Figure out who has the strongest argument',
      'Focus on what is fair and efficient',
      'Calm people down first',
      'Protect feelings and group harmony'
    ],
    scores: [{ T: 2 }, { T: 1 }, { F: 1 }, { F: 2 }]
  },
  {
    id: 'q8',
    dimension: 'TF',
    prompt: 'When giving advice to a friend, you usually start with...',
    options: [
      'Honest truth',
      'Logical next steps',
      'Emotional support',
      'What feels right for them personally'
    ],
    scores: [{ T: 2 }, { T: 1 }, { F: 1 }, { F: 2 }]
  },
  {
    id: 'q9',
    dimension: 'TF',
    prompt: 'When rules feel annoying, you judge them mostly by...',
    options: [
      'Whether they make sense',
      'Whether they are consistent for everyone',
      'Whether they affect people kindly',
      'Whether they respect individual needs'
    ],
    scores: [{ T: 2 }, { T: 1 }, { F: 1 }, { F: 2 }]
  },
  {
    id: 'q10',
    dimension: 'JP',
    prompt: 'For a big assignment, you usually...',
    options: [
      'Start early and make a plan',
      'Break it into organized pieces',
      'Start when inspiration hits',
      'Keep options open until the last minute'
    ],
    scores: [{ J: 2 }, { J: 1 }, { P: 1 }, { P: 2 }]
  },
  {
    id: 'q11',
    dimension: 'JP',
    prompt: 'Your ideal weekend feels...',
    options: [
      'Scheduled and productive',
      'Loosely planned but under control',
      'Flexible with room for surprises',
      'Totally open and spontaneous'
    ],
    scores: [{ J: 2 }, { J: 1 }, { P: 1 }, { P: 2 }]
  },
  {
    id: 'q12',
    dimension: 'JP',
    prompt: 'When plans suddenly change, you usually...',
    options: [
      'Feel thrown off and want a new clear plan',
      'Adjust, but still want structure',
      'Go with it pretty easily',
      'Enjoy the change more than the original plan'
    ],
    scores: [{ J: 2 }, { J: 1 }, { P: 1 }, { P: 2 }]
  }
];

const profiles = {
  ISTJ: {
    title: 'Reliable Planner',
    strengths: ['dependable', 'calm', 'organized'],
    superpower: 'You bring structure and follow-through to group projects.',
    growth: 'Try leaving room for surprise ideas before choosing the final path.'
  },
  ISFJ: {
    title: 'Steady Supporter',
    strengths: ['caring', 'observant', 'helpful'],
    superpower: 'You notice what people need and help teams stay steady.',
    growth: 'Remember that your own ideas matter as much as everyone else’s.'
  },
  INFJ: {
    title: 'Quiet Visionary',
    strengths: ['thoughtful', 'purpose-driven', 'insightful'],
    superpower: 'You connect meaning, people, and long-term purpose.',
    growth: 'Share your ideas earlier so others can build with you.'
  },
  INTJ: {
    title: 'Strategy Architect',
    strengths: ['independent', 'strategic', 'future-focused'],
    superpower: 'You see the big plan and how the pieces fit together.',
    growth: 'Invite more feedback before locking the system in place.'
  },
  ISTP: {
    title: 'Cool Fixer',
    strengths: ['hands-on', 'adaptable', 'calm under pressure'],
    superpower: 'You solve practical problems fast when things get messy.',
    growth: 'Try explaining your thinking so others can follow your approach.'
  },
  ISFP: {
    title: 'Calm Creator',
    strengths: ['authentic', 'creative', 'gentle'],
    superpower: 'You add originality and heart without needing the spotlight.',
    growth: 'Let others see your talent sooner instead of waiting too long.'
  },
  INFP: {
    title: 'Dream Builder',
    strengths: ['imaginative', 'values-driven', 'reflective'],
    superpower: 'You bring personal meaning and creativity to the room.',
    growth: 'Pick one exciting idea and turn it into a concrete next step.'
  },
  INTP: {
    title: 'Idea Hacker',
    strengths: ['curious', 'analytical', 'inventive'],
    superpower: 'You love finding unusual angles and smarter systems.',
    growth: 'Practice finishing ideas, not only exploring them.'
  },
  ESTP: {
    title: 'Action Driver',
    strengths: ['bold', 'fast-moving', 'practical'],
    superpower: 'You bring energy and action when a team needs momentum.',
    growth: 'Pause long enough to think about the second step, not only the first.'
  },
  ESFP: {
    title: 'Energy Booster',
    strengths: ['fun', 'warm', 'expressive'],
    superpower: 'You make the room feel alive and welcoming.',
    growth: 'Add a little planning to your energy so your best ideas stick.'
  },
  ENFP: {
    title: 'Spark Starter',
    strengths: ['enthusiastic', 'creative', 'people-oriented'],
    superpower: 'You help teams start strong and think in fresh ways.',
    growth: 'Protect your time so your many ideas turn into real results.'
  },
  ENTP: {
    title: 'Bold Challenger',
    strengths: ['inventive', 'playful', 'quick-thinking'],
    superpower: 'You shake up stale thinking and open new possibilities.',
    growth: 'Remember that not every debate needs to become a battle.'
  },
  ESTJ: {
    title: 'Organized Leader',
    strengths: ['decisive', 'efficient', 'direct'],
    superpower: 'You move people toward action and keep things on track.',
    growth: 'Leave room for quieter voices before finalizing the plan.'
  },
  ESFJ: {
    title: 'Community Connector',
    strengths: ['encouraging', 'responsible', 'social'],
    superpower: 'You help groups feel included, supported, and motivated.',
    growth: 'Make sure pleasing others does not hide what you really want.'
  },
  ENFJ: {
    title: 'Team Inspirer',
    strengths: ['motivating', 'empathetic', 'energetic'],
    superpower: 'You lift people up and make groups want to do their best.',
    growth: 'Protect your energy so helping others does not drain you.'
  },
  ENTJ: {
    title: 'Mission Captain',
    strengths: ['strategic', 'confident', 'goal-focused'],
    superpower: 'You turn ideas into plans and plans into movement.',
    growth: 'Slow down long enough to notice emotions as well as efficiency.'
  }
};

const state = {
  phase: 'welcome',
  questionIndex: 0,
  students: {},
  presenterCount: 0
};

function getStudentCount() {
  return Object.values(state.students).filter((s) => s.connected).length;
}

function getCurrentQuestion() {
  return questions[state.questionIndex] || null;
}

function getTallies(questionIndex) {
  const q = questions[questionIndex];
  if (!q) return [0, 0, 0, 0];
  const counts = [0, 0, 0, 0];
  Object.values(state.students).forEach((student) => {
    const answer = student.answers[q.id];
    if (typeof answer === 'number') counts[answer] += 1;
  });
  return counts;
}

function computeProfile(student) {
  const totals = { I: 0, E: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 };
  let answeredCount = 0;

  for (const q of questions) {
    const answerIndex = student.answers[q.id];
    if (typeof answerIndex !== 'number') continue;
    answeredCount += 1;
    const score = q.scores[answerIndex];
    Object.entries(score).forEach(([letter, value]) => {
      totals[letter] += value;
    });
  }

  if (answeredCount === 0) return null;

  const type = [
    totals.I >= totals.E ? 'I' : 'E',
    totals.S >= totals.N ? 'S' : 'N',
    totals.T >= totals.F ? 'T' : 'F',
    totals.J >= totals.P ? 'J' : 'P'
  ].join('');

  return {
    type,
    totals,
    answeredCount,
    profile: profiles[type]
  };
}

function getSummary() {
  const typeCounts = {};
  const dimensionCounts = {
    I: 0, E: 0,
    S: 0, N: 0,
    T: 0, F: 0,
    J: 0, P: 0
  };
  const quadrantCounts = {
    IJ: 0, IP: 0, EJ: 0, EP: 0
  };

  const activeStudents = Object.values(state.students).filter((student) => {
    const result = computeProfile(student);
    student.result = result;
    return !!result;
  });

  activeStudents.forEach((student) => {
    const result = student.result;
    typeCounts[result.type] = (typeCounts[result.type] || 0) + 1;
    result.type.split('').forEach((letter) => {
      dimensionCounts[letter] += 1;
    });
    const quadrant = `${result.type[0]}${result.type[3]}`;
    quadrantCounts[quadrant] += 1;
  });

  return {
    typeCounts,
    dimensionCounts,
    quadrantCounts,
    totalStudents: activeStudents.length
  };
}

function buildPublicState() {
  return {
    phase: state.phase,
    questionIndex: state.questionIndex,
    questions: questions.map((q) => ({ id: q.id, prompt: q.prompt, options: q.options })),
    currentQuestion: getCurrentQuestion() ? {
      id: getCurrentQuestion().id,
      prompt: getCurrentQuestion().prompt,
      options: getCurrentQuestion().options
    } : null,
    tallies: getTallies(state.questionIndex),
    studentCount: getStudentCount(),
    summary: state.phase === 'results' || state.phase === 'visuals' ? getSummary() : null
  };
}

function broadcastState() {
  io.emit('state:update', buildPublicState());
}

app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/config', async (req, res) => {
  const joinUrl = `${BASE_URL}/student.html`;
  const qrDataUrl = await QRCode.toDataURL(joinUrl, {
    width: 320,
    margin: 1
  });
  res.json({
    joinUrl,
    presenterKey: PRESENTER_KEY,
    qrDataUrl
  });
});

app.get('/api/questions', (req, res) => {
  res.json({ questions });
});

io.on('connection', (socket) => {
  socket.on('register:student', ({ studentId, nickname }) => {
    if (!studentId) return;
    const safeName = (nickname || '').trim().slice(0, 25);
    state.students[studentId] = state.students[studentId] || { id: studentId, answers: {}, nickname: safeName || 'Student' };
    state.students[studentId].socketId = socket.id;
    state.students[studentId].connected = true;
    if (safeName) state.students[studentId].nickname = safeName;
    socket.data.role = 'student';
    socket.data.studentId = studentId;
    socket.emit('state:update', buildPublicState());
    if (state.students[studentId].result) {
      socket.emit('student:result', state.students[studentId].result);
    }
    broadcastState();
  });

  socket.on('register:presenter', ({ key }) => {
    if (key !== PRESENTER_KEY) {
      socket.emit('presenter:error', { message: 'Wrong presenter key.' });
      return;
    }
    socket.data.role = 'presenter';
    state.presenterCount += 1;
    socket.emit('state:update', buildPublicState());
    broadcastState();
  });

  socket.on('student:answer', ({ questionId, optionIndex }) => {
    const studentId = socket.data.studentId;
    if (!studentId || typeof optionIndex !== 'number') return;
    const student = state.students[studentId];
    if (!student) return;
    student.answers[questionId] = optionIndex;
    student.result = computeProfile(student);
    broadcastState();
    socket.emit('student:result', student.result);
  });

  socket.on('presenter:next', () => {
    if (socket.data.role !== 'presenter') return;

    if (state.phase === 'welcome') {
      state.phase = 'questions';
      state.questionIndex = 0;
    } else if (state.phase === 'questions') {
      if (state.questionIndex < questions.length - 1) {
        state.questionIndex += 1;
      } else {
        state.phase = 'results';
      }
    } else if (state.phase === 'results') {
      state.phase = 'visuals';
    }
    broadcastState();
  });

  socket.on('presenter:previous', () => {
    if (socket.data.role !== 'presenter') return;
    if (state.phase === 'visuals') {
      state.phase = 'results';
    } else if (state.phase === 'results') {
      state.phase = 'questions';
      state.questionIndex = questions.length - 1;
    } else if (state.phase === 'questions') {
      if (state.questionIndex > 0) {
        state.questionIndex -= 1;
      } else {
        state.phase = 'welcome';
      }
    }
    broadcastState();
  });

  socket.on('presenter:reset', () => {
    if (socket.data.role !== 'presenter') return;
    state.phase = 'welcome';
    state.questionIndex = 0;
    Object.values(state.students).forEach((student) => {
      student.answers = {};
      student.result = null;
    });
    broadcastState();
  });

  socket.on('disconnect', () => {
    if (socket.data.role === 'presenter') {
      state.presenterCount = Math.max(0, state.presenterCount - 1);
    }
    if (socket.data.studentId && state.students[socket.data.studentId]) {
      state.students[socket.data.studentId].connected = false;
    }
    broadcastState();
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
});
