# Checklist de déploiement — Daily Tracker + Supabase

## ✅ Avant de déployer

- [ ] Tu as un compte Supabase (gratuit)
- [ ] Tu as créé un projet Supabase
- [ ] Tu as exécuté les tables SQL dans le SQL Editor
- [ ] Tu as configuré les policies RLS
- [ ] Tu as copié l'URL et la clé anon dans Supabase → Settings → API

## 📋 Redéployer sur Netlify

### Méthode 1 : Git push (recommandé)

```bash
# Git
git add .
git commit -m "feat: intégration Supabase + sync multi-device"
git push
# → Netlify redéploie auto (quelques secondes)
```

### Méthode 2 : Drag & drop

1. Va sur [netlify.com](https://netlify.com)
2. Glisse le dossier `Tracker/` sur ton site existant
3. Valide la mise à jour

---

## 🔑 Configurer les variables sur Netlify

### Via l'interface web

1. [netlify.com](https://netlify.com) → Ton site
2. **Site settings** → **Build & deploy** → **Environment**
3. **"Edit variables"**
4. Ajoute :
   - **Clé** : `VITE_SUPABASE_URL`
   - **Valeur** : `https://abc123def.supabase.co` (ton URL Supabase)
5. Ajoute :
   - **Clé** : `VITE_SUPABASE_KEY`
   - **Valeur** : `eyJhbGciOiJI...` (ta clé anon Supabase)
6. Sauvegarde et **redéploie** (clique "Trigger deploy")

### Via git (alternative)

Crée un fichier `.env.production` à la racine du projet :
```
VITE_SUPABASE_URL=https://abc123def.supabase.co
VITE_SUPABASE_KEY=eyJhbGciOiJI...
```

Ensuite push sur GitHub :
```bash
git add .env.production
git commit -m "config: supabase env"
git push
```

> ⚠️ **Important** : Ajoute `.env.production` à `.gitignore` si tu veux éviter de leak les secrets dans GitHub. Sur Netlify, utilise plutôt **Site settings → Environment variables**.

---

## 🧪 Tester après déploiement

1. Ouvre ton site Netlify
2. **Ajoute une tâche** (ex: "Test Supabase")
3. **Coche la cellule**
4. **Recharge la page** (Ctrl+Shift+R ou Cmd+Shift+R)
5. **La tâche et la coche doivent persister** ✅

### Si ça ne fonctionne pas :

Regarde la console (F12 → Console) pour les erreurs :
```
Supabase init: OK/FALLBACK
Data loaded from Supabase: X tasks, Y checks
```

Si tu vois `FALLBACK`, c'est que Supabase n'est pas configuré → recheck les env vars.

---

## 📊 Vérifier les données dans Supabase

1. Va dans [supabase.com](https://supabase.com) → Ton projet
2. Clique sur **"Table Editor"**
3. Sélectionne la table `tasks` ou `checks`
4. Tu dois voir tes tâches et checks ✅

---

## 🔄 Architecture après déploiement

```
┌─────────────────┐
│  Ton navigateur │
│  (Netlify app)  │
└────────┬────────┘
         │
         │ (JS Supabase client)
         ▼
┌─────────────────┐
│     Supabase    │
│   (API REST)    │
└────────┬────────┘
         │
         ▼
    ┌────────┐
    │   DB   │
    │ Postgres│
    └────────┘
```

Chaque appareil qui accède au site **sync automatiquement** avec la base de données Supabase.

---

## 🚀 Améliorations futures

- [ ] Ajouter une vraie authentification (email/password)
- [ ] Historique des tâches archivées
- [ ] Export PDF / CSV
- [ ] Notifications mobiles (web push)
- [ ] Mode hors-ligne (Service Worker)

---

## 📞 Support

Problèmes courants :

| Problème | Solution |
|---|---|
| "Supabase credentials missing" | Ajoute les env vars dans Netlify settings |
| "Checks ne se sauvent pas" | Vérifs que les policies RLS sont actives |
| "Rien n'apparaît après reload" | Reload avec Ctrl+Shift+R (hard refresh) |
| "Erreur 403 Forbidden" | Les policies RLS bloquent — revérif la config |

Regarde toujours la **console (F12)** pour les logs Supabase.
