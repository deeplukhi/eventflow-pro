# EventFlow Pro

EventFlow Pro is an event discovery and ticket booking website. Users can browse events, search and filter them, create an account, book tickets, and view their bookings. Admin users can add, edit, and remove events and view all bookings.

## Features

- Event browsing and search
- Event categories and filtering
- User sign up and sign in
- Ticket booking and availability checks
- Personal booking history
- Admin event and booking management

## Built With

- React
- TypeScript
- TanStack Start and TanStack Router
- Tailwind CSS
- Supabase

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env` file and add your Supabase values:

   ```env
   VITE_SUPABASE_URL=your-supabase-url
   VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
   ```

3. Apply the SQL migrations in the `supabase/migrations` folder to your Supabase project.

4. Start the project:

   ```bash
   npm run dev
   ```

## Available Commands

- `npm run dev` - Start the development server
- `npm run build` - Create a production build
- `npm run preview` - Preview the production build
- `npm run lint` - Check the code with ESLint
