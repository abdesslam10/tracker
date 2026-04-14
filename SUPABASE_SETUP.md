# Configuration Supabase pour Daily Tracker

Ce guide te montre comment configurer Supabase pour synchroniser tes données entre appareils.

---

## 1. Créer un projet Supabase

1. Va sur [supabase.com](https://supabase.com)
2. Crée un compte (gratuit)
3. Clique sur **"New Project"**
4. Remplis les infos :
   - **Project name** : `daily-tracker` (ou ce que tu veux)
   - **Database password** : génère un mot de passe sécurisé
   - **Region** : choisir ta région la plus proche
5. Attends que le projet soit créé (~2 min)

---

## 2. Créer les tables Supabase

Va dans l'onglet **SQL Editor** et exécute ce script :

```sql
-- Table des tâches
CREATE TABLE tasks (
  id TEXT PRIMARY KEY,
  user_id UUID NOT NULL,
  name TEXT NOT NULL,
  "order" INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, id)
);

-- Table des checks (cochage jour par jour)
CREATE TABLE checks (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL,
  task_id TEXT NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  date TEXT NOT NULL,
  completed BOOLEAN DEFAULT TRUE,
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, task_id, date)
);

-- Indexes pour les requêtes rapides
CREATE INDEX idx_tasks_user_id ON tasks(user_id);
CREATE INDEX idx_checks_user_id ON checks(user_id);
CREATE INDEX idx_checks_task_id ON checks(task_id);
```

---

## 3. Configurer les permissions (RLS)

Va dans **Authentication → Policies** et ajoute ces règles pour chaque table :

### Pour la table `tasks` :
```sql
-- SELECT : chacun ne voit que ses propres tâches
CREATE POLICY "Users can select their own tasks" 
ON tasks FOR SELECT 
USING (auth.uid() = user_id);

-- INSERT : créer ses propres tâches
CREATE POLICY "Users can insert their own tasks" 
ON tasks FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- UPDATE : modifier ses propres tâches
CREATE POLICY "Users can update their own tasks" 
ON tasks FOR UPDATE 
USING (auth.uid() = user_id) 
WITH CHECK (auth.uid() = user_id);

-- DELETE : supprimer ses propres tâches
CREATE POLICY "Users can delete their own tasks" 
ON tasks FOR DELETE 
USING (auth.uid() = user_id);
```

### Pour la table `checks` :
```sql
-- SELECT
CREATE POLICY "Users can select their own checks" 
ON checks FOR SELECT 
USING (auth.uid() = user_id);

-- INSERT / UPDATE
CREATE POLICY "Users can insert/update their own checks" 
ON checks FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own checks" 
ON checks FOR UPDATE 
USING (auth.uid() = user_id) 
WITH CHECK (auth.uid() = user_id);

-- DELETE
CREATE POLICY "Users can delete their own checks" 
ON checks FOR DELETE 
USING (auth.uid() = user_id);
```

> **Astuce** : Pour appliquer les policies rapidement, utilise l'interface Supabase → **Authentication → Policies** (bouton "New Policy") plutôt que SQL.

---

## 4. Récupérer les credentials

1. Va dans **Project Settings → API**
2. Copie :
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon public key** → `VITE_SUPABASE_KEY`

Exemple :
```
VITE_SUPABASE_URL=https://abc123def.supabase.co
VITE_SUPABASE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 5. Configurer Netlify

### A. Ajouter les variables d'environnement

1. Va sur [netlify.com](https://netlify.com) → ton site
2. **Site settings → Build & deploy → Environment**
3. Clique **"Edit variables"** et ajoute :
   - Clé : `VITE_SUPABASE_URL` → Valeur : `https://abc123def.supabase.co`
   - Clé : `VITE_SUPABASE_KEY` → Valeur : `eyJhbGciOiJI...`

### B. Injecter dans le HTML (ou utiliser build env)

Le code actuel charge déjà les variables avec :
```html
<script>
  window.__SUPABASE_URL__ = /* ... */
  window.__SUPABASE_KEY__ = /* ... */
</script>
```

**Optionnel** : Si tu utilises un build (comme Vite), crée un fichier `.env` :
```
VITE_SUPABASE_URL=https://abc123def.supabase.co
VITE_SUPABASE_KEY=eyJhbGciOiJI...
```

---

## 6. Redéployer sur Netlify

1. Fais un commit et push du code mis à jour
2. Netlify redéploie automatiquement
3. Attends quelques secondes
4. Ouvre ton site et teste : ajoute une tâche, coche-la, recharge la page
5. **Les données doivent persister** ✅

---

## 7. Tester en local (optionnel)

Si tu veux tester en local avant de deployer :

```bash
# Crée un fichier .env.local
echo "VITE_SUPABASE_URL=https://abc123def.supabase.co" > .env.local
echo "VITE_SUPABASE_KEY=eyJhbGciOiJI..." >> .env.local

# Ouvre index.html
# Les variables seront lues depuis le fichier .env.local
```

---

## 8. Dépannage

### "Supabase auth failed"
→ Vérifs : URL et KEY sont correctes, Supabase client est chargé (regarde la console)

### "Checks ne se sauvegardent pas"
→ Vérifs : les policies RLS sont actives, tu es authentifié

### "Rien dans la base"
→ Vérifs : tu as un `user_id` (auth anonyme doit être activée)

---

## Format des données en Supabase

**Table `tasks` :**
```
id          | user_id                              | name            | order | created_at
abc123      | a1b2c3d4-e5f6-47g8-h9i0-j1k2l3m4n5o6 | Méditation      | 0     | 2026-04-14
def456      | a1b2c3d4-e5f6-47g8-h9i0-j1k2l3m4n5o6 | Sport           | 1     | 2026-04-14
```

**Table `checks` :**
```
id  | user_id                              | task_id | date       | completed | updated_at
1   | a1b2c3d4-e5f6-47g8-h9i0-j1k2l3m4n5o6 | abc123  | 2026-04-14 | true      | 2026-04-14
2   | a1b2c3d4-e5f6-47g8-h9i0-j1k2l3m4n5o6 | def456  | 2026-04-14 | true      | 2026-04-14
```

---

## API Supabase utilisée

Le code appelle ces endpoints :

```javascript
// Charger les tâches
supabase.from('tasks').select('*').eq('user_id', userId)

// Ajouter une tâche
supabase.from('tasks').insert({ ... })

// Mettre à jour une tâche
supabase.from('tasks').update({ name: '...' })

// Supprimer une tâche
supabase.from('tasks').delete().eq('id', taskId)

// Toggle check
supabase.from('checks').upsert({ ... })
supabase.from('checks').delete()
```

---

## Questions ?

Besoin d'aide ? Regarde la console (F12 → Console) pour les messages d'erreur Supabase.
