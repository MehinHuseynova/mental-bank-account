# Mental Bank Account

An iPhone app that helps you build confidence, one evening at a time.

Every evening you write down your **ESP** for the day:

- **E – Effort:** something you put real effort into
- **S – Success:** something that went well
- **P – Progress:** a step forward, even a small one

Each day counts once and becomes one deposit in your mental bank account. Knowing you'll write it at night, you start noticing your ESP during the day.

Based on the "mental bank account" idea from _The Confident Mind_ by Dr. Nate Zinsser.

## Screenshots

### Onboarding

|                                                The idea                                                 |                                            E · S · P                                            |                                               Evening reminder                                               |
| :-----------------------------------------------------------------------------------------------------: | :---------------------------------------------------------------------------------------------: | :----------------------------------------------------------------------------------------------------------: |
| <img src="docs/screenshots/onboarding-1.png" width="240" alt="Onboarding: Your mind keeps a balance" /> | <img src="docs/screenshots/onboarding-2.png" width="240" alt="Onboarding: Find your E, S, P" /> | <img src="docs/screenshots/onboarding-4.png" width="240" alt="Onboarding: pick the evening reminder time" /> |

### Daily use

|                                                     Today                                                     |                                                Today's deposit                                                 |                                        Deposit made                                         |
| :-----------------------------------------------------------------------------------------------------------: | :------------------------------------------------------------------------------------------------------------: | :-----------------------------------------------------------------------------------------: |
| <img src="docs/screenshots/today.png" width="240" alt="Today screen with the balance and the open deposit" /> | <img src="docs/screenshots/deposit-form.png" width="240" alt="Writing today's Effort, Success and Progress" /> | <img src="docs/screenshots/deposit-made.png" width="240" alt="Deposit made confirmation" /> |

|                                          Today, after the deposit                                          |                                            Deposits                                            |                                           I need a boost                                            |
| :--------------------------------------------------------------------------------------------------------: | :--------------------------------------------------------------------------------------------: | :-------------------------------------------------------------------------------------------------: |
| <img src="docs/screenshots/today-done.png" width="240" alt="Today screen showing today's saved deposit" /> | <img src="docs/screenshots/deposits.png" width="240" alt="Month calendar and past deposits" /> | <img src="docs/screenshots/boost.png" width="240" alt="Random past Effort, Success and Progress" /> |

## Features

- **Today:** your all-time balance and today's deposit (write it, or edit it until midnight).
- **Deposits:** a month calendar with every past deposit shown below it. Past days are read-only, and a missed day stays empty.
- **I need a boost:** three random things from your past deposits, one Effort, one Success, one Progress.
- **Daily reminder:** a local notification at the time you pick (default 21:30). It's skipped once today's deposit is made.
- **Private:** no account, no server, no tracking. Everything stays on the phone.

## Tech

[Expo](https://expo.dev) SDK 58 · Expo Router · React Native · TypeScript · expo-sqlite · expo-notifications

The folder structure and decisions are in [ARCHITECTURE.md](ARCHITECTURE.md). Design exports are in [design/](design/).

## Run it

```bash
npm install
npx expo start
```

Scan the QR code with the Expo Go app on an iPhone, or press `i` for the iOS Simulator.

```bash
npm run lint       # ESLint
npm run typecheck  # TypeScript
npm test           # Jest unit tests
```
