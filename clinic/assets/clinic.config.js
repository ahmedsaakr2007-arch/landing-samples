/* Clinic sample configuration.
   whatsappNumber: digits only, country code first, no + and no spaces (e.g. "201234567890").
   Leave it empty and the booking form offers no WhatsApp draft: the local result stands alone.
   phoneNoteNoWhatsapp: "ده نموذج تجريبي: الرقم مش بيتحفظ ومحدش هيتصل بيك.",
  phoneNoteWhatsapp: "لو دوست على زرار واتساب، بياناتك بتروح للعيادة على واتساب. الصفحة نفسها مش بتخزن حاجة.",
  whatsappMessage: the draft the visitor sends from their own WhatsApp. {name} {phone}
   {service} {day} {slot} {notes} are replaced with what they typed. Nothing is sent by the page. */
window.CLINIC_CONFIG = {
  whatsappNumber: "",
  phoneNoteNoWhatsapp: "ده نموذج تجريبي: الرقم مش بيتحفظ ومحدش هيتصل بيك.",
  phoneNoteWhatsapp: "لو دوست على زرار واتساب، بياناتك بتروح للعيادة على واتساب. الصفحة نفسها مش بتخزن حاجة.",
  whatsappMessage: "مرحبًا، عايز أحجز موعد.\nالاسم: {name}\nالرقم: {phone}\nالتخصص: {service}\nاليوم: {day}\nالميعاد: {slot}\nملاحظات: {notes}"
};
