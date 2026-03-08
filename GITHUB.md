# Create a GitHub repo for this project

You can’t create a repo from this machine without your GitHub credentials. Do this on your machine:

## Option 1: GitHub website

1. Go to [github.com/new](https://github.com/new).
2. Repository name: `dayzero-prototype` (or any name you like).
3. Leave it **empty** (no README, no .gitignore).
4. Click **Create repository**.
5. In your project folder, run:

   ```bash
   cd C:\Users\chrizelf\dayzero-prototype
   git remote add origin https://github.com/YOUR_USERNAME/dayzero-prototype.git
   git branch -M main
   git push -u origin main
   ```

   Replace `YOUR_USERNAME` with your GitHub username.

## Option 2: GitHub CLI (`gh`)

If you have [GitHub CLI](https://cli.github.com/) installed and logged in:

```bash
cd C:\Users\chrizelf\dayzero-prototype
gh repo create dayzero-prototype --private --source=. --remote=origin --push
```

Use `--public` instead of `--private` if you want the repo to be public.
