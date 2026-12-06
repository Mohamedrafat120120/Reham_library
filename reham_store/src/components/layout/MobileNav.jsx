import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, BookOpen, Heart, ShoppingBag, User } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';
import { useWishlist } from '../../contexts/WishlistContext';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';

export const MobileNav = () => {
  const { totalItems } = useCart();
  const { totalWishlist } = useWishlist();
  const { isAuthenticated } = useAuth();
  const { t } = useLanguage();

  const navItems = [
    { label: t.home, path: '/', icon: Home },
    { label: t.products, path: '/books', icon: BookOpen },
    { label: t.wishlist, path: '/books?filter=wishlist', icon: Heart, badge: totalWishlist },
    { label: t.cart, path: '/cart', icon: ShoppingBag, badge: totalItems },
    {
      label: isAuthenticated ? t.profile : t.login,
      path: isAuthenticated ? '/profile' : '/login',
      icon: User
    }
  ];

  return (
    <nav
      aria-label="شريط التنقل السفلي"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 pt-1 pb-[max(0.35rem,env(safe-area-inset-bottom,0.35rem))] px-1 sm:px-3 shadow-lg"
    >
      <div className="flex items-center justify-around max-w-md mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-1 px-1.5 sm:px-2 rounded-xl transition-all duration-200 relative min-w-[50px] ${
                  isActive && !item.path.includes('#')
                    ? 'text-blue-900 font-bold'
                    : 'text-slate-500 hover:text-slate-900'
                }`
              }
            >
              <div className="relative">
                <Icon className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
                {item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-[#e4007f] text-white text-[9px] sm:text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center border border-white">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] sm:text-[11px] mt-0.5 tracking-tight">
                {item.label}
              </span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};
