# 🚀 Daily Tracker — START HERE

Bienvenue ! Ton app est **prête à déployer avec Supabase**. Voici le chemin le plus court.

---

## ⏱️ Time to deploy: **5-10 minutes**

### 1. Créer un compte Supabase (gratuit)

Go to [supabase.com](https://supabase.com) → Sign up → confirm email

### 2. Créer un projet

**New Project** :
- Database password : note-le quelque part
- Region : ta région (ex: Paris pour EU)
- Wait 2 min ⏳

### 3. Initialiser la base de données

Dans Supabase :
1. **SQL Editor** (icône en bas à gauche)
2. Ouvre le fichier **`supabase-init.sql`** de ce dossier
3. Copie tout
4. Colle dans l'éditeur Supabase
5. Clique **"Run"** (Play button)

✅ Les tables sont créées !

### 4. Récupérer les credentials

Dans Supabase :
1. **Settings** (roue en bas à gauche)
2. **API**
3. Copie :
   - `Project URL` → paste dans **`VITE_SUPABASE_URL`**
   - `anon public key` → paste dans **`VITE_SUPABASE_KEY`**

### 5. Configurer Netlify

Sur [netlify.com](https://netlify.com) → Ton site :
1. **Site settings**
2. **Build & deploy** → **Environment**
3. **"Edit variables"**
4. Add :
   - Key: `VITE_SUPABASE_URL` → Value: `https://abc...` (ton URL)
   - Key: `VITE_SUPABASE_KEY` → Value: `eyJ...` (ta clé)
5. **Save** → **Trigger deploy**

⏳ Wait 30 sec for Netlify redeploy

### 6. Test it

1. Open ton site Netlify
2. Add a task
3. Check the box
4. **Reload the page**
5. ✅ Data persists = working!

---

## 📚 Documentation

Besoin de plus de détails ?

| Document | Quand ? |
|---|---|
| **[README.md](README.md)** | Vue d'ensemble générale |
| **[SUPABASE_SETUP.md](SUPABASE_SETUP.md)** | Configuration détaillée Supabase |
| **[DEPLOY_CHECKLIST.md](DEPLOY_CHECKLIST.md)** | Checklist avant/après deploy |
| **[SETUP_SUMMARY.md](SETUP_SUMMARY.md)** | Résumé rapide |

---

## 🔧 Troubleshooting

| Problem | Solution |
|---|---|
| "Supabase credentials missing" | Recheck env vars sur Netlify |
| Checks don't save | Recheck RLS policies Supabase (SQL Editor) |
| Nothing after reload | Hard refresh: `Ctrl+Shift+R` |
| "FALLBACK" in console | Supabase not configured — recheck vars |

---

## 📦 What changed?

```
Before:  localStorage (1 device)
After:   Supabase (all devices sync)
```

Maintenant quand tu utilises l'app depuis différents appareils, tout est sync automatiquement ! 🎉

---

## 🎯 Next steps

- Test depuis 2 appareils différents
- Ajoute des tâches sur un, vérifs sur l'autre
- Enjoy! 🚀

---

## 💬 Questions?

Regarde la console (F12) pour les logs. Si tu vois une erreur, Google-la + "Supabase" = souvent trouvé.

Good luck! 🎓
