# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/c545ba45-4413-4222-8280-06eec2feb79d

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/c545ba45-4413-4222-8280-06eec2feb79d) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

The public brochure is static HTML/CSS/JavaScript in `index.html`. Vite prepares it for deployment; no application server is required to serve the resulting `dist` directory. Enquiry saving calls Lovable Cloud separately; no visitor-facing AI model is used.

### Vercel

Import the connected GitHub repository into Vercel. `vercel.json` selects Vite, `npm run build`, and the `dist` output directory. Deploy the current `main` branch as Production; a successful preview deployment alone does not update the live custom domain.

Set these public build-time variables in Vercel before deploying:

- `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` for the existing Lovable Cloud enquiry function. Use the project's existing public connection values; never add a service-role key.
- `VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_BROWSER_KEY` and `VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_TRACKING_ID` for the map. The browser key must authorize the Vercel and custom-domain hostnames. The Lovable-managed preview key is restricted to Lovable hostnames and is not portable to Vercel.

Vercel's free Hobby plan is restricted to personal or non-commercial use. This commercial property website needs an appropriate hosting plan; see https://vercel.com/legal/terms. Cloud storage and Google Maps have separate service requirements and are not made free by static hosting. WhatsApp follow-up is manual from the owner's personal account; no Business connection or automated sending is required.

The separate static `owner.html` page uses email-link sign-in. Only the approved owner's server-assigned role can read enquiries. The owner must open the link in their email to verify sign-in; external hosting must permit that same-origin redirect. Sale opportunities and festival greetings have separate opt-ins. Enquiry alerts use Lovable's owner notification, which goes to the project owner's Lovable sign-in address rather than a configurable recipient.

After deploying, check the map and send a test enquiry on the actual live domain. The Vercel deployment and live map are not verified by local browser checks.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/tips-tricks/custom-domain#step-by-step-guide)
