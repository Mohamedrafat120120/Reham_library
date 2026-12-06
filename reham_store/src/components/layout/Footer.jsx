import React from 'react';
import { Link } from 'react-router-dom';
import {
  MessageCircle,
  Phone,
  MapPin,
  Clock,
  Mail,
  ShieldCheck,
  Truck,
  Copy,
  Check,
  Heart,
  Send
} from 'lucide-react';
import { STORE_CONFIG } from '../../config/storeConfig';
import { useToast } from '../../contexts/ToastContext';

export const Footer = () => {
  const { addToast } = useToast();
  const [copied, setCopied] = React.useState(false);

  const handleCopyInstaPay = () => {
    navigator.clipboard.writeText(STORE_CONFIG.instaPay.username);
    setCopied(true);
    addToast('تم نسخ حساب InstaPay بنجاح', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <footer className="bg-[#0e0321] text-purple-200/90 pt-12 sm:pt-16 pb-24 lg:pb-12 border-t border-[#2d126b]/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 sm:gap-10 pb-10 sm:pb-12 border-b border-[#2d126b]/50">
          
          {/* Col 1: Brand & Bio (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" className="inline-block bg-white p-3 rounded-2xl shadow-md hover:shadow-lg transition-shadow">
              <img
                src="/logo.jpg"
                alt={STORE_CONFIG.storeName}
                className="h-13 sm:h-14 w-auto object-contain"
              />
            </Link>

            <p className="text-sm text-purple-200/70 leading-relaxed">
              {STORE_CONFIG.description}
            </p>

            <div className="pt-2">
              <div className="text-xs font-bold text-purple-300 uppercase tracking-wider mb-3">
                تابعنا على منصات التواصل
              </div>
              <div className="flex items-center gap-2.5">
                {/* Facebook SVG */}
                <a
                  href={STORE_CONFIG.socialLinks.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="فيسبوك"
                  className="w-9 h-9 rounded-xl bg-[#1d0847] hover:bg-[#3d1887] text-purple-200 hover:text-white flex items-center justify-center transition-colors"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                </a>

                {/* Instagram SVG */}
                <a
                  href={STORE_CONFIG.socialLinks.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="إنستغرام"
                  className="w-9 h-9 rounded-xl bg-[#1d0847] hover:bg-[#e4007f] text-purple-200 hover:text-white flex items-center justify-center transition-colors"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                  </svg>
                </a>

                {/* WhatsApp SVG */}
                <a
                  href={`https://wa.me/${STORE_CONFIG.whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="واتساب"
                  className="w-9 h-9 rounded-xl bg-[#1d0847] hover:bg-emerald-600 text-purple-200 hover:text-white flex items-center justify-center transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                </a>

                {/* Telegram SVG */}
                <a
                  href={STORE_CONFIG.socialLinks.telegram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="تليجرام"
                  className="w-9 h-9 rounded-xl bg-[#1d0847] hover:bg-sky-500 text-purple-200 hover:text-white flex items-center justify-center transition-colors"
                >
                  <Send className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>

          {/* Col 2: Quick Links (2 cols) */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-white font-bold text-base border-r-2 border-[#e4007f] pr-3">
              روابط سريعة
            </h4>
            <ul className="space-y-2.5 text-sm text-purple-200/70">
              <li>
                <Link to="/" className="hover:text-[#ff5cae] transition-colors">
                  الرئيسية
                </Link>
              </li>
              <li>
                <Link to="/categories" className="hover:text-[#ff5cae] transition-colors">
                  أقسام وتصنيفات المتجر
                </Link>
              </li>
              <li>
                <Link to="/books" className="hover:text-[#ff5cae] transition-colors">
                  تصفح جميع المنتجات
                </Link>
              </li>
              <li>
                <Link to="/books?filter=offers" className="hover:text-[#ff5cae] transition-colors">
                  العروض والخصومات
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#ff5cae] transition-colors">
                  من نحن
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#ff5cae] transition-colors">
                  تواصل معنا
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-[#ff5cae] transition-colors">
                  سلة المشتريات
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Categories (3 cols) */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-white font-bold text-base border-r-2 border-[#e4007f] pr-3">
              أقسام المتجر
            </h4>
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2 text-sm text-purple-200/70">
              <li>
                <Link to="/books?category=pens_writing" className="hover:text-[#ff5cae] transition-colors">
                  أقلام وأدوات الكتابة
                </Link>
              </li>
              <li>
                <Link to="/books?category=notebooks_paper" className="hover:text-[#ff5cae] transition-colors">
                  كشاكيل وكراسات وأوراق
                </Link>
              </li>
              <li>
                <Link to="/books?category=school_supplies" className="hover:text-[#ff5cae] transition-colors">
                  أدوات ومستلزمات مدرسية
                </Link>
              </li>
              <li>
                <Link to="/books?category=bags_cases" className="hover:text-[#ff5cae] transition-colors">
                  شنط ومقالم مدرسية
                </Link>
              </li>
              <li>
                <Link to="/books?category=art_coloring" className="hover:text-[#ff5cae] transition-colors">
                  أدوات الفنون والتلوين
                </Link>
              </li>
              <li>
                <Link to="/books?category=office_supplies" className="hover:text-[#ff5cae] transition-colors">
                  أدوات ومستلزمات مكتبية
                </Link>
              </li>
              <li>
                <Link to="/books?category=printing_services" className="hover:text-[#ff5cae] transition-colors">
                  خدمات الطباعة والتصوير
                </Link>
              </li>
              <li>
                <Link to="/books?category=party_supplies" className="hover:text-[#ff5cae] transition-colors">
                  مستلزمات الحفلات وأعياد الميلاد
                </Link>
              </li>
              <li>
                <Link to="/books?category=ramadan_seasonal" className="hover:text-[#ff5cae] transition-colors">
                  زينة وفوانيس رمضان والمواسم
                </Link>
              </li>
              <li>
                <Link to="/books?category=books_educational" className="hover:text-[#ff5cae] transition-colors">
                  الكتب والمناهج التعليمية
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Payment & Contact Info (3 cols) */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-white font-bold text-base border-r-2 border-[#e4007f] pr-3">
              الدفع والطلب السريع
            </h4>

            {/* InstaPay Footer Card */}
            <div className="p-3.5 rounded-xl bg-[#18063d] border border-[#3e168f] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-purple-300 font-bold">الدفع عبر InstaPay:</span>
                <span className="bg-[#2d126b] text-purple-200 text-[10px] px-1.5 py-0.5 rounded border border-[#4a1c9e]">
                  فوري
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono font-bold text-white select-all break-all sm:break-normal truncate" dir="ltr">
                  {STORE_CONFIG.instaPay.username}
                </span>
                <button
                  type="button"
                  onClick={handleCopyInstaPay}
                  className="p-1.5 rounded-lg bg-[#2d126b] hover:bg-[#e4007f] text-white transition-colors"
                  title="نسخ معرف إنستاباي"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Contact details */}
            <div className="space-y-2.5 text-xs text-purple-200/70 pt-1">
              <div className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <a
                  href={`https://wa.me/${STORE_CONFIG.whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-emerald-300 font-semibold"
                >
                  واتساب الطلبات: <span dir="ltr">{STORE_CONFIG.displayWhatsappNumber}</span>
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#ff5cae] shrink-0" />
                <span>{STORE_CONFIG.workingHours}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#ff5cae] shrink-0" />
                <span>{STORE_CONFIG.address}</span>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Bar: Copyright & Guarantees */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p className="text-center sm:text-right">
            جميع الحقوق محفوظة © {new Date().getFullYear()} <strong className="text-slate-300">{STORE_CONFIG.storeName}</strong>.
          </p>

          <div className="flex items-center gap-4 text-slate-400">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              كتب أصلية 100%
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Truck className="w-4 h-4 text-blue-400" />
              شحن لجميع المحافظات
            </span>
          </div>
        </div>

      </div>
    </footer>
  );
};
