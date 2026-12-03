# Fadju — prototype

Prototype cliquable de Fadju, l'ordonnance numérique sécurisée (Sénégal). Aucune donnée réelle : tout est simulé dans le navigateur.

## Lancer

Ouvrir **`app.html`** dans un navigateur (double-clic, aucun serveur nécessaire).
Le dock en bas de l'écran permet de passer d'un espace à l'autre (touches 1 à 6) :

| Espace | Contenu |
| --- | --- |
| Vitrine | Page d'accueil publique |
| Inscription | Inscription patient, médecin (KYC en étapes), pharmacie |
| Patient | App mobile : ordonnances, pass QR, famille, **assistant Fadjou**, rendez-vous |
| Médecin | Prescription, ordonnances, patients, **espace Rendez-vous** (agenda, liste, disponibilités) |
| Pharmacie | Scan, délivrance totale / partielle, substitution, mode hors-ligne |
| Admin | Gestion globale : comptes, KYC, établissements, ordonnances, incidents, audit |

## Assistant Fadjou

La mascotte Fadjou sert d'assistant de pré-consultation : le patient décrit ses symptômes (texte, boutons ou voix), Fadjou pose les questions de suivi et note tout, détecte les signes de gravité (renvoi vers le SAMU 1515), donne une orientation (jamais un diagnostic), propose les créneaux libres des médecins et réserve. Le médecin reçoit une notification et la fiche de pré-consultation. Consultations au cabinet uniquement ; l'ordonnance est ensuite faite sur Fadju.

## Fichiers

- `app.html` — le prototype (point d'entrée)
- `assets/css/fadju.css`, `assets/js/fadju.js` — styles et logique de démonstration
- `mascotte.html` — planche de la mascotte Fadjou
- `index.html` — autre maquette, conservée à part
- `_archive/` — versions précédentes
