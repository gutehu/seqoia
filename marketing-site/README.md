# Seqoia — site marketing (`seqoiaergo.com`)

Source reconstruite depuis la prod Vercel (statique : `index.html`, `script.js`, `styles.css`) car **aucun repo GitHub dédié** n’existait. L’app MediaPipe RULA reste à la racine de `gutehu/seqoia` ; ce dossier est le site marketing.

## Correctif contact

- Avant : `POST https://api.web3forms.com/submit` avec `access_key` client → 400 `Invalid form_id/access_key`.
- Après : `POST /api/contact` (Serverless Vercel) → **Resend** côté serveur → `CONTACT_TO` (défaut `contact@seqoiaergo.com`).

Aucune clé API dans le navigateur.

## Déploiement Vercel

1. Créer (ou rattacher) un projet Vercel dont le **Root Directory** = `marketing-site`.
2. Lier le domaine `seqoiaergo.com` (et `www` si besoin) à ce projet.
3. Variables d’environnement (Production) :

| Nom | Rôle |
|---|---|
| `RESEND_API_KEY` | Secret Resend |
| `RESEND_FROM` | Ex. `Seqoia <contact@seqoiaergo.com>` (domaine vérifié dans Resend) |
| `CONTACT_TO` | `contact@seqoiaergo.com` (boîte / alias Workspace) |
| `CONTACT_CC` | Optionnel |

4. Redeploy, tester le formulaire, révoquer l’ancienne clé Web3Forms.

Prérequis DNS / messagerie : domaine vérifié Resend (DKIM) + MX Workspace pour `contact@` — voir la checklist Hostinger / Workspace du projet.

## Page de confidentialité

`confidentialite.html` est prévue pour l’adresse `/confidentialite` (`cleanUrls`). C’est un brouillon : le nom légal et l’adresse postale sont renseignés ; la date de publication reste à indiquer. Ne pas fusionner ni déployer avant cette relecture.
