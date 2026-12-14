# Project architecture

- Keep the public brochure in dependency-light static HTML/CSS/JS for shared hosting; route private data and service actions through Lovable Cloud functions so credentials stay server-side.
- Vercel serves Vite's static dist output; keep public service configuration in build-time environment variables and require domain-authorized Maps keys so external hosting does not depend on Lovable-only key restrictions.
- Keep the private enquiry view in the separate static `owner.html` Vite entry; authorize it with `user_roles` and `has_role` RLS, never browser-stored admin flags, and keep WhatsApp follow-up manual.