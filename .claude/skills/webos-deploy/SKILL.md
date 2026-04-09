---
name: webos-deploy
description: >
  Installs and launches a webOS TV .ipk app on a real LG TV or the webOS emulator using
  ares-install and ares-launch. Use this skill when the user wants to: deploy to TV,
  install the IPK, test on a real device, set up developer mode on TV, register a TV device,
  or asks "how do I get my app on the TV". Trigger for any deploy, ares-install, ares-launch,
  device setup, or "put app on TV" request.
---

# webOS TV App Deployment

Deploys a packaged `.ipk` app to a real LG TV or the webOS emulator.

## Prerequisites

1. **Developer Mode enabled on TV** — install "Developer Mode" app from LG Content Store,
   log in with your LG developer account, enable Developer Mode, turn on Key Server
2. **TV and PC on same network** (same WiFi/LAN)
3. **Node.js 18** — `ares-*` tools are incompatible with Node 20+. Use nvm: `nvm use 18`
4. **webOS CLI installed** — install under Node 18: `nvm use 18 && npm install -g @webos-tools/cli`

> **IMPORTANTE:** Los comandos `ares-*` fallan con Node 20+ (error `isDate is not a function`).
> Siempre usar Node 18 para cualquier operación con `ares-install`, `ares-launch`, etc.

## Step 1 — Register the TV device

```bash
# Interactive setup wizard
ares-setup-device

# Or add manually:
ares-setup-device --add myTV \
  --info "{'host':'<TV-IP>','port':9922,'username':'prisoner'}"

# Verify connection
ares-devices
# Expected output:
# name        deviceinfo                connection  profile
# ----------  ------------------------  ----------  -------
# myTV        prisoner@<IP>:9922        ssh         tv
# simulator   webOSTVSimulator@127...   local       tv
```

Get the TV's IP from: Settings → Network → Wi-Fi Connection → Advanced Wi-Fi Settings.

## Step 2 — Install the IPK

```bash
# SIEMPRE activar Node 18 primero
source ~/.nvm/nvm.sh && nvm use 18

# Install on real TV
ares-install --device myTV ./com.mycompany.myapp_1.0.0_all.ipk

# Install on emulator
ares-install --device emulator ./com.mycompany.myapp_1.0.0_all.ipk

# Install on simulator
ares-install --device simulator ./com.mycompany.myapp_1.0.0_all.ipk
```

## Step 3 — Launch the app

```bash
# Launch on TV
ares-launch --device myTV com.mycompany.myapp

# Launch with params (passed to app as launch params)
ares-launch --device myTV com.mycompany.myapp --params '{"category":"sports"}'

# Close the app
ares-launch --device myTV --close com.mycompany.myapp
```

## Step 4 — View live logs

```bash
# Stream app logs (console.log output)
ares-log --device myTV -f

# Filter to app only
ares-log --device myTV -f | grep com.mycompany.myapp

# Get past logs
ares-log --device myTV --output /tmp/app.log
```

## Step 5 — Open Chrome DevTools on TV app

```bash
# Opens Chrome Inspector connected to the running app
ares-inspect --device myTV --app com.mycompany.myapp

# Then open the URL shown in Chrome on your PC
```

## Ejecución automática

Cuando el usuario diga "despliega", "deploy", "manda al TV", "instala en el TV" o similar, ejecuta directamente:

```bash
cd /home/satanas/Documentos/programingLG/videosLG/newsreader && npm run deploy:tv
```

Este comando encadena: build → empaquetado .ipk → instalación → lanzamiento en un solo paso.

---

## Full deploy workflow (one command)

```bash
# Build + package + install + launch in sequence
npm run pack-p && \
  ares-package ./dist -o ./build && \
  ares-install --device myTV ./build/com.mycompany.myapp_1.0.0_all.ipk && \
  ares-launch --device myTV com.mycompany.myapp
```

Consider adding this as an npm script in package.json:
```json
{
  "scripts": {
    "deploy:tv": "npm run pack-p && ares-package ./dist -o ./build && ares-install --device myTV ./build/*.ipk && ares-launch --device myTV com.mycompany.myapp"
  }
}
```

## Common issues

| Issue | Fix |
|---|---|
| `Connection refused` | TV IP changed — re-run `ares-setup-device` |
| `Device not found` | Developer Mode off or Key Server stopped — re-enable on TV |
| `Passphrase error` | Click "Refresh Key" in Developer Mode app on TV |
| `App not found after install` | Press Home → go to Apps row, scroll to end |
| `App crashes on launch` | Check `ares-log` for errors |
| `Luna API returns error` | Verify service permissions in appinfo.json |
| `isDate is not a function` | Node version too new — run `nvm use 18` before `ares-*` commands |
| Icono no actualiza en launcher | Desinstalar con `ares-install --remove` y reinstalar para limpiar caché |

## Emulator vs Simulator vs Real TV

| Feature | Simulator | Emulator | Real TV |
|---|---|---|---|
| Luna APIs | Partial | Most | Full |
| Install needed | Yes | Yes | Yes |
| Performance testing | No | Partial | Yes |
| Hardware access | No | No | Yes |
| Setup effort | Low | Medium | Medium |
