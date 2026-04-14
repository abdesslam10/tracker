# Daily Tracker — Résumé de configuration

## 🎯 Objectif

Ton tracker fonctionne maintenant **sur plusieurs appareils** grâce à Supabase.

---

## 📦 Ce qui a changé

| Avant | Après |
|---|---|
| localStorage (1 appareil) | Supabase (sync multi-device) |
| Données locales | Base de données distante |
| Pas de partage | Accès depuis PC, téléphone, tablette |

---

## ⚡ Configuration rapide (5 min)

### 1️⃣ Créer le projet Supabase
- Va sur [supabase.com](https://supabase.com)
- Crée un compte gratuit
- Nouveau projet (garde les defaults)

### 2️⃣ Créer les tables
- Ouvre le **SQL Editor**
- Copie le contenu de **`supabase-init.sql`**
- Exécute (bouton Play)

### 3️⃣ Récupérer les credentials
- **Settings → API**
- Copie :
  - Project URL → `VITE_SUPABASE_URL`
  - Anon public key → `VITE_SUPABASE_KEY`

### 4️⃣ Configurer Netlify
- Ton site Netlify
- **Settings → Build & deploy → Environment**
- Ajoute les 2 variables d'env
- **Trigger deploy**

### 5️⃣ Tester
- Ajoute une tâche
- Coche une cellule
- Recharge la page
- **Les données persistent** ✅

---

## 📂 Structure du projet

```
Tracker/
├── index.html              ← App (load Supabase CDN)
├── css/style.css           ← Styles
├── js/app.js               ← Logique + Supabase
├── netlify.toml            ← Config Netlify
├── README.md               ← Doc utilisateur
├── SUPABASE_SETUP.md       ← Guide détaillé Supabase
├── DEPLOY_CHECKLIST.md     ← Checklist déploiement
├── SETUP_SUMMARY.md        ← Ce fichier
└── supabase-init.sql       ← Script SQL à exécuter
```

---

## 🔄 Comment ça marche

### Sans Supabase (fallback)
```
App → localStorage → données locales
```

### Avec Supabase (normal)
```
App → Supabase client (JS) → API REST → PostgreSQL
```

Le code **bascule automatiquement** :
- Si credentials Supabase → utilise Supabase
- Sinon → fallback localStorage

---

## 🚀 Redéployer (après chaque modif)

```bash
# Git push (Netlify redéploie auto)
git add .
git commit -m "description"
git push

# Ou drag & drop sur Netlify
```

---

## ✅ Checklist de vérification

- [ ] Supabase projet créé
- [ ] Tables SQL exécutées
- [ ] RLS policies créées
- [ ] URL + Key copiées
- [ ] Env vars sur Netlify
- [ ] Netlify redéployé
- [ ] Testée sur le site
- [ ] Données persistent après reload

---

## 🐛 Si ça ne marche pas

### Console (F12) dit "FALLBACK"
→ Env vars manquantes sur Netlify ou mal copiées

### Checks ne se sauvent pas
→ RLS policies non activées dans Supabase

### Erreur 403
→ Les policies bloquent — revérif la config

---

## 📊 Limits Supabase gratuit

- Jusqu'à **500 MB** de données
- **50 K** requêtes par jour
- Illimité pour les uses quotidiens

---

## 🎓 Pour en savoir plus

- [Supabase docs](https://supabase.com/docs)
- [Supabase auth](https://supabase.com/docs/guides/auth)
- [RLS policies](https://supabase.com/docs/guides/auth/row-level-security)

---

## 🎉 C'est prêt !

Ton tracker est maintenant **multidevice** et **cloud-backed**. Bonne productivité ! 🚀
