# Local Network Hosting Guide

## Quick Setup (5 minutes)

### Step 1: Find Your Local IP Address

**Windows (PowerShell):**
```powershell
ipconfig | findstr IPv4
```

Look for something like: `192.168.1.100` or `10.0.0.50`

**Alternative (Windows):**
```powershell
(Get-NetIPAddress -AddressFamily IPv4 | Where-Object {$_.InterfaceAlias -like "*Wi-Fi*" -or $_.InterfaceAlias -like "*Ethernet*"}).IPAddress
```

### Step 2: Update package.json

Change the dev script to bind to all network interfaces:

```json
{
  "scripts": {
    "dev": "next dev -H 0.0.0.0",
    "build": "prisma generate && prisma migrate deploy && next build",
    "start": "next start -H 0.0.0.0",
    "lint": "next lint",
    "postinstall": "prisma generate",
    "vercel-build": "prisma generate && prisma migrate deploy && next build"
  }
}
```

The `-H 0.0.0.0` flag tells Next.js to accept connections from any IP address.

### Step 3: Restart the Dev Server

```bash
# Stop current server (Ctrl+C)
npm run dev
```

You'll see:
```
- Local:        http://localhost:3000
- Network:      http://192.168.1.100:3000
```

### Step 4: Share the Network URL

Anyone on your WiFi/network can now access:
```
http://YOUR_IP_ADDRESS:3000
```

Example: `http://192.168.1.100:3000`

---

## Important Notes

### Firewall Settings

**Windows Firewall:**
1. Search "Windows Defender Firewall"
2. Click "Allow an app through firewall"
3. Click "Change settings"
4. Find "Node.js" or add it
5. Check both "Private" and "Public" boxes

**Or run this PowerShell command as Administrator:**
```powershell
New-NetFirewallRule -DisplayName "Node.js Dev Server" -Direction Inbound -Protocol TCP -LocalPort 3000 -Action Allow
```

### Database Connection

Your PostgreSQL database is already on localhost, which is fine. The Next.js app will connect to it locally, and serve the frontend to network users.

### Environment Variables

The `.env` file stays the same:
```
DATABASE_URL=postgresql://postgres:password@localhost:5432/leetcode_tracker
SHARED_PASSCODE=your_password
APP_TIMEZONE=Asia/Karachi
```

### Security Considerations

⚠️ **Important:**
- This is only for **trusted local networks** (home/office WiFi)
- Don't use on public WiFi
- Everyone on the network will share the same login (SHARED_PASSCODE)
- All users will see and modify the same data

### Production Alternative

For production use with proper security:
```bash
npm run build
npm start
```

This runs the optimized production build instead of dev mode.

---

## Troubleshooting

### Can't connect from other devices?

1. **Check firewall** - Disable temporarily to test
2. **Verify IP address** - Make sure you're using the correct local IP
3. **Same network** - Both devices must be on the same WiFi
4. **Port 3000** - Make sure nothing else is using port 3000

### Find your IP on different OS:

**Mac/Linux:**
```bash
ifconfig | grep "inet " | grep -v 127.0.0.1
```

**Or:**
```bash
hostname -I
```

### Change Port (if 3000 is taken):

```bash
npm run dev -- -p 3001
```

Then access via: `http://YOUR_IP:3001`

---

## Quick Reference

| What | Command |
|------|---------|
| Find IP (Windows) | `ipconfig` |
| Find IP (Mac/Linux) | `ifconfig` or `hostname -I` |
| Start server | `npm run dev` |
| Access locally | `http://localhost:3000` |
| Access from network | `http://YOUR_IP:3000` |
| Stop server | `Ctrl+C` |

---

## Example Setup

1. Your computer IP: `192.168.1.100`
2. Run: `npm run dev`
3. Share with team: `http://192.168.1.100:3000`
4. They login with shared passcode
5. Everyone can track LeetCode progress together! 🎉

---

## Network Diagram

```
Your Computer (192.168.1.100)
├── PostgreSQL Database (localhost:5432)
├── Next.js Server (0.0.0.0:3000)
└── Serves to:
    ├── Your browser (localhost:3000)
    ├── Teammate 1 (192.168.1.100:3000)
    ├── Teammate 2 (192.168.1.100:3000)
    └── Teammate 3 (192.168.1.100:3000)
```

All users connect to your computer's server, which connects to the local database.
