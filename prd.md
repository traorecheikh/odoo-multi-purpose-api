---

# **Produit : Odoo Automation CLI**

## 1️⃣ Objectif

Créer un **outil CLI Node.js** permettant d’automatiser toutes les tâches répétitives d’un consultant Odoo :

* Traductions de modules (`.po`) avec pré-traduction automatique.
* Migrations de données entre versions d’Odoo.
* Génération rapide de modules boilerplate.
* Audit/QA des modules et base de données.

L’outil sera extensible pour devenir plus tard un SaaS avec dashboard web.

---

## 2️⃣ Public cible

* Consultants Odoo.
* Développeurs fullstack utilisant Odoo.
* Toute personne manipulant des modules Odoo et souhaitant automatiser tâches répétitives.

---

## 3️⃣ Fonctionnalités clés

| Fonctionnalité       | Commande CLI      | Description                                                                                                                                            |
| -------------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Traductions          | `translate`       | Analyse les fichiers `.po` d’un module, détecte lignes manquantes, propose pré-traduction via API (DeepL / Google Translate), génère `.po` mis à jour. |
| Migration de données | `migrate`         | Permet de migrer les données d’une version Odoo à une autre. Map automatique des champs, export/import CSV ou JSON, vérification intégrité.            |
| Génération module    | `generate-module` | Crée un module Odoo complet (manifest, modèles, vues, ACL). Option `--with-sample-data` pour test rapide.                                              |
| Audit / QA           | `audit`           | Vérifie cohérence modèles/base, liste doublons, erreurs XML, champs manquants, génère rapport Markdown ou JSON.                                        |
| Configuration CLI    | `config`          | Permet de configurer les credentials Odoo, chemins de fichiers, préférences API traduction.                                                            |

---

## 4️⃣ Cas d’utilisation

1. **Traduction module**

```
odoo-cli translate --module sales --lang fr
```

* Charge `sales.po`.
* Vérifie lignes manquantes.
* Pré-traduit les lignes via API.
* Sauvegarde nouveau `.po`.

2. **Migration de module**

```
odoo-cli migrate --from 13 --to 16 --module sales
```

* Analyse structure base source.
* Map champs vers nouvelle version.
* Génère fichier export prêt à importer.
* Vérifie relations/contrainte intégrité.

3. **Génération module**

```
odoo-cli generate-module --name my_module --with-sample-data
```

* Crée structure complète.
* Ajoute modèle CRUD minimal.
* Ajoute vues et ACL par défaut.
* Ajoute fichier `.po` prêt pour traduction.

4. **Audit module**

```
odoo-cli audit --module my_module
```

* Vérifie champs manquants, doublons, erreurs XML.
* Génère rapport détaillé.

---

## 5️⃣ Stack technique

* **Langage** : Node.js + TypeScript
* **CLI Parsing** : Commander.js / Yargs
* **HTTP / RPC** : Axios / xmlrpc
* **Fichiers** : fs-extra
* **PO parsing** : po-parser (ou custom parser léger)
* **UI console** : Chalk (couleurs), Ora (spinner)
* **Tests unitaires** : Jest / Vitest
* **Configuration** : `.env` ou fichier JSON `config.json`
* **Logs** : Winston ou simple logging console + fichier

---

## 6️⃣ Architecture CLI (SDD)

```
src/
├─ index.jts          # Entrée CLI
├─ commands/
│   ├─ translate.ts
│   ├─ migrate.ts
│   ├─ generate-module.ts
│   ├─ audit.ts
│   └─ config.ts
├─ services/
│   ├─ poService.ts      # Lecture, écriture, pré-traduction
│   ├─ migrationService.ts
│   ├─ moduleService.ts
│   ├─ auditService.ts
│   └─ odooApi.ts        # Connexion Odoo (XML-RPC / JSON-RPC)
├─ utils/
│   ├─ fileUtils.ts
│   ├─ logger.ts
│   └─ validation.ts
└─ config/
    └─ config.json
```

---

### 6.1 Services détaillés

#### **poService.ts**

* `loadPo(modulePath)` → charge `.po`.
* `detectMissing(poData)` → détecte lignes à traduire.
* `autoTranslate(poData, targetLang)` → pré-traduction via API.
* `savePo(modulePath, poData)` → sauvegarde fichier mis à jour.

#### **migrationService.ts**

* `exportData(versionSrc, module)` → export CSV/JSON.
* `mapFields(srcData, targetVersion)` → mapping automatique.
* `importData(versionTarget, mappedData)` → import Odoo.
* `validateIntegrity(data)` → vérification contraintes.

#### **moduleService.ts**

* `createModule(name, options)` → structure boilerplate.
* `addModels(models)` → CRUD modèles.
* `addViews(views)` → vues XML.
* `addAcl(acls)` → ACL par défaut.
* `addTranslationTemplate()` → `.po` vierge.

#### **auditService.ts**

* `checkFields(module)` → champs manquants / doublons.
* `checkXML(module)` → erreurs vues / workflow.
* `generateReport(format)` → Markdown / JSON.

#### **odooApi.ts**

* `connect(config)` → connexion Odoo via RPC.
* `call(model, method, params)` → exécute méthode Odoo.
* `getFields(module)` → liste champs modèle.

---

## 7️⃣ Workflow CLI

1. User lance commande.
2. Commande parse args et appelle service.
3. Service exécute logique métier et Odoo API si nécessaire.
4. Résultat affiché avec spinner + log file.
5. Option `--output` pour sauvegarder rapport ou fichier.

---

## 8️⃣ Configuration & Credentials

* `.env` ou `config.json` :

```json
{
  "odooUrl": "https://myodoo.com",
  "db": "odoo_db",
  "user": "admin",
  "password": "secret",
  "translationApi": "deepl",
  "translationApiKey": "xxxxxx"
}
```

* CLI `odoo-cli config` pour mettre à jour facilement.

---

## 9️⃣ Tests et QA

* Tests unitaires pour chaque service.
* Mock Odoo API pour tests locaux.
* Validation fichiers `.po` et `.csv` après génération.
* Logging complet des erreurs.

---

## 10️⃣ Roadmap future CLI → SaaS

1. CLI stable + traduction + migration + génération module + audit.
2. Wrapper API REST autour des services CLI.
3. Dashboard Vue 3 pour lancer commandes, voir historique, rapports.
4. Auth SaaS + multi-utilisateurs + abonnement.

---

💡 Astuce : Commence par **poService + translate command** → c’est la tâche la plus lourde et répétitive. Une fois ça solide, ajoute migration puis génération module et audit.

