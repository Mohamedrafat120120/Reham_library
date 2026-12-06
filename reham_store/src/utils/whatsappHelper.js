import { STORE_CONFIG } from '../config/storeConfig';

/**
 * Generate a clean, beautifully formatted Arabic WhatsApp order message
 * @param {Object} orderData 
 * @returns {string} Fully encoded WhatsApp URL
 */
export const generateWhatsAppOrderUrl = ({
  orderId,
  customer,
  items,
  subtotal,
  shippingFee,
  total,
  governorateName
}) => {
  // Format each item line: • كتاب JavaScript × 2 = 400 جنيه
  const itemsListText = items
    .map((item, index) => {
      const itemTotal = item.price * item.quantity;
      return `${index + 1}. *${item.title}* × ${item.quantity} = ${itemTotal} جنيه`;
    })
    .join('\n');

  const notesText = customer.notes ? `\n📝 *ملاحظات:* ${customer.notes}` : '';

  const rawMessage = `السلام عليكم ورحمة الله وبركاته 👋

أود تأكيد طلب جديد من *${STORE_CONFIG.storeName}*:
🔖 *رقم الطلب:* #${orderId}

👤 *بيانات العميل:*
• *الاسم:* ${customer.fullName}
• *رقم الهاتف:* ${customer.phone}
• *رقم الواتساب:* ${customer.whatsapp || customer.phone}
• *المحافظة:* ${governorateName || customer.governorate}
• *المدينة / المركز:* ${customer.city}
• *العنوان بالتفصيل:* ${customer.address}${notesText}

📚 *الكتب والطلبات:*
${itemsListText}

━━━━━━━━━━━━━━━
💰 *المجموع الفرعي:* ${subtotal} جنيه
🚚 *مصاريف الشحن:* ${shippingFee} جنيه
💵 *الإجمالي النهائي:* ${total} جنيه
━━━━━━━━━━━━━━━

💳 *طريقة الدفع المحددة:* InstaPay
(تم نسخ حساب إنستاباي: ${STORE_CONFIG.instaPay.username})

📸 *مرفق لقطة شاشة التحويل لتأكيد الشحن فوراً.*
شكراً لكم وفي انتظار تأكيدكم!`;

  const encodedMessage = encodeURIComponent(rawMessage);
  const cleanNumber = STORE_CONFIG.whatsappNumber.replace(/[^0-9]/g, '');
  
  return `https://wa.me/${cleanNumber}?text=${encodedMessage}`;
};

/**
 * Open WhatsApp URL in a new tab or app
 * @param {string} url 
 */
export const openWhatsApp = (url) => {
  if (typeof window !== 'undefined') {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
};
