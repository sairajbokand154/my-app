# 🚀 Deploy to Vercel - Step by Step Guide

## Prerequisites

1. **Node.js** installed (version 18 or higher)
2. **Git** installed
3. **Vercel account** (free at [vercel.com](https://vercel.com))
4. **GitHub account** (optional but recommended)

## 🎯 Deployment Options

### Option 1: GitHub + Vercel (Recommended)

1. **Create GitHub Repository**
```bash
# Initialize git in your project folder
git init
git add .
git commit -m "Initial commit: Memecoin Price Predictor"

# Create repository on GitHub and push
git remote add origin https://github.com/yourusername/memecoin-predictor.git
git branch -M main
git push -u origin main
```

2. **Connect to Vercel**
- Go to [vercel.com](https://vercel.com)
- Sign up/Login with GitHub
- Click "New Project"
- Import your GitHub repository
- Vercel will auto-detect Next.js settings
- Click "Deploy"

3. **Done!** Your app will be live at `https://your-project-name.vercel.app`

### Option 2: Vercel CLI (Direct Deploy)

1. **Install Vercel CLI**
```bash
npm i -g vercel
```

2. **Login to Vercel**
```bash
vercel login
```

3. **Deploy**
```bash
# In your project directory
vercel

# Follow the prompts:
# ? Set up and deploy "~/memecoin-predictor"? [Y/n] y
# ? Which scope do you want to deploy to? [Your Account]
# ? Link to existing project? [y/N] n
# ? What's your project's name? memecoin-predictor
# ? In which directory is your code located? ./
```

4. **Production Deploy**
```bash
vercel --prod
```

## ⚙️ Configuration

### Environment Variables (Optional)

If you want to use real cryptocurrency data:

1. **In Vercel Dashboard**:
   - Go to your project
   - Settings → Environment Variables
   - Add: `NEXT_PUBLIC_COINGECKO_API_KEY` = `your_api_key`

2. **For local development**:
```bash
# Create .env.local file
echo "NEXT_PUBLIC_COINGECKO_API_KEY=your_api_key_here" > .env.local
```

### Custom Domain (Optional)

1. **In Vercel Dashboard**:
   - Go to your project
   - Settings → Domains
   - Add your custom domain
   - Follow DNS configuration instructions

## 🔧 Build Settings

Vercel automatically detects Next.js projects. Default settings:

```json
{
  "buildCommand": "npm run build",
  "devCommand": "npm run dev",
  "installCommand": "npm install",
  "outputDirectory": ".next"
}
```

## 📊 Performance Optimization

Your app is already optimized with:

- ✅ **Static Site Generation (SSG)**
- ✅ **Image Optimization**
- ✅ **Code Splitting**
- ✅ **Tree Shaking**
- ✅ **Compression**
- ✅ **CDN Distribution**

## 🚀 Post-Deployment

### 1. Test Your Deployment
- Visit your Vercel URL
- Test all features:
  - Coin selection
  - Chart interactions
  - Predictions
  - Mobile responsiveness

### 2. Monitor Performance
- Check Vercel Analytics
- Monitor Core Web Vitals
- Review function logs

### 3. Set Up Monitoring (Optional)
```bash
# Add analytics to your app
npm install @vercel/analytics

# Add to app/layout.tsx
import { Analytics } from '@vercel/analytics/react'

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
```

## 🔄 Updates & Maintenance

### Automatic Deployments
- Push to main branch → Auto-deploy to production
- Push to other branches → Deploy preview URLs

### Manual Redeploy
```bash
vercel --prod
```

### Rollback
- In Vercel Dashboard → Deployments
- Click on previous deployment → Promote to Production

## 🐛 Troubleshooting

### Common Issues

1. **Build Fails**
```bash
# Check build locally first
npm run build

# Fix TypeScript errors
npm run lint
```

2. **Environment Variables Not Working**
- Ensure they start with `NEXT_PUBLIC_` for client-side
- Redeploy after adding env vars

3. **404 Errors**
- Check `vercel.json` routing configuration
- Ensure all pages are in `app/` directory

4. **Slow Performance**
- Check bundle analyzer: `npm run analyze`
- Optimize images and components
- Use dynamic imports for heavy components

### Getting Help

- **Vercel Docs**: [vercel.com/docs](https://vercel.com/docs)
- **Next.js Docs**: [nextjs.org/docs](https://nextjs.org/docs)
- **GitHub Issues**: Create an issue in your repository

## 🎉 Success!

Your Memecoin Price Predictor is now live on Vercel! 

**Next Steps:**
1. Share your app URL
2. Gather user feedback
3. Add new features
4. Monitor performance
5. Scale as needed

**Your app is now accessible at:**
- Production: `https://your-project-name.vercel.app`
- Custom domain: `https://your-domain.com` (if configured)

---

**Need help?** Check the troubleshooting section or create an issue on GitHub.