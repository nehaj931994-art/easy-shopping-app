import { Router, type Request, type Response } from 'express';
import { prisma } from '../db';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const router = Router();

// JWT Secret (configure in environment)
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRY = process.env.JWT_EXPIRY || '7d';

// Register user with password hashing
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    // Check if user exists
    const existingUser = await prisma.users.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(409).json({ error: 'User already exists with this email' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await prisma.users.create({
      data: { 
        name, 
        email,
        password: hashedPassword,
        default_city: 'Pune',
      },
    });

    // Generate JWT
 const token = jwt.sign(
  { userId: user.id, email: user.email },
  JWT_SECRET,
  { expiresIn: (process.env.JWT_EXPIRES_IN || '7d') as jwt.SignOptions['expiresIn'] },
);

    res.status(201).json({ 
      data: { 
        id: user.id, 
        name: user.name, 
        email: user.email,
        default_city: user.default_city
      },
      token
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Login user with JWT
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Find user
    const user = await prisma.users.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password || '');
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Generate JWT
   const token = jwt.sign(
  { userId: user.id, email: user.email },
  JWT_SECRET,
  { expiresIn: (process.env.JWT_EXPIRES_IN || '7d') as jwt.SignOptions['expiresIn'] },
);

    res.json({ 
      data: { 
        id: user.id, 
        name: user.name, 
        email: user.email,
        default_city: user.default_city
      },
      token
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get current user from JWT (Me endpoint)
router.get('/me', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];
    
    let decoded: any;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }

    const user = await prisma.users.findUnique({ 
      where: { id: decoded.userId },
      select: { 
        id: true, 
        name: true, 
        email: true,
        default_city: true 
      }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ data: user });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:userId/cards', async (req: Request, res: Response) => {
  try {
    const cards = await prisma.user_saved_cards.findMany({
      where: { user_id: Number(req.params.userId) },
      include: { bank_cards: { include: { banks: true } } },
    });
    res.json({ data: cards });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:userId/cards', async (req: Request, res: Response) => {
  try {
    const { bankCardId } = req.body;
    const card = await prisma.user_saved_cards.create({
      data: { user_id: Number(req.params.userId), bank_card_id: bankCardId },
    });
    res.status(201).json({ data: card });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:userId/cards/:cardId', async (req: Request, res: Response) => {
  try {
    await prisma.user_saved_cards.delete({ where: { id: Number(req.params.cardId) } });
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;