# Support Chatbot — CodeAlpha Cloud Computing Task

A customer support FAQ chatbot built with the same stack as the previous CodeAlpha
projects: React + Vite, Node/Express, MongoDB, JWT auth. Deployed on a real AWS EC2
instance behind Nginx.

The bot matches visitor questions against a FAQ knowledge base you manage in an admin
dashboard, using local keyword matching (free, instant, always works). It optionally
calls Hugging Face's free inference API to rephrase the answer more conversationally -
if that call fails for any reason, it falls back to the FAQ's exact answer instead of
breaking. If nothing in the knowledge base matches confidently, or the message sounds
like a complaint, it flags the conversation for human follow-up instead of guessing.
That's the CSM angle: the bot handles volume, humans handle judgment.

## Project structure

```
backend/   Express API, MongoDB models, FAQ matching + Hugging Face integration, JWT auth
frontend/  React chat widget + admin dashboard (Vite)
```

## 1. Local setup (do this first, before touching AWS)

### Backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env`:
- `MONGODB_URI` — create a free MongoDB Atlas cluster (atlas.mongodb.com) and paste the
  connection string here.
- `HUGGINGFACE_API_KEY` — from huggingface.co/settings/tokens (free, no card required).
  A "read" access token is enough. You can leave this blank and the bot still works —
  it just skips the rephrasing step and replies with FAQ answers exactly as written.
- `JWT_SECRET` — generate with `openssl rand -hex 32`.

Seed an admin user and a few starter FAQs:

```bash
SEED_ADMIN_EMAIL=you@example.com SEED_ADMIN_PASSWORD=YourPassword123! npm run seed
```

Start the API:

```bash
npm run dev
```

It runs on `http://localhost:5000`. Visit `http://localhost:5000/api/health` to confirm
it's alive.

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Visit `http://localhost:5173` — you'll see the demo landing page with the chat widget
bottom-right, and `http://localhost:5173/admin` for the dashboard login.

Get this working locally end-to-end before deploying. It's much easier to debug a typo
on your own machine than over SSH.

## 2. AWS account check

Before launching anything:
- Confirm you're using an IAM user (not root) with EC2 permissions.
- Set a CloudWatch billing alarm (e.g. $5) so nothing runs away unnoticed.
- Pick one region and use it for everything in this project.
- Confirm you have (or create) an EC2 key pair (`.pem` file) for SSH.

## 3. Launch the EC2 instance

1. EC2 console → Launch instance.
2. AMI: **Ubuntu Server 24.04 LTS**.
3. Instance type: `t2.micro` or `t3.micro` (free tier if eligible, otherwise a few cents/hour).
4. Key pair: select your existing one.
5. Security group — allow:
   - SSH (22) from your IP only
   - HTTP (80) from anywhere
   - HTTPS (443) from anywhere (if you add a domain + SSL later)
6. Storage: default 8GB is fine.
7. Launch, then allocate and associate an **Elastic IP** so the address doesn't change
   on reboot.

## 4. Server setup

SSH in:

```bash
ssh -i your-key.pem ubuntu@<elastic-ip>
```

Install Node, PM2, and Nginx:

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs nginx
sudo npm install -g pm2
```

Clone your repo and install dependencies:

```bash
git clone https://github.com/okorovictoriaifeyinwa-wq/<your-repo-name>.git
cd <your-repo-name>/backend
npm install
cp .env.example .env
nano .env   # fill in real values — same as your local .env
npm run seed
```

Build the frontend (on the server, or build locally and `scp` the `dist/` folder over —
either works):

```bash
cd ../frontend
npm install
nano .env   # set VITE_API_URL=http://<elastic-ip>/api
npm run build
```

## 5. Run the backend with PM2

```bash
cd ../backend
pm2 start src/server.js --name chatbot-api
pm2 save
pm2 startup   # follow the printed command to enable on boot
```

## 6. Nginx — serve the frontend and proxy the API

```bash
sudo nano /etc/nginx/sites-available/chatbot
```

```nginx
server {
    listen 80;
    server_name <elastic-ip>;

    root /home/ubuntu/<your-repo-name>/frontend/dist;
    index index.html;

    location / {
        try_files $uri /index.html;
    }

    location /api/ {
        proxy_pass http://localhost:5000/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

Enable it:

```bash
sudo ln -s /etc/nginx/sites-available/chatbot /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl restart nginx
```

Visit `http://<elastic-ip>` — you should see the landing page with the chat widget, and
`http://<elastic-ip>/admin` for the dashboard.

## 7. Sanity checks before calling it done

- Send a message the FAQs *can* answer — confirm a clean reply, no escalation badge.
- Send something off-topic or that sounds like a complaint — confirm it escalates and
  shows up under "Escalated only" in the admin dashboard.
- Restart the EC2 instance and confirm PM2 + Nginx both come back up on their own
  (this is what `pm2 startup` + `systemctl enable nginx` gets you).

## 8. When you're done documenting

- Stop or terminate the instance if you're not actively using it, to avoid ongoing charges.
- Release the Elastic IP if you terminate the instance (unattached Elastic IPs are billed).
