# Cosa devi fare a mano (circa 20 minuti)

- [ ] **GitHub:** crea un repository *privato* e carica i file del progetto (README §2.1).
- [ ] **Netlify:** registrati con GitHub (gratis), poi *Add new project → Import from GitHub →* scegli il repository → **Deploy**.
- [ ] **Variabili d'ambiente** (Netlify → Project configuration → Environment variables):
  - [ ] `FAMILY_PASSCODE`: il codice per tutta la famiglia
  - [ ] `ADMIN_PIN`: il tuo PIN da admin, diverso dal PIN personale
  - [ ] `SESSION_SECRET`: almeno 32 caratteri casuali
- [ ] **Ripubblica** (Deploys → Trigger deploy) perché le variabili vengano usate.
- [ ] In `public/index.html` metti l'indirizzo completo in `og:image` (`https://<tuo-sito>.netlify.app/og-image.png`).
- [ ] Apri il sito, tocca **Chi sei? → Susanna** e scegli il tuo PIN personale.
- [ ] Facoltativo: aggiungi gli avatar in `public/avatars/` (README §4).
- [ ] Manda il link e il codice di famiglia a tutti (di persona o per messaggio). Ognuno sceglie il proprio PIN al primo accesso.
