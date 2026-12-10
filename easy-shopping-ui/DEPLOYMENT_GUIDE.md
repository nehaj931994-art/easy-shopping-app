# Deployment Guide - Easy Shopping App

This guide walks you through the three-part deployment strategy:
- **Frontend**: Vercel
- **Backend**: Render
- **Database**: Neon

---

## Prerequisites

1. **Vercel Account**: [Sign up](https://vercel.com)
2. **Render Account**: [Sign up](https://render.com)
3. **Neon Account**: [Sign up](https://neon.tech)

---

## Part 1: Set Up Neon Database

1. **Create Neon Project**
   - Go to [Neon](https://neon.tech)
   - Click "New Project"
   - Name: `easy-shopping-db`
   - Region: Choose closest to you (e.g., `us-east-1`)
   - Click "Create"

2. **Get Connection String**
   - Go to project settings
   - Copy the connection string
   - It looks like: `postgresql://user:password@ep-xxx-xxx.region.aws.neon.tech/dbname?sslmode=require`

3. **Save Connection String**
   - Keep this ready for Render configuration

---

## Part 2: Deploy Backend to Render

### Option A: Using render.yaml (Automated)

1. **Push Code to GitHub**
   ```bash
   git add .
   git commit -m "Prepare deployment"
   git push origin main
   ```

2. **Create Render Service**
   ```bash
   render deploy --config render.yaml
   ```

### Option B: Manual Configuration (Recommended for First Deploy)

1. **Create New Web Service**
   - Go to [Render](https://render.com/dashboard)
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Select branch: `main`

2. **Configure Service**

   **Basic Settings**:
   ```
   Name: easy-shopping-api
   Region: Choose closest to you
   Branch: main
   Root Directory: easy-shopping-ui (or leave blank if in root)
   Runtime: Node
   Build Command: npm install && npx prisma generate && npm run build
   Start Command: npx prisma migrate deploy && npm start
   Instance Type: Free
   ```

   **Environment Variables**:
   Add these environment variables in the Render dashboard:
   
   | Key | Value | Source |
   |-----|-------|--------|
   | `NODE_VERSION` | `18` | Manual |
   | `DATABASE_URL` | `your-neon-connection-string` | Manual (from Neon) |
   | `FRONTEND_URL` | `https://your-vercel-app.vercel.app` | Manual (after Vercel deploy) |
   | `NODE_ENV` | `production` | Manual |

3. **Deploy**
   - Click "Create Web Service"
   - Wait for build to complete (~2-5 minutes)
   - Copy your backend URL: `https://easy-shopping-api.onrender.com`

---

## Part 3: Deploy Frontend to Vercel

1. **Create New Project**
   - Go to [Vercel](https://vercel.com/new)
   - Import your GitHub repository
   - Select the `easy-shopping-ui` folder (or root)

2. **Configure Project**

   **Project Settings**:
   ```
   Framework Preset: Vite
   Root Directory: ./ (or easy-shopping-ui if in subfolder)
   Build Command: npm run build
   Output Directory: dist
   Development Command: npm run dev
   ```

   **Environment Variables**:
   Add these environment variables:
   
   | Key | Value |
   |-----|-------|
   | `VITE_API_URL` | `https://easy-shopping-api.onrender.com/api` |

3. **Deploy**
   - Click "Deploy"
   - Wait for deployment to complete
   - Copy your Vercel URL: `https://your-app.vercel.app`

4. **Update Backend CORS**
   - Go back to Render service
   - Update `FRONTEND_URL` environment variable to your Vercel URL
   - Redeploy backend
---

## Environment Variables Reference

### Frontend (.env file - local only)

VITE_API_URL=http://localhost:3001/api

### Backend (Render Dashboard)

NODE_VERSION=18
DATABASE_URL=your-neon-connection-string
FRONTEND_URL=https://your-vercel-app.vercel.app
NODE_ENV=production

### Database (Neon)
Connection string format: postgresql://user:password@ep-xxx-xxx.region.aws.neon.tech/dbname?sslmode=require

---

## Testing Your Deployment

### 1. Test Backend Health
\\\ash
curl https://easy-shopping-api.onrender.com/api/health
\\\`n
---

## Common Issues and Solutions

### Issue 1: Database Connection Failed
### Issue 2: CORS Error
### Issue 3: Build Failed - Prisma

---

## Quick Reference

### Build Command for Render:
npm install && npx prisma generate && npm run build

### Start Command for Render:
npx prisma migrate deploy && npm start

### Vite API_URL for Vercel:
VITE_API_URL=https://your-render-backend.onrender.com/api

---

## Support

- Vercel: https://vercel.com/docs
- Render: https://render.com/docs
- Neon: https://neon.tech/docs

