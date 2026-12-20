import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import CartItem from '../components/CartItem';
import CartSummary from '../components/CartSummary';

export default function CartPage() {
  const {
    cart,
    cartCount,
    cartSummary,
    updateCartQuantity,
    updateCartVariant,
    removeFromCart,
    applyPromoCode,
  } = useStore();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleRemove = (key, name) => {
    removeFromCart(key);
    showToast({
      title: 'Removed from Bag',
      description: name,
      variant: 'info',
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="pb-6 border-b border-line flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl text-ink">Shopping Bag</h1>
          <p className="text-sm text-ink-secondary mt-1 tabular-nums">
            {cartCount === 0
              ? 'Your bag is currently empty.'
              : `${cartCount} garment${cartCount === 1 ? '' : 's'} reserved in your bag.`}
          </p>
        </div>
        <Link
          to="/shop"
          className="inline-flex items-center gap-1.5 text-xs uppercase tracking-editorial font-medium text-ink hover:text-accent underline underline-editorial"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          Continue Shopping
        </Link>
      </div>

      {cart.length === 0 ? (
        <div className="mt-10 border border-line bg-surface p-12 sm:p-16 text-center max-w-2xl mx-auto">
          <div className="w-12 h-12 mx-auto border border-line bg-subtle flex items-center justify-center text-ink-secondary">
            <ShoppingBag className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
          </div>
          <h2 className="mt-5 font-display text-2xl text-ink">Your shopping bag is empty</h2>
          <p className="mt-2 text-sm text-ink-secondary">
            Explore our latest shirts, heavyweight tees, tailored trousers, and outerwear to
            start building your order.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              to="/shop"
              className="px-7 py-3.5 bg-ink text-canvas text-xs uppercase tracking-editorial font-medium hover:bg-ink/88 transition-colors"
            >
              Explore Collection
            </Link>
            <Link
              to="/account/orders"
              className="px-6 py-3.5 border border-line-strong text-xs uppercase tracking-editorial font-medium text-ink hover:bg-subtle transition-colors"
            >
              View Past Orders
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-8">
            <div className="border-t border-line">
              {cart.map((item) => (
                <CartItem
                  key={item.key}
                  item={item}
                  onUpdateQuantity={updateCartQuantity}
                  onUpdateVariant={updateCartVariant}
                  onRemove={handleRemove}
                />
              ))}
            </div>
          </div>

          <div className="lg:col-span-4">
            <CartSummary
              summary={cartSummary}
              onApplyPromo={applyPromoCode}
              onCheckout={() => navigate('/checkout')}
              checkoutLabel="Proceed to Address"
            />
          </div>
        </div>
      )}
    </div>
  );
}
