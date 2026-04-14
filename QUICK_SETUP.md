# ⚡ Quick Setup — Supabase + Netlify

Tes credentials sont prêts. Voici les 3 étapes rapides.

---

## 1️⃣ Exécuter le SQL (5 min)

Va dans [ton projet Supabase](https://app.supabase.com/project/vflyfdsitsjnsfeszxwm) :

1. Clique **SQL Editor** (en bas)
2. Clique **"+ New Query"**
3. **Copie-colle ce script :**

```sql
-- Tables
CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY,
  user_id UUID NOT NULL,
  name TEXT NOT NULL,
  "order" INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, id)
);

CREATE TABLE IF NOT EXISTS checks (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL,
  task_id TEXT NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  date TEXT NOT NULL,
  completed BOOLEAN DEFAULT TRUE,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, task_id, date)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_checks_user_id ON checks(user_id);
CREATE INDEX IF NOT EXISTS idx_checks_task_id ON checks(task_id);

-- RLS
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE checks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_tasks" ON tasks;
DROP POLICY IF EXISTS "insert_own_tasks" ON tasks;
DROP POLICY IF EXISTS "update_own_tasks" ON tasks;
DROP POLICY IF EXISTS "delete_own_tasks" ON tasks;
DROP POLICY IF EXISTS "select_own_checks" ON checks;
DROP POLICY IF EXISTS "insert_own_checks" ON checks;
DROP POLICY IF EXISTS "update_own_checks" ON checks;
DROP POLICY IF EXISTS "delete_own_checks" ON checks;

CREATE POLICY "select_own_tasks" ON tasks FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "insert_own_tasks" ON tasks FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_tasks" ON tasks FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_tasks" ON tasks FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "select_own_checks" ON checks FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "insert_own_checks" ON checks FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_checks" ON checks FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_checks" ON checks FOR DELETE USING (auth.uid() = user_id);
```

4. Clique **"▶ Run"** (bouton Play)
5. Tu dois voir ✅ (ignore les erreurs si tu l'as exécuté avant)

---

## 2️⃣ Configurer Netlify (2 min)

Va sur [netlify.com](https://netlify.com) → Ton site Daily Tracker :

1. **Site settings**
2. **Build & deploy** → **Environment**
3. **"Edit variables"**
4. Ajoute ces 2 variables :

| Clé | Valeur |
|---|---|
| `VITE_SUPABASE_URL` | `https://vflyfdsitsjnsfeszxwm.supabase.co` |
| `VITE_SUPABASE_KEY` | `sb_publishable_HZiQAATJmBvNxEKmnp4Gbw_Pc49rmOA` |

5. **Save** → **Trigger deploy**
6. Attends 30 secondes que Netlify redéploie

---

## 3️⃣ Tester (1 min)

1. Ouvre ton site Netlify
2. Ajoute une tâche : "Test Supabase"
3. Coche la case
4. **Recharge la page** (Ctrl+Shift+R)
5. ✅ **La tâche et la coche persistent** = c'est bon!

### Tester multi-device :
- Ouvre le site depuis un **autre appareil** (téléphone, autre PC)
- Ajoute une tâche
- Elle apparaît **automatiquement** sur le premier appareil = **sync fonctionne!** 🎉

---

## ✅ C'est tout !

Ton tracker fonctionne maintenant avec :
- **Supabase** = base de données distante
- **Netlify** = hébergement
- **Sync multi-device** = tes données sync partout

**Besoin d'aide ?** Regarde la console (F12) pour les erreurs.
