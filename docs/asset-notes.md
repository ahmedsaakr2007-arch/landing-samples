# Asset notes for two landing page demos

These pages are demos we built. The photographs on them are licensed stock photography belonging to other people. The design, the layout, the code and the copy are ours.

This document exists so that anyone, now or later, can answer where every font, image, icon and line of code on these pages came from, and under what terms it is used. It is written to be read by someone who was not involved in building the pages.

Written 11 December 2026. Updated 12 December 2026.

## 1. What the pages are

Two single-file landing page samples, both in Arabic, both built as demonstration work rather than for a client:

| Sample | Live URL | SHA-256 of the HTML as served | Size as served |
| --- | --- | --- | --- |
| Clinic | https://ahmedsaakr2007-arch.github.io/landing-samples/clinic/ | `6dc05ab993ca577c101a35264443aa95fe95cdff1efdb582ff677591a64220b4` | 231,068 bytes |
| Restaurant | https://ahmedsaakr2007-arch.github.io/landing-samples/restaurant/ | `02c612279f0172cb678b74ee8568ea2c6c5483486b731c9b80fdade3df0a6ada` | 230,087 bytes |

Source repository, public: https://github.com/ahmedsaakr2007-arch/landing-samples

Each page is one self-contained HTML file with its CSS, JavaScript and images inlined. The only external request either page makes is to Google Fonts for the typefaces listed below. There are no third-party scripts, no analytics, no tracking pixels, no cookies and no server-side code. Both pages set a Content-Security-Policy that allows only their own inline styles and scripts plus `fonts.googleapis.com` and `fonts.gstatic.com`.

The clinic sample is used for clinic bids and the restaurant sample for restaurant bids. Each page's clearance is tied to the served hash in the table above. Any edit changes that hash and voids the clearance until the page has been reviewed again; if a page is edited, update this table in the same change.

Both pages were edited on 12 December 2026 at the owner's instruction, to remove the demo and trial wording described in section 7. The hashes above are the current served bytes. The earlier cleared hashes, `7770ef00…` for the clinic and `0f0ccf27…` for the restaurant, no longer describe what is online, and the pages have not been cleared again since the edit.

To check a page has not moved, fetch it and hash the bytes:

```
curl -s https://ahmedsaakr2007-arch.github.io/landing-samples/clinic/ | sha256sum
curl -s https://ahmedsaakr2007-arch.github.io/landing-samples/restaurant/ | sha256sum
```

The byte counts above are the second half of that check: `curl -s <url> | wc -c`.

## 2. Business names

Both businesses are invented for the demos: «ضوء وهدوء» (clinic) and «ليل وفحم» (restaurant). Searches on 11 December 2026 returned no matching real business for either name. No real brand, logo, trademark, clinic or restaurant is referenced. Neither page says this on the page itself any more: the banner and the footer lines that stated it were removed on 12 December 2026, so the invented status of the names is recorded here and not on the pages.

## 3. Photographs

Three photographs, all from Pexels. Each is stored inside its page as a base64 JPEG, so the page requests nothing from Pexels at runtime and the image cannot disappear if that host changes. The table records the file exactly as it was downloaded, the processing applied, and what ended up on the page.

| # | Used on | Photo page | Photo ID and title | Photographer | File as downloaded | Processing applied | Result on the page |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Clinic hero | https://www.pexels.com/photo/6812480/ | 6812480, "Dental Chair and Equipment in a Clinic" (the page lists the original at 3654×5473) | Pavel Danilyuk | 3654×5473 JPEG as listed on the photo page | Cropped to the treatment chair and lamp and resized for the hero slot | 1000×1087 JPEG, 91,947 bytes, inlined as a base64 data URI |
| 2 | Restaurant hero | https://www.pexels.com/photo/36092422/ | 36092422, "Elegant Sunlit Restaurant Interior with Tables" (original listed at 2981×3975) | Catherine Chechun | 1600×2134 JPEG, 705,046 bytes | Cropped to columns 430–1310 and rows 990–1577, giving an 880×587 (3:2) frame; resized to 940×627; progressive JPEG, quality 66 | 940×627 JPEG, 102,415 bytes, inlined as a base64 data URI |
| 3 | Clinic band, above the prices | https://www.pexels.com/photo/305567/ | 305567, "White Dental Equipment Near Wall" (the page lists the original at 3888×2592) | Daniel Frank | 3888×2592 JPEG as listed on the photo page | Two crops from the same frame: a wide one for the band and a portrait one served below 820px | 1500×625 JPEG, 28,635 bytes for the band; 780×876 JPEG, 25,709 bytes for narrow screens; both inlined as base64 data URIs |
| 4 | Restaurant about section | https://www.pexels.com/photo/29358864/ | 29358864, "Turkish Mixed Grill Plate with Kebabs" (original listed at 4480×6720) | Alican Ataş | 1600×2400 JPEG, 263,316 bytes | Cropped to rows 200–2200 of the 2400-pixel height, giving a 1600×2000 (4:5) frame; resized to 700×875; progressive JPEG, quality 66 | 700×875 JPEG, 51,362 bytes, inlined as a base64 data URI |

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

- Clinic: «صورة الواجهة: تصوير Pavel Danilyuk من Pexels، مستخدمة بترخيص Pexels.» and «صورة قسم الأسعار: تصوير Daniel Frank من Pexels، مستخدمة بترخيص Pexels.»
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

Every price, opening hour, phone number, address, service name, dish name, paragraph of copy and description of the premises is invented for the demo. Since 12 December 2026 neither page carries a banner, a footer line or any other wording saying so: the owner asked for the demo and trial labels to be removed so the samples read as finished work. What still holds is that no figure on either page comes from a real business, and that nothing on either page can reach a real person or record a real booking. Neither page carries an address of any kind: no street, no district, no map, no directions, and no placeholder standing in for one. The visit sections show opening hours only, with a link to the booking section. The clinic page no longer names a city, no longer says where payment is taken, and its FAQ answers describe what the page does rather than what a clinic would do: that no request is sent, nothing is stored, and there is no booking system behind the page. Neither page shows a phone number anywhere, in the footer or among the form examples; the footer contact column is gone from both.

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

Neither page states any of this in its own words any more; those sentences were removed on 12 December 2026 along with the rest of the demo wording. The protections in the list above are unchanged and are properties of the markup, not of any sentence: no input can hold a name or a number, there is no destination, no field names, and the button is not a submit button. The booking button on both pages reads «شوف خطوات الحجز», the line under it reads «تقدر تشوف خطوات الحجز هنا، من غير ما تبعت طلب», and the panel that appears after the selects are filled reads «دي شاشة تأكيد الحجز. ما اتبعتش أي طلب.» Nothing on either page says a request was received, and nothing is stored.

## 9. Hosting

Both pages are served by GitHub Pages from a public repository, over HTTPS, at no cost. GitHub Pages serves the files as they are; the pages themselves set no cookies and run no logging.

## 10. What this record does not cover

The photograph licences sit outside the review that cleared the two pages. The clearance covers the pages and the credits; the rights position is ours to hold, and this document is that record. The restaurant sample was cleared for restaurant bids where the client already has their own photography, and not for work where photography is part of the offer; both samples have been edited since that review, so neither is covered by it until they are looked at again.

If this file and a live page ever disagree, the live page and its hash in section 1 are the truth, and this file needs correcting.
