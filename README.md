# PartsLoop

**Keep surplus repair parts in circulation.**

PartsLoop is a responsive React + Supabase application for repair shops, community workshops and maker spaces to list usable spare parts, discover compatible inventory, and coordinate no-payment reservations and collection.

## Features

- Browse and search parts by name, category, location and condition.
- List spare parts with condition, compatibility notes, quantity and collection location.
- Request parts and view compatibility confidence labels with explanations and uncertainty.
- Create no-payment reservations with database-side stock validation.
- Manage reservations through a complete collection workflow.
- Track inventory changes and reservation transitions through an activity and audit log.
- Support authenticated users with separate requester and part-owner permissions.
- Responsive interface with keyboard-accessible controls, Lucide icons and reduced-motion support.

## Quick Start

Requirements: Node.js 18.18+ and npm.

1. Install dependencies:

   ```bash
   npm install
   ```

2. Configure Supabase using the instructions below.
3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open the local URL printed by Vite.

PartsLoop uses Supabase for authentication and persistent application data. A working Supabase configuration is required.

## Supabase Setup

1. Create a Supabase project.
2. Navigate to **Project Settings → API**.
3. Copy your Project URL and public `anon` / publishable key.
4. Copy `.env.example` to `.env` and configure:

   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_KEY
   ```

5. Open Supabase **SQL Editor** and run the database setup script at `supabase/schema.sql`.
6. Start the application:

   ```bash
   npm install
   npm run dev
   ```

7. Create an account through the application's sign-up page and sign in.

Supabase email confirmation settings may require users to confirm their email before signing in.

### Supabase Data and Security

PartsLoop uses the following database tables:

- `profiles`: Stores user display names and organization information.
- `parts`: Stores spare-part listings, quantities, conditions and ownership.
- `reservations`: Stores reservation requests, quantities and workflow statuses.
- `inventory_events`: Stores inventory changes and reservation-related audit events.

Database security includes Row Level Security (RLS) policies to restrict access according to authenticated users and their permissions.

Reservation creation and status changes use PostgreSQL functions to perform database operations and maintain inventory consistency.

**Security note:** The browser key is intended to be public and protected by RLS. Never expose a Supabase service-role key, database password or other secret through a `VITE_` environment variable. Do not disable RLS in production.

## Core Workflows

### 1. List Surplus Parts

Part owners can select **Add a Part** and provide:

- Part name and category.
- Condition.
- Available quantity.
- Compatibility information.
- Description.
- Collection location.

This allows other users to discover and request suitable spare parts.

### 2. Find and Request Parts

Users can browse and filter available listings.

Opening a part displays its details, compatibility information and availability. Users can submit a reservation request by specifying the requested quantity and an optional note.

Compatibility matching is heuristic-based. It helps users identify potentially suitable parts but does not guarantee physical or technical compatibility.

### 3. Manage Reservations

PartsLoop supports the following reservation statuses:

| Status | Description |
|---|---|
| `pending` | A customer has submitted a reservation request. |
| `approved` | The part owner has approved the request. |
| `rejected` | The part owner has rejected the request. |
| `ready_for_collection` | The owner has prepared the part for collection. |
| `collected` | The owner has confirmed the handover. |
| `completed` | The requester has confirmed receipt. |
| `cancelled` | The reservation has been cancelled. |

The reservation workflow is:

**Request → Approval → Ready for Collection → Handover → Receipt Confirmation**

The part owner can approve or reject requests, prepare approved parts for collection and confirm the handover.

The requester can cancel an eligible reservation or confirm receipt after the owner confirms the handover.

### 4. Inventory Management

Inventory is updated when the owner confirms the handover by marking the reservation as `collected`.

- Creating a request does not immediately decrease the stored inventory quantity.
- Approving a request does not immediately decrease the stored inventory quantity.
- Marking a reservation as ready for collection does not change inventory.
- Confirming the handover decreases the part quantity by the reserved amount.
- Completing the reservation does not deduct inventory again.

Inventory changes are recorded in `inventory_events` to provide a history of stock movements.

### 5. Activity and Audit History

PartsLoop records relevant inventory and reservation events to help users understand changes made within the application.

The activity history can be used to review stock movements and reservation-related actions.

## Testing

Run the test suite:

```bash
npm test
```

Vitest is used for application-level tests, including compatibility scoring, reservation quantity validation and inventory availability calculations.

Database permissions, reservation transactions and inventory updates should also be tested against a separate Supabase development project before production deployment.

## Project Structure

```text
src/
  components/       Reusable UI components, modals and layout
  data/             Application data and fixtures, if used
  lib/              Supabase client, API and application logic
  pages/            Catalogue, reservations, activity and authentication
  test/             Vitest setup and unit tests
  App.jsx           Main application shell and navigation
  main.jsx          React entry point
  styles.css        Global styles, responsive layout and animations

supabase/
  schema.sql        Database tables, RLS policies, indexes and RPC functions

.env.example        Supabase environment variable template
```

## Limitations and Responsible Use

- Compatibility matching is approximate. A high confidence score does not guarantee physical fit, electrical safety or suitability.
- Users should verify dimensions, ratings, connector types and model numbers before collection.
- No payments, shipping, escrow, identity verification or dispute resolution are included.
- Collection and receipt confirmation are self-reported. PartsLoop does not independently verify that a handover occurred.
- The application does not verify ownership, authenticity, condition or regulatory compliance of listed parts.
- Avoid listing hazardous, recalled, counterfeit or legally restricted items.
- Do not publish private phone numbers, home addresses, access codes or other personal information. Use an appropriate public or workshop collection location.
- Audit events provide an application-level activity history, not a tamper-proof compliance ledger. Database administrators can still modify database records.

## Technologies Used

- React
- Vite
- JavaScript
- Supabase
- PostgreSQL
- Supabase Authentication
- Row Level Security (RLS)
- CSS
- Lucide React
- Vitest

## GitHub

To publish the project to GitHub:

```bash
git init
git add .
git commit -m "Build PartsLoop surplus parts exchange pilot"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/partsloop.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username.

## License

MIT License. See `LICENSE` for details.