import React, { useState } from 'react';
import {
  MessageCircle,
  Phone,
  Mail,
  MapPin,
  Clock,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Send,
  ShieldCheck
} from 'lucide-react';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { InstaPayBox } from '../components/common/InstaPayBox';
import { STORE_CONFIG } from '../config/storeConfig';
import { useToast } from '../contexts/ToastContext';

export const ContactPage = () => {
  const { addToast } = useToast();
  const [openFaq, setOpenFaq] = useState(0);

  const [contactForm, setContactForm] = useState({
    name: '',
    phone: '',
    message: ''
  });

  const faqs = [
    {
      q: 'كيف يتم الدفع في مكتبة ريهام؟',
      a: 'يتم الدفع حصرياً عبر تطبيق InstaPay المعتمد في مصر دون أي رسوم إضافية، مما يضمن أماناً وسرعة فائقة في معالجة طلبك.'
    },
    {
      q: 'كيف أؤكد طلبي بعد التحويل عبر إنستاباي؟',
      a: 'ببساطة التقط صورة (لقطة شاشة) لإشعار التحويل الناجح، ثم أرسلها عبر محادثة الواتساب التي تفتح تلقائياً عند الضغط على "تأكيد الطلب عبر WhatsApp".'
    },
    {
      q: 'كم تستغرق مدة توصيل الكتب للمحافظات؟',
      a: 'يستغرق الشحن لمحافظات القاهرة والجيزة والإسكندرية والدلتا من يومين إلى 3 أيام عمل، ولباقي محافظات الصعيد والقناة من 3 إلى 5 أيام عمل.'
    },
    {
      q: 'هل جميع الكتب المعروضة أصلية وجديدة؟',
      a: 'نعم 100%، جميع كتبنا طبعات أصلية وجديدة معتمدة من دور النشر الرسمية وبتغليف محكم يحميها أثناء النقل.'
    },
    {
      q: 'هل يمكنني طلب كتاب غير موجود في الموقع؟',
      a: 'نعم بكل سرور! تواصل معنا مباشرة عبر الواتساب واذكر اسم الكتاب أو المؤلف وسيقوم فريقنا بتوفيره لك في أقرب وقت.'
    }
  ];

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.message) {
      addToast('يرجى كتابة اسمك ورسالتك', 'error');
      return;
    }
    const message = `مرحباً ${STORE_CONFIG.storeName}،\nاسمي: ${contactForm.name}\nرقم هاتفي: ${contactForm.phone || 'غير محدد'}\nالرسالة:\n${contactForm.message}`;
    const url = `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
    setContactForm({ name: '', phone: '', message: '' });
  };

  return (
    <div className="min-h-screen bg-slate-50 py-6 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-12">
        
        {/* Breadcrumbs */}
        <Breadcrumbs items={[{ label: 'تواصل معنا' }]} />

        {/* Header */}
        <div className="text-center max-w-2xl mx-auto space-y-2 sm:space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-bold">
            <MessageCircle className="w-3.5 h-3.5" />
            <span>نحن هنا لمساعدتك</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black text-slate-900 leading-tight">
            تواصل مع فريق {STORE_CONFIG.storeName}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            يسعدنا الإجابة عن كافة استفساراتكم واقتراحاتكم وترشيحات الكتب طوال أيام الأسبوع.
          </p>
        </div>

        {/* 2-Column Grid: Contact Cards + Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          
          {/* Left: Contact Info + InstaPay Box (5 cols) */}
          <div className="lg:col-span-5 space-y-5 sm:space-y-6">
            
            {/* Quick WhatsApp Banner */}
            <a
              href={`https://wa.me/${STORE_CONFIG.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-4 sm:p-5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20 transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                  <MessageCircle className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-sm sm:text-base">محادثة واتساب مباشرة</h3>
                  <p className="text-[11px] sm:text-xs text-emerald-100">رد فوري ومتابعة للطلبات</p>
                </div>
              </div>
              <span className="text-xs font-bold bg-white/20 px-3 py-1.5 rounded-xl group-hover:bg-white/30 transition-colors shrink-0">
                فتح الآن
              </span>
            </a>

            {/* Details Cards */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-6 shadow-xs space-y-4 text-xs sm:text-sm">
              <div className="flex items-center gap-3 text-slate-700">
                <Phone className="w-5 h-5 text-blue-800 shrink-0" />
                <div>
                  <div className="text-slate-400 text-xs font-bold">الهاتف والدعم:</div>
                  <div className="font-bold font-mono text-slate-900" dir="ltr">{STORE_CONFIG.supportPhone}</div>
                </div>
              </div>

              <div className="flex items-center gap-3 text-slate-700 pt-3 border-t border-slate-100">
                <Clock className="w-5 h-5 text-amber-600 shrink-0" />
                <div>
                  <div className="text-slate-400 text-xs font-bold">ساعات العمل:</div>
                  <div className="font-semibold text-slate-800">{STORE_CONFIG.workingHours}</div>
                </div>
              </div>

              <div className="flex items-center gap-3 text-slate-700 pt-3 border-t border-slate-100">
                <MapPin className="w-5 h-5 text-rose-600 shrink-0" />
                <div>
                  <div className="text-slate-400 text-xs font-bold">التوصيل والتوزيع:</div>
                  <div className="font-semibold text-slate-800">{STORE_CONFIG.address}</div>
                </div>
              </div>
            </div>

            {/* InstaPay Info */}
            <InstaPayBox compact={false} />

          </div>

          {/* Right: Message Form & FAQs (7 cols) */}
          <div className="lg:col-span-7 space-y-6 sm:space-y-8">
            
            {/* Direct Message Form */}
            <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 p-4 sm:p-8 shadow-xs space-y-4">
              <h3 className="font-bold text-base sm:text-lg text-slate-900">
                أرسل لنا رسالة أو استفساراً
              </h3>

              <form onSubmit={handleSendMessage} className="space-y-3.5 sm:space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1" htmlFor="name">
                      الاسم
                    </label>
                    <input
                      type="text"
                      id="name"
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                      placeholder="اسمك الكريم"
                      className="w-full p-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-blue-900 bg-slate-50/50"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1" htmlFor="contactPhone">
                      رقم الهاتف / الواتساب
                    </label>
                    <input
                      type="tel"
                      id="contactPhone"
                      value={contactForm.phone}
                      onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                      placeholder="01XXXXXXXXX"
                      dir="ltr"
                      className="w-full p-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-blue-900 bg-slate-50/50 text-right"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1" htmlFor="message">
                    نص الرسالة أو استفسار الكتاب
                  </label>
                  <textarea
                    id="message"
                    rows="3"
                    value={contactForm.message}
                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                    placeholder="اكتب استفسارك بالتفصيل..."
                    className="w-full p-2.5 sm:p-3 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-blue-900 bg-slate-50/50 resize-none"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue-900 hover:bg-blue-800 text-white font-bold text-xs sm:text-sm shadow-md transition-all active:scale-95"
                >
                  <Send className="w-4 h-4" />
                  <span>إرسال عبر الواتساب</span>
                </button>
              </form>
            </div>

            {/* FAQs Accordion */}
            <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 p-4 sm:p-8 shadow-xs space-y-4">
              <h3 className="font-bold text-base sm:text-lg text-slate-900 flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-amber-500 shrink-0" />
                <span>الأسئلة الشائعة والأكثر تكراراً</span>
              </h3>

              <div className="space-y-2.5 sm:space-y-3 pt-1 sm:pt-2">
                {faqs.map((faq, index) => {
                  const isOpen = openFaq === index;
                  return (
                    <div
                      key={index}
                      className="rounded-2xl border border-slate-100 overflow-hidden transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : index)}
                        className="w-full p-3.5 sm:p-4 flex items-center justify-between gap-2 text-right font-bold text-xs sm:text-sm text-slate-900 hover:bg-slate-50 transition-colors"
                      >
                        <span>{faq.q}</span>
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4 text-blue-900 shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                        )}
                      </button>

                      {isOpen && (
                        <div className="p-3.5 sm:p-4 pt-0 text-xs sm:text-sm text-slate-600 leading-relaxed bg-slate-50/50 border-t border-slate-100 animate-fade-in">
                          {faq.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
