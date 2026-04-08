# Publishing Peso App to GitHub

This guide will help you publish the Peso App repository to your GitHub account.

## Prerequisites

Before you start, make sure you have:
- ✅ A GitHub account (sign up at https://github.com if you don't have one)
- ✅ Git installed locally (`git --version` to verify)
- ✅ SSH keys set up with GitHub (or use HTTPS with a Personal Access Token)
- ✅ The project directory initialized with git (already done ✓)

## Step 1: Create a New Repository on GitHub

1. Go to [GitHub New Repository](https://github.com/new)
2. **Repository name:** `peso-app` (or your preferred name)
3. **Description:** Weight tracking application with React + .NET Core + AWS
4. **Visibility:** Choose Public (open source) or Private (your choice)
5. **Initialize repository:** 
   - ❌ **Do NOT** check "Add a README file"
   - ❌ **Do NOT** check "Add .gitignore"
   - ❌ **Do NOT** check "Choose a license"
   - ✅ Click the MIT license dropdown if available (optional, we already have LICENSE file)
6. Click **Create repository**

## Step 2: Get Your Repository URL

After creating the repository, GitHub shows you the commands. You'll need:
- **HTTPS:** `https://github.com/YOUR_USERNAME/peso-app.git`
- **SSH:** `git@github.com:YOUR_USERNAME/peso-app.git`

## Step 3: Add Remote and Push (Choose One Method)

### Option A: Using HTTPS (Recommended for First-Time Setup)

```bash
cd /Users/evandro/Downloads/peso-app-react-dotnet

# Add the remote repository
git remote add origin https://github.com/YOUR_USERNAME/peso-app.git

# Verify remote was added
git remote -v

# Push to GitHub (main branch)
git branch -M main
git push -u origin main
```

**First time using HTTPS?** GitHub will prompt you for authentication:
- Use your GitHub username
- Use a Personal Access Token as password (not your actual password)

To create a Personal Access Token:
1. Go to GitHub Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Click "Generate new token"
3. Select scopes: `repo` (full control of private repositories)
4. Copy the token and use it as your password when git prompts

### Option B: Using SSH (More Secure for Regular Use)

```bash
cd /Users/evandro/Downloads/peso-app-react-dotnet

# Add the remote repository
git remote add origin git@github.com:YOUR_USERNAME/peso-app.git

# Verify remote was added
git remote -v

# Push to GitHub (main branch)
git branch -M main
git push -u origin main
```

**Don't have SSH keys?** Set them up:
```bash
# Generate SSH key (follow prompts, press Enter to use defaults)
ssh-keygen -t ed25519 -C "your-email@example.com"

# Add key to SSH agent
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519

# Copy public key and add to GitHub
cat ~/.ssh/id_ed25519.pub
# Go to GitHub Settings → SSH and GPG keys → New SSH key
# Paste the contents and save
```

## Step 4: Verify Your Push

```bash
cd /Users/evandro/Downloads/peso-app-react-dotnet

# List all branches and their tracking info
git branch -vv

# Check remote configuration
git remote -v
```

Visit your GitHub repository URL in a browser:
```
https://github.com/YOUR_USERNAME/peso-app
```

You should see:
- ✅ All your project files
- ✅ MIT License badge on README
- ✅ Green "Code" button with clone options
- ✅ "Initial commit" in commit history

## Step 5: Configure Repository Settings (Optional but Recommended)

### Enable Discussions
1. Go to your repository → Settings → Features
2. Check "Discussions"
3. Click Save

### Add GitHub Topics
1. Go to your repository → About (gear icon)
2. Add topics: `weight-tracking`, `react`, `dotnet`, `typescript`, `aws`, `full-stack`
3. Click Save

### Set Up Branch Protection (Optional)
1. Go to Settings → Branches
2. Click "Add rule"
3. Branch name pattern: `main`
4. Recommend: Check "Require pull request reviews before merging"
5. Click Create

### Enable GitHub Pages (Optional - for documentation)
1. Go to Settings → Pages
2. Source: Deploy from a branch
3. Branch: `main` / `docs` folder
4. Save

## Step 6: Track the Repository Locally

After pushing, your local git is now tracking the remote:

```bash
# Pull latest changes from GitHub
git pull

# Create and push a new branch for changes
git checkout -b feature/new-feature
git add .
git commit -m "Description of changes"
git push -u origin feature/new-feature
```

## Step 7: Make Your Repository Discoverable

### Add to GitHub Profile
The repository will automatically appear in your GitHub profile.

### Submit to GitHub Topic Collections
Add your repository to relevant topics so people can discover it through GitHub topics:
- `weight-tracking`
- `health-tracking`
- `react`
- `dotnet`

### Consider These Next Steps
- 📝 Add project to GitHub's "Awesome" lists
- ⭐ Share on social media/forums with `#GitHub`, `#OpenSource`
- 🔗 Add GitHub URL to your portfolio website
- 📢 Consider making a release/tag after initial push

## Troubleshooting

### "fatal: remote origin already exists"
```bash
# Remove existing remote
git remote remove origin

# Then add the correct one
git remote add origin https://github.com/YOUR_USERNAME/peso-app.git
```

### "Permission denied (publickey)"
- SSH key issue. Either:
  - Use HTTPS instead: `git remote set-url origin https://github.com/YOUR_USERNAME/peso-app.git`
  - Or properly set up SSH keys (see Step 3, Option B)

### "error: src refspec main does not match any"
- Your branch isn't named `main`. Check:
```bash
git branch   # See current branch name
git branch -M main   # Rename to main
git push -u origin main   # Push
```

### "fatal: 'origin' does not appear to be a 'git' repository"
- Try to use SSH but don't have SSH set up. Use HTTPS instead or follow SSH setup guide.

### "Everything up-to-date" but files not on GitHub
- You might be on a different branch. Check:
```bash
git branch -a   # List all branches
git branch -M main   # Make sure on main
git push -u origin main   # Push again
```

## Useful Git Commands for Future Use

```bash
# Check current remote
git remote -v

# Change remote URL
git remote set-url origin https://github.com/YOUR_USERNAME/peso-app.git

# Create a new branch
git checkout -b feature-name

# Push branch to GitHub
git push -u origin feature-name

# Create a release
git tag v1.0.0
git push origin v1.0.0

# View commit history
git log --oneline

# Check status
git status

# Update from GitHub
git pull origin main
```

## After Publishing

### Update Repository URL References
Make sure to update any documentation that references the local path:
- Update `package.json` repository field
- Update GitHub Actions workflows if any
- Add GitHub URL to `README.md` badges

Add this to the top of your `README.md`:
```markdown
[![GitHub](https://img.shields.io/badge/GitHub-peso--app-blue?logo=github)](https://github.com/YOUR_USERNAME/peso-app)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
```

### Set Up Continuous Integration
GitHub Actions are already configured in `.github/workflows/tests.yml`. The tests should run automatically on each push!

Check the Actions tab in your repository to see test results.

## Getting Help

- **GitHub Docs:** https://docs.github.com
- **Git Docs:** https://git-scm.com/doc
- **Issues:** Ask questions in GitHub Issues on your repository

---

**Questions?** Check the main [README.md](README.md) for more project information.
