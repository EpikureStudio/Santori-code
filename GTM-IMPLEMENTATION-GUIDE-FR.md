# Guide d'Implémentation Google Tag Manager

## 📋 Aperçu

Ce guide fournit des instructions étape par étape pour implémenter le suivi des événements Google Tag Manager (GTM) pour le site web de Santori Club.

---

## 🚀 Démarrage Rapide

### 1. Ajouter le Conteneur GTM au Site Web

Ajoutez le code suivant à la section `<head>` de votre site web :

```html
<!-- Google Tag Manager -->
<script>
  (function (w, d, s, l, i) {
    w[l] = w[l] || [];
    w[l].push({ "gtm.start": new Date().getTime(), event: "gtm.js" });
    var f = d.getElementsByTagName(s)[0],
      j = d.createElement(s),
      dl = l != "dataLayer" ? "&l=" + l : "";
    j.async = true;
    j.src = "https://www.googletagmanager.com/gtm.js?id=" + i + dl;
    f.parentNode.insertBefore(j, f);
  })(window, document, "script", "dataLayer", "GTM-XXXXXXX");
</script>
<!-- End Google Tag Manager -->
```

Ajoutez ce code immédiatement après la balise d'ouverture `<body>` :

```html
<!-- Google Tag Manager (noscript) -->
<noscript
  ><iframe
    src="https://www.googletagmanager.com/ns.html?id=GTM-XXXXXXX"
    height="0"
    width="0"
    style="display:none;visibility:hidden"
  ></iframe
></noscript>
<!-- End Google Tag Manager (noscript) -->
```

**Remplacez `GTM-XXXXXXX` par votre ID de conteneur GTM réel.**

### 2. Ajouter le Script de Suivi au Site Web

Ajoutez le fichier `gtm-tracking.js` à votre site web, en le chargeant **après** le code du conteneur GTM et **après** Memberstack :

```html
<!-- Charger après Memberstack -->
<script src="gtm-tracking.js"></script>
```

---

## 📊 Configuration GTM

### Étape 1 : Créer les Variables de la Couche de Données

Dans GTM, créez les **Variables de la Couche de Données** suivantes :

1. **user_status**

   - Type de Variable : Variable de la Couche de Données
   - Nom de la Variable : `user_status`

2. **page_path**

   - Type de Variable : Variable de la Couche de Données
   - Nom de la Variable : `page_path`

3. **page_title**

   - Type de Variable : Variable de la Couche de Données
   - Nom de la Variable : `page_title`

4. **form_name**

   - Type de Variable : Variable de la Couche de Données
   - Nom de la Variable : `form_name`

5. **page_type**

   - Type de Variable : Variable de la Couche de Données
   - Nom de la Variable : `page_type`

6. **portfolio**

   - Type de Variable : Variable de la Couche de Données
   - Nom de la Variable : `portfolio`

7. **residence_name**

   - Type de Variable : Variable de la Couche de Données
   - Nom de la Variable : `residence_name`

8. **service_type**

   - Type de Variable : Variable de la Couche de Données
   - Nom de la Variable : `service_type`

9. **destination_url**

   - Type de Variable : Variable de la Couche de Données
   - Nom de la Variable : `destination_url`

10. **location**
    - Type de Variable : Variable de la Couche de Données
    - Nom de la Variable : `location`

### Étape 2 : Créer les Déclencheurs d'Événements Personnalisés

Créez un déclencheur d'**Événement Personnalisé** pour chaque événement :

#### Événements des Utilisateurs Déconnectés

1. **Déclencheur : Soumission d'Inscription**

   - Type de Déclencheur : Événement Personnalisé
   - Nom de l'Événement : `sign_up_submit`

2. **Déclencheur : Vue de la Page d'Inscription**

   - Type de Déclencheur : Événement Personnalisé
   - Nom de l'Événement : `sign_up_page_view`

3. **Déclencheur : Soumission de Demande**

   - Type de Déclencheur : Événement Personnalisé
   - Nom de l'Événement : `request_submit`

4. **Déclencheur : Clic sur Email**

   - Type de Déclencheur : Événement Personnalisé
   - Nom de l'Événement : `click_email`

5. **Déclencheur : Clic sur Téléphone**
   - Type de Déclencheur : Événement Personnalisé
   - Nom de l'Événement : `click_phone`

#### Événements des Utilisateurs Connectés

6. **Déclencheur : Soumission de Demande de Résidence**

   - Type de Déclencheur : Événement Personnalisé
   - Nom de l'Événement : `residence_request_submit`

7. **Déclencheur : Clic sur Partenaires Préférés**

   - Type de Déclencheur : Événement Personnalisé
   - Nom de l'Événement : `click_preferred_partners`

8. **Déclencheur : Demande de Croisière Conciergerie**

   - Type de Déclencheur : Événement Personnalisé
   - Nom de l'Événement : `concierge_request_cruise`

9. **Déclencheur : Demande de Yacht Conciergerie**

   - Type de Déclencheur : Événement Personnalisé
   - Nom de l'Événement : `concierge_request_yacht`

10. **Déclencheur : Demande de Jet Privé Conciergerie**

    - Type de Déclencheur : Événement Personnalisé
    - Nom de l'Événement : `concierge_request_private_jet`

11. **Déclencheur : Demande d'Expérience Conciergerie**

    - Type de Déclencheur : Événement Personnalisé
    - Nom de l'Événement : `concierge_request_experience`

12. **Déclencheur : Demande à la Demande Conciergerie**

    - Type de Déclencheur : Événement Personnalisé
    - Nom de l'Événement : `concierge_request_on_demand`

13. **Déclencheur : Clic sur WhatsApp**
    - Type de Déclencheur : Événement Personnalisé
    - Nom de l'Événement : `click_whatsapp_concierge`

### Étape 3 : Créer les Balises Google Analytics 4 (GA4)

Pour chaque déclencheur d'événement, créez une **Balise d'Événement GA4** :

#### Exemple : Événement de Soumission d'Inscription

1. Créez une nouvelle balise **Événement GA4**
2. Configuration :
   - **Type de Balise** : Google Analytics : Événement GA4
   - **Balise de Configuration** : Sélectionnez votre balise de Configuration GA4
   - **Nom de l'Événement** : `sign_up_submit`
   - **Paramètres de l'Événement** :
     - Nom du Paramètre : `user_status` → Valeur : `{{user_status}}`
     - Nom du Paramètre : `form_name` → Valeur : `{{form_name}}`
     - Nom du Paramètre : `page_path` → Valeur : `{{page_path}}`
     - Nom du Paramètre : `page_title` → Valeur : `{{page_title}}`
3. **Déclenchement** : Sélectionnez le déclencheur "Soumission d'Inscription" que vous avez créé

Répétez ce processus pour tous les événements, en associant les paramètres appropriés à chaque événement.

---

## 🎯 Configuration du Meta Pixel

### Étape 1 : Créer la Balise Meta Pixel

1. Dans GTM, créez une nouvelle balise **HTML Personnalisé**
2. Ajoutez votre code de base Meta Pixel
3. Définissez le déclencheur sur **Toutes les Pages**

### Étape 2 : Créer les Événements de Conversion pour Meta

Créez des balises **HTML Personnalisé** pour chaque événement de conversion :

#### Conversion de Soumission de Formulaire (Valeur : 200)

```html
<script>
  fbq("track", "Lead", {
    value: 200,
    currency: "USD",
    content_name: "Form Submission",
  });
</script>
```

- **Déclencheur** : Utilisez les déclencheurs de soumission de formulaire appropriés (sign_up_submit, request_submit, etc.)

#### Conversion de Soumission de Formulaire Villa (Valeur : 300)

```html
<script>
  fbq("track", "Lead", {
    value: 300,
    currency: "USD",
    content_name: "Villa Form Submission",
  });
</script>
```

- **Déclencheur** : residence_request_submit

#### Conversion de Paiement Autorisé (Valeur : 5000)

```html
<script>
  fbq("track", "Purchase", {
    value: 5000,
    currency: "USD",
  });
</script>
```

- **Déclencheur** : Créez un déclencheur personnalisé pour les événements d'autorisation de paiement

### Étape 3 : Envoyer les DPI (Données Personnelles Identifiables) à Meta

**⚠️ Important :** Envoyez les DPI uniquement si vous disposez du consentement approprié et des politiques de confidentialité en place.

Créez une balise **HTML Personnalisé** qui capture les données du formulaire et les envoie à Meta :

```html
<script>
  // Obtenir les données du formulaire depuis dataLayer ou HubSpot
  var email = "{{dlv - hs-formData.submissionValues.email}}";
  var firstName = "{{dlv - hs-formData.submissionValues.firstname}}";
  var lastName = "{{dlv - hs-formData.submissionValues.lastname}}";
  var phone = "{{dlv - hs-formData.submissionValues.phone}}";

  // Envoyer les données de correspondance avancée à Meta
  fbq("track", "Lead", {
    em: email,
    fn: firstName,
    ln: lastName,
    ph: phone,
  });
</script>
```

**Note :** Vous devrez créer des Variables de la Couche de Données pour les données de formulaire HubSpot si vous utilisez des formulaires HubSpot.

### Étape 4 : Configurer le Mode de Consentement

Assurez-vous que Meta Pixel respecte le consentement de l'utilisateur en implémentant le Mode de Consentement :

1. Dans GTM, allez dans **Balises** → Sélectionnez votre balise de base Meta Pixel
2. Sous **Paramètres Avancés** → **Paramètres de Consentement**
3. Ajoutez les exigences de consentement :
   - `ad_storage` - Requis
   - `analytics_storage` - Requis

---

## 🧪 Tester Votre Implémentation

### 1. Activer le Mode Aperçu GTM

1. Dans GTM, cliquez sur **Aperçu**
2. Entrez l'URL de votre site web
3. L'Assistant de Balises s'ouvrira

### 2. Tester les Événements

Utilisez les fonctions de débogage intégrées dans la console du navigateur :

```javascript
// Voir tous les événements dataLayer
window.viewDataLayer();

// Tester un événement spécifique
window.testGTMTracking("sign_up_submit", { form_name: "sign_up" });

// Vérifier le statut actuel de l'utilisateur
// Ceci est géré automatiquement par le script
```

### 3. Vérifier dans le Mode Aperçu GTM

- Naviguez sur votre site
- Soumettez des formulaires
- Cliquez sur les liens suivis
- Vérifiez que les événements se déclenchent correctement dans l'Assistant de Balises

### 4. Vérifier dans les Rapports en Temps Réel GA4

1. Allez dans GA4 → **Rapports** → **Temps réel**
2. Déclenchez des événements sur votre site
3. Vérifiez que les événements apparaissent en temps réel

### 5. Vérifier dans le Gestionnaire d'Événements Meta

1. Allez dans le Gestionnaire d'Événements Meta
2. Cliquez sur **Tester les Événements**
3. Entrez l'URL de votre site web
4. Déclenchez des événements de conversion
5. Vérifiez que les événements apparaissent dans l'outil de test

---

## 📝 Référence des Événements

### Événements des Utilisateurs Déconnectés

| Nom de l'Événement  | Déclencheur                           | Paramètres                                                         |
| ------------------- | ------------------------------------- | ------------------------------------------------------------------ |
| `sign_up_submit`    | Soumission du formulaire d'inscription | `form_name`, `user_status`, `page_path`, `page_title`              |
| `sign_up_page_view` | Chargement de la page d'inscription   | `user_status`, `page_path`, `page_title`                           |
| `request_submit`    | Formulaire de demande de page de destination | `form_name`, `page_type`, `user_status`, `page_path`, `page_title` |
| `click_email`       | Clic sur lien email                   | `location`, `user_status`, `page_path`, `page_title`               |
| `click_phone`       | Clic sur lien téléphone               | `location`, `user_status`, `page_path`, `page_title`               |

### Événements des Utilisateurs Connectés

| Nom de l'Événement              | Déclencheur                              | Paramètres                                                              |
| ------------------------------- | ---------------------------------------- | ----------------------------------------------------------------------- |
| `residence_request_submit`      | Formulaire de réservation de résidence   | `portfolio`, `residence_name`, `user_status`, `page_path`, `page_title` |
| `click_preferred_partners`      | Clic sur lien partenaires préférés       | `destination_url`, `user_status`, `page_path`, `page_title`             |
| `concierge_request_cruise`      | Soumission du formulaire de croisière    | `service_type`, `user_status`, `page_path`, `page_title`                |
| `concierge_request_yacht`       | Soumission du formulaire de yacht        | `service_type`, `user_status`, `page_path`, `page_title`                |
| `concierge_request_private_jet` | Soumission du formulaire de jet privé    | `service_type`, `user_status`, `page_path`, `page_title`                |
| `concierge_request_experience`  | Soumission du formulaire d'expérience    | `service_type`, `user_status`, `page_path`, `page_title`                |
| `concierge_request_on_demand`   | Soumission du formulaire à la demande    | `service_type`, `user_status`, `page_path`, `page_title`                |
| `click_whatsapp_concierge`      | Clic sur lien WhatsApp                   | `service_type`, `user_status`, `page_path`, `page_title`                |

---

## 🔧 Dépannage

### Les Événements ne se Déclenchent Pas

1. **Vérifier les erreurs de console** : Ouvrez la console du navigateur (F12) et recherchez les erreurs JavaScript
2. **Vérifier que GTM est chargé** : Tapez `window.dataLayer` dans la console - devrait retourner un tableau
3. **Vérifier que Memberstack est chargé** : Tapez `window.$memberstackDom` dans la console - devrait retourner un objet
4. **Vérifier les sélecteurs de formulaire** : Le script recherche des attributs de formulaire spécifiques. Vérifiez que vos formulaires ont les bons attributs `name`, `data-name`, ou `data-ms-form`

### Le Statut Utilisateur Affiche Toujours "logged_out"

1. **Vérifier l'initialisation de Memberstack** : Assurez-vous que le script Memberstack se charge avant `gtm-tracking.js`
2. **Attendre que Memberstack soit prêt** : Le script attend `$memberstackReady`, mais si Memberstack ne parvient pas à se charger, il sera par défaut sur `logged_out`
3. **Vérifier les logs de console** : Recherchez les messages "User is logged_in" ou "User is logged_out"

### Le Suivi des Formulaires ne Fonctionne Pas

1. **Vérifier les attributs de formulaire** : Le script recherche les formulaires en utilisant plusieurs sélecteurs. Ajoutez des attributs de données explicites si nécessaire :

   ```html
   <form name="Booking Form" data-form="residence"></form>
   ```

2. **Vérifier la soumission du formulaire** : Certains formulaires peuvent rediriger avant que l'événement ne puisse se déclencher. Envisagez d'ajouter un petit délai ou d'utiliser des callbacks de succès de formulaire

3. **Tester avec la fonction de débogage** :
   ```javascript
   window.testGTMTracking("residence_request_submit", {
     portfolio: "santori",
     residence_name: "Test Villa",
   });
   ```

### Meta Pixel ne Reçoit Pas les Événements

1. **Vérifier que Meta Pixel est installé** : Vérifiez que le code de base Meta Pixel se déclenche sur toutes les pages
2. **Vérifier les exigences de consentement** : Assurez-vous que l'utilisateur a fourni le consentement nécessaire pour le suivi publicitaire
3. **Utiliser Meta Pixel Helper** : Installez l'extension Chrome Meta Pixel Helper pour déboguer

---

## 📚 Ressources Supplémentaires

- [Documentation GTM](https://support.google.com/tagmanager)
- [Suivi des Événements GA4](https://support.google.com/analytics/answer/9322688)
- [Configuration Meta Pixel](https://www.facebook.com/business/help/952192354843755)
- [Mode de Consentement Google](https://support.google.com/tagmanager/answer/10718549)

---

## ✅ Liste de Vérification Finale

Avant de passer en production :

- [ ] Conteneur GTM installé sur toutes les pages
- [ ] Fichier `gtm-tracking.js` ajouté au site web
- [ ] Toutes les Variables de la Couche de Données créées dans GTM
- [ ] Tous les déclencheurs d'Événements Personnalisés créés dans GTM
- [ ] Balises d'événements GA4 créées et configurées
- [ ] Meta Pixel installé et conversions configurées
- [ ] Mappage des données DPI configuré (si applicable)
- [ ] Mode de Consentement implémenté
- [ ] Tous les événements testés en Mode Aperçu
- [ ] Événements vérifiés dans GA4 Temps Réel
- [ ] Événements vérifiés dans le Gestionnaire d'Événements Meta
- [ ] Documentation partagée avec l'équipe

---

## 🆘 Support

Pour toute question ou problème avec cette implémentation, veuillez contacter votre équipe de développement ou votre administrateur GTM.

