# 🚀 GitHub Setup Instructions

## Step 1: Create GitHub Repository

1. **Go to GitHub**: Visit [github.com](https://github.com) and sign in
2. **Create New Repository**:
   - Click the "+" icon → "New repository"
   - Repository name: `memecoin-price-predictor`
   - Description: `AI-powered memecoin price prediction dashboard`
   - Make it **Public** (required for free Vercel deployment)
   - **DO NOT** initialize with README, .gitignore, or license (we already have these)
   - Click "Create repository"

## Step 2: Connect Your Local Repository

After creating the GitHub repository, run these commands:

```bash
# Add GitHub as remote origin (replace YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/memecoin-price-predictor.git

# Rename branch to main
git branch -M main

# Push to GitHub
git push -u origin main
```

## Step 3: Deploy to Vercel

1. **Go to Vercel**: Visit [vercel.com](https://vercel.com)
2. **Sign up/Login** with your GitHub account
3. **Import Project**:
   - Click "New Project"
   - Select your `memecoin-price-predictor` repository
   - Vercel will auto-detect it's a Next.js project
   - Click "Deploy"
4. **Wait for deployment** (usually 1-2 minutes)
5. **Your app is live!** You'll get a URL like `https://memecoin-price-predictor-xyz.vercel.app`

## 🎉 You're Done!

Your memecoin predictor is now:
- ✅ Stored on GitHub
- ✅ Deployed on Vercel
- ✅ Accessible worldwide
- ✅ Auto-deploys on every push to main branch

## Next Steps

1. **Test your live app** - Visit the Vercel URL
2. **Share it** - Send the link to friends
3. **Customize** - Make changes and push to GitHub (auto-deploys)
4. **Add custom domain** - In Vercel dashboard → Settings → Domains

## Need Help?

- **Vercel Docs**: [vercel.com/docs](https://vercel.com/docs)
- **GitHub Docs**: [docs.github.com](https://docs.github.com)
- **Next.js Docs**: [nextjs.org/docs](https://nextjs.org/docs)