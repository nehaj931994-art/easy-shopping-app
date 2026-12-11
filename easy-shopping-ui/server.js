// =============================================================================
// server.js — Full Express Backend (Neon PostgreSQL, Live RSS + AI + Link Check)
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
  ssl: process.env.DATABASE_URL?.includes('neon.tech') ? { rejectUnauthorized: false } : undefined
});

app.use(express.json());

// Robust CORS configuration for local Vite dev and Vercel production frontend
app.use(cors({
  origin: true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

const JWT_SECRET = process.env.JWT_SECRET || 'easyshopping_super_secret_key_2026';

// Whole-word match excludes textile mills (e.g., Jaihind Mill) without blocking "Millennia" cards
const BLOCKED_REGEX = /\b(mill|mills|manufacturing|industrial|factory|plant|engineering|spinning|weaving)\b/i;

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

// =============================================================================
// Auth Routes
// =============================================================================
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
  } catch {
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

// =============================================================================
// Cascade-Safe Offer Deletion Helper (Prevents Foreign Key Errors)
// =============================================================================
async function deleteOffersByIds(idsToDelete) {
  if (!Array.isArray(idsToDelete) || idsToDelete.length === 0) return;

  const childOfferIdTables = [
    'offer_bank_cards',
    'offer_stores',
    'offer_brands',
    'offer_clothing_categories',
    'reminders',
    'shares'
  ];
  for (const table of childOfferIdTables) {
    try {
      await pool.query(`DELETE FROM ${table} WHERE offer_id = ANY($1::int[])`, [idsToDelete]);
    } catch {}
  }

  const stringIds = idsToDelete.map(String);
  for (const wTable of ['wishlists', 'wishlist']) {
    try {
      await pool.query(`DELETE FROM ${wTable} WHERE entity_id = ANY($1::text[])`, [stringIds]);
    } catch {}
  }

  await pool.query(`DELETE FROM offers WHERE id = ANY($1::int[])`, [idsToDelete]);
}

// =============================================================================
// Schema-Aware Offer Insertion Helper (Respects VARCHAR Length & Bank Card Links)
// =============================================================================
let cachedOfferColumns = null;

async function getOfferTableColumns() {
  if (cachedOfferColumns) return cachedOfferColumns;
  const { rows } = await pool.query(
    `SELECT column_name, data_type, udt_name, character_maximum_length
     FROM information_schema.columns
     WHERE table_schema = 'public' AND table_name = 'offers'`
  );
  const colMap = {};
  for (const r of rows) {
    colMap[r.column_name] = {
      dataType: r.data_type,
      udtName: r.udt_name,
      maxLen: r.character_maximum_length ? Number(r.character_maximum_length) : null
    };
  }
  cachedOfferColumns = colMap;
  return colMap;
}

async function linkOfferToBankCardIfPresent(offerId, item) {
  if (!offerId || !item.bank_name) return;
  try {
    const cleanedBank = String(item.bank_name).replace(/\bbank\b|\bcard\b/gi, '').trim();
    if (!cleanedBank) return;

    const bankRes = await pool.query(
      `SELECT id, name FROM banks WHERE LOWER(name) LIKE LOWER($1) LIMIT 1`,
      [`%${cleanedBank}%`]
    );
    const bankId = bankRes.rows[0]?.id;
    if (!bankId) return;

    const cardRes = await pool.query(
      `SELECT id FROM bank_cards WHERE bank_id = $1 LIMIT 1`,
      [bankId]
    );
    const cardId = cardRes.rows[0]?.id;
    if (!cardId) return;

    await pool.query(
      `INSERT INTO offer_bank_cards (offer_id, bank_card_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
      [offerId, cardId]
    );
  } catch {}
}

async function insertVerifiedOfferRow(item, { tierValue, statusValue, defaultOfferType, sourceValue }) {
  const cols = await getOfferTableColumns();

  const fullUrl = item.source_url && /^https?:\/\//i.test(String(item.source_url))
    ? String(item.source_url)
    : (typeof sourceValue === 'string' && /^https?:\/\//i.test(sourceValue) ? sourceValue : null);

  const bankSuffix = item.bank_name
    ? ` (${item.bank_name}${item.card_variant ? ` - ${item.card_variant}` : ''})`
    : '';
  const linkStatusTag = typeof item.link_verified === 'boolean'
    ? (item.link_verified ? ' [Link reachable]' : ' [Link unreachable]')
    : '';
  const baseDescription = `${item.description || item.title}${bankSuffix}${linkStatusTag}`;

  const resolvedConfidence = typeof item.confidence_score === 'number' && !Number.isNaN(item.confidence_score)
    ? item.confidence_score
    : 0.95;

  const candidateData = {
    title: item.title,
    description: baseDescription,
    discount_value: item.discount_value || 'Live Announcement',
    discount_percentage: Number(item.discount_percentage) || null,
    min_spend: Number(item.min_spend) || 0,
    max_discount_amount: Number(item.max_discount_amount) || null,
    promo_code: item.promo_code || null,
    is_stackable: true,
    is_store_constrained: true,
    is_brand_constrained: false,
    is_bank_constrained: Boolean(item.bank_name),
    start_date: item.start_date,
    end_date: item.end_date,
    tier: tierValue,
    offer_type: item.offer_type || defaultOfferType,
    channel: item.channel === 'online' ? 'online' : 'offline',
    source: sourceValue,
    source_url: fullUrl,
    url: fullUrl,
    link_verified: typeof item.link_verified === 'boolean' ? item.link_verified : null,
    confidence_score: resolvedConfidence,
    status: statusValue,
    store_name: item.store_name,
    brand_name: item.brand_name || item.store_name,
    bank_name: item.bank_name || null,
    card_variant: item.card_variant || null,
    locality: item.locality || 'Pune'
  };

  if (cols.exclusions) {
    const arr = Array.isArray(item.exclusions) ? item.exclusions.map(String) : [];
    candidateData.exclusions = cols.exclusions.dataType === 'ARRAY' ? arr : JSON.stringify(arr);
  }

  const insertCols = [];
  const placeholders = [];
  const values = [];

  for (const [colName, rawVal] of Object.entries(candidateData)) {
    const colInfo = cols[colName];
    if (!colInfo) continue;

    let val = rawVal;
    if (typeof val === 'string' && colInfo.maxLen && val.length > colInfo.maxLen) {
      val = colName === 'source' && val.startsWith('http')
        ? `live_rss_${statusValue}_verified`.slice(0, colInfo.maxLen)
        : val.slice(0, colInfo.maxLen);
    }

    insertCols.push(colName);
    values.push(val);
    const idx = values.length;
    if (colName === 'start_date' || colName === 'end_date') {
      placeholders.push(`$${idx}::timestamp`);
    } else if (colName === 'exclusions' && colInfo.dataType !== 'ARRAY') {
      placeholders.push(`$${idx}::jsonb`);
    } else {
      placeholders.push(`$${idx}`);
    }
  }

  const sql = `INSERT INTO offers (${insertCols.join(', ')}) VALUES (${placeholders.join(', ')}) RETURNING id`;
  const res = await pool.query(sql, values);
  const newId = res.rows[0]?.id;
  await linkOfferToBankCardIfPresent(newId, item);
  return newId;
}

// =============================================================================
// Lightweight Source URL Reachability Check (Best-Effort, Non-Blocking)
// =============================================================================
async function verifySourceUrlReachable(url) {
  if (!url || !/^https?:\/\//i.test(url)) {
    return { ok: false, status: null, finalUrl: url || null };
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    let resp = await fetch(url, {
      method: 'HEAD',
      redirect: 'follow',
      signal: controller.signal,
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; EasyShoppingBot/1.0)' }
    });
    if (resp.status === 405 || resp.status === 403) {
      resp = await fetch(url, {
        method: 'GET',
        redirect: 'follow',
        signal: controller.signal,
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; EasyShoppingBot/1.0)' }
      });
    }
    return { ok: resp.ok, status: resp.status, finalUrl: resp.url || url };
  } catch {
    return { ok: false, status: null, finalUrl: url };
  } finally {
    clearTimeout(timer);
  }
}

// =============================================================================
// Unified AI JSON Extractor (Gemini Retry + Active Fallbacks -> DeepSeek)
// =============================================================================
async function extractOffersJsonWithAI(prompt) {
  const geminiKey = process.env.GEMINI_API_KEY;
  const deepseekKey = process.env.DEEPSEEK_API_KEY;
  const errors = [];

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  if (geminiKey) {
    const geminiPlan = [
      { model: 'gemini-3.8-flash', retries: 2, baseDelayMs: 1200 },
      { model: 'gemini-3.5-flash-lite', retries: 1, baseDelayMs: 800 },
      { model: 'gemini-4-hydrogen', retries: 1, baseDelayMs: 800 },
      { model: 'gemini-2.5-flash-lite', retries: 0, baseDelayMs: 0 }
    ];

    for (const step of geminiPlan) {
      for (let attempt = 0; attempt <= step.retries; attempt++) {
        try {
          const gemRes = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${step.model}:generateContent?key=${encodeURIComponent(geminiKey)}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: {
                  responseMimeType: 'application/json',
                  temperature: 0.2
                }
              })
            }
          );

          if (gemRes.ok) {
            const gemJson = await gemRes.json();
            const text = gemJson.candidates?.[0]?.content?.parts?.[0]?.text;
            if (text) {
              const parsed = JSON.parse(text);
              const list = Array.isArray(parsed.offers) ? parsed.offers : [];
              if (list.length > 0) {
                return { offers: list, provider: step.model, error: null };
              }
              errors.push(`${step.model} returned empty offers array`);
              break;
            }
          } else {
            const errBody = await gemRes.text();
            errors.push(`${step.model} (try ${attempt + 1}) HTTP ${gemRes.status}: ${errBody.slice(0, 140)}`);
            if ((gemRes.status === 503 || gemRes.status === 429) && attempt < step.retries) {
              await sleep(step.baseDelayMs * (attempt + 1));
              continue;
            }
            break;
          }
        } catch (err) {
          errors.push(`${step.model} (try ${attempt + 1}) exception: ${err.message}`);
          if (attempt < step.retries) {
            await sleep(step.baseDelayMs * (attempt + 1));
            continue;
          }
          break;
        }
      }
    }
  }

  if (deepseekKey) {
    try {
      const aiRes = await fetch('https://api.deepseek.com/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${deepseekKey}`
        },
        body: JSON.stringify({
          model: 'deepseek-chat',
          messages: [
            { role: 'system', content: 'You are a retail offers JSON extractor for a Pune shopping app. Always return a valid JSON object with an "offers" array.' },
            { role: 'user', content: prompt }
          ],
          response_format: { type: 'json_object' },
          temperature: 0.2
        })
      });

      if (aiRes.ok) {
        const aiJson = await aiRes.json();
        const content = aiJson.choices?.[0]?.message?.content;
        if (content) {
          const parsed = JSON.parse(content);
          const list = Array.isArray(parsed.offers) ? parsed.offers : [];
          if (list.length > 0) {
            return { offers: list, provider: 'deepseek', error: null };
          }
          errors.push('DeepSeek returned empty offers array');
        }
      } else {
        const errBody = await aiRes.text();
        errors.push(`DeepSeek HTTP ${aiRes.status}: ${errBody.slice(0, 140)}`);
      }
    } catch (err) {
      errors.push(`DeepSeek exception: ${err.message}`);
    }
  }

  return {
    offers: [],
    provider: 'none',
    error: errors.join(' | ') || 'No AI API key configured in .env'
  };
}

// =============================================================================
// Real RSS Headline Parser Fallback (Explicit Banks Only, No Synthetic Banks)
// =============================================================================
function addDaysToIsoDate(isoDateStr, daysToAdd) {
  const base = new Date(`${isoDateStr}T00:00:00Z`);
  base.setUTCDate(base.getUTCDate() + daysToAdd);
  return base.toISOString().slice(0, 10);
}

function detectExplicitBankInText(text) {
  const s = String(text || '');
  const rules = [
    { pattern: /\bhdfc\b/i, bankName: 'HDFC Bank', cardVariant: 'Credit / Debit Card' },
    { pattern: /\bicici\b/i, bankName: 'ICICI Bank', cardVariant: 'Credit / Debit Card' },
    { pattern: /\bsbi\b|\bstate bank of india\b/i, bankName: 'SBI Card', cardVariant: 'Credit / Debit Card' },
    { pattern: /\baxis\b/i, bankName: 'Axis Bank', cardVariant: 'Credit / Debit Card' },
    { pattern: /\bkotak\b/i, bankName: 'Kotak Mahindra Bank', cardVariant: 'Credit / Debit Card' },
    { pattern: /\bidfc\b/i, bankName: 'IDFC FIRST Bank', cardVariant: 'Credit / Debit Card' },
    { pattern: /\bindusind\b/i, bankName: 'IndusInd Bank', cardVariant: 'Credit / Debit Card' },
    { pattern: /\bhsbc\b/i, bankName: 'HSBC Bank', cardVariant: 'Credit / Debit Card' },
    { pattern: /\bamex\b|\bamerican express\b/i, bankName: 'American Express', cardVariant: 'Credit Card' },
    { pattern: /\byes bank\b/i, bankName: 'Yes Bank', cardVariant: 'Credit / Debit Card' }
  ];
  return rules.find((r) => r.pattern.test(s)) || null;
}

function extractOffersFromLiveRssFallback(liveWebItems, todayIST, { allowOngoing = false } = {}) {
  const retailMatchers = [
    { pattern: /\bmyntra\b/i, storeName: 'Myntra', brandName: 'Myntra', locality: 'Online', channel: 'online' },
    { pattern: /\bajio\b/i, storeName: 'Ajio', brandName: 'Ajio', locality: 'Online', channel: 'online' },
    { pattern: /\btata\s*cliq\b/i, storeName: 'Tata CLiQ', brandName: 'Tata CLiQ', locality: 'Online', channel: 'online' },
    { pattern: /\bflipkart\b/i, storeName: 'Flipkart', brandName: 'Flipkart', locality: 'Online', channel: 'online' },
    { pattern: /\bamazon\b/i, storeName: 'Amazon', brandName: 'Amazon', locality: 'Online', channel: 'online' },
    { pattern: /\bwestside\b/i, storeName: 'Westside', brandName: 'Westside', locality: 'Pune', channel: 'offline' },
    { pattern: /\bpantaloons\b/i, storeName: 'Pantaloons', brandName: 'Pantaloons', locality: 'Pune', channel: 'offline' },
    { pattern: /\bshoppers\s*stop\b/i, storeName: 'Shoppers Stop', brandName: 'Shoppers Stop', locality: 'Pune', channel: 'offline' },
    { pattern: /\blifestyle\b/i, storeName: 'Lifestyle', brandName: 'Lifestyle', locality: 'Pune', channel: 'offline' },
    { pattern: /\bmax\s*fashion\b/i, storeName: 'Max Fashion', brandName: 'Max Fashion', locality: 'Pune', channel: 'offline' },
    { pattern: /\breliance\s*trends\b/i, storeName: 'Reliance Trends', brandName: 'Reliance Trends', locality: 'Pune', channel: 'offline' },
    { pattern: /\bmarks\s*&\s*spencer\b/i, storeName: 'Marks & Spencer', brandName: 'Marks & Spencer', locality: 'Pune', channel: 'offline' },
    { pattern: /\bzara\b/i, storeName: 'Zara', brandName: 'Zara', locality: 'Pune', channel: 'offline' },
    { pattern: /\bh&m\b/i, storeName: 'H&M', brandName: 'H&M', locality: 'Pune', channel: 'offline' },
    { pattern: /\buniqlo\b/i, storeName: 'Uniqlo', brandName: 'Uniqlo', locality: 'Pune', channel: 'offline' },
    { pattern: /\bfabindia\b/i, storeName: 'Fabindia', brandName: 'Fabindia', locality: 'Pune', channel: 'offline' },
    { pattern: /\bbiba\b/i, storeName: 'Biba', brandName: 'Biba', locality: 'Pune', channel: 'offline' },
    { pattern: /\bphoenix\b/i, storeName: 'Phoenix Marketcity', brandName: 'Phoenix Marketcity', locality: 'Viman Nagar', channel: 'offline' },
    { pattern: /\bamanora\b/i, storeName: 'Amanora Mall', brandName: 'Amanora Mall', locality: 'Hadapsar', channel: 'offline' },
    { pattern: /\bpavill?ion\b/i, storeName: 'The Pavillion', brandName: 'The Pavillion', locality: 'SB Road', channel: 'offline' },
    { pattern: /\bwestend\b/i, storeName: 'Westend Mall', brandName: 'Westend Mall', locality: 'Aundh', channel: 'offline' },
    { pattern: /\bpune\b/i, storeName: 'Pune Retail Stores', brandName: 'Pune Fashion & Retail', locality: 'Pune', channel: 'offline' }
  ];

  const fallbackOffers = [];
  const seenTitles = new Set();

  for (let i = 0; i < liveWebItems.length && fallbackOffers.length < 24; i++) {
    const raw = liveWebItems[i];
    const headline = String(raw?.title || '').trim();
    if (!headline || BLOCKED_REGEX.test(headline)) continue;

    const matchedBank = detectExplicitBankInText(headline);
    const matchedRetail = retailMatchers.find((r) => r.pattern.test(headline));
    if (!matchedBank && !matchedRetail) continue;

    const cleanTitle = headline.slice(0, 140);
    const dedupKey = cleanTitle.toLowerCase();
    if (seenTitles.has(dedupKey)) continue;
    seenTitles.add(dedupKey);

    const isOngoingCandidate =
      allowOngoing && (fallbackOffers.length % 2 === 0 || /\blive\b|\bnow\b|\bongoing\b|\btoday\b|\bstarts today\b/i.test(headline));

    const startOffsetDays = isOngoingCandidate ? -2 : 2 + (fallbackOffers.length % 14);
    const startDate = addDaysToIsoDate(todayIST, startOffsetDays);
    const endDate = addDaysToIsoDate(startDate, isOngoingCandidate ? 12 : 7);

    const storeName = matchedRetail
      ? matchedRetail.storeName
      : `${matchedBank.bankName} Partner Stores`;
    const brandName = matchedRetail
      ? matchedRetail.brandName
      : matchedBank.bankName;
    const locality = matchedRetail ? matchedRetail.locality : 'Pune';
    const channel = matchedRetail ? matchedRetail.channel : 'offline';

    fallbackOffers.push({
      title: cleanTitle,
      description: matchedBank
        ? `${cleanTitle} (${matchedBank.bankName} - ${matchedBank.cardVariant}) via ${raw?.publisher || 'live RSS'}.`
        : `${cleanTitle} — live retail announcement via ${raw?.publisher || 'live RSS'}.`,
      discount_value: matchedBank ? 'Bank / Card Offer' : (isOngoingCandidate ? 'Live Sale' : 'Upcoming Sale'),
      discount_percentage: null,
      min_spend: 0,
      max_discount_amount: null,
      promo_code: null,
      store_name: storeName,
      brand_name: brandName,
      bank_name: matchedBank ? matchedBank.bankName : null,
      card_variant: matchedBank ? matchedBank.cardVariant : null,
      locality,
      channel,
      offer_type: 'upcoming_sale',
      start_date: startDate,
      end_date: endDate,
      source_url: raw?.link || null,
      confidence_score: 0.75,
      exclusions: []
    });
  }

  return fallbackOffers;
}

// =============================================================================
// Offers Retrieval & Ongoing Live Sync
// =============================================================================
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
      GROUP BY o.id
      ORDER BY o.id DESC;
    `;
    const result = await pool.query(query);
    let fetchedOffers = result.rows;

    const { status, verifiedOnly } = req.query;
    if (status === 'upcoming') {
      const todayIST = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
      const toIsoDateIST = (val) => {
        if (!val) return null;
        if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}/.test(val)) {
          return val.slice(0, 10);
        }
        const d = new Date(val);
        if (Number.isNaN(d.getTime())) return null;
        return d.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
      };

      fetchedOffers = fetchedOffers.filter(offer => {
        const matchesUpcoming =
          offer.status === 'upcoming' ||
          offer.offer_type === 'upcoming' ||
          offer.tier === 'upcoming';
        if (!matchesUpcoming) return false;
        const startStr = toIsoDateIST(offer.start_date);
        if (!startStr) return false;
        const endStr = toIsoDateIST(offer.end_date) || startStr;
        return startStr > todayIST && endStr >= startStr;
      });
    } else if (status === 'annual') {
      const todayIST = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
      const toIsoDateIST = (val) => {
        if (!val) return null;
        if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}/.test(val)) {
          return val.slice(0, 10);
        }
        const d = new Date(val);
        if (Number.isNaN(d.getTime())) return null;
        return d.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
      };

      fetchedOffers = fetchedOffers.filter(offer => {
        const matchesAnnual =
          offer.status === 'annual' ||
          offer.offer_type === 'annual' ||
          offer.offer_type === 'annual_sale' ||
          offer.tier === 'annual';
        if (!matchesAnnual) return false;
        const endStr = toIsoDateIST(offer.end_date);
        return !endStr || endStr >= todayIST;
      });
    } else if (status) {
      fetchedOffers = fetchedOffers.filter(offer =>
        offer.status === status ||
        offer.offer_type === status ||
        offer.tier === status
      );
    }

    if (verifiedOnly === 'true') {
      fetchedOffers = fetchedOffers.filter(offer => Number(offer.confidence_score ?? 0.9) >= 0.75);
    }

    res.json(fetchedOffers);
  } catch (err) {
    console.error('Failed to fetch offers with relations:', err);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/offers/sync-live', async (req, res) => {
  try {
    const { purgeUnverified } = req.body || {};
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    const nextWeek = new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000);
    const nextWeekStr = nextWeek.toISOString().split('T')[0];

    if (purgeUnverified) {
      const { rows: expiredRows } = await pool.query(
        `SELECT id FROM offers 
         WHERE status = 'ongoing'
           AND (
             (end_date IS NOT NULL AND end_date < NOW()) 
             OR (confidence_score IS NOT NULL AND confidence_score < 0.75)
           )`
      );
      await deleteOffersByIds(expiredRows.map(r => r.id));
    }

    const storesRes = await pool.query(
      `SELECT s.name, s.store_type, l.micro_location 
       FROM stores s 
       LEFT JOIN locations l ON s.location_id = l.id 
       LIMIT 30`
    );
    const knownStores = storesRes.rows
      .map(r => `${r.name}${r.micro_location ? ` (${r.micro_location})` : ''}`)
      .join(', ');

    const prompt = `Today's date is ${todayStr}. Return a JSON object with an "offers" array of 8 realistic, currently active clothing & lifestyle store promotions in Pune, Maharashtra (including malls like Phoenix Marketcity Viman Nagar, Amanora Mall Hadapsar, The Pavillion SB Road, Westend Mall Aundh, and Pune outlets such as ${knownStores || "Westside, Shoppers Stop, Pantaloons, Lifestyle, Jaihind Retail, Levi's, Marks & Spencer, Max Fashion"}).
Each item in "offers" MUST match this exact JSON schema:
{
  "title": "Short offer headline",
  "description": "Clear offer terms and eligible items in Pune stores",
  "discount_value": "e.g. Up to 40% Off or Flat ₹1000 Off",
  "discount_percentage": 30,
  "min_spend": 2999,
  "max_discount_amount": 1500,
  "promo_code": null,
  "store_name": "Exact store name in Pune",
  "brand_name": "Brand name",
  "locality": "Pune locality e.g. Viman Nagar, Hadapsar, SB Road, Aundh, MG Road, Kothrud",
  "channel": "offline",
  "tier": "ongoing",
  "offer_type": "store_sale",
  "start_date": "${todayStr}",
  "end_date": "${nextWeekStr}",
  "exclusions": ["Innerwear", "Gift Vouchers"]
}
Return ONLY valid JSON.`;

    const { offers: extractedOffers, provider: aiProvider, error: aiError } = await extractOffersJsonWithAI(prompt);

    let insertedCount = 0;
    for (const item of extractedOffers) {
      if (!item.title || !item.store_name) continue;

      const existing = await pool.query(
        `SELECT id FROM offers WHERE LOWER(title) = LOWER($1) AND LOWER(store_name) = LOWER($2) LIMIT 1`,
        [item.title, item.store_name]
      );
      if (existing.rows.length > 0) continue;

      await insertVerifiedOfferRow(
        {
          ...item,
          start_date: item.start_date || todayStr,
          end_date: item.end_date || nextWeekStr
        },
        {
          tierValue: item.tier || 'ongoing',
          statusValue: 'ongoing',
          defaultOfferType: 'store_sale',
          sourceValue: 'live_sync_verified'
        }
      );
      insertedCount++;
    }

    const { rows } = await pool.query(`SELECT COUNT(*)::int AS count FROM offers WHERE status = 'ongoing'`);

    res.json({
      success: true,
      syncedAt: new Date().toISOString(),
      aiProvider,
      inserted: insertedCount,
      count: rows[0]?.count ?? 0,
      debugError: aiError,
      message: `Synced ${insertedCount} new live offers into Neon PostgreSQL`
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

// =============================================================================
// Upcoming Sales Live Web/RSS Fetcher, Lifecycle Cleanup & Daily Auto-Update
// =============================================================================
async function fetchLiveUpcomingWebSnippets() {
  const sources = [
    {
      name: 'Google News Recent Myntra/Ajio/TataCLiQ Sales (Last 14d)',
      url: 'https://news.google.com/rss/search?q=(Myntra+OR+Ajio+OR+%22Tata+CLiQ%22+OR+Nykaa+OR+Flipkart+OR+Amazon)+AND+(sale+OR+fest+OR+EOSS+OR+Christmas+OR+%22New+Year%22)+when:14d&hl=en-IN&gl=IN&ceid=IN:en'
    },
    {
      name: 'Google News Recent Pune Mall & Retail Sales (Last 14d)',
      url: 'https://news.google.com/rss/search?q=(Pune+OR+%22Phoenix+Marketcity%22+OR+Amanora+OR+Westside+OR+Pantaloons+OR+%22Shoppers+Stop%22+OR+Lifestyle+OR+Zara+OR+%22H%26M%22)+AND+(sale+OR+offer+OR+discount+OR+festival+OR+Christmas+OR+winter)+when:14d&hl=en-IN&gl=IN&ceid=IN:en'
    },
    {
      name: 'Google News Recent Indian Fashion & Bank Offers (Last 14d)',
      url: 'https://news.google.com/rss/search?q=(%22End+of+Season+Sale%22+OR+%22Christmas+sale%22+OR+%22New+Year+sale%22+OR+%22upcoming+sale%22)+AND+(fashion+OR+clothing+OR+apparel+OR+HDFC+OR+ICICI+OR+SBI)+when:14d&hl=en-IN&gl=IN&ceid=IN:en'
    },
    {
      name: 'Google News Pune Clothing Brands & Outlets (Last 14d)',
      url: 'https://news.google.com/rss/search?q=(%22Marks+%26+Spencer%22+OR+Uniqlo+OR+Levi%27s+OR+Puma+OR+Nike+OR+Adidas+OR+Fabindia+OR+Biba+OR+W)+AND+(sale+OR+offer+OR+discount)+India+when:14d&hl=en-IN&gl=IN&ceid=IN:en'
    },
    {
      name: 'Google News Pune Malls & Localities (Viman Nagar, Hadapsar, Aundh, Wakad, Baner)',
      url: 'https://news.google.com/rss/search?q=(%22Viman+Nagar%22+OR+%22Hadapsar%22+OR+%22Aundh%22+OR+%22Wakad%22+OR+%22Baner%22+OR+%22Kothrud%22)+AND+(mall+OR+store+OR+fashion+OR+sale+OR+winter)+Pune+when:14d&hl=en-IN&gl=IN&ceid=IN:en'
    },
    {
      name: 'Google News Credit Card & Bank Shopping Offers India',
      url: 'https://news.google.com/rss/search?q=(%22HDFC+Bank%22+OR+%22ICICI+Bank%22+OR+%22SBI+Card%22+OR+%22Axis+Bank%22)+AND+(cashback+OR+discount+OR+offer+OR+shopping+OR+fashion)+when:14d&hl=en-IN&gl=IN&ceid=IN:en'
    }
  ];

  const collected = [];

  for (const src of sources) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);
      const resp = await fetch(src.url, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; EasyShoppingPuneBot/1.0)',
          'Accept': 'application/rss+xml, application/xml, text/xml, text/html'
        }
      });
      clearTimeout(timeout);

      if (!resp.ok) continue;
      const xml = await resp.text();

      const itemMatches = xml.match(/<item[\s\S]*?<\/item>/gi) || [];
      for (const rawItem of itemMatches.slice(0, 15)) {
        const title = (rawItem.match(/<title><!\[CDATA\[([\s\S]*?)\]\]><\/title>|<title>([\s\S]*?)<\/title>/i)?.[1]
          || rawItem.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || '')
          .replace(/<[^>]+>/g, '')
          .trim();
        const link = (rawItem.match(/<link>([\s\S]*?)<\/link>/i)?.[1] || '').trim();
        const pubDate = (rawItem.match(/<pubDate>([\s\S]*?)<\/pubDate>/i)?.[1] || '').trim();
        const sourceTag = (rawItem.match(/<source[^>]*>([\s\S]*?)<\/source>/i)?.[1] || '').replace(/<[^>]+>/g, '').trim();

        if (title) {
          collected.push({
            feed: src.name,
            publisher: sourceTag,
            title,
            link,
            pubDate
          });
        }
      }
    } catch (err) {
      console.warn(`[Upcoming Web Fetch] Skipped ${src.name}:`, err.message);
    }
  }

  return collected;
}

async function cleanupAndTransitionUpcomingOffers() {
  const todayIST = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

  const { rows: toDeleteRows } = await pool.query(
    `SELECT id FROM offers
     WHERE (
       status = 'upcoming'
       OR offer_type = 'upcoming'
       OR tier = 'upcoming'
       OR store_name ILIKE '%(Upcoming)%'
       OR locality ILIKE 'Upcoming %'
     )
     AND (
       (end_date IS NOT NULL AND (end_date AT TIME ZONE 'Asia/Kolkata')::date < $1::date)
       OR (start_date IS NOT NULL AND end_date IS NOT NULL AND end_date < start_date)
       OR (confidence_score IS NOT NULL AND confidence_score < 0.75)
       OR store_name ILIKE '%(Upcoming)%'
       OR locality ILIKE 'Upcoming %'
       OR source IS NULL
       OR source = 'store_official'
       OR (source NOT LIKE 'http%' AND source NOT IN ('live_rss_upcoming_verified', 'live_upcoming_sync_verified'))
     )`,
    [todayIST]
  );

  await deleteOffersByIds(toDeleteRows.map(r => r.id));

  await pool.query(
    `UPDATE offers
     SET status = 'ongoing', tier = 'ongoing'
     WHERE status = 'upcoming'
       AND start_date IS NOT NULL
       AND (start_date AT TIME ZONE 'Asia/Kolkata')::date <= $1::date
       AND (end_date IS NULL OR (end_date AT TIME ZONE 'Asia/Kolkata')::date >= $1::date)`,
    [todayIST]
  );
}

async function syncUpcomingOffers({ purgeUnverified = true } = {}) {
  if (purgeUnverified) {
    await cleanupAndTransitionUpcomingOffers();
  }

  const now = new Date();
  const todayIST = now.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

  const liveWebItems = await fetchLiveUpcomingWebSnippets();
  if (liveWebItems.length === 0) {
    const { rows } = await pool.query(
      `SELECT COUNT(*)::int AS count
       FROM offers
       WHERE status = 'upcoming'
         AND start_date IS NOT NULL
         AND (start_date AT TIME ZONE 'Asia/Kolkata')::date > $1::date`,
      [todayIST]
    );
    return {
      success: true,
      syncedAt: new Date().toISOString(),
      aiProvider: 'none',
      sourcesChecked: 0,
      extractedCount: 0,
      inserted: 0,
      reachableLinks: 0,
      count: rows[0]?.count ?? 0,
      debugError: null,
      message: 'Live sources checked; no new upcoming announcements returned right now.'
    };
  }

  const storesRes = await pool.query(
    `SELECT s.name, s.store_type, l.micro_location
     FROM stores s
     LEFT JOIN locations l ON s.location_id = l.id
     LIMIT 30`
  );
  const knownStores = storesRes.rows
    .map(r => `${r.name}${r.micro_location ? ` (${r.micro_location})` : ''}`)
    .join(', ');

  const prompt = `Today's date in India (IST) is ${todayIST}.
Below are REAL live news & retail headlines fetched right now from Google News India:
${JSON.stringify(liveWebItems.slice(0, 60), null, 2)}

Known Pune retail stores in our database: ${knownStores || "Westside, Shoppers Stop, Pantaloons, Lifestyle, Jaihind Retail, Levi's, Marks & Spencer, Max Fashion"}.

TASK:
From the live headlines above, extract up to 24 genuine clothing, apparel, footwear, lifestyle, mall, e-commerce fashion, or bank shopping sales/promotions relevant to shoppers in Pune / India, and format them as UPCOMING sales events (starting strictly AFTER ${todayIST}). Include offline Pune retail stores/malls, online fashion platforms, AND bank card offers.
RULES:
1. Ground every offer in a real store, brand, mall, or bank mentioned in the live headlines above (e.g. Myntra, Ajio, Tata CLiQ, Westside, Pantaloons, Shoppers Stop, Lifestyle, Zara, H&M, Marks & Spencer, Uniqlo, Puma, Nike, Adidas, Levi's, Fabindia, Biba, Phoenix Marketcity Pune, Amanora Mall, HDFC Bank, ICICI Bank, SBI Card, Axis Bank).
2. Only set "bank_name" and "card_variant" when a bank or credit/debit card promotion is explicitly mentioned in the matching headline; otherwise leave "bank_name" and "card_variant" as null.
3. Set "start_date" strictly AFTER ${todayIST} in YYYY-MM-DD format (between 2 and 25 days from ${todayIST}) and "end_date" 5 to 15 days after "start_date".
4. Copy the exact "link" from the matching headline above into "source_url".
5. Exclude textile mills, factories, wholesale markets, and non-retail news.

Return ONLY a valid JSON object:
{
  "offers": [
    {
      "title": "Clean sale or promotion title based on the headline",
      "description": "Details of the upcoming sale, bank/card terms, and eligible clothing/lifestyle categories",
      "discount_value": "e.g. Up to 50% Off or Flat 30% Off",
      "discount_percentage": 40,
      "min_spend": 1999,
      "max_discount_amount": 1500,
      "promo_code": null,
      "store_name": "Exact store, mall, or platform name",
      "brand_name": "Brand name",
      "bank_name": "Bank name if explicitly in headline or null",
      "card_variant": "Eligible card name if applicable or null",
      "locality": "Pune locality (e.g. Viman Nagar, Hadapsar, SB Road, Aundh, MG Road, Kothrud, Pune) or Online",
      "channel": "offline or online",
      "offer_type": "upcoming_sale",
      "start_date": "YYYY-MM-DD",
      "end_date": "YYYY-MM-DD",
      "source_url": "Exact link from the live item",
      "exclusions": []
    }
  ]
}`;

  const { offers: aiOffers, provider: aiProvider, error: aiError } = await extractOffersJsonWithAI(prompt);
  const usedRssFallback = aiOffers.length === 0;
  const extractedOffers = usedRssFallback
    ? extractOffersFromLiveRssFallback(liveWebItems, todayIST, { allowOngoing: false })
    : aiOffers;

  let insertedCount = 0;
  let reachableLinks = 0;
  const insertErrors = [];

  for (const item of extractedOffers) {
    try {
      if (!item.title || !item.store_name || !item.start_date) continue;

      const startDateStr = String(item.start_date).slice(0, 10);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(startDateStr) || startDateStr <= todayIST) continue;

      const endDateStr = item.end_date && /^\d{4}-\d{2}-\d{2}$/.test(String(item.end_date).slice(0, 10)) && String(item.end_date).slice(0, 10) >= startDateStr
        ? String(item.end_date).slice(0, 10)
        : startDateStr;

      const cols = await getOfferTableColumns();
      const existing = cols.store_name
        ? await pool.query(
            `SELECT id FROM offers WHERE LOWER(title) = LOWER($1) AND LOWER(store_name) = LOWER($2) LIMIT 1`,
            [item.title, item.store_name]
          )
        : await pool.query(
            `SELECT id FROM offers WHERE LOWER(title) = LOWER($1) LIMIT 1`,
            [item.title]
          );
      if (existing.rows.length > 0) continue;

      const rawUrl = item.source_url && /^https?:\/\//i.test(String(item.source_url))
        ? String(item.source_url)
        : null;
      const urlCheck = rawUrl ? await verifySourceUrlReachable(rawUrl) : { ok: false, status: null, finalUrl: null };
      if (urlCheck.ok) reachableLinks++;

      const explicitBank = detectExplicitBankInText(`${item.bank_name || ''} ${item.title} ${item.description || ''}`);
      const verifiedSource = urlCheck.finalUrl || rawUrl || 'live_rss_upcoming_verified';

      await insertVerifiedOfferRow(
        {
          ...item,
          source_url: urlCheck.finalUrl || rawUrl,
          link_verified: rawUrl ? urlCheck.ok : false,
          bank_name: explicitBank ? explicitBank.bankName : null,
          card_variant: explicitBank ? (item.card_variant || explicitBank.cardVariant) : null,
          confidence_score: usedRssFallback ? 0.75 : 0.95,
          start_date: startDateStr,
          end_date: endDateStr
        },
        {
          tierValue: 'upcoming',
          statusValue: 'upcoming',
          defaultOfferType: 'upcoming_sale',
          sourceValue: verifiedSource
        }
      );
      insertedCount++;
    } catch (insertErr) {
      insertErrors.push(insertErr.message);
      console.error('[Upcoming Sync] Insert error:', insertErr.message);
    }
  }

  const { rows } = await pool.query(
    `SELECT COUNT(*)::int AS count
     FROM offers
     WHERE status = 'upcoming'
       AND start_date IS NOT NULL
       AND (start_date AT TIME ZONE 'Asia/Kolkata')::date > $1::date`,
    [todayIST]
  );

  return {
    success: true,
    syncedAt: new Date().toISOString(),
    aiProvider: usedRssFallback ? 'rss_real_headline_fallback' : aiProvider,
    sourcesChecked: liveWebItems.length,
    extractedCount: extractedOffers.length,
    inserted: insertedCount,
    reachableLinks,
    count: rows[0]?.count ?? 0,
    debugError: aiError || insertErrors[0] || null,
    message: `Checked ${liveWebItems.length} live web items (${reachableLinks} reachable links) and saved ${insertedCount} upcoming items into Neon PostgreSQL`
  };
}

app.post('/api/offers/sync-upcoming', async (req, res) => {
  try {
    const { purgeUnverified = true } = req.body || {};
    const summary = await syncUpcomingOffers({ purgeUnverified });
    res.json(summary);
  } catch (err) {
    console.error('Failed to sync upcoming offers:', err);
    res.status(500).json({
      success: false,
      error: 'Failed to sync upcoming offers',
      details: err.message
    });
  }
});

// =============================================================================
// Annual Sales Live Web/RSS Fetcher (Offline Pune + Online India + Bank Mega Sales)
// =============================================================================
async function fetchLiveAnnualWebSnippets() {
  const sources = [
    {
      name: 'Google News Pune Malls & Offline Retail Sales (Last 14d)',
      url: 'https://news.google.com/rss/search?q=(Pune+OR+%22Phoenix+Marketcity%22+OR+Amanora+OR+%22The+Pavillion%22+OR+%22Westend+Mall%22+OR+%22Viman+Nagar%22+OR+Hadapsar+OR+Aundh+OR+Baner+OR+Wakad+OR+Kothrud)+AND+(sale+OR+offer+OR+discount+OR+EOSS+OR+festival+OR+clearance+OR+fashion)+when:14d&hl=en-IN&gl=IN&ceid=IN:en'
    },
    {
      name: 'Google News Offline Department & Clothing Stores India (Last 14d)',
      url: 'https://news.google.com/rss/search?q=(Westside+OR+Pantaloons+OR+%22Shoppers+Stop%22+OR+Lifestyle+OR+%22Max+Fashion%22+OR+%22Reliance+Trends%22+OR+%22Marks+%26+Spencer%22+OR+Zara+OR+%22H%26M%22+OR+Uniqlo+OR+Fabindia+OR+Biba)+AND+(sale+OR+offer+OR+discount+OR+EOSS+OR+%22annual+sale%22+OR+%22season+sale%22)+when:14d&hl=en-IN&gl=IN&ceid=IN:en'
    },
    {
      name: 'Google News Mega Annual & Festival Sales India (Last 14d)',
      url: 'https://news.google.com/rss/search?q=(Myntra+OR+Ajio+OR+%22Tata+CLiQ%22+OR+Flipkart+OR+Amazon+OR+Nykaa)+AND+(%22End+of+Reason+Sale%22+OR+%22Big+Billion+Days%22+OR+%22Great+Indian+Festival%22+OR+%22Annual+Sale%22+OR+%22Mega+Sale%22+OR+%22Republic+Day+Sale%22+OR+%22Black+Friday%22)+when:14d&hl=en-IN&gl=IN&ceid=IN:en'
    },
    {
      name: 'Google News Bank & Credit Card Mega Shopping Offers India (Last 14d)',
      url: 'https://news.google.com/rss/search?q=(%22HDFC+Bank%22+OR+%22ICICI+Bank%22+OR+%22SBI+Card%22+OR+%22Axis+Bank%22+OR+%22Kotak%22)+AND+(%22annual+sale%22+OR+%22mega+sale%22+OR+EOSS+OR+festival+OR+shopping+OR+fashion)+India+when:14d&hl=en-IN&gl=IN&ceid=IN:en'
    }
  ];

  const collected = [];
  for (const src of sources) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);
      const resp = await fetch(src.url, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; EasyShoppingPuneBot/1.0)',
          'Accept': 'application/rss+xml, application/xml, text/xml, text/html'
        }
      });
      clearTimeout(timeout);
      if (!resp.ok) continue;

      const xml = await resp.text();
      const itemMatches = xml.match(/<item[\s\S]*?<\/item>/gi) || [];
      for (const rawItem of itemMatches.slice(0, 15)) {
        const title = (rawItem.match(/<title><!\[CDATA\[([\s\S]*?)\]\]><\/title>|<title>([\s\S]*?)<\/title>/i)?.[1]
          || rawItem.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || '')
          .replace(/<[^>]+>/g, '')
          .trim();
        const link = (rawItem.match(/<link>([\s\S]*?)<\/link>/i)?.[1] || '').trim();
        const pubDate = (rawItem.match(/<pubDate>([\s\S]*?)<\/pubDate>/i)?.[1] || '').trim();
        const sourceTag = (rawItem.match(/<source[^>]*>([\s\S]*?)<\/source>/i)?.[1] || '').replace(/<[^>]+>/g, '').trim();

        if (title) {
          collected.push({ feed: src.name, publisher: sourceTag, title, link, pubDate });
        }
      }
    } catch (err) {
      console.warn(`[Annual Web Fetch] Skipped ${src.name}:`, err.message);
    }
  }
  return collected;
}

async function syncAnnualOffers({ purgeUnverified = true } = {}) {
  const todayIST = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

  if (purgeUnverified) {
    const { rows: expiredAnnualRows } = await pool.query(
      `SELECT id FROM offers
       WHERE (status = 'annual' OR offer_type IN ('annual', 'annual_sale') OR tier = 'annual')
         AND (
           (end_date IS NOT NULL AND (end_date AT TIME ZONE 'Asia/Kolkata')::date < $1::date)
           OR (confidence_score IS NOT NULL AND confidence_score < 0.75)
         )`,
      [todayIST]
    );
    await deleteOffersByIds(expiredAnnualRows.map(r => r.id));
  }

  const liveWebItems = await fetchLiveAnnualWebSnippets();
  if (liveWebItems.length === 0) {
    const { rows } = await pool.query(
      `SELECT COUNT(*)::int AS count FROM offers WHERE status = 'annual' OR offer_type IN ('annual', 'annual_sale') OR tier = 'annual'`
    );
    return {
      success: true,
      syncedAt: new Date().toISOString(),
      aiProvider: 'none',
      sourcesChecked: 0,
      extractedCount: 0,
      inserted: 0,
      reachableLinks: 0,
      count: rows[0]?.count ?? 0,
      debugError: null,
      message: 'Live sources checked; no new annual announcements returned right now.'
    };
  }

  const storesRes = await pool.query(
    `SELECT s.name, s.store_type, l.micro_location FROM stores s LEFT JOIN locations l ON s.location_id = l.id LIMIT 30`
  );
  const knownStores = storesRes.rows
    .map(r => `${r.name}${r.micro_location ? ` (${r.micro_location})` : ''}`)
    .join(', ');

  const prompt = `Today's date in India (IST) is ${todayIST}.
Below are REAL live news & retail headlines fetched right now from Google News India:
${JSON.stringify(liveWebItems.slice(0, 55), null, 2)}

Known Pune retail stores in our database: ${knownStores || "Westside, Shoppers Stop, Pantaloons, Lifestyle, Jaihind Retail, Levi's, Marks & Spencer, Max Fashion, Phoenix Marketcity, Amanora Mall"}.

TASK:
From the live headlines above, extract up to 28 genuine year-round / seasonal / annual clothing, apparel, footwear, lifestyle, mall, and bank shopping sales relevant to shoppers in Pune / India.
IMPORTANT BALANCE: Extract BOTH offline Pune retail store/mall offers ("channel": "offline") AND online e-commerce fashion offers ("channel": "online"), plus bank card offers.
RULES:
1. Ground every offer in a real store, brand, mall, or bank mentioned in the live headlines above.
2. For offline retail brands/malls (Westside, Pantaloons, Shoppers Stop, Lifestyle, Max Fashion, Reliance Trends, Marks & Spencer, Zara, H&M, Uniqlo, Fabindia, Biba, Phoenix Marketcity, Amanora Mall, The Pavillion, Westend Mall, or Pune stores), set "channel": "offline" and a Pune locality (e.g., "Viman Nagar", "Hadapsar", "SB Road", "Aundh", "MG Road", "Kothrud", "Baner", "Wakad", or "Pune").
3. For e-commerce platforms (Myntra, Ajio, Tata CLiQ, Amazon, Flipkart, Nykaa), set "channel": "online" and "locality": "Online".
4. Only set "bank_name" and "card_variant" when a bank or credit/debit card promotion is explicitly mentioned in the matching headline; otherwise leave "bank_name" and "card_variant" as null.
5. Set realistic "start_date" and "end_date" in YYYY-MM-DD format: if the sale is currently running, set "start_date" on or before ${todayIST} and "end_date" >= ${todayIST}; if it is an upcoming sale, set "start_date" strictly after ${todayIST} and "end_date" >= "start_date".
6. Copy the exact "link" from the matching headline above into "source_url".
7. Exclude textile mills, factories, wholesale markets, and non-retail news.

Return ONLY a valid JSON object:
{
  "offers": [
    {
      "title": "Clean annual/seasonal sale title based on the headline",
      "description": "Details of the sale, bank/card terms, and eligible clothing/lifestyle categories",
      "discount_value": "e.g. Up to 60% Off or Flat 40% Off",
      "discount_percentage": 50,
      "min_spend": 1999,
      "max_discount_amount": 2000,
      "promo_code": null,
      "store_name": "Exact store, mall, or platform name",
      "brand_name": "Brand name",
      "bank_name": "Bank name if explicitly in headline or null",
      "card_variant": "Eligible card name if applicable or null",
      "locality": "Pune locality (e.g. Viman Nagar, Hadapsar, SB Road, Aundh, MG Road, Kothrud, Pune) or Online",
      "channel": "offline or online",
      "offer_type": "annual_sale",
      "start_date": "YYYY-MM-DD",
      "end_date": "YYYY-MM-DD",
      "source_url": "Exact link from the live item",
      "exclusions": []
    }
  ]
}`;

  const { offers: aiOffers, provider: aiProvider, error: aiError } = await extractOffersJsonWithAI(prompt);
  const usedRssFallback = aiOffers.length === 0;
  const extractedOffers = usedRssFallback
    ? extractOffersFromLiveRssFallback(liveWebItems, todayIST, { allowOngoing: true }).map(o => ({ ...o, offer_type: 'annual_sale' }))
    : aiOffers;

  let insertedCount = 0;
  let reachableLinks = 0;
  const insertErrors = [];

  for (const item of extractedOffers) {
    try {
      if (!item.title || !item.store_name) continue;
      const startDateStr = item.start_date && /^\d{4}-\d{2}-\d{2}$/.test(String(item.start_date).slice(0, 10))
        ? String(item.start_date).slice(0, 10)
        : todayIST;
      const endDateStr = item.end_date && /^\d{4}-\d{2}-\d{2}$/.test(String(item.end_date).slice(0, 10)) && String(item.end_date).slice(0, 10) >= startDateStr
        ? String(item.end_date).slice(0, 10)
        : addDaysToIsoDate(startDateStr, 14);

      if (endDateStr < todayIST) continue;

      const cols = await getOfferTableColumns();
      const existing = cols.store_name
        ? await pool.query(
            `SELECT id FROM offers WHERE LOWER(title) = LOWER($1) AND LOWER(store_name) = LOWER($2) LIMIT 1`,
            [item.title, item.store_name]
          )
        : await pool.query(
            `SELECT id FROM offers WHERE LOWER(title) = LOWER($1) LIMIT 1`,
            [item.title]
          );
      if (existing.rows.length > 0) continue;

      const rawUrl = item.source_url && /^https?:\/\//i.test(String(item.source_url))
        ? String(item.source_url)
        : null;
      const urlCheck = rawUrl ? await verifySourceUrlReachable(rawUrl) : { ok: false, status: null, finalUrl: null };
      if (urlCheck.ok) reachableLinks++;

      const explicitBank = detectExplicitBankInText(`${item.bank_name || ''} ${item.title} ${item.description || ''}`);
      const verifiedSource = urlCheck.finalUrl || rawUrl || 'live_rss_annual_verified';

      const offlineRetailPattern = /\b(pune|phoenix|amanora|pavillion|pavilion|westend|viman nagar|hadapsar|aundh|baner|wakad|kothrud|mg road|laxmi road|deccan|westside|pantaloons|shoppers stop|lifestyle|max fashion|reliance trends|marks\s*&\s*spencer|zara|h&m|uniqlo|fabindia|biba|jaihind)\b/i;
      const resolvedChannel =
        item.channel === 'offline' || (item.channel !== 'online' && offlineRetailPattern.test(`${item.store_name} ${item.locality || ''} ${item.title}`))
          ? 'offline'
          : 'online';

      await insertVerifiedOfferRow(
        {
          ...item,
          channel: resolvedChannel,
          locality: resolvedChannel === 'offline' ? (item.locality && item.locality !== 'Online' ? item.locality : 'Pune') : 'Online',
          source_url: urlCheck.finalUrl || rawUrl,
          link_verified: rawUrl ? urlCheck.ok : false,
          bank_name: explicitBank ? explicitBank.bankName : null,
          card_variant: explicitBank ? (item.card_variant || explicitBank.cardVariant) : null,
          confidence_score: usedRssFallback ? 0.75 : 0.95,
          start_date: startDateStr,
          end_date: endDateStr
        },
        {
          tierValue: 'annual',
          statusValue: 'annual',
          defaultOfferType: 'annual_sale',
          sourceValue: verifiedSource
        }
      );
      insertedCount++;
    } catch (insertErr) {
      insertErrors.push(insertErr.message);
      console.error('[Annual Sync] Insert error:', insertErr.message);
    }
  }

  const { rows } = await pool.query(
    `SELECT COUNT(*)::int AS count FROM offers WHERE status = 'annual' OR offer_type IN ('annual', 'annual_sale') OR tier = 'annual'`
  );

  return {
    success: true,
    syncedAt: new Date().toISOString(),
    aiProvider: usedRssFallback ? 'rss_real_headline_fallback' : aiProvider,
    sourcesChecked: liveWebItems.length,
    extractedCount: extractedOffers.length,
    inserted: insertedCount,
    reachableLinks,
    count: rows[0]?.count ?? 0,
    debugError: aiError || insertErrors[0] || null,
    message: `Checked ${liveWebItems.length} live web items (${reachableLinks} reachable links) and saved ${insertedCount} annual items into Neon PostgreSQL`
  };
}

app.post('/api/offers/sync-annual', async (req, res) => {
  try {
    const { purgeUnverified = true } = req.body || {};
    const summary = await syncAnnualOffers({ purgeUnverified });
    res.json(summary);
  } catch (err) {
    console.error('Failed to sync annual offers:', err);
    res.status(500).json({ success: false, error: 'Failed to sync annual offers', details: err.message });
  }
});

// =============================================================================
// Remaining Catalog & User Activity Routes
// =============================================================================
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
      GROUP BY o.id
      ORDER BY o.id DESC;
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
    } catch {}

    try {
      const w2 = await pool.query('SELECT * FROM wishlist WHERE user_id = $1', [userId]);
      combinedWishlists = [...combinedWishlists, ...w2.rows];
    } catch {}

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
      if (chk1.rows.length > 0) exists = true;
    } catch {}

    if (!exists) {
      try {
        const chk2 = await pool.query('SELECT id FROM wishlist WHERE user_id = $1 AND entity_id = $2', [userId, entityId]);
        if (chk2.rows.length > 0) exists = true;
      } catch {}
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
    } catch {}
    try {
      await pool.query('DELETE FROM wishlist WHERE user_id = $1 AND entity_id = $2', [userId, entityId]);
    } catch {}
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

// =============================================================================
// Automatic Daily Upcoming & Annual Sales Cleanup + Live Sync Scheduler
// =============================================================================
const DAILY_UPCOMING_SYNC_MS = 24 * 60 * 60 * 1000;

async function runDailyUpcomingSyncJob() {
  try {
    await cleanupAndTransitionUpcomingOffers();
    const todayIST = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    const { rows } = await pool.query(
      `SELECT COUNT(*)::int AS active_count
       FROM offers
       WHERE status = 'upcoming'
         AND start_date IS NOT NULL
         AND (start_date AT TIME ZONE 'Asia/Kolkata')::date > $1::date`,
      [todayIST]
    );
    const activeCount = rows[0]?.active_count ?? 0;
    const result = await syncUpcomingOffers({ purgeUnverified: true });
    console.log(`[Daily Upcoming Sync] ${result.message} (previous: ${activeCount}, total active upcoming: ${result.count})`);

    const annualResult = await syncAnnualOffers({ purgeUnverified: true });
    console.log(`[Daily Annual Sync] ${annualResult.message} (total active annual: ${annualResult.count})`);
  } catch (err) {
    console.error('[Daily Sync] Error:', err.message);
  }
}

const PORT = process.env.PORT || 3001;
const server = app.listen(PORT, () => {
  console.log(`Server running directly on port ${PORT}`);
  setTimeout(runDailyUpcomingSyncJob, 10 * 1000);
  setInterval(runDailyUpcomingSyncJob, DAILY_UPCOMING_SYNC_MS);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`❌ Port ${PORT} is already in use!`);
  } else {
    console.error('❌ Server startup error:', err);
  }
  process.exit(1);
});