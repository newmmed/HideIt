# HideIt

## Chiffrement confidentiel de fichiers dans le navigateur

**HideIt** est une application web de cryptographie permettant de chiffrer et de déchiffrer des fichiers, notamment des documents PDF, directement dans le navigateur. Elle a été réalisée dans le cadre d'un projet de cryptographie à l'ENSA de Tétouan.

Avec HideIt, les données restent sur l'appareil de l'utilisateur : aucun fichier n'est envoyé vers un serveur.

<p align="center">
  <img width="800" alt="Interface de HideIt : chiffrement et déchiffrement de fichiers" src="docs/hero.png">
</p>

## Objectif du projet

Imaginez qu'une clé USB contenant un rapport confidentiel soit perdue. HideIt permet de placer sur ce support une copie chiffrée, plutôt que le document original en clair.

Le projet illustre concrètement :

- la confidentialité des données ;
- l'intégrité d'un fichier chiffré ;
- la dérivation d'une clé à partir d'un mot de passe ;
- l'utilisation des API cryptographiques du navigateur ;
- la récupération sécurisée d'un document ;
- la détection d'une modification, même sur un seul octet.

## Fonctionnalités

- Chiffrement et déchiffrement de fichiers dans le navigateur ;
- prise en charge des PDF et autres types de fichiers ;
- chiffrement de texte et partage via QR code ;
- mot de passe renforcé par Argon2id ;
- chiffrement AES-256-GCM avec chiffrement authentifié ;
- génération aléatoire cryptographiquement sûre du sel et du vecteur d'initialisation ;
- option de fichier clé pour ajouter une protection indépendante du mot de passe ;
- fonctionnement entièrement local, sans compte ni collecte de données ;
- application utilisable hors ligne ;
- outil de récupération autonome pour les données déjà chiffrées.

## Cryptographie utilisée

### AES-256-GCM

HideIt utilise **AES-256** en mode **GCM** (*Galois/Counter Mode*).

- **AES** garantit la confidentialité des données ;
- **GCM** ajoute une authentification intégrée ;
- une modification du contenu chiffré provoque l'échec du déchiffrement ;
- l'en-tête du conteneur peut être authentifié avec les données liées AES-GCM ;
- aucun document déchiffré n'est restitué lorsque l'authentification échoue.

### Argon2id

Le mot de passe n'est pas utilisé directement comme clé AES. Il est transformé par **Argon2id**, un algorithme de dérivation de clé résistant aux attaques par dictionnaire et aux attaques accélérées par GPU.

Dans les nouveaux fichiers :

- mémoire : 64 MiB ;
- nombre de passes : 3 ;
- parallélisme : 1 ;
- clé AES produite : 256 bits ;
- sel : 16 octets, généré aléatoirement ;
- vecteur d'initialisation : 12 octets, généré pour chaque chiffrement.

Un fichier clé facultatif peut être ajouté au processus de dérivation. Son empreinte SHA-256 permet d'identifier le bon fichier sans révéler son contenu.

## Fonctionnement

### Chiffrement

1. Sélectionner un fichier ou déposer son PDF dans la zone prévue.
2. Saisir un mot de passe fort.
3. Ajouter éventuellement un fichier clé.
4. Confirmer que le mot de passe a été sauvegardé.
5. Lancer le chiffrement.
6. Télécharger le fichier chiffré.

HideIt lit les octets du fichier, dérive une clé AES à partir du mot de passe et du sel aléatoire, puis utilise AES-256-GCM pour produire le conteneur chiffré.

Le résultat contient notamment :

- un en-tête identifiable ;
- les paramètres de dérivation ;
- le sel ;
- le vecteur d'initialisation ;
- les données chiffrées ;
- le tag d'authentification.

Le mot de passe et la clé AES ne sont pas écrits dans le fichier.

### Déchiffrement

1. Sélectionner le fichier chiffré.
2. Saisir le même mot de passe.
3. Ajouter le même fichier clé, si un fichier clé a été utilisé.
4. Lancer le déchiffrement.

HideIt lit le sel et les paramètres contenus dans l'en-tête, recalcule la clé avec Argon2id, puis vérifie le tag d'authentification avant de restituer le PDF ou le fichier original.

Si le mot de passe est incorrect, si le fichier clé est différent ou si le contenu chiffré a été modifié, le navigateur refuse généralement la restitution.

### Test d'intégrité

Dans AES-GCM, chaque bit modifié dans la partie chiffrée peut invalider le tag d'authentification. Ainsi, HideIt peut détecter une corruption accidentelle ou une modification malveillante et ne restitue alors aucun fichier.

Ce contrôle ne permet pas à lui seul de distinguer une mauvaise clé d'une donnée corrompue.

## Architecture

HideIt repose sur les technologies suivantes :

- **HTML et CSS** : interface, formulaires et zone de dépôt ;
- **JavaScript** : lecture des fichiers et orchestration des opérations ;
- **Web Crypto API** : chiffrement AES-256-GCM ;
- **WebAssembly** : implémentation locale d'Argon2id ;
- **Node.js** : serveur de développement et outils de compilation ;
- **npm** : commandes de lancement et de test.

Une fois l'application chargée, les opérations cryptographiques sont exécutées localement dans le navigateur.

## Installation et lancement

### Prérequis

- Node.js 24.7 ou une version plus récente ;
- un navigateur prenant en charge Web Crypto et WebAssembly ;
- aucun gestionnaire de dépendances npm n'est nécessaire pour utiliser l'application générée.

### Depuis le dépôt

```bash
git clone <URL_DU_DEPOT>
cd HideIt
npm run dev
```

Ouvrir ensuite :

```text
http://localhost:9002
```

La page peut également être ouverte directement depuis `site/index.html`.

## Compilation

L'application publiée est assemblée à partir des éléments présents dans `scripts/build/` :

```bash
npm run build
```

Cette commande génère `site/index.html`, met à jour les fichiers associés et applique les empreintes nécessaires à la politique de sécurité du contenu.

## Tests cryptographiques

Le dépôt contient une suite de régression vérifiant notamment :

- la compatibilité des anciens formats chiffrés ;
- la dérivation Argon2id ;
- le chiffrement et le déchiffrement AES-256-GCM ;
- l'utilisation facultative d'un fichier clé ;
- la détection des données altérées ;
- la reproductibilité de l'application publiée.

Exécuter les tests avec :

```bash
npm run test:crypto
```

## Fichiers importants

| Chemin | Description |
|---|---|
| `site/index.html` | Application web publiée |
| `scripts/build/` | Composants utilisés pour assembler l'application |
| `scripts/serve.mjs` | Serveur local de développement |
| `scripts/crypto-regression.mts` | Suite de tests cryptographiques |
| `src/lib/crypto.ts` | Implémentation de référence historique et gelée |
| `docs/` | Ressources de présentation et notes |
| `SECURITY-AUDIT.md` | Documentation de l'audit de sécurité |

## Limites de sécurité

HideIt améliore la confidentialité des données, mais ne remplace pas toutes les mesures de sécurité nécessaires.

- Un mot de passe faible peut être testé malgré Argon2id.
- Le mot de passe doit être transmis au destinataire par un canal sûr.
- Le fichier clé doit être conservé séparément du fichier chiffré.
- Le résultat est lié à l'environnement JavaScript du navigateur.
- La mémoire JavaScript ne peut pas être effacée de manière absolument garantie.
- Une sauvegarde du fichier original en clair reste une fuite potentielle.
- L'intégrité protège contre une modification, mais n'identifie pas automatiquement son auteur.

Il est recommandé d'utiliser un mot de passe unique et suffisamment long, de conserver une sauvegarde fiable et de vérifier l'intégrité du PDF après déchiffrement.

## Auteur

- **Mohammed Jadid**
- Étudiant à l'ENSA de Tétouan
- Projet de cryptographie : **HideIt**

## Licence

HideIt est distribué sous licence **GNU General Public License v3.0**. Les conditions complètes sont disponibles dans [LICENSE](LICENSE).
