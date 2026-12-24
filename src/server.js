// Starts the web server. The port comes from PORT (default 3000).
const http = require('http');
const { createApp } = require('./app');
const { createStore, defaultFile } = require('./store');

const PORT = Number(process.env.PORT) || 3000;
const file = defaultFile();
const store = createStore({ file });

http.createServer(createApp(store)).listen(PORT, () => {
  console.log(`Pocket Budget running on http://localhost:${PORT}`);
  console.log(`Saving data to ${file}`);
});
