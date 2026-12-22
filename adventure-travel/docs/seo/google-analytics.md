# Google Analytics 4

Account: himalayanarcadventure@gmail.com → "Himalayan Arc Adventure" → property "himalayanarcadventure.com" (India time, INR).
The Measurement ID is `GA_ID` in `src/lib/analytics.ts`. It is public, not a secret. Empty means Google Analytics is off.

## How it works
- Nothing loads from Google and no `_ga` cookie is set until the visitor taps **Allow** (`GoogleAnalytics.tsx`). "Cookie choices" in the footer and on /privacy reopens the question. Saying no removes the cookies.
- It runs on www.himalayanarcadventure.com only, so previews and local work never reach the reports. /admin is never reported.
- Addresses are cleaned before sending: only `utm_…` tags are kept from the query (booking ids and reset codes are dropped).
- Because visitors can say no, GA counts fewer visits than Vercel Web Analytics. Use GA for sources, behaviour and sales.

## Settings that must stay this way in GA
- **Data stream → Enhanced measurement: off.** The site sends its own page views (leaving it on counts them twice), and "Outbound clicks" would send full WhatsApp links, which contain visitors' names and phone numbers. Google's terms forbid that.
- **Google signals: off.** /privacy says there are no advertising features.

## Events
| Event | When | Details sent |
|---|---|---|
| `page_view` | every page | address, title, referrer |
| `generate_lead` | a WhatsApp, phone or email link or enquiry form is used | `method` |
| `sign_up` | an account is created with email | `method` |
| `booking_request` | a trek or course booking is saved | trip |
| `begin_checkout` | the Razorpay window opens | trip, amount |
| `purchase` | a payment is confirmed by our server | trip, amount, Razorpay payment id |
| `share` | a page is shared | `method`, page |

Mark `generate_lead`, `booking_request` and `purchase` as key events (Admin → Events) once they first appear.

## Links you post yourself
Add tags so GA can tell your posts apart: `https://www.himalayanarcadventure.com/treks/kuari-pass?utm_source=instagram&utm_medium=social&utm_campaign=winter-reels`.
