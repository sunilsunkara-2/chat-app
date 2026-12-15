const socket = io();

const joinBtn = document.getElementById('joinBtn');
const nameInput = document.getElementById('nameInput');
const chatArea = document.getElementById('chatArea');
const youName = document.getElementById('youName');
const status = document.getElementById('status');
const usersList = document.getElementById('usersList');
const messagesEl = document.getElementById('messages');
const msgForm = document.getElementById('msgForm');
const msgInput = document.getElementById('msgInput');

let myId = null;
let myName = null;

// helpers
function addMessage(content, options={}){
  const div = document.createElement('div');
  div.className = 'msg';
  if(options.system) div.classList.add('system');
  if(options.you) div.classList.add('you');
  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  bubble.innerHTML = content;
  div.appendChild(bubble);
  messagesEl.appendChild(div);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function addSystem(text){ addMessage(text, {system:true}); }
function addUserMessage(user, text, you=false){
  const time = new Date().toLocaleTimeString();
  const content = `<strong>${user}</strong><div style="margin-top:6px">${text}</div><div class="meta">${time}</div>`;
  addMessage(content, {you});
}

// Socket events
socket.on('connect', ()=>{
  myId = socket.id;
  status.innerText = 'Connected';
});

socket.on('system', (msg)=>{
  addSystem(msg);
});

socket.on('message', (payload)=>{
  const you = payload.id === myId;
  addUserMessage(payload.user, payload.text, you);
});

socket.on('users', (list)=>{
  usersList.innerHTML = '';
  list.forEach(u=>{
    const li = document.createElement('li');
    li.textContent = u;
    usersList.appendChild(li);
  });
});

// UI events
joinBtn.addEventListener('click', ()=>{
  const name = nameInput.value.trim() || 'Guest';
  myName = name;
  socket.emit('join', name);
  youName.innerText = name;
  chatArea.classList.remove('hidden');
  nameInput.disabled = true;
  joinBtn.disabled = true;
  status.innerText = 'Connected';
});

msgForm.addEventListener('submit', (e)=>{
  e.preventDefault();
  const text = msgInput.value.trim();
  if(!text) return;
  socket.emit('message', text);
  msgInput.value = '';
});
