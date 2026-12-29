# DYES.CA

Private preview in Canadian English and French. Double-click **Open Preview.command** on this Mac or run `node server.mjs`. Visit [English](http://127.0.0.1:9127/), [Français](http://127.0.0.1:9127/fr/), [Colour Studio](http://127.0.0.1:9127/#studio) or [request a quote](http://127.0.0.1:9127/#quote). No package install is required to serve the site. Use Node 22 or newer.

## Canadian destination preview

[English](http://127.0.0.1:9127/canada/) and [French](http://127.0.0.1:9127/fr/canada/) share the city list in public/destinations.mjs. Project examples and regional planning content are in canada.mjs. Run node tools/canada-check.cjs with the preview running to exercise the regional journey. The local, untracked SEARCH-REVIEW.md records the evidence and commercial questions.

## Editing

- Run `node build.mjs` after editing the page template in build.mjs or labels in public/data.mjs. The generated public/index.html and public/fr/index.html contain the main content and metadata.
- public/site.mjs manages the interactive controls, language changes, quote drafts and review. public/paint.mjs handles garment colour and extracts a palette locally from artwork. public/site.css contains the responsive styling.
- public/media/brand-5.svg is the selected wordmark. The builder derives public/media/studio-icon.svg from its first letter. Local WebP assets are in public/media. The garment service photograph is stack.webp, the four garment cutouts are item0–3.webp and the six secondary services use offer0–5.webp. Font licences are alongside the fonts.
- Local screenshots and the design comparison are kept in the ignored review directory. They can be regenerated with the tools below.

## Release

Run `node tools/package.mjs` to build the static release and `node tools/release-check.cjs` to test the packaged pages locally with Playwright. The release check intercepts every request and uses a blocked network proxy. It supplies the unpacked files and simulated success and error responses. The release and review are in [release](release/READINESS.md).

The shared quote review uses vanilla JavaScript AJAX through public/delivery.mjs. On the production HTTPS origins, the final confirmation submits to the configured Formspree endpoint with a human-readable summary, customer reply email and service-specific subject. The endpoint is public form configuration. No credentials or third-party runtime are bundled. Use the generated ZIP for hosting. server.mjs is for private testing only.

## Quote modes

The default preview endpoint processes only a random request ID. Contact details, artwork and notes stay in the browser. A buyer can download the completed brief as text. Reloading discards the in-memory form. There is no analytics script or external asset request.

For isolated local inbox testing with synthetic details, use `PORT=49127 node server.mjs --intake`. This separate loopback server validates and stores submitted requests in private/quotes, one JSON file per request ID. Keep that directory outside every public web root. Neither local mode sends email or calls Formspree. Both modes are private and unindexed.

## Checks

Use the local Node runtime with Playwright, system Chrome and the default preview running. Create the screenshot folder with `mkdir -p review` before running browser checks. Run `node tools/check.cjs` for the English and French journeys, service requests, validation, failure recovery and isolated inbox. The test uses a disposable synthetic quote on port 49127 and deletes its own test record. Run `node tools/final-check.cjs` for keyboard, comparison, reflow and full-page captures. Use tools/view.cjs and tools/inspect.cjs for additional viewport captures.

## Before launch

Confirm the business can supply each service, its sampling process and how requests will be fulfilled. Confirm the owner, Formspree notification rules and retention settings. Keep testing local unless the owner explicitly authorizes a real submission. Product inquiries are quote-based. Commerce and referral links would require confirmed products, terms and destinations. Review the final domain, index settings, access controls and hosting with the owner and obtain explicit launch approval. Track qualified requests per 100 eligible visits by language, screen size and direct versus studio entry without recording artwork or personal form values.

## Bilingual services and brand review

After generating the comparison gallery, [compare the five layouts](http://127.0.0.1:9127/concepts/) or open review/concepts.html. Each layout links to English and French previews and an SVG master. The selected identity and default layout are 05 Studio Poster in both languages. Alternatives use the local look query parameter, which follows service links and language changes. The comparison gallery is outside public and available only in preview mode. The SVGs contain outlined lettering with a single cap height for DYES.CA. The lettering uses Archivo Black, Barlow Condensed, Bodoni Moda, Space Grotesk and Shrikhand respectively. The visual comparison is also available in review/layouts.png.

Run `node build.mjs` after content changes. content.mjs defines localized slugs, FAQ, planning copy and related pages. service.mjs renders HTML and structured data. public/plans.mjs supplies field definitions, translated output, and calculations shared by the service tools, editable quotes and intake. public/design.css controls the additional service and brand layouts. The seven services have their own English and French routes in public/sitemap.xml. The private server adds noindex to the HTTP headers and HTML at runtime. The generated public documents have canonical links, language alternates and social metadata. Keep the preview server private. A production configuration still requires approval, a monitored intake and separate indexing checks.

Validated catalogue choices and quantities are kept in the current tab's session storage. Free text, contact values and files are excluded. The selected project colour can carry over, while image data and extracted palettes stay in memory. The group, garment, fabric and botanical planners distinguish units requested from derived totals.

Run `node tools/services.cjs` with the preview running for route, responsive, language, error recovery and quote checks. Run `node tools/inbox.cjs` for 14 isolated synthetic submissions on port 49128, which remove their own test files. Run `node tools/concepts.cjs` to capture the five layouts at desktop and phone dimensions and `node tools/showcase.mjs` to rebuild the gallery.
