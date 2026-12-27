# DYES.CA launch review

**Release candidate prepared. The public domain has not been changed.**

The [static website](DYES.CA.zip) contains 42 files. The archive root is the website root. It excludes private quotes, tests, developer tools, drafts and the concept gallery.

## Local results

| Area | Result |
| --- | --- |
| Bilingual coverage | Both homepages and seven service pages per language passed. |
| SEO | All 16 URLs have distinct titles and descriptions, a single H1, canonical URLs, reciprocal en-CA and fr-CA alternates, an English x-default, social metadata and JSON-LD. All listed URLs and section targets resolve within the package. The release includes robots.txt and sitemap.xml. |
| Mobile | Tested all 16 routes on Chromium and WebKit with simulated touch and viewport widths of 320, 360, 390, 412, 430 and 768 CSS pixels. The private preview also passed wider layout checks through 3440 pixels. These are browser simulations. |
| Quotes | All seven services in both languages reached the correct localized review and produced the expected submission in the local test harness. Separate tests covered invalid input, back navigation, editing, language changes, disabled duplicate clicks, HTTP 422, 429 and 500 responses, network failure and retry. |
| Privacy | Uploaded artwork stays on the device. The selected colour and reviewed request details go to Formspree only after Send. The private preview sends a random ID to the local simulator. |
| Delivery | Local fixtures only. No live submission, recipient mailbox test or email notification verification was performed. |

## Delivery

The site's vanilla JavaScript uses the Fetch API with a URL-encoded POST and an Accept header requesting JSON. The reviewed request is the only submission step. DYES.CA is the sender-facing brand. Each request includes the service and language in the subject, customer name, reply email, optional company, canonical source page, request ID and complete localized summary. The subject uses catalogue labels. The request does not include images or hidden drafts from other services.

The static release enables delivery only on the HTTPS DYES.CA hosts. Formspree controls notification rules, recipient address and spam filtering. The endpoint does not reveal those settings. The private preview and the development inbox are isolated. No additional Formspree script or private API key is required in the release.

## At an approved launch

1. Keep a copy of the existing redirect configuration for rollback. The apex and www currently redirect to the HighIntent listing. Replace those redirects only after launch approval.
2. Serve the extracted archive at the root of https://dyes.ca/ over HTTPS. Preserve directory index files, trailing slashes, and all French routes. Redirect the www host and HTTP traffic to the matching canonical HTTPS path. Serve JavaScript modules with a JavaScript MIME type. If the host enforces a Content Security Policy, allow HTTPS requests to https://formspree.io in connect-src and form-action. Keep the preview server separate.
3. Confirm the production response serves the actual HTML, without a noindex header or meta tag. Check both homepages, sitemap.xml, robots.txt and one service URL in each language. Submit the sitemap to the verified search property after launch.
4. Confirm the intended Formspree notification destination and any domain restrictions. A real delivery check would require separate permission. No test email is scheduled.

The checks cover the release files, not search rankings, live indexing, hosted performance or business fulfilment.
