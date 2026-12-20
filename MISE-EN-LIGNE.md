# Mettre le site en ligne, étape par étape

Ces étapes demandent de créer des comptes au nom de Katerina. Comptez environ une heure. Le code est déjà prêt : il reste à brancher les services.

## 1. Le nom de domaine truecolorsbykat.lu (environ 15 à 30 € par an)
1. Chercher « truecolorsbykat.lu » chez un registraire, par exemple OVHcloud, Gandi ou Infomaniak.
2. S'il est libre, l'acheter au nom de Katerina.
3. **E-mail contact@truecolorsbykat.lu** : la plupart des registraires proposent une petite boîte e-mail pour 1 à 3 € par mois (chez OVH, « MX Plan », par exemple). Choisir cette option au moment de l'achat.

> **Pour démarrer avec une adresse Gmail** : c'est possible. Après la mise en ligne, mettez l'adresse Gmail de Katerina dans **Réglages > E-mail de contact** de l'espace Katerina. Elle s'affichera sur le site et recevra les avis de réservation. Les réponses des clientes y arriveront aussi. Les e-mails de confirmation partent de `reservation@truecolorsbykat.lu` (étape 4), une adresse d'envoi qui ne nécessite aucune boîte mail. Une vraie boîte contact@truecolorsbykat.lu pourra être ajoutée plus tard sans rien changer au site.

## 2. La base de données : Supabase (gratuit)
1. Créer un compte sur supabase.com, puis un projet « truecolors », **région Europe (Frankfurt)** pour le RGPD.
2. Menu **SQL Editor** > New query : coller tout le contenu du fichier `supabase/schema.sql`, puis cliquer sur **Run**.
3. Menu **Project Settings > API** : noter le *Project URL*, la clé *anon* et la clé *service_role*. **La clé service_role est secrète : elle ne doit jamais être publiée.**

À savoir : sur l'offre gratuite, un projet est mis en pause après 7 jours sans aucune visite. Une seule visite du site suffit à l'éviter.

## 3. Le paiement : Stripe (gratuit, environ 1,5 % + 0,25 € par paiement par carte européenne)
1. Créer un compte sur stripe.com et activer le compte avec les informations de l'entreprise et l'IBAN de Katerina.
2. Menu **Développeurs > Clés API** : noter la *clé secrète* (elle commence par `sk_live_`).
3. Menu **Développeurs > Webhooks > Ajouter un endpoint** :
   - URL : `https://truecolorsbykat.lu/api/stripe/webhook`
   - Événements : `checkout.session.completed` et `checkout.session.expired`
   - Noter le *secret de signature* (il commence par `whsec_`).
4. Dans **Paramètres > Moyens de paiement**, on peut activer Apple Pay, Google Pay, Payconiq, etc.

Conseil : faire d'abord un essai en **mode test** de Stripe, avec la carte 4242 4242 4242 4242.

## 4. Les e-mails de confirmation : Resend (gratuit, facultatif)
1. Créer un compte sur resend.com et ajouter le domaine truecolorsbykat.lu.
2. Recopier les lignes DNS que Resend indique chez le registraire du domaine.
3. Noter la clé API.

Sans Resend, le site fonctionne quand même, mais aucun e-mail n'est envoyé (ni à la cliente, ni à Katerina).

## 4 bis. La traduction automatique : DeepL (gratuit, facultatif)
Katerina écrit ses articles et ses prestations en anglais. Si le champ français est vide, il est traduit automatiquement à l'enregistrement, et elle peut ensuite le corriger.
1. Créer un compte **DeepL API Free** sur deepl.com/pro-api. Une carte est demandée pour vérifier l'identité, mais rien n'est facturé sur l'offre gratuite (500 000 caractères par mois).
2. Dans le compte, ouvrir **API Keys** et copier la clé, qui se termine par `:fx`.
3. L'ajouter dans Vercel sous le nom `DEEPL_API_KEY`, puis redéployer.

Sans cette clé, le site fonctionne : le texte anglais s'affiche simplement aussi en version française.

## 5. L'hébergement : Vercel (gratuit)
1. Créer un compte sur vercel.com **avec le compte GitHub** qui contient ce code.
2. Cliquer sur **Add New > Project** et choisir le dépôt `truecolors`.
3. Dans **Environment Variables**, ajouter (voir le modèle `.env.example`) :

| Nom | Valeur |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://truecolorsbykat.lu` |
| `NEXT_PUBLIC_SUPABASE_URL` | le Project URL de Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | la clé anon |
| `SUPABASE_SERVICE_ROLE_KEY` | la clé service_role |
| `STRIPE_SECRET_KEY` | la clé secrète Stripe |
| `STRIPE_WEBHOOK_SECRET` | le secret `whsec_…` |
| `ADMIN_PASSWORD` | le mot de passe de l'espace Katerina (long !) |
| `SESSION_SECRET` | une longue suite de caractères au hasard (au moins 32) |
| `RESEND_API_KEY` | la clé Resend (facultatif) |
| `DEEPL_API_KEY` | la clé DeepL (facultatif) |
| `EMAIL_FROM` | `True Colors by Kat <reservation@truecolorsbykat.lu>` (aucune boîte nécessaire) |

4. Cliquer sur **Deploy**.
5. Menu **Settings > Domains** : ajouter `truecolorsbykat.lu`, puis recopier chez le registraire les lignes DNS que Vercel indique.

## 6. Premiers réglages par Katerina
Ouvrir **https://truecolorsbykat.lu/admin** et se connecter avec le mot de passe, puis :
1. **Réglages** : adresse, téléphone, n° d'autorisation d'établissement, n° de TVA et taux de TVA (0 en franchise de TVA, 17 sinon).
2. **Prestations** : vérifier les noms, les durées et les prix. Les deux prestations présentes au départ sont des exemples.
3. **Disponibilités** : horaires de la semaine et congés.
4. **Codes promo** : créer les codes voulus.

## Sur iPhone et iPad
En attendant l'application iOS : ouvrir `truecolorsbykat.lu/admin` dans Safari, puis **Partager > Sur l'écran d'accueil**. L'espace Katerina s'ouvre alors comme une application.
