# Recurrly

<img src="assets/images/banner.webp" alt="Recurrly banner" style="border-radius: 16px; margin-bottom: 16px;" />

[![Expo](https://img.shields.io/badge/Expo-58.1.1-000020?style=for-the-badge&logo=expo)](https://expo.dev/)
[![React Native](https://img.shields.io/badge/React_Native-0.88.1-20232A?style=for-the-badge&logo=react)](https://reactnative.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0.3-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Expo Router](https://img.shields.io/badge/Expo_Router-58.0.34-000020?style=for-the-badge&logo=expo)](https://docs.expo.dev/router/introduction/)
[![NativeWind](https://img.shields.io/badge/NativeWind-5.0-38BDF8?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://www.nativewind.dev/)
[![Clerk](https://img.shields.io/badge/Clerk-Authentication-6C47FF?style=for-the-badge&logo=clerk)](https://clerk.com/)
[![PostHog](https://img.shields.io/badge/PostHog-Analytics-F54E00?style=for-the-badge&logo=posthog&logoColor=white)](https://posthog.com/)

Recurrly is a cross-platform subscription tracker built with Expo and React Native. It brings recurring plans together, provides a searchable subscription list, summarizes spending in an insights screen, and includes account and appearance settings.

## Features

- Sign up and sign in with Clerk, including Google sign-in.
- Review sample subscriptions on the home screen, open a dedicated details page, and search the subscription list by name, category, plan, billing frequency, or status.
- Review billing, payment, category, plan, start, renewal, and status information on each subscription details page.
- Create subscriptions from a draggable drawer. New items are added to the home screen list for the current app session.
- View recurring-cost, category, and renewal summaries on the insights screen.
- Choose system, light, or dark appearance.
- Update profile details, generate a DiceBear avatar, configure local preferences, and sign out.
- Track selected product events with PostHog when analytics credentials are configured.
- Use the app on iOS, Android, and web.

> Subscription records currently come from local sample data. Subscriptions created in the app are held in screen state and are not synced to a backend or persisted between launches.

## Requirements

- Node.js and [Bun](https://bun.sh/) (the repository includes `bun.lock`).
- An Expo-compatible device, simulator, or browser.
- A Clerk application and publishable key to use authentication.
- Optional: a PostHog project token for analytics.

## Setup

1. Install dependencies:

   ```bash
   bun install
   ```

2. Create a `.env` file in the project root:

   ```env
   EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_clerk_publishable_key

   # Optional: omit these to run without PostHog analytics.
   POSTHOG_PROJECT_TOKEN=your_posthog_project_token
   POSTHOG_HOST=https://us.i.posthog.com
   ```

   `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` is required at startup. For Google sign-in, configure the Google provider and its native app settings in Clerk and Expo as appropriate for your development environment.

3. Start Expo:

   ```bash
   bunx expo start
   ```

   Use the Expo CLI prompts to open the app on a connected device or simulator. You can also start a specific target:

   ```bash
   bunx expo start --android
   bunx expo start --ios
   bunx expo start --web
   ```

   Native modules and SDK-specific capabilities may require an Expo development build rather than Expo Go.

## Useful commands

```bash
bunx expo lint       # Lint the project
bunx tsc --noEmit    # Typecheck without emitting files
bunx expo-doctor     # Check Expo dependencies and project configuration
```

## Project structure

```text
src/
  app/                 Expo Router routes and layouts
    (auth)/            Sign-in and sign-up screens
    (tabs)/            Home, subscriptions, insights, and settings
    onboarding.tsx     First-run welcome screen
    subscriptions/[id] Subscription details route
  components/          Shared UI, subscription cards, and create drawer
  constants/           Sample data, icons, images, and theme values
  contexts/            Shared UI context, including tab bar visibility
  lib/                 Preferences, avatar, and utility helpers
assets/                Images, icons, and bundled fonts
```

## Theme and splash screen

The app theme uses CSS variables in `src/global.css` and is selected in Settings. The selected preference is restored at startup; native preferences use Expo SecureStore and web preferences use `localStorage`.

The native launch splash is configured in `app.json` with `assets/images/splash-pattern.png`. The same pattern appears on the first-run onboarding screen.

## Analytics

PostHog initialization is optional. Set `POSTHOG_PROJECT_TOKEN` to enable it; `POSTHOG_HOST` is optional and defaults to `https://us.i.posthog.com`. The app identifies signed-in users and captures selected events, such as account sign-in/sign-up, subscription creation, and subscription card expansion.


