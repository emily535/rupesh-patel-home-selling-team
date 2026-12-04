# Rupesh Patel Home Selling Team | Website

Built by Oak & Algorithm. Eleventy static site on Netlify, with Netlify Forms for leads and Decap CMS for the blog.

- Build: `npm run build` → `_site` (Node 22)
- Staging: https://rupesh-patel-home-selling-team.netlify.app (noindex while `site.staging` is true)
- Production domain (not connected yet): https://rupeshpatelhomesellingteam.com
- Blog editor: https://rupesh-patel-home-selling-team.netlify.app/admin/

## Where things live

| What | Where |
| --- | --- |
| Business facts (phone, licenses, menu, service areas) | `src/_data/site.json` |
| Homepage (Dec 2026 redesign from Rupesh's inspo board) | `src/index.njk` + the "HOMEPAGE REDESIGN" block in `src/assets/css/site.css` |
| Every other page | `src/pages/*.njk` (page HTML), schema per page in `src/_data/pageHeads.json` |
| Shared header, footer, base schema | `src/_includes/base.njk` |
| Blog posts | `src/blog/posts/*.md` (written in the editor) |
| Blog post template | `src/_includes/post.njk` (question H1, byline, short answer, related posts, CTA) |
| Lead forms | Netlify Forms. Every POST form must keep `data-netlify="true" netlify-honeypot="bot-field"` |

Note: pages in `src/pages/` were rebuilt from the live site on Dec 4, 2026, after the earlier source copy was lost. The page HTML is wrapped in `{% raw %}` so it renders exactly as written.

## Blog editor (Decap CMS) one-time setup

1. **Link this repo to the Netlify site** so every save rebuilds the site: Netlify, then the `rupesh-patel-home-selling-team` project, then Project configuration, Build & deploy, Continuous deployment, Link repository, GitHub, `emily535/rupesh-patel-home-selling-team`, branch `main`. Build command `npm run build`, publish directory `_site` (already in `netlify.toml`).
2. **Create a GitHub OAuth app**: GitHub, Settings, Developer settings, OAuth Apps, New OAuth App. Homepage URL `https://rupesh-patel-home-selling-team.netlify.app`. Authorization callback URL `https://api.netlify.com/auth/done`. Copy the Client ID and generate a Client Secret.
3. **Add it to Netlify**: the project, Project configuration, Access & security, OAuth, Install provider, GitHub, paste the Client ID and Secret.
4. **Give Rupesh access**: he creates a free GitHub account; add him as a collaborator on this repo (Settings, Collaborators, Add people) with Write access.
5. Rupesh goes to `/admin/`, clicks **Login with GitHub**, then **New Blog Post**.

## How Rupesh writes a post

- Title = the exact question a seller or buyer asks.
- Short answer = 40 to 60 words that answer it directly. It shows in the gold box at the top.
- Body: H2 headings written as questions, each section opening with a one or two sentence answer. Link to at least one service page (Sell, Home Value, a seller situation or an area page).
- Publish → the site rebuilds in about a minute. Check "Draft" to save without publishing.

## Launch checklist

- [ ] Set `"staging": false` in `src/_data/site.json`
- [ ] Remove the X-Robots-Tag block from `netlify.toml`
- [ ] Connect rupeshpatelhomesellingteam.com; redirect SellWithRupesh.com to `/sell/`; update `site_url` in `src/admin/config.yml`
- [ ] GA4 and Search Console in Rupesh's accounts; submit the sitemap
- [ ] Test-submit every form; set form email notifications to Rupesh and Emily
- [ ] eXp state broker approval of site and logo use
- [ ] Add landing page URLs to the Google product cards
