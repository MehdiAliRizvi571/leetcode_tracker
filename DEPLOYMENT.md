# Deployment Guide - Vercel + Neon

## Prerequisites
- GitHub account
- Vercel account (free)
- Neon account (free)

## Step 1: Prepare Your Code

1. **Create `.gitignore` additions** (already done ✅)
2. **Ensure environment variables are NOT committed**
3. **Push to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/leetcode-tracker.git
   git push -u origin main
   ```

## Step 2: Set Up Database (Neon)

1. Go to https://neon.tech
2. Sign up (free)
3. Create new project: "leetcode-tracker"
4. Copy the connection string (looks like):
   ```
   postgresql://user:password@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require
   ```

## Step 3: Deploy to Vercel

1. Go to https://vercel.com
2. Click "Add New Project"
3. Import your GitHub repository
4. Configure:
   - **Framework Preset**: Next.js (auto-detected)
   - **Root Directory**: ./
   - **Build Command**: `npm run build` (default)
   - **Output Directory**: .next (default)

5. **Add Environment Variables**:
   ```
   DATABASE_URL=postgresql://user:password@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require
   SHARED_PASSCODE=your_secure_password_here
   APP_TIMEZONE=Asia/Karachi
   ```

6. Click **Deploy**

## Step 4: Run Database Migrations

After first deployment:

1. Install Vercel CLI:
   ```bash
   npm i -g vercel
   ```

2. Link your project:
   ```bash
   vercel link
   ```

3. Pull environment variables:
   ```bash
   vercel env pull .env.local
   ```

4. Run migrations:
   ```bash
   npx prisma migrate deploy
   ```

5. Seed the database:
   ```bash
   npx prisma db seed
   ```

6. Assign questions:
   ```bash
   npx tsx scripts/update-categories.ts
   curl -X POST https://your-app.vercel.app/api/assignments/reassign
   ```

## Step 5: Access Your App

Your app will be live at: `https://your-project-name.vercel.app`

## Ongoing Updates

Every time you push to GitHub:
1. Vercel automatically deploys
2. No need to re-run migrations (unless schema changes)
3. Database persists

## Important Notes

### Database Migrations on Schema Changes
If you change `prisma/schema.prisma`:
```bash
# Locally
npx prisma migrate dev --name your_migration_name

# Then push to GitHub
git add .
git commit -m "Add migration"
git push

# After Vercel deploys, run:
npx prisma migrate deploy
```

### Environment Variables
- Never commit `.env` to GitHub
- Always use Vercel dashboard to manage production env vars
- Use `vercel env pull` to sync locally

### Free Tier Limits
- **Neon Free**: 0.5 GB storage, 1 project
- **Vercel Free**: 100 GB bandwidth/month, unlimited deployments
- **Both are sufficient** for personal/small team use

## Troubleshooting

### Build fails with Prisma error
Add to `package.json`:
```json
{
  "scripts": {
    "postinstall": "prisma generate"
  }
}
```

### Database connection timeout
- Check DATABASE_URL is correct
- Ensure `?sslmode=require` is in connection string
- Neon databases auto-sleep after inactivity (free tier)

### Middleware issues
Already configured correctly in `middleware.ts` ✅

## Alternative: Vercel Postgres (Paid)

If you want everything in one place:
1. In Vercel dashboard → Storage → Create Database
2. Select Postgres
3. Environment variables auto-added
4. More expensive but simpler

## Cost Estimate

**Free Setup:**
- Vercel: $0/month
- Neon: $0/month
- Total: **$0/month** ✅

**Paid (if you outgrow free tier):**
- Vercel Pro: $20/month
- Neon Scale: $19/month
- Total: ~$40/month
