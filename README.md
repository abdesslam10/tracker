# Daily Tracker

Tracker personnel sous forme de **grille / tableau** (style Google Sheets).  
Stack : HTML / CSS / JS vanilla — **Supabase** pour sync multi-device (ou localStorage en fallback).

---

## Structure

```
Tracker/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── app.js
└── README.md
```

---

## Fonctionnalités

| Fonctionnalité | Détail |
|---|---|
| Grille semaine | 7 colonnes (Lun → Dim) avec dates |
| Colonne tâches | Fixe à gauche, sticky |
| Toggle cellule | Clic → vert (fait) / neutre (non fait) |
| Ajouter une tâche | Clic sur "+ Ajouter une tâche" en bas du tableau |
| Modifier une tâche | Double-clic sur le nom → édition inline |
| Supprimer une tâche | Bouton × avec confirmation |
| Jour actuel | Colonne mise en évidence en bleu |
| Totaux par jour | Ligne en bas : X/Y par colonne |
| Taux semaine | Stats affichées au-dessus du tableau |
| Streak | Jours consécutifs où toutes les tâches sont complétées |
| Navigation semaine | Flèches ← → pour voir les semaines passées/futures |
| Scroll horizontal | Sur mobile, le tableau scroll horizontalement |
| Stockage local | Données persistées dans `localStorage` |

---

## Lancer en local

### Sans Supabase (localStorage fallback)

Double-clic sur `index.html`. Les données restent sur cet appareil.

### Avec Supabase (sync multi-device)

Suis le guide : **[SUPABASE_SETUP.md](SUPABASE_SETUP.md)**

Ensuite, ouvre le site :
```bash
# Python
python3 -m http.server 8080

# Node.js
npx serve .

# VS Code
# Clic droit sur index.html → Open with Live Server
```

---

## Déployer sur Netlify

### Drag & Drop (le plus rapide)

1. Aller sur [app.netlify.com](https://app.netlify.com)
2. **Add new site → Deploy manually**
3. Glisser le dossier `Tracker/` dans la zone
4. URL générée instantanément

### Via GitHub

1. Pousser sur un repo GitHub (privé recommandé)
2. Netlify → **Import an existing project** → choisir le repo
3. Build command : *(vide)*
4. Publish directory : `.`
5. Deploy

### Avec Supabase en production

1. Configure Supabase (vois **[SUPABASE_SETUP.md](SUPABASE_SETUP.md)**)
2. Ajoute les variables d'env Netlify :
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_KEY`
3. Redéploie
4. Tes données sync automatiquement entre appareils ✅

### Protéger l'accès (Netlify)

Netlify → Site configuration → Access control → Password protection

---

## Architecture

**Sans Supabase (fallback) :**
```
App → localStorage → données locales
```

**Avec Supabase :**
```
App → Supabase API → BD distante → accès multi-device
```

Le code bascule automatiquement entre les deux modes selon les credentials disponibles.

---

## Format des données

```json
{
  "tasks": [
    { "id": "abc123", "name": "Méditation", "order": 0 }
  ],
  "checks": {
    "abc123|2026-04-14": true,
    "abc123|2026-04-15": true
  },
  "streak": {
    "count": 5,
    "lastDate": "2026-04-14"
  }
}
```

Clé : `dailytracker_v2`
