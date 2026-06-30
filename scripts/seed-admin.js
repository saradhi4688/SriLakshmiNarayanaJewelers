require('dotenv').config({ path: '.env.local' });
const { neon } = require('@neondatabase/serverless');
const bcrypt = require('bcryptjs');

async function seedAdmin() {
  if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL is missing in .env.local');
    process.exit(1);
  }

  const sql = neon(process.env.DATABASE_URL);

  const username = 'admin';
  const password = 'adminpassword123'; // Secure default password, change later
  const fullName = 'System Administrator';

  try {
    // Check if admin already exists
    const existing = await sql`SELECT * FROM employees WHERE username = ${username}`;
    if (existing.length > 0) {
      console.log('Admin account already exists.');
      process.exit(0);
    }

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);

    await sql`
      INSERT INTO employees (full_name, username, role, password_hash, account_status)
      VALUES (${fullName}, ${username}, 'admin', ${hash}, 'active')
    `;

    console.log('Master admin account seeded successfully!');
    console.log(`Username: ${username}`);
    console.log(`Password: ${password}`);
    console.log('IMPORTANT: Please change this password on the dashboard as soon as possible.');

  } catch (error) {
    console.error('Error seeding admin:', error);
  }
}

seedAdmin();
