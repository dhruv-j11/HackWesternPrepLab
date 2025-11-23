# Step-by-Step Guide: Pushing PrepLab to GitHub for Hackathon Submission

This guide will walk you through the complete process of setting up your PrepLab project on GitHub.

## Prerequisites

- GitHub account (create one at [github.com](https://github.com) if you don't have one)
- Git installed on your computer (check with `git --version`)
- Terminal/Command Line access

---

## Step 1: Verify Git is Installed

Open your terminal and check if Git is installed:

```bash
git --version
```

If Git is not installed:
- **macOS**: `brew install git` or download from [git-scm.com](https://git-scm.com/download/mac)
- **Windows**: Download from [git-scm.com](https://git-scm.com/download/win)
- **Linux**: `sudo apt-get install git` (Ubuntu/Debian) or `sudo yum install git` (CentOS/RHEL)

---

## Step 2: Check and Update .gitignore

We need to ensure sensitive files (like `.env` files with API keys) are NOT uploaded to GitHub.

### Check if .gitignore exists:
```bash
cd /Users/dhruvjoshi/Documents/Preplab
ls -la .gitignore
```

### Verify .gitignore includes these important entries:

Your `.gitignore` should include:
- `.env` files (contain API keys)
- `node_modules/` (dependencies)
- Build files
- Logs
- OS-specific files

If you need to update it, the file should contain:

```
# Dependencies
node_modules/
client/node_modules/
server/node_modules/

# Environment variables (IMPORTANT - contains API keys!)
.env
.env.local
.env.development
.env.production
server/.env
client/.env

# Build outputs
dist/
build/
client/dist/
server/dist/

# Logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# OS files
.DS_Store
Thumbs.db
*.swp
*.swo
*~

# IDE files
.vscode/
.idea/
*.sublime-project
*.sublime-workspace

# Uploads and temporary files
server/uploads/
*.tmp
.cache/

# Testing
coverage/
.nyc_output/
```

---

## Step 3: Initialize Git Repository

Navigate to your project directory and initialize Git:

```bash
cd /Users/dhruvjoshi/Documents/Preplab
git init
```

This creates a new Git repository in your project folder.

---

## Step 4: Configure Git (if not already done)

Set your name and email (use the same email as your GitHub account):

```bash
git config user.name "Your Name"
git config user.email "your.email@example.com"
```

To set globally for all repositories:
```bash
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

---

## Step 5: Create a GitHub Repository

1. **Go to GitHub**: Open [github.com](https://github.com) in your browser
2. **Sign in** to your account
3. **Click the "+" icon** in the top right corner
4. **Select "New repository"**
5. **Fill in the details**:
   - **Repository name**: `PrepLab` or `preplab-interview-platform`
   - **Description**: "AI-powered interview practice platform with real-time biometric monitoring"
   - **Visibility**: 
     - Choose **Public** (for hackathon submission - judges need to see it)
     - Or **Private** if you want to keep it private initially
   - **DO NOT** initialize with README, .gitignore, or license (we already have these)
6. **Click "Create repository"**

**Important**: After creating, GitHub will show you a page with setup instructions. **Don't follow those yet** - we'll use the commands below.

---

## Step 6: Add All Files to Git

Add all your project files to Git staging:

```bash
cd /Users/dhruvjoshi/Documents/Preplab

# Check what will be added (optional - to verify .env files are excluded)
git status

# Add all files
git add .
```

**Verify sensitive files are NOT included**:
```bash
# This should NOT show .env files
git status | grep -i env
```

If you see `.env` files listed, **STOP** and update your `.gitignore` file before proceeding!

---

## Step 7: Create Initial Commit

Commit all your files with a descriptive message:

```bash
git commit -m "Initial commit: PrepLab AI Interview Practice Platform

- Complete interview preparation suite with pre-interview diagnostics
- AI-powered interview practice with PrepBot 3D avatar
- Real-time biometric monitoring (heart rate, posture, eye contact)
- Resume analysis with ATS compatibility scoring
- Comprehensive performance reports
- Integration with Gemini AI, ElevenLabs, Presage, and SendGrid"
```

---

## Step 8: Add GitHub Remote

Connect your local repository to GitHub. Replace `YOUR_USERNAME` with your actual GitHub username:

```bash
git remote add origin https://github.com/YOUR_USERNAME/PrepLab.git
```

**Example**:
```bash
git remote add origin https://github.com/dhruvjoshi/PrepLab.git
```

To verify it was added:
```bash
git remote -v
```

---

## Step 9: Push to GitHub

Push your code to GitHub:

```bash
# First push - set upstream branch
git branch -M main
git push -u origin main
```

You'll be prompted for your GitHub username and password. 
- **Username**: Your GitHub username
- **Password**: Use a **Personal Access Token** (not your GitHub password)

### Creating a Personal Access Token:

1. Go to GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Click "Generate new token (classic)"
3. Give it a name: "PrepLab Upload"
4. Select scopes: Check `repo` (full control of private repositories)
5. Click "Generate token"
6. **Copy the token immediately** (you won't see it again!)
7. Use this token as your password when pushing

---

## Step 10: Verify Upload

1. **Refresh your GitHub repository page** in the browser
2. You should see all your files uploaded
3. **Verify `.env` files are NOT visible** (they should be in .gitignore)

---

## Step 11: Create a README.md (if not exists)

Create a professional README.md file for your repository:

```bash
# Check if README exists
ls README.md
```

If it doesn't exist or you want to update it, create one with:
- Project description
- Features
- Tech stack
- Setup instructions
- Screenshots/demo links
- License

---

## Step 12: Add Project Submission File

Make sure your `PROJECT_SUBMISSION.md` is included:

```bash
git add PROJECT_SUBMISSION.md
git commit -m "Add hackathon submission documentation"
git push
```

---

## Step 13: Final Checklist Before Submission

✅ **All code is pushed to GitHub**
```bash
git status
# Should show "nothing to commit, working tree clean"
```

✅ **No sensitive files are exposed**
- Check GitHub repository - no `.env` files visible
- No API keys in code
- No passwords or secrets

✅ **README.md is complete**
- Project description
- Setup instructions
- Tech stack listed

✅ **PROJECT_SUBMISSION.md is included**
- All required sections filled out

✅ **Repository is Public** (if required by hackathon)
- Go to Settings → Change visibility → Make public

✅ **Add topics/tags** (optional but helpful)
- Click on the gear icon next to "About" section
- Add topics: `hackathon`, `ai`, `interview`, `react`, `typescript`, `nodejs`

---

## Step 14: Create a Release (Optional but Recommended)

For hackathon submissions, create a release:

1. Go to your repository on GitHub
2. Click "Releases" → "Create a new release"
3. **Tag version**: `v1.0.0` or `hackathon-submission`
4. **Release title**: "PrepLab - Hackathon Submission"
5. **Description**: Brief overview of the project
6. Click "Publish release"

---

## Step 15: Share Your Repository

Your repository is now ready! Share the link:

```
https://github.com/YOUR_USERNAME/PrepLab
```

---

## Troubleshooting

### Issue: "Permission denied" when pushing
**Solution**: Use Personal Access Token instead of password

### Issue: "Repository not found"
**Solution**: Check that:
- Repository name matches exactly
- You have access to the repository
- Remote URL is correct: `git remote -v`

### Issue: ".env file is showing on GitHub"
**Solution**:
1. Remove it from Git: `git rm --cached server/.env`
2. Add to .gitignore
3. Commit: `git commit -m "Remove .env from tracking"`
4. Push: `git push`

### Issue: "Large file" error
**Solution**: 
- Check for large files: `find . -size +50M`
- Add to .gitignore if not needed
- Use Git LFS for large files if necessary

### Issue: Need to update repository
**Solution**:
```bash
git add .
git commit -m "Update: [describe changes]"
git push
```

---

## Quick Reference Commands

```bash
# Check status
git status

# Add files
git add .

# Commit
git commit -m "Your message"

# Push
git push

# View remote
git remote -v

# View commit history
git log --oneline

# Undo last commit (keep changes)
git reset --soft HEAD~1

# See what files are tracked
git ls-files
```

---

## Security Reminder

⚠️ **NEVER commit**:
- `.env` files
- API keys
- Passwords
- Private keys
- Database credentials

If you accidentally commit sensitive data:
1. Remove it immediately
2. Change all exposed API keys/passwords
3. Consider using GitHub's secret scanning

---

## Next Steps After Upload

1. **Add a license** (MIT, Apache 2.0, etc.)
2. **Add screenshots** to README
3. **Create a demo video** (optional)
4. **Set up GitHub Pages** for live demo (optional)
5. **Submit to hackathon platform**

---

## Need Help?

- Git documentation: [git-scm.com/doc](https://git-scm.com/doc)
- GitHub Guides: [guides.github.com](https://guides.github.com)
- GitHub Support: [support.github.com](https://support.github.com)

---

**Good luck with your hackathon submission! 🚀**

