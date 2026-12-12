# Soko

## Current Focus
Give merchants a live example of their shop while they write the first description.

## Branch
feat/soko-storefront-experience

## Done
Five full-screen campaigns now respond to the merchant’s description. The prompt stays centered while the photo, example and product change together. The photo strip, arrows and horizontal swipes select a shop. Hovering over the product marker reveals a price, and the marker or shop name opens the sample catalog. The focused editor carries through the selected photo and supports trying an example and restoring the prior draft.

The homepage opens with the description box centered and ready for desktop typing. Interactive shop covers frame it on wide screens and sit below it on phones. Clicking the box or Studio opens the larger editor. Short screens give the heading and form enough space to remain legible.

Typing a recognized product brings one of five shop examples forward. Drag or use the arrows to browse. Each cover opens a product spread with sample prices and an editable description. The Studio button and prompt open a centered editor. Escape and outside clicks preserve the draft. Visitors can still type immediately on desktop and press Enter.

The homepage opens with an editable prompt, desktop focus and example descriptions. Visitors can restore their draft after trying an example. The first studio step offers a shortcut past the questionnaire.

Storefront layout, catalog and checkout now respond to the width of the preview. Removed the decorative notch that obscured the delivery notice.

Rebuilt the homepage with a full-height lookbook, custom wordmark, Instrument Serif and DM Sans. Five shop examples open an editable brief. The lookbook has timed transitions, pause, arrows, touch gestures and reduced-motion support. Guided setup pairs the brief with campaign photography. A narrower editor sidebar leaves more room for the live store.

Local DM Sans and Playfair Display now cover the interface and editorial headings. The animated phrase moves as a unit. Store themes resolve their saved font families locally. Narrow layouts keep amounts together and both code studios accept briefs from direct visits.

The walkthrough plays once as it enters view. Four fashion photographs fan out, the featured image becomes the checkout thumbnail, and the order appears as a message. Visitors can pause, replay or take over at any point. Reduced motion keeps manual controls.

Replaced overlapping feature panels and the fictional balance with a Naya Studio walkthrough. The example shares its catalog with the guided studio. Customers can select a garment, calculate a district fee, choose payment and preview a WhatsApp message without placing an order.

The homepage now exposes the brief, examples, light and dark themes and usable navigation. Merchants can browse templates at their own pace. The guided studio supports optional questions, style selection, a phone preview and an orders tab. City and payment defaults now respect the brief.

## Next Steps
Verify generation with a configured provider. Replace sample inventory, prices and contact details with verified merchant data before launch. Test publishing and payment confirmation.

## Blockers
No model provider key is configured locally. The guided studio uses sample content. Live orders, publishing and payment processing remain unverified.

## Last Verified
2026-12-13. Rebuilt the production app and reran the shop discovery checks and four guided catalog cases against the proposed changes. All passed. Lint across the changed TypeScript files found no errors and 32 warnings, covering image elements and unused variables. Desktop and mobile captures are in docs/screenshots.

2026-12-12. The production build, changed-file lint, shop asset checks and four sample catalog tests passed. Browser checks covered the opening and expanded editor at 320 × 568, 390 × 844 and 1440 × 900, plus tablet and wide laptop layouts. Tested both themes, matching as you type, the hover price, product preview, swipe, example undo, outside click, Escape and reduced motion. Keyboard submission reached Studio with the typed description. Live provider generation remains unverified.

2026-12-12. Measured the form at the viewport midpoint on 1440 × 900, 1366 × 720, 1024 × 768, 768 × 1024 and 390 × 844 layouts. On 320 × 568 it sits 17 pixels lower. Checked both themes, dragging, shop previews, opening the editor, closing it by clicking outside or pressing Escape, draft retention and direct keyboard submission to Studio with reduced motion. The production build, changed component lint, shop checks and four guided examples passed.

2026-12-12. Production build, changed-file lint, discovery checks and four guided catalog cases passed. Browser checks covered 320 to 1440 pixel layouts, dark and light themes, dragging, hover, focused prompt, outside clicks, Escape, photo changes, draft restoration and reduced motion. Submitting from the centered field reached a Dakar store preview with Wave using the local sample generator. No publishing or payments.

2026-12-12. Checked 320, 390 and 1440 pixel layouts, keyboard submission, whitespace rejection, example undo and skipping questions through to fashion and skincare previews with local sample generation. Production build and four catalog tests passed. Changed-file lint reported five existing React studio warnings and zero errors. Provider generation remains unverified.

2026-12-12. Rechecked desktop and embedded phone previews after fixing the compressed shop header. Added a dress to the cart and verified the 49,500 FCFA checkout total inside the phone without submitting. TypeScript and production build passed. The responsive changes passed lint with 14 warnings and zero errors.

2026-12-12. Production build, TypeScript, changed-file lint and four guided sample tests passed. Browser checks covered the cover in both themes, 320 and 390 pixel layouts, desktop screens up to 1440 pixels, pause and previous photo, mobile navigation, brief selection, fashion and skincare setup, and desktop and phone previews. No publishing or transactions.

2026-12-12. Production build, TypeScript, font and contrast assertions and four guided catalog tests passed. Changed files had 17 lint warnings and no errors. Browser checks covered 320, 390 and 1440 pixel layouts, both code studio entry forms, the guided fashion storefront and a 49,500 FCFA checkout preview. No order was submitted.

2026-12-12. Production build, TypeScript and component lint passed. Reviewed the desktop sequence frame by frame, checked mobile pause and replay at 390px and completed the manual path with reduced motion at 320px. The local capture is in .repro/soko-walkthrough.mp4.

2026-12-12. The walkthrough passed production build, TypeScript, component lint and four catalog checks. Browser checks covered 320, 390, 1296 and 1816 pixel widths and both themes. Changing the delivery district on a 48,000 FCFA order changed the total from 49,500 to 50,000 FCFA. No payment or message was sent.

## Previous checks
2026-12-12. Production build, TypeScript and four guided regression cases passed. Changed-file lint reported 18 image warnings and no errors. Browser checks included desktop and mobile, 320px layouts, both homepage themes, gallery selection, skincare setup and a complete fashion preview with Dakar and Wave retained.
