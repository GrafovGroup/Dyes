# DYES.CA launch review

**Approved Canadian coverage update for WHC.**

The [static website](DYES.CA.zip) contains 45 files. The archive root is the website root. It excludes private quotes, tests, developer tools, drafts and the concept gallery.

## Local results

| Area | Result |
| --- | --- |
| Bilingual coverage | Both homepages, seven service pages per language and both Canadian planning pages passed. |
| SEO | All 18 URLs have distinct titles and descriptions, a single H1, canonical URLs, reciprocal en-CA and fr-CA alternates, an English x-default, social metadata and JSON-LD. All listed URLs and section targets resolve within the package. The release includes robots.txt and sitemap.xml. |
| Mobile | Tested all 18 routes on Chromium and WebKit with simulated touch and viewport widths of 320, 360, 390, 412, 430 and 768 CSS pixels. The private preview also passed wider layout checks through 3440 pixels. These are browser simulations. |
| Quotes | All seven services in both languages reached the correct localized review and produced the expected submission in the local test harness. Separate tests covered invalid input, back navigation, editing, language changes, disabled duplicate clicks, HTTP 422, 429 and 500 responses, network failure and retry. |
| Privacy | Uploaded artwork stays on the device. The selected colour and reviewed request details go to Formspree only after Send. The private preview sends a random ID to the local simulator. |
| Delivery | Local fixtures only. No live submission, recipient mailbox test or email notification verification was performed. |

## Delivery

The site's vanilla JavaScript uses the Fetch API with a URL-encoded POST and an Accept header requesting JSON. The reviewed request is the only submission step. DYES.CA is the sender-facing brand. Each request includes the service and language in the subject, customer name, reply email, optional company, canonical source page, request ID and complete localized summary. The subject uses catalogue labels. The request does not include images or hidden drafts from other services.

The static release enables delivery only on the HTTPS DYES.CA hosts. Formspree controls notification rules, recipient address and spam filtering. The endpoint does not reveal those settings. The private preview and the development inbox are isolated. No additional Formspree script or private API key is required in the release.

## After approval

1. Back up the currently deployed WHC files. Preserve the production .htaccess, existing mail records and Google and Bing verification records. The static ZIP excludes the server configuration.
2. Deploy the extracted contents to the existing DYES.CA root. Confirm both /canada/ and /fr/canada/ return 200 with self-canonical and reciprocal language links. Check JavaScript MIME types and all 18 sitemap URLs.
3. Recheck the existing sitemap in both High Intent properties after deployment. Verify published content before submitting it for a refresh. No live form test is authorized.

The local SEARCH-REVIEW.md records the coverage method and priority recommendations.
