/* Clinic sample configuration.

   whatsappNumber - the clinic's WhatsApp number, digits only with the country code,
   no "+" and no spaces (e.g. "201234567890"). Leave it empty and the booking form
   offers no WhatsApp draft at all: the sample result stands alone.
   whatsappMessage - the draft the visitor may choose to send. {day} and {slot} are the
   only things put into it. Nothing personal, nothing clinical, nothing else.
   The three notice strings below are the disclosure the visitor reads before clicking.
   The page itself never sends, stores or books anything. */
window.CLINIC_CONFIG = {
  whatsappNumber: "",
  whatsappMessage: "مرحبًا، عايز أستفسر عن ميعاد يوم {day} الساعة {slot}.",
  resultTitleNoWhatsapp: "تمت التجربة.",
  resultTitleWhatsapp: "الرسالة جاهزة.",
  resultNoWhatsapp: "مفيش حجز اتعمل، ومفيش رسالة اتبعتت، ومفيش حد هيتواصل معاك.",
  resultWhatsapp: "الرسالة جاهزة تحت. العيادة بتستلمها بس لو انت بعتتها من واتساب بتاعك، ومفيش حجز موجود غير لما العيادة تأكد.",
  noticeNoWhatsapp: "النموذج ده تجريبي: املا بيانات تجريبية لو حابب تجرب. مفيش حاجة بتتبعت، ومفيش حجز بيتسجل، ومحدش هيتواصل معاك.",
  noticeWhatsapp: "لو دوست على زرار واتساب، الرسالة بتتفتح في واتساب بتاعك وانت اللي بتبعتاها. العيادة بتستلمها بس لو انت دوست إرسال هناك. مفيش حجز موجود غير لما العيادة تأكد، ومفيش رد مضمون.",
  phoneNoteNoWhatsapp: "ده نموذج تجريبي: الرقم مش بيتحفظ ومحدش هيتصل بيك.",
  phoneNoteWhatsapp: "لو بعتت الرسالة على واتساب، العيادة بتشوف رقمك من واتساب. الصفحة نفسها مش بتخزن حاجة."
};
