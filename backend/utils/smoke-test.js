const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..', '..');
const required = [
  'package.json',
  'backend/server.js',
  'backend/models/User.js',
  'backend/models/Post.js',
  'backend/routes/authRoutes.js',
  'backend/routes/postRoutes.js',
  'backend/routes/profileRoutes.js',
  'backend/utils/demoStore.js',
  'frontend/index.html',
  'frontend/login.html',
  'frontend/register.html',
  'frontend/post.html',
  'frontend/profile.html',
  'frontend/css/style.css',
  'frontend/js/api.js',
  'frontend/js/app.js'
];

const missing = required.filter((file) => !fs.existsSync(path.join(root, file)));
if (missing.length) {
  console.error(`Missing required files:\n${missing.join('\n')}`);
  process.exit(1);
}

const pkg = require(path.join(root, 'package.json'));
for (const script of ['start', 'dev', 'test']) {
  if (!pkg.scripts[script]) {
    console.error(`Missing npm script: ${script}`);
    process.exit(1);
  }
}

console.log('Smoke test passed');
