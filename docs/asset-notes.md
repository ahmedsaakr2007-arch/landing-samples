# Asset notes for two landing page demos

These pages are demos we built. The photographs on them are licensed stock photography belonging to other people. The design, the layout, the code and the copy are ours.

This document exists so that anyone, now or later, can answer where every font, image, icon and line of code on these pages came from, and under what terms it is used. It is written to be read by someone who was not involved in building the pages.

Written 11 December 2026.

## 1. What the pages are

Two single-file landing page samples, both in Arabic, both built as demonstration work rather than for a client:

| Sample | Live URL | SHA-256 of the HTML as served | Size as served |
| --- | --- | --- | --- |
| Clinic | https://ahmedsaakr2007-arch.github.io/landing-samples/clinic/ | `7770ef003978e15de40ecffa9be44d9181599df862d00588d880350c1ebe9f36` | 173,740 bytes |
| Restaurant | https://ahmedsaakr2007-arch.github.io/landing-samples/restaurant/ | `0f0ccf27f96f6d0755927740adc60b731aa58859d71a5467a88ac2f5329bc8d7` | 233,259 bytes |

Source repository, public: https://github.com/ahmedsaakr2007-arch/landing-samples

Each page is one self-contained HTML file with its CSS, JavaScript and images inlined. The only external request either page makes is to Google Fonts for the typefaces listed below. There are no third-party scripts, no analytics, no tracking pixels, no cookies and no server-side code. Both pages set a Content-Security-Policy that allows only their own inline styles and scripts plus `fonts.googleapis.com` and `fonts.gstatic.com`.

The clinic sample is used for clinic bids and the restaurant sample for restaurant bids. Each page's clearance is tied to the served hash in the table above. Any edit changes that hash and voids the clearance until the page has been reviewed again; if a page is edited, update this table in the same change.

To check a page has not moved, fetch it and hash the bytes:

```
curl -s https://ahmedsaakr2007-arch.github.io/landing-samples/clinic/ | sha256sum
curl -s https://ahmedsaakr2007-arch.github.io/landing-samples/restaurant/ | sha256sum
```

The byte counts above are the second half of that check: `curl -s <url> | wc -c`.

## 2. Business names

Both businesses are invented for the demos: «ضوء وهدوء» (clinic) and «ليل وفحم» (restaurant). Searches on 11 December 2026 returned no matching real business for either name. No real brand, logo, trademark, clinic or restaurant is referenced. Both pages say so in a banner across the top and again in the footer.

## 3. Photographs

Three photographs, all from Pexels. Each is stored inside its page as a base64 JPEG, so the page requests nothing from Pexels at runtime and the image cannot disappear if that host changes. The table records the file exactly as it was downloaded, the processing applied, and what ended up on the page.

| # | Used on | Photo page | Photo ID and title | Photographer | File as downloaded | Processing applied | Result on the page |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Clinic hero | https://www.pexels.com/photo/34823913/ | 34823913, "Modern Reception Area in Office Interior Design" (the page lists the original at 4000×2856) | Rana Matloob Hussain | 1600×1142 JPEG, 191,501 bytes (the 1600-pixel-wide rendition Pexels serves for download) | Cropped to rows 40–1107 of the 1142-pixel height, giving a 1600×1067 (3:2) frame; resized to 1200×800; saved as progressive JPEG, quality 78 | 1200×800 JPEG, 105,616 bytes, inlined as a base64 data URI |
| 2 | Restaurant hero | https://www.pexels.com/photo/36092422/ | 36092422, "Elegant Sunlit Restaurant Interior with Tables" (original listed at 2981×3975) | Catherine Chechun | 1600×2134 JPEG, 705,046 bytes | Cropped to columns 430–1310 and rows 990–1577, giving an 880×587 (3:2) frame; resized to 940×627; progressive JPEG, quality 66 | 940×627 JPEG, 102,415 bytes, inlined as a base64 data URI |
| 3 | Restaurant about section | https://www.pexels.com/photo/29358864/ | 29358864, "Turkish Mixed Grill Plate with Kebabs" (original listed at 4480×6720) | Alican Ataş | 1600×2400 JPEG, 263,316 bytes | Cropped to rows 200–2200 of the 2400-pixel height, giving a 1600×2000 (4:5) frame; resized to 700×875; progressive JPEG, quality 66 | 700×875 JPEG, 51,362 bytes, inlined as a base64 data URI |

The restaurant hero crop was chosen to keep a window, a street, passing vehicles and a small painted exit sign on the wall mural out of the frame.

None of the three images contains a person's face, a legible sign or a brand mark.

### Licence

The Pexels License, https://www.pexels.com/license/, read on 11 December 2026:

> "All photos and videos on Pexels are free to use."
>
> "Attribution is not required. Giving credit to the photographer or Pexels is not necessary but always appreciated."
>
> "You can modify the photos and videos from Pexels. Be creative and edit them as you like."

The same licence forbids selling unaltered copies of a photo, redistributing it as stock, implying that people or brands shown endorse a product, and using it in a trade mark, design mark, trade name or business name. None of that applies to these pages.

### Credits printed on the pages

Both pages carry the photographer credits in their footers, each linked to its photo page:

- Clinic: «صورة الواجهة: تصوير Rana Matloob Hussain من Pexels، مستخدمة بترخيص Pexels.»
- Restaurant: «صورة الواجهة: تصوير Catherine Chechun من Pexels، مستخدمة بترخيص Pexels.» and «صورة الطبق: تصوير Alican Ataş من Pexels، مستخدمة بترخيص Pexels.»

Attribution is not required by the licence. The credits are there because they are accurate and because the work is better for them. They stay on the pages.

### How the photographs are described

The photographs are licensed stock photography from Pexels. They are never described as our own artwork, our own photography or original imagery, in a bid or anywhere else. What is ours is the design, the layout, the code and the copy. This matters when a sample is shown to a prospective client: the imagery is licensed, and a client's own photography replaces it in real work.

### History

An earlier version of these pages used images produced by an image-generation service whose output terms could not be documented. Those images were removed rather than argued for. No image on either page now comes from that route. The restaurant hero was replaced twice: once for a brighter, more readable image, and once more to remove a window, a street and vehicles from the frame.

## 4. Fonts

All three families are used under the SIL Open Font License 1.1, which permits commercial use, modification and embedding in a web page. The pages load them from Google Fonts' CSS endpoint and the files are served from `fonts.gstatic.com`.

| Family | Used on | Licence | Licence text | Font page |
| --- | --- | --- | --- | --- |
| IBM Plex Sans Arabic | Clinic page, body and headings | SIL OFL 1.1 | https://github.com/IBM/plex/blob/master/LICENSE.txt | https://fonts.google.com/specimen/IBM+Plex+Sans+Arabic |
| Amiri | Restaurant page, headings | SIL OFL 1.1 | https://github.com/google/fonts/blob/main/ofl/amiri/OFL.txt | https://fonts.google.com/specimen/Amiri |
| Cairo | Restaurant page, body | SIL OFL 1.1 | https://github.com/googlefonts/cairo/blob/master/OFL.txt | https://fonts.google.com/specimen/Cairo |

OFL 1.1 official text, for reference: https://openfontlicense.org/open-font-license-official-text/

The OFL requires that the fonts are not sold on their own and that reserved font names are not reused for modified versions. Neither page modifies the font files.

## 5. Icons, logo marks and favicon

Every icon (clock, phone, pin, check, arrow, flame, tooth) is an inline SVG drawn for these demos. The two logo marks are a simple geometric leaf and a flame, also inline SVG. Each page's favicon is an inline SVG data URI in the same shape. Nothing is copied from an icon set, a brand or a stock library.

## 6. Code

The HTML, CSS and JavaScript on both pages were written for these demos. No framework, CSS library, icon font or JavaScript library is loaded. There is no third-party script, no analytics, no cookie, no form endpoint and no server-side code.

## 7. Invented figures and content

Every price, opening hour, phone number, address, service name, dish name, paragraph of copy and description of the premises is invented for the demo. Both pages carry a visible banner stating that the page is a design sample, that the business name and all the data on it are fictional, and that it is not a real business. The footer repeats it.

There are no testimonials, no star ratings, no awards, no client names, no "as seen in" claims, and no photograph presented as the business's own premises.

## 8. The booking forms

Both forms are demonstrations and neither page has a field that could hold a real person's name or number.

- The two contact fields have been removed. The name and the mobile number are static text inside styled boxes, each with the line «نص ثابت — مش حقل إدخال.» underneath.
- Neither page contains a text, telephone or email input, or a textarea. The controls that remain are selects (service or party size, day, time) and, on the clinic page, two period radio buttons.
- Neither form has an `action` or a `method`, so there is no destination to submit to.
- No control has a `name` attribute, so even a browser-initiated submission would send no field values.
- The button is `type="button"`, not a submit button, so pressing Enter cannot submit the form.
- Every remaining control carries `autocomplete="off"`. No `autocomplete="name"` or `autocomplete="tel"` exists on either page.
- With JavaScript on, clicking the button validates the selects and shows a preview panel on the page. Nothing is transmitted anywhere.
- With JavaScript off, clicking the button and pressing Enter do nothing: the page does not navigate, the URL does not change, and no value appears in the URL. This was tested in a browser with JavaScript disabled.

The clinic page states in its booking section and in its FAQ: «ده نموذج تجريبي، مش بيبعت أي بيانات ومفيش موعد بيتحجز فعلاً.» The restaurant page states directly under its reservation button: «حجز تجريبي: مش بيتعمل حجز حقيقي ولا بيانات بتتبعت.»

## 9. Hosting

Both pages are served by GitHub Pages from a public repository, over HTTPS, at no cost. GitHub Pages serves the files as they are; the pages themselves set no cookies and run no logging.

## 10. What this record does not cover

The photograph licences sit outside the review that cleared the two pages. The clearance covers the pages and the credits; the rights position is ours to hold, and this document is that record. The restaurant sample is cleared for restaurant bids where the client already has their own photography, and not for work where photography is part of the offer.

If this file and a live page ever disagree, the live page and its hash in section 1 are the truth, and this file needs correcting.
