const express = require('express');
const http = require('http');
const path = require('path');
const app = express();
const server = http.createServer(app);
const { Server } = require('socket.io');
const io = new Server(server);

const PORT = process.env.PORT || 3000;

// Serve static files from public
app.use(express.static(path.join(__dirname, 'public')));

let users = {}; // socketId -> username

io.on('connection', (socket) => {
  console.log('New connection:', socket.id);

  socket.on('join', (username) => {
    users[socket.id] = username || 'Guest';
    socket.broadcast.emit('system', `${users[socket.id]} joined the chat`);
    io.to(socket.id).emit('system', `Welcome, ${users[socket.id]}!`);
    io.emit('users', Object.values(users));
  });

  socket.on('message', (msg) => {
    const payload = { id: socket.id, user: users[socket.id] || 'Guest', text: msg, time: Date.now() };
    io.emit('message', payload);
  });

  socket.on('disconnect', () => {
    const name = users[socket.id];
    if (name) {
      socket.broadcast.emit('system', `${name} left the chat`);
      delete users[socket.id];
      io.emit('users', Object.values(users));
    }
  });
});

server.listen(PORT, () => console.log('Server running on port', PORT));
