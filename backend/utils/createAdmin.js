const readline = require('readline');
const bcrypt = require('bcrypt');
const { pool } = require('../config/db');
const { isValidEmail } = require('./validators');

function ask(question) {
  const prompt = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    prompt.question(question, (answer) => {
      prompt.close();
      resolve(answer.trim());
    });
  });
}

function askSecret(question) {
  const input = process.stdin;
  if (!input.isTTY || typeof input.setRawMode !== 'function') {
    return Promise.reject(new Error('Run this command from an interactive terminal.'));
  }

  readline.emitKeypressEvents(input);

  return new Promise((resolve, reject) => {
    const wasRaw = input.isRaw;
    let value = '';

    function cleanup() {
      input.off('keypress', onKeypress);
      input.setRawMode(wasRaw);
      input.pause();
      process.stdout.write('\n');
    }

    function onKeypress(character, key = {}) {
      if (key.ctrl && key.name === 'c') {
        cleanup();
        reject(new Error('Admin setup canceled.'));
        return;
      }

      if (key.name === 'return' || key.name === 'enter') {
        cleanup();
        resolve(value);
        return;
      }

      if (key.name === 'backspace') {
        if (value.length) {
          value = value.slice(0, -1);
          process.stdout.write('\b \b');
        }
        return;
      }

      if (character && !key.ctrl && !key.meta) {
        value += character;
        process.stdout.write('*');
      }
    }

    process.stdout.write(question);
    input.setRawMode(true);
    input.resume();
    input.on('keypress', onKeypress);
  });
}

async function main() {
  try {
    const fullName = await ask('Full name: ');
    const email = (await ask('Admin email: ')).toLowerCase();
    if (!fullName || !isValidEmail(email)) {
      throw new Error('Enter a name and a valid email address.');
    }

    const password = await askSecret('Admin password (hidden): ');
    const confirmation = await askSecret('Confirm password (hidden): ');
    if (password !== confirmation) {
      throw new Error('Passwords do not match.');
    }
    if (password.length < 12 || Buffer.byteLength(password, 'utf8') > 72) {
      throw new Error('Use a password of at least 12 characters and no more than 72 UTF-8 bytes.');
    }

    const [existingAdmins] = await pool.query(
      'SELECT id FROM admins WHERE email = ? LIMIT 1',
      [email]
    );
    if (existingAdmins.length) {
      throw new Error('An admin with this email already exists; no changes were made.');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      `INSERT INTO admins (full_name, email, password_hash, role, status)
       VALUES (?, ?, ?, 'super_admin', 'active')`,
      [fullName, email, passwordHash]
    );

    console.log(`Created active super_admin account for ${email} (id ${result.insertId}).`);
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error(`Admin setup failed: ${error.message}`);
  process.exitCode = 1;
});
