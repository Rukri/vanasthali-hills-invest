# Project architecture

- Keep the brochure and enquiries in static HTML/CSS/JS; enquiries open a personal WhatsApp draft only, with no email, sign-in or stored copy.
- Vercel serves Vite's static dist output; keep public service configuration in build-time environment variables and require domain-authorized Maps keys so external hosting does not depend on Lovable-only key restrictions.
- Keep WhatsApp draft construction in `public/enquiry-whatsapp.js` so validation and independent consent choices can be tested without sending messages.