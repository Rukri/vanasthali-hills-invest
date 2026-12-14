# Project architecture

- Keep the public brochure in dependency-light static HTML/CSS/JS for shared hosting; route private data and service actions through Lovable Cloud functions so credentials stay server-side.
- Vercel serves Vite's static dist output; keep public service configuration in build-time environment variables and require domain-authorized Maps keys so external hosting does not depend on Lovable-only key restrictions.