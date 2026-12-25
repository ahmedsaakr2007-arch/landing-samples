/* Clinic sample configuration.

   whatsappNumber - the clinic's WhatsApp number, digits only with the country code,
   no "+" and no spaces (e.g. "201234567890"). Leave it empty and the booking form
   offers no WhatsApp draft at all: the sample result stands alone.
   whatsappMessage - the draft the visitor may choose to send. {day} and {slot} are the
   only things put into it. Nothing personal, nothing clinical, nothing else.
   waTerms - one line telling the visitor that the message opens in WhatsApp and the
   conversation there follows WhatsApp's terms, not the clinic's.
   The notice strings below are the disclosure the visitor reads before clicking.
   The page itself never sends, stores or books anything. */
window.CLINIC_CONFIG = {
  whatsappNumber: "", /* أرقام بس، كود الدولة الأول، من غير صفر في الأول، من غير + أو مسافات */
  whatsappMessage: "مرحبًا، عايز أستفسر عن ميعاد يوم {day} الساعة {slot}.",
  resultTitleNoWhatsapp: "تمت التجربة.",
  resultTitleWhatsapp: "الرسالة جاهزة.",
  resultNoWhatsapp: "مفيش حجز اتعمل، ومفيش رسالة اتبعتت، ومفيش حد هيتواصل معاك.",
  resultWhatsapp: "الرسالة جاهزة تحت. العيادة بتستلمها بس لو انت بعتتها من واتساب بتاعك، ومفيش حجز موجود غير لما العيادة تأكد.",
  onlyWhatsapp: "واتساب هو الطريق الوحيد للحجز هنا: مفيش رقم تليفون للاتصال ومفيش بريد إلكتروني، يعني مش ممكن تحجز بمكالمة أو بإيميل.",
  hintNoWhatsapp: "النموذج تجريبي: مفيش حاجة بتتبعت، ومفيش حجز بيتسجل.",
  hintWhatsapp: "لو ظهر زرار واتساب، انت اللي بتبعت الرسالة من تليفونك.",
  noticeNoWhatsapp: "النموذج ده تجريبي: الحقول اللي تحت موجودة عشان تشوف شكل النموذج بس. اكتب بيانات وهمية، مفيش حاجة بتتبعت، ومفيش حجز بيتسجل، ومحدش هيتواصل معاك.",
  noticeWhatsapp: "لو دوست على زرار واتساب، نص الرسالة بيسيب الصفحة وبيتسلم لواتساب في اللحظة دي، والرسالة بتتفتح في واتساب بتاعك وانت اللي بتدوس إرسال. العيادة بتستلمها بس لو انت بعتتها. مفيش حجز موجود غير لما العيادة تأكد، ومفيش رد مضمون.",
  waTerms: "الرسالة بتتفتح في واتساب، والمحادثة هناك خاضعة لشروط واتساب مش لشروط العيادة."
};
