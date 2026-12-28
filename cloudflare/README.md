# Négociation Markdown avec Cloudflare

GitHub Pages sert des fichiers statiques : il ne peut pas répondre différemment selon l'en-tête `Accept`. Ce Worker, placé devant le site, le fait :

| Requête | Réponse |
|---|---|
| `Accept: text/markdown` sur une page | la version Markdown (`/chemin/index.md`), `Content-Type: text/markdown; charset=utf-8`, `Vary: Accept` |
| `Accept: text/html`, navigateur, ou pas d'`Accept` | la page HTML habituelle, avec `Vary: Accept` |
| `Accept` sans HTML ni Markdown (ex. `application/json`) | `406 Not Acceptable` |
| page inexistante + Markdown | `404` avec un corps Markdown |
| fichiers (images, `.md`, `.txt`, JS…) | inchangés |

Les versions Markdown sont générées au build (`scripts/agent-files.js`). Le comportement est couvert par `npm test`.

## Mise en place (une fois)

1. **Créer un compte Cloudflare** (plan gratuit), puis *Add a domain* → `palacerte.com`.
2. **Vérifier les enregistrements DNS importés** avant d'aller plus loin. Il faut retrouver :
   - les 4 enregistrements `A` de `@` vers `185.199.108.153` à `185.199.111.153`, et le `CNAME` `www` vers `ephemeral.github.io`, en mode **Proxied** (nuage orange) ;
   - le `TXT` `_github-pages-challenge-ephemeral` ;
   - les enregistrements du renvoi de courriel Namecheap (`MX` vers `eforward*.registrar-servers.com` et le `TXT` SPF), sinon le renvoi de courriels s'arrête. Ils doivent rester en **DNS only**.
3. **SSL/TLS** → mode **Full (strict)**. Laisser *Always Use HTTPS* désactivé : GitHub Pages redirige déjà vers HTTPS, et la redirection Cloudflare peut gêner le renouvellement du certificat GitHub.
4. **Chez Namecheap** → *Domain* → *Nameservers* → *Custom DNS* : mettre les deux serveurs donnés par Cloudflare. La bascule prend de quelques minutes à quelques heures.
5. **Déployer le Worker** :
   ```bash
   cd cloudflare
   npx wrangler login
   npx wrangler deploy
   ```

## Vérifier

```bash
curl -sS -i -H 'Accept: text/markdown' https://palacerte.com/ | head -20      # 200, text/markdown, Vary: Accept
curl -sS -i -H 'Accept: text/html' https://palacerte.com/ | head -20          # 200, text/html, Vary: … Accept
curl -sS -i -H 'Accept: text/markdown' https://palacerte.com/nexiste-pas | head -20   # 404, text/markdown
curl -sS -i -H 'Accept: application/json' https://palacerte.com/ | head -5    # 406
```

Pour revenir en arrière : supprimer les routes du Worker dans Cloudflare (le site redevient servi tel quel), ou remettre les serveurs DNS de Namecheap.
