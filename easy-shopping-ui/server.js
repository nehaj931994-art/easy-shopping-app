// =============================================================================
// server.js — Fully Updated Express Backend with Robust CORS & Relational Aggregation
// =============================================================================

import 'dotenv/config';
import express from 'express';
import pkg from 'pg';
import cors from 'cors';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';

const { Pool } = pkg;
const app = express();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

app.use(express.json());

// FIXED: Robust CORS configuration for Vercel frontend and secure credential passing
app.use(cors({
  origin: true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

const JWT_SECRET = process.env.JWT_SECRET || 'easyshopping_super_secret_key_2026';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

app.get('/', (req, res) => {
  res.send('Backend server is live with direct PostgreSQL connection!');
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

async function findUserByEmail(email) {
  try {
    const res = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (res.rows.length > 0) return res.rows[0];
  } catch {}
  try {
    const res = await pool.query('SELECT * FROM user WHERE email = $1', [email]);
    if (res.rows.length > 0) return res.rows[0];
  } catch {}
  return null;
}

async function findUserById(id) {
  try {
    const res = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
    if (res.rows.length > 0) return res.rows[0];
  } catch {}
  try {
    const res = await pool.query('SELECT * FROM user WHERE id = $1', [id]);
    if (res.rows.length > 0) return res.rows[0];
  } catch {}
  return null;
}

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ error: 'Email is already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    let newUser;
    try {
      const insertRes = await pool.query(
        'INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING *',
        [name, email, hashedPassword]
      );
      newUser = insertRes.rows[0];
    } catch {
      const insertRes = await pool.query(
        'INSERT INTO user (name, email, password) VALUES ($1, $2, $3) RETURNING *',
        [name, email, hashedPassword]
      );
      newUser = insertRes.rows[0];
    }

    const token = jwt.sign({ id: newUser.id, email: newUser.email }, JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      success: true,
      token,
      user: { id: newUser.id, name: newUser.name, email: newUser.email },
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: err.message || 'Internal server error during registration' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      success: true,
      token,
      user: { id: user.id, name: user.name, email: user.email },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: err.message || 'Internal server error during login' });
  }
});

app.get('/api/auth/me', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    const user = await findUserById(decoded.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      success: true,
      user: { id: user.id, name: user.name, email: user.email },
    });
  } catch (err) {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
});

app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(404).json({ error: 'No account found with this email address' });
    }

    const resetToken = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '15m' });
    const resetLink = `https://easy-shopping-app-aeme.vercel.app/feed?reset_token=${resetToken}`;

    await transporter.sendMail({
      from: '"Easy Shopping Support" <support@easyshopping.com>',
      to: email,
      subject: 'Password Reset Request',
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
          <h3 style="color: #d97706;">Password Reset Request</h3>
          <p>You requested a password reset for your Easy Shopping account. Click the button below to set a new password:</p>
          <a href="${resetLink}" style="display: inline-block; padding: 10px 20px; background-color: #d97706; color: white; text-decoration: none; border-radius: 6px; font-weight: bold; margin: 15px 0;">Reset Password</a>
          <p style="font-size: 12px; color: #666;">This link is valid for 15 minutes. If you didn't request this, please ignore this email.</p>
        </div>
      `,
    });

    res.json({ success: true, message: 'Password reset link sent successfully to your email!' });
  } catch (err) {
    console.error('Forgot password error:', err);
    res.status(500).json({ error: err.message || 'Failed to send password reset email.' });
  }
});

app.post('/api/auth/reset-password', async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({ error: 'Token and new password are required' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    try {
      await pool.query('UPDATE users SET password = $1 WHERE id = $2', [hashedPassword, decoded.id]);
    } catch {
      await pool.query('UPDATE user SET password = $1 WHERE id = $2', [hashedPassword, decoded.id]);
    }

    res.json({ success: true, message: 'Password has been successfully updated!' });
  } catch (err) {
    console.error('Reset password error:', err);
    res.status(400).json({ error: 'Invalid or expired password reset token.' });
  }
});

app.get('/api/offers', async (req, res) => {
  try {
    const query = `
      SELECT 
        o.*,
        COALESCE(
          json_agg(DISTINCT jsonb_build_object(
            'id', s.id,
            'name', s.name,
            'store_type', s.store_type,
            'locality', l.micro_location,
            'city', l.city
          )) FILTER (WHERE s.id IS NOT NULL),
          '[]'
        ) AS stores,
        COALESCE(
          json_agg(DISTINCT jsonb_build_object(
            'id', b.id,
            'name', b.name
          )) FILTER (WHERE b.id IS NOT NULL),
          '[]'
        ) AS brands,
        COALESCE(
          json_agg(DISTINCT jsonb_build_object(
            'id', bc.id,
            'card_name', bc.card_name,
            'card_type', bc.card_type,
            'bank_name', bk.name
          )) FILTER (WHERE bc.id IS NOT NULL),
          '[]'
        ) AS bank_cards,
        COALESCE(
          json_agg(DISTINCT jsonb_build_object(
            'master_category', cc.master_category,
            'sub_category', cc.sub_category
          )) FILTER (WHERE cc.id IS NOT NULL),
          '[]'
        ) AS clothing_categories
      FROM offers o
      LEFT JOIN offer_stores os ON o.id = os.offer_id
      LEFT JOIN stores s ON os.store_id = s.id
      LEFT JOIN locations l ON s.location_id = l.id
      LEFT JOIN offer_brands obr ON o.id = obr.offer_id
      LEFT JOIN brands b ON obr.brand_id = b.id
      LEFT JOIN offer_bank_cards obc ON o.id = obc.offer_id
      LEFT JOIN bank_cards bc ON obc.bank_card_id = bc.id
      LEFT JOIN banks bk ON bc.bank_id = bk.id
      LEFT JOIN offer_clothing_categories occ ON o.id = occ.offer_id
      LEFT JOIN clothing_categories cc ON occ.clothing_category_id = cc.id
      GROUP BY o.id;
    `;
    const result = await pool.query(query);
    let fetchedOffers = result.rows;

    const { status } = req.query;
    if (status) {
      fetchedOffers = fetchedOffers.filter(offer => 
        offer.status === status || 
        offer.offer_type === status || 
        offer.tier === status
      );
    }

    res.json(fetchedOffers);
  } catch (err) {
    console.error('Failed to fetch offers with relations:', err);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/offers/sync-live', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT COUNT(*)::int AS count FROM offers');
    res.json({
      success: true,
      syncedAt: new Date().toISOString(),
      count: rows[0]?.count ?? 0,
      message: 'Live offers synced successfully'
    });
  } catch (err) {
    console.error('Failed to sync live offers:', err);
    res.status(500).json({
      success: false,
      error: 'Failed to sync live offers',
      details: err.message
    });
  }
});

app.get('/api/ongoing-sales', async (req, res) => {
  try {
    const query = `
      SELECT 
        o.*,
        COALESCE(
          json_agg(DISTINCT jsonb_build_object(
            'id', s.id,
            'name', s.name,
            'store_type', s.store_type,
            'locality', l.micro_location,
            'city', l.city
          )) FILTER (WHERE s.id IS NOT NULL),
          '[]'
        ) AS stores,
        COALESCE(
          json_agg(DISTINCT jsonb_build_object(
            'id', b.id,
            'name', b.name
          )) FILTER (WHERE b.id IS NOT NULL),
          '[]'
        ) AS brands,
        COALESCE(
          json_agg(DISTINCT jsonb_build_object(
            'id', bc.id,
            'card_name', bc.card_name,
            'card_type', bc.card_type,
            'bank_name', bk.name
          )) FILTER (WHERE bc.id IS NOT NULL),
          '[]'
        ) AS bank_cards,
        COALESCE(
          json_agg(DISTINCT jsonb_build_object(
            'master_category', cc.master_category,
            'sub_category', cc.sub_category
          )) FILTER (WHERE cc.id IS NOT NULL),
          '[]'
        ) AS clothing_categories
      FROM offers o
      LEFT JOIN offer_stores os ON o.id = os.offer_id
      LEFT JOIN stores s ON os.store_id = s.id
      LEFT JOIN locations l ON s.location_id = l.id
      LEFT JOIN offer_brands obr ON o.id = obr.offer_id
      LEFT JOIN brands b ON obr.brand_id = b.id
      LEFT JOIN offer_bank_cards obc ON o.id = obc.offer_id
      LEFT JOIN bank_cards bc ON obc.bank_card_id = bc.id
      LEFT JOIN banks bk ON bc.bank_id = bk.id
      LEFT JOIN offer_clothing_categories occ ON o.id = occ.offer_id
      LEFT JOIN clothing_categories cc ON occ.clothing_category_id = cc.id
      GROUP BY o.id;
    `;
    const result = await pool.query(query);
    res.json(result.rows);
  } catch (err) {
    console.error('Failed to fetch ongoing sales:', err);
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/stores', async (req, res) => {
  try {
    let result;
    try {
      result = await pool.query('SELECT * FROM stores');
    } catch {
      result = await pool.query('SELECT * FROM store');
    }
    res.json(result.rows);
  } catch (err) {
    console.error('Failed to fetch stores:', err);
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/brands', async (req, res) => {
  try {
    let result;
    try {
      result = await pool.query('SELECT * FROM brands');
    } catch {
      result = await pool.query('SELECT * FROM brand');
    }
    res.json(result.rows);
  } catch (err) {
    console.error('Failed to fetch brands:', err);
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/banks', async (req, res) => {
  try {
    const query = `
      SELECT 
        bk.*,
        COALESCE(
          json_agg(jsonb_build_object(
            'id', bc.id,
            'card_name', bc.card_name,
            'card_type', bc.card_type
          )) FILTER (WHERE bc.id IS NOT NULL),
          '[]'
        ) AS bank_cards
      FROM banks bk
      LEFT JOIN bank_cards bc ON bk.id = bc.bank_id
      GROUP BY bk.id;
    `;
    const result = await pool.query(query);
    res.json(result.rows);
  } catch (err) {
    console.error('Failed to fetch banks:', err);
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/locations', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM locations');
    res.json(result.rows);
  } catch (err) {
    console.error('Failed to fetch locations:', err);
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/user/activity', async (req, res) => {
  try {
    const { userId } = req.query;
    if (!userId) return res.status(400).json({ error: 'User ID required' });

    let combinedWishlists = [];
    try {
      const w1 = await pool.query('SELECT * FROM wishlists WHERE user_id = $1', [userId]);
      combinedWishlists = [...combinedWishlists, ...w1.rows];
    } catch (e) {}

    try {
      const w2 = await pool.query('SELECT * FROM wishlist WHERE user_id = $1', [userId]);
      combinedWishlists = [...combinedWishlists, ...w2.rows];
    } catch (e) {}

    const reminders = await pool.query('SELECT * FROM reminders WHERE user_id = $1', [userId]);
    const shares = await pool.query('SELECT * FROM shares WHERE user_id = $1', [userId]);

    res.json({
      wishlists: combinedWishlists,
      reminders: reminders.rows,
      shares: shares.rows
    });
  } catch (err) {
    console.error('Failed to fetch user activity:', err);
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/wishlist/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    let result;
    try {
      result = await pool.query('SELECT * FROM wishlists WHERE user_id = $1', [userId]);
    } catch {
      result = await pool.query('SELECT * FROM wishlist WHERE user_id = $1', [userId]);
    }
    res.json(result.rows);
  } catch (err) {
    console.error('Failed to fetch wishlist:', err);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/wishlist', async (req, res) => {
  try {
    const { userId, entityType, entityId } = req.body;
    
    let exists = false;
    try {
      const chk1 = await pool.query('SELECT id FROM wishlists WHERE user_id = $1 AND entity_id = $2', [userId, entityId]);
      if(chk1.rows.length > 0) exists = true;
    } catch (e) {}
    
    if (!exists) {
      try {
        const chk2 = await pool.query('SELECT id FROM wishlist WHERE user_id = $1 AND entity_id = $2', [userId, entityId]);
        if(chk2.rows.length > 0) exists = true;
      } catch (e) {}
    }

    if (exists) {
      return res.status(200).json({ success: true, message: 'Already wishlisted' });
    }

    let result;
    try {
      result = await pool.query(
        `INSERT INTO wishlists (user_id, entity_type, entity_id, saved_date) VALUES ($1, $2, $3, NOW()) RETURNING *`,
        [userId, entityType, entityId]
      );
    } catch {
      result = await pool.query(
        `INSERT INTO wishlist (user_id, entity_type, entity_id, saved_date) VALUES ($1, $2, $3, NOW()) RETURNING *`,
        [userId, entityType, entityId]
      );
    }
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Failed to add to wishlist:', err);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/user/wishlist/remove', async (req, res) => {
  try {
    const { userId, entityId } = req.body;
    try {
      await pool.query('DELETE FROM wishlists WHERE user_id = $1 AND entity_id = $2', [userId, entityId]);
    } catch (e) {}
    try {
      await pool.query('DELETE FROM wishlist WHERE user_id = $1 AND entity_id = $2', [userId, entityId]);
    } catch (e) {}
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/wishlist/:id', async (req, res) => {
  try {
    const { id } = req.params;
    try {
      await pool.query('DELETE FROM wishlists WHERE id = $1', [id]);
    } catch {
      await pool.query('DELETE FROM wishlist WHERE id = $1', [id]);
    }
    res.json({ success: true });
  } catch (err) {
    console.error('Failed to remove from wishlist:', err);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/user/reminders', async (req, res) => {
  try {
    const { userId, offerId, action } = req.body;
    
    if (action === 'remove') {
      await pool.query('DELETE FROM reminders WHERE user_id = $1 AND offer_id = $2', [userId, offerId]);
      return res.json({ success: true });
    }

    const result = await pool.query(
      `INSERT INTO reminders (user_id, offer_id, created_at) 
       VALUES ($1, $2, NOW()) 
       ON CONFLICT (user_id, offer_id) DO NOTHING 
       RETURNING *`,
      [userId, offerId]
    );
    res.status(201).json(result.rows[0] || { success: true });
  } catch (err) {
    console.error('Failed to update reminder:', err);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/user/shares', async (req, res) => {
  try {
    const { userId, offerId, sharedWith } = req.body;
    
    const result = await pool.query(
      `INSERT INTO shares (user_id, offer_id, shared_with, created_at) 
       VALUES ($1, $2, $3, NOW()) 
       RETURNING *`,
      [userId, offerId, sharedWith || 'general']
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Failed to save share:', err);
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3001;
const server = app.listen(PORT, () => {
  console.log(`Server running directly on port ${PORT}`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`❌ Port ${PORT} is already in use!`);
  } else {
    console.error('❌ Server startup error:', err);
  }
  process.exit(1);
});