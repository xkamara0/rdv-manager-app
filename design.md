# Design - RDV Manager

## Vue d'ensemble

RDV Manager est une application mobile de gestion de rendez-vous permettant aux utilisateurs de créer, consulter et recevoir des rappels de rendez-vous. L'application suit les directives HIG d'Apple pour une expérience native iOS.

## Liste des écrans

1. **Accueil (Home)** - Liste des rendez-vous à venir
2. **Détail du rendez-vous** - Affichage complet des informations d'un rendez-vous
3. **Ajouter/Modifier un rendez-vous** - Formulaire de saisie
4. **Paramètres** - Configuration de l'application

## Écran 1 : Accueil (Home)

### Contenu principal
- **En-tête** : Titre "Mes rendez-vous"
- **Bouton flottant** : "Ajouter un rendez-vous" (bouton primaire en bas à droite)
- **Liste des rendez-vous** : Affichage en cartes avec :
  - Nom de la personne/entreprise
  - Date et heure du rendez-vous
  - Lieu (icône + texte)
  - Statut (à venir, passé)
- **État vide** : Message si aucun rendez-vous

### Flux utilisateur
1. Utilisateur ouvre l'app → Voir la liste des rendez-vous
2. Utilisateur tape sur une carte → Accéder au détail
3. Utilisateur tape sur "Ajouter un rendez-vous" → Formulaire

## Écran 2 : Ajouter/Modifier un rendez-vous

### Champs du formulaire
1. **Nom de la personne/entreprise** (texte, obligatoire)
2. **Type de rendez-vous** (texte, obligatoire) - ex: "Réunion", "Consultation", etc.
3. **Numéro de téléphone** (texte, optionnel)
4. **Date du rendez-vous** (date picker, obligatoire)
5. **Heure du rendez-vous** (time picker, obligatoire)
6. **Lieu du rendez-vous** (texte, obligatoire)

### Boutons
- **Enregistrer** : Valide et enregistre le rendez-vous
- **Annuler** : Revient à la liste sans enregistrer

## Écran 3 : Détail du rendez-vous

### Affichage
- Nom de la personne/entreprise (titre)
- Type de rendez-vous
- Date et heure formatées
- Lieu
- Numéro de téléphone (avec lien pour appeler)
- Statut (à venir, passé)

### Actions
- **Modifier** : Éditer le rendez-vous
- **Supprimer** : Supprimer le rendez-vous (avec confirmation)
- **Appeler** : Ouvrir l'app téléphone avec le numéro

## Écran 4 : Paramètres

### Options
- Activer/Désactiver les notifications
- Délai de notification (1h avant par défaut)
- À propos de l'app

## Palette de couleurs

| Élément | Couleur |
|---------|---------|
| Primaire | #0a7ea4 (Bleu) |
| Arrière-plan | #ffffff (Blanc) / #151718 (Noir) |
| Surface | #f5f5f5 (Gris clair) / #1e2022 (Gris foncé) |
| Texte principal | #11181C (Noir) / #ECEDEE (Blanc) |
| Texte secondaire | #687076 (Gris) / #9BA1A6 (Gris clair) |
| Succès | #22C55E (Vert) |
| Erreur | #EF4444 (Rouge) |
| Bordure | #E5E7EB (Gris clair) / #334155 (Gris foncé) |

## Considérations de conception

- **Orientation** : Portrait uniquement (9:16)
- **Utilisation à une main** : Tous les éléments interactifs accessibles dans la moitié inférieure de l'écran
- **Accessibilité** : Contraste suffisant, textes lisibles
- **Notifications** : Rappel 1h avant le rendez-vous
- **Persistance** : Les rendez-vous sont sauvegardés localement avec AsyncStorage
