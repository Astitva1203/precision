<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# PRECISION

A beautiful modern web application. 

## 🚀 How to Run Locally

**Prerequisites:** Node.js (v18+)

1. Clone the repository and navigate into the folder:
   ```bash
   cd Precision
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📦 Deployment

### Deploying to GitHub

1. Initialize a new Git repository if you haven't already:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   ```
2. Create a new repository on GitHub.
3. Link your local project to the GitHub repository and push:
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/PRECISION.git
   git branch -M main
   git push -u origin main
   ```

### Deploying to Vercel

Vercel is the easiest way to deploy Vite applications.

**Method 1: Vercel Dashboard (Recommended)**
1. Log in to [Vercel](https://vercel.com).
2. Click **Add New** > **Project**.
3. Import your GitHub repository.
4. Vercel will automatically detect the settings (Framework Preset: Vite, Build Command: `npm run build`, Output Directory: `dist`).
5. Click **Deploy**.

**Method 2: Vercel CLI**
1. Install Vercel CLI globally:
   ```bash
   npm i -g vercel
   ```
2. Run the `vercel` command in your project directory:
   ```bash
   vercel
   ```
3. Follow the prompts to set up and deploy the project. For production, run `vercel --prod`.
