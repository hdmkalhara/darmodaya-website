# Search visibility

## Audit of the original public site

The English homepage, static assets and existing staff CMS were available. The site used one address for both languages and loaded CMS content from JSON in the browser. It had basic social metadata and a favicon. It had no canonical link, sitemap, or School structured data. The old section URLs redirect to sections on the homepage and carry `noindex`. Project-level and hostname-root robots files returned 404. Public searches for the school name and site URL did not reveal the site during the audit. Google and Bing's own inspection tools are the authoritative checks for their individual indexes.

## Publish the search improvements

1. Merge the SEO pull request. In this repository, open **Settings → Pages**. Under **Build and deployment**, set **Source** to **GitHub Actions**.
2. Open **Actions → School website → Run workflow**, select **main** and run it. Wait for the deploy job to succeed.
3. Open the [English homepage](https://hdmkalhara.github.io/darmodaya-website/), the [Sinhala homepage](https://hdmkalhara.github.io/darmodaya-website/si.html) and the [sitemap](https://hdmkalhara.github.io/darmodaya-website/sitemap.xml). Check both language links and a known published CMS entry.
4. Future CMS commits to `main` trigger a new build. A nightly build refreshes date-sensitive listings shortly after midnight in Sri Lanka. GitHub may delay scheduled runs, particularly during high load. For a time-sensitive correction, run the workflow manually and confirm deployment.

The workflow builds both languages from the existing CMS files. Only the generated English and Sinhala homepages are in the sitemap. Temporary tools, verification files and old redirect paths are excluded. When the site is served under `/darmodaya-website/`, crawlers check `https://hdmkalhara.github.io/robots.txt`, which is controlled by the account's root site. Its 404 response does not block crawling. Submit the sitemap directly. The build emits a root `robots.txt` when a custom domain serves the school site at its root. [Google's robots.txt reference](https://developers.google.com/crawling/docs/robots-txt/robots-txt-spec)

Staff can edit **School → Search description** in each language. Use a short description of the school and the information families can find. Published staff profiles and notices are present in the generated HTML. Hidden, future and expired records are left out of the generated public listings according to the relevant date fields. The GitHub repository, uploaded media and revision history are public. Keep confidential records and photos out of the CMS.

## Verify and monitor in Google Search Console

1. Open [Google Search Console](https://search.google.com/search-console/). Choose **Add property → URL prefix**, enter `https://hdmkalhara.github.io/darmodaya-website/` including the trailing slash, and continue.
2. Under **HTML file**, download the verification file. This repository already contains `google2c0d1aefc02dd454.html`. If Search Console supplies that same file, open its exact public URL and confirm it loads. If Google supplies a different file, upload the original unchanged to the root of the GitHub repository on `main` (or attach it to ChatGPT for help committing it). The build copies genuine verification files as-is. Wait for deployment and check that Search Console's exact file URL opens in a private window.
3. Return to Search Console and click **Verify**. Leave the verification file in place.
4. In **Sitemaps**, submit `sitemap.xml`. In **URL Inspection**, inspect the English homepage and `https://hdmkalhara.github.io/darmodaya-website/si.html`. Use **Test Live URL** to check access and **Request indexing** for each URL when appropriate.
5. Monitor **Pages** for indexing exclusions and **Performance → Search results** for impressions, clicks, and queries. Review **Core Web Vitals** once enough real user measurements exist. Sitemap submission and inspection requests can help Google discover the URLs. Google decides when and whether they are indexed.

[Property setup](https://support.google.com/webmasters/answer/34592) · [HTML file verification](https://support.google.com/webmasters/answer/9008080) · [URL Inspection](https://support.google.com/webmasters/answer/9012289)

## Bing and local discovery

- Add the site in [Bing Webmaster Tools](https://www.bing.com/webmasters/), then import a verified Search Console property or use a verification method Bing offers. Submit `https://hdmkalhara.github.io/darmodaya-website/sitemap.xml` under **Sitemaps** and check each language with **URL Inspection**. If Bing supplies `BingSiteAuth.xml`, place it at the repository root. [Bing sitemap guide](https://www.bing.com/webmasters/help/Sitemaps-3b5cf6ed)
- Add the public site URL to the school's official Facebook page if the school manages one. Ask Siri Sunandaramaya and relevant local community websites to link to the school site from their own relevant pages. Use the current school name and consistent public contact details. The existing Facebook reel remains linked and is not treated as an official profile.
- The temple directory lists **සිරි සුනන්දාරාමය** in Maha Uduwa with the same public phone as the school site. Check the existing Maps listing before making changes. If an authorized representative manages it, ask them to confirm its name, pin and website. Check eligibility before creating a separate school profile and avoid duplicates. [Temple directory](https://malwathumahaviharaya.lk/malwattha-viharasthana-directory/) · [Google Business Profile eligibility](https://support.google.com/business/answer/3038177)

## Move to a custom domain

1. In GitHub **Settings → Pages**, configure the custom domain and complete GitHub's recommended verification, DNS setup and HTTPS checks. Update `site.config.json` with the preferred HTTPS address and trailing slash, such as `https://school.example.org.lk/`. The build will regenerate canonicals, language alternates, social URLs, the sitemap and host-root robots file from it. The site code and Pages CMS configuration use the same content after the move.
2. Check that the old English and Sinhala GitHub Pages URLs redirect to their equivalent URLs on the new domain. Verify the final URL and HTTP status of each from a browser or with `curl -IL`. GitHub controls the legacy hostname. If its redirects do not preserve the paths, investigate GitHub's domain settings before submitting the move. Confirm each new URL is indexable and its canonical points to itself.
3. Verify the new property in Search Console, submit the new sitemap, inspect both URLs, and monitor both properties during the transition. Use Google's Change of Address tool only if the source and destination property types and paths are eligible. Update Bing, Facebook, temple links and printed links. Keep the old verification file if retaining access to the old property.

[GitHub custom domains](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) · [Google site moves](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes)

GitHub Pages and standard GitHub Actions runners for this public repository, the current GitHub address, Pages CMS Free, Search Console and Bing Webmaster Tools cost **US$0** for this setup. A future domain purchase is optional.
