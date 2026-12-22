# 🦄 La Prairie Magique

Petits jeux éducatifs pour une enfant de 4 ans (moyenne section), en HTML + JavaScript pur :
pas de dépendance, pas de build. Pensé pour un téléphone en portrait (Samsung S23), mais fonctionne aussi en paysage et sur tablette.

Une voix française lit toutes les consignes (synthèse vocale du téléphone) : l'enfant n'a pas besoin de savoir lire.

## Les jeux

| Rubrique | Jeu | Ce qu'on travaille |
|---|---|---|
| 🔢 Nombres | 🖐️ Combien ? | dénombrer (toucher chaque objet compte à voix haute) |
| | ➕ Additions | ajouter deux groupes ; le « + » les rassemble pour recompter |
| | ➖ Soustractions | on *fait partir* les objets (ballons qui s'envolent, flocons qui fondent…) puis on compte ce qui reste |
| | 🚂 Le train des nombres | le nombre qui manque dans une suite |
| | ⚖️ Le plus, le moins | comparer des quantités |
| 🔤 Lettres | 🔠 Grandes et petites | associer majuscule ↔ minuscule |
| | 🔍 Chasse aux lettres | retrouver une lettre dans un mot illustré (le prénom apparaît parfois) |
| | 🅰️ Ça commence par… | le son du début d'un mot |
| | ✏️ Tracer les lettres | tracer au doigt sur un modèle (tolérant) |
| | 🃏 Memory des lettres | paires majuscule / minuscule |
| | 👏 Les syllabes | compter les syllabes en tapant dans les mains |
| 🎵 Musique | 🎹 Xylophone magique | jeu libre + chansons guidées (la barre à toucher s'allume) |
| | 🐦 Répète la mélodie | mémoire auditive |
| | 🐻 L'ours ou l'oiseau | grave / aigu |
| | 🥁 Le tambour | reproduire un nombre de coups, puis des rythmes longs/courts |
| 🎈 Jeux | 🫧 Les bulles | éclater des bulles (bruitages rigolos, nom des couleurs) |
| | 🧺 Range les couleurs | glisser-déposer, trier |
| | 🃏 Memory | mémoire |
| | 🥕 Le repas des animaux | compter en glissant de la nourriture (et savoir s'arrêter) |
| | 🌑 Les ombres | discrimination visuelle |
| | 🖍️ Dessin magique | dessin libre et tampons |
| 🇬🇧 Anglais | 📚 L'imagier | découvrir ~60 mots, couleurs et nombres (anglais → français → anglais) |
| | 👂 Écoute et trouve | entendre un mot anglais, toucher la bonne image |
| | 🎨 Les couleurs | red, blue, yellow… |
| | 🔢 Les nombres | one à ten, puis compter les objets en anglais |

## Pour ne pas frustrer

- ⏭️ en haut à droite : passer un exercice, sans pénalité.
- 🔊 : répéter la consigne.
- Après 2 erreurs, la bonne réponse se met à briller.
- **Difficulté automatique** (3 niveaux par jeu) : le niveau monte si 4 exercices sur 5 sont réussis du premier coup et redescend si elle passe ou bloque souvent.
- Chaque exercice réussi rapporte une ⭐ ; toutes les 5 étoiles, un nouvel ami arrive dans **Ma prairie**.

## Espace parents

**Appui long (1,5 s) sur ⚙️** depuis l'accueil : prénom, voix (activée, vitesse), volume, difficulté automatique, niveau de chaque jeu, pause automatique après X minutes, remise à zéro.

Les progrès sont enregistrés dans le navigateur du téléphone (`localStorage`).

## Tester en local

```bash
cd game-kids
python3 -m http.server 8000
# puis http://localhost:8000 (ou http://<ip-du-pc>:8000 depuis le téléphone, sur le même wifi)
```

Le mode hors ligne (service worker) ne marche qu'en `https` ou sur `localhost`, mais le jeu fonctionne sans.

## Mettre sur GitHub Pages

```bash
git init && git add . && git commit -m "La Prairie Magique"
git remote add origin git@github.com:<utilisateur>/<depot>.git
git push -u origin main
```

Puis sur GitHub : *Settings → Pages → Deploy from a branch → main / (root)*.
Sur le téléphone, ouvrir l'URL dans Chrome puis *menu ⋮ → Ajouter à l'écran d'accueil* : l'appli s'ouvre en plein écran, en portrait, et marche hors ligne.

Après une mise à jour, incrémenter `VERSION` dans `sw.js`.

## Si la voix ne parle pas

Paramètres Android → Gestion globale → Synthèse vocale → moteur **Google** et langue **Français (France)**.
Sur Samsung, le moteur Samsung marche aussi, mais la voix Google est en général plus naturelle.
Pour l'anglais, il faut aussi une voix anglaise (Android : données vocales Google → anglais ; iPhone : Réglages → Accessibilité → Contenu énoncé → Voix → Anglais).

## Structure

```
index.html
css/style.css
js/core.js           moteur : sons synthétisés, voix, sauvegarde, déroulé des exercices
js/games-*.js        un fichier par rubrique ; chaque jeu = registerGame({...})
js/app.js            écrans : accueil, catégories, fin de partie, prairie, parents
sw.js, manifest.webmanifest, icons/
```

Ajouter un jeu : dans un fichier `games-*.js`, appeler `registerGame({ id, cat, icon, title, levels, exercise(ctx) { ... } })`.
`ctx` fournit `area`, `level`, `instruct()`, `choices()`, `win()`, `wrong()`, `later()`, etc. (voir `Session.makeCtx` dans `core.js`).
