import { useState, useEffect, useCallback, useRef } from 'react';
import {
  ShoppingCart,
  ChevronLeft,
  Plus,
  Minus,
  Trash2,
  CheckCircle,
  Trophy,
  X,
  Star,
  Home,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { menuItems, categories, generateGrammarQuestions } from './data/menu';
import type { CartItem, GrammarQuestion, MenuItem } from './data/menu';
import './App.css';

type Screen = 'welcome' | 'menu' | 'cart' | 'confirmation' | 'grammar' | 'success';

/* ─────────────── utility ─────────────── */
const formatPrice = (n: number) => `$${n.toFixed(2)}`;

/* ════════════════════════════════════════ */
/*              APP COMPONENT               */
/* ════════════════════════════════════════ */
function App() {
  const [screen, setScreen] = useState<Screen>('welcome');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [grammarQuestions, setGrammarQuestions] = useState<GrammarQuestion[]>([]);
  const [direction, setDirection] = useState<'left' | 'right'>('right');
  const [toast, setToast] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetQty, setSheetQty] = useState(1);

  /* navigation helpers */
  const go = useCallback(
    (s: Screen, dir: 'left' | 'right' = 'right') => {
      setDirection(dir);
      setScreen(s);
    },
    []
  );

  const showToastMsg = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 1800);
  }, []);

  const addToCart = useCallback(
    (item: MenuItem, qty: number) => {
      setCart((prev) => {
        const existing = prev.find((c) => c.id === item.id);
        if (existing) {
          return prev.map((c) =>
            c.id === item.id ? { ...c, quantity: c.quantity + qty } : c
          );
        }
        return [...prev, { ...item, quantity: qty }];
      });
      showToastMsg(`Added ${qty} × ${item.name}`);
    },
    [showToastMsg]
  );

  const removeFromCart = useCallback((id: string) => {
    setCart((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const updateCartQty = useCallback((id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.id === id ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0)
    );
  }, []);

  const cartTotal = cart.reduce((sum, c) => sum + c.price * c.quantity, 0);
  const cartCount = cart.reduce((sum, c) => sum + c.quantity, 0);

  const filteredItems =
    selectedCategory === 'all'
      ? menuItems
      : menuItems.filter((m) => m.category === selectedCategory);

  /* open bottom sheet */
  const openSheet = (item: MenuItem) => {
    setSelectedItem(item);
    setSheetQty(1);
    setSheetOpen(true);
  };

  /* start grammar exercise */
  const startGrammar = useCallback(() => {
    const questions = generateGrammarQuestions(cart);
    // Shuffle options within each question
    questions.forEach((q) => {
      q.options = [...q.options].sort(() => Math.random() - 0.5);
    });
    setGrammarQuestions(questions);
    go('grammar', 'right');
  }, [cart, go]);

  /* ═════════════ screens ═════════════ */
  const renderScreen = () => {
    switch (screen) {
      case 'welcome':
        return (
          <WelcomeScreen
            onStart={() => go('menu', 'right')}
          />
        );
      case 'menu':
        return (
          <MenuScreen
            items={filteredItems}
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            onAddItem={openSheet}
            cartCount={cartCount}
            cartTotal={cartTotal}
            onGoCart={() => go('cart', 'right')}
            onBack={() => go('welcome', 'left')}
          />
        );
      case 'cart':
        return (
          <CartScreen
            cart={cart}
            onUpdateQty={updateCartQty}
            onRemove={removeFromCart}
            total={cartTotal}
            onOrder={() => go('confirmation', 'right')}
            onBack={() => go('menu', 'left')}
            onClear={() => setCart([])}
          />
        );
      case 'confirmation':
        return (
          <ConfirmationScreen
            onNext={startGrammar}
            onBack={() => go('cart', 'left')}
          />
        );
      case 'grammar':
        return (
          <GrammarScreen
            questions={grammarQuestions}
            setQuestions={setGrammarQuestions}
            onComplete={() => go('success', 'right')}
            onBack={() => go('confirmation', 'left')}
          />
        );
      case 'success':
        return (
          <SuccessScreen
            onNewOrder={() => {
              setCart([]);
              setGrammarQuestions([]);
              go('welcome', 'left');
            }}
            onBackToMenu={() => {
              setCart([]);
              setGrammarQuestions([]);
              go('menu', 'left');
            }}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="app-container">
      <main className={`screen-wrapper direction-${direction}`}>{renderScreen()}</main>

      {/* Toast */}
      {toast && (
        <div className="toast-notification">
          <CheckCircle size={20} strokeWidth={2.5} />
          <span>{toast}</span>
        </div>
      )}

      {/* Bottom Sheet for item customization */}
      <BottomSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        item={selectedItem}
        quantity={sheetQty}
        onQtyChange={setSheetQty}
        onAdd={() => {
          if (selectedItem) {
            addToCart(selectedItem, sheetQty);
            setSheetOpen(false);
          }
        }}
      />
    </div>
  );
}

/* ════════════════════════════════════════ */
/*           WELCOME SCREEN                 */
/* ════════════════════════════════════════ */
function WelcomeScreen({ onStart }: { onStart: () => void }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 50);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className={`screen welcome-screen ${mounted ? 'mounted' : ''}`}>
      <div className="welcome-content">
        <div className="welcome-mascot-wrapper">
          <img
            src="/images/mascot.png"
            alt="Happy Meal Mascot"
            className="welcome-mascot"
          />
          <div className="mascot-glow" />
        </div>

        <div className="welcome-text">
          <h1 className="welcome-title">
            <span className="title-line">Order &amp; Learn!</span>
          </h1>
          <p className="welcome-subtitle">
            Order your favourite McDonald&apos;s meal, then practice your English grammar!
          </p>
        </div>

        <div className="welcome-features">
          <div className="feature-badge">
            <ShoppingCart size={18} />
            <span>Order Food</span>
          </div>
          <div className="feature-badge">
            <Sparkles size={18} />
            <span>Learn Grammar</span>
          </div>
          <div className="feature-badge">
            <Star size={18} />
            <span>Earn Stars</span>
          </div>
        </div>

        <button className="btn-primary start-btn" onClick={onStart}>
          Start Ordering
        </button>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════ */
/*            MENU SCREEN                   */
/* ════════════════════════════════════════ */
function MenuScreen({
  items,
  categories: cats,
  selectedCategory,
  onSelectCategory,
  onAddItem,
  cartCount,
  cartTotal,
  onGoCart,
  onBack,
}: {
  items: MenuItem[];
  categories: typeof categories;
  selectedCategory: string;
  onSelectCategory: (c: string) => void;
  onAddItem: (item: MenuItem) => void;
  cartCount: number;
  cartTotal: number;
  onGoCart: () => void;
  onBack: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 50);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className={`screen menu-screen ${mounted ? 'mounted' : ''}`}>
      {/* Header */}
      <header className="menu-header">
        <button className="icon-btn" onClick={onBack} aria-label="Back">
          <Home size={24} strokeWidth={2.5} />
        </button>
        <h2 className="header-title">Menu</h2>
        <div className="cart-badge">
          <ShoppingCart size={22} strokeWidth={2} />
          {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
        </div>
      </header>

      {/* Category Pills */}
      <div className="category-pills-wrapper">
        <div className="category-pills">
          {cats.map((cat) => (
            <button
              key={cat.id}
              className={`category-pill ${selectedCategory === cat.id ? 'active' : ''}`}
              onClick={() => onSelectCategory(cat.id)}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Food Grid */}
      <div className="menu-grid-wrapper">
        <div className="menu-grid">
          {items.map((item) => (
            <div
              key={item.id}
              className="food-card"
              onClick={() => onAddItem(item)}
            >
              <div className="food-card-image-wrapper">
                <img
                  src={item.image}
                  alt={item.name}
                  className="food-card-image"
                  loading="lazy"
                />
                <div className="food-card-overlay">
                  <Plus size={32} strokeWidth={3} className="add-icon" />
                </div>
              </div>
              <div className="food-card-info">
                <span className="food-card-name">{item.name}</span>
                <span className="food-card-price">{formatPrice(item.price)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Sticky Basket Bar */}
      {cartCount > 0 && (
        <div className="sticky-basket-bar">
          <div className="basket-info">
            <span className="basket-count">{cartCount} items</span>
            <span className="basket-total">{formatPrice(cartTotal)}</span>
          </div>
          <button className="btn-primary basket-btn" onClick={onGoCart}>
            <ShoppingCart size={20} strokeWidth={2.5} />
            <span>View Order</span>
          </button>
        </div>
      )}
    </div>
  );
}

/* ════════════════════════════════════════ */
/*            CART SCREEN                   */
/* ════════════════════════════════════════ */
function CartScreen({
  cart,
  onUpdateQty,
  onRemove,
  total,
  onOrder,
  onBack,
  onClear,
}: {
  cart: CartItem[];
  onUpdateQty: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  total: number;
  onOrder: () => void;
  onBack: () => void;
  onClear: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 50);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className={`screen cart-screen ${mounted ? 'mounted' : ''}`}>
      {/* Header */}
      <header className="cart-header">
        <button className="icon-btn" onClick={onBack} aria-label="Back">
          <ChevronLeft size={28} strokeWidth={2.5} />
        </button>
        <h2 className="header-title">Your Order</h2>
        {cart.length > 0 && (
          <button className="text-btn" onClick={onClear}>
            Clear
          </button>
        )}
        {cart.length === 0 && <div style={{ width: 48 }} />}
      </header>

      {/* Cart Items */}
      <div className="cart-items-wrapper">
        {cart.length === 0 ? (
          <div className="empty-cart">
            <ShoppingCart size={64} strokeWidth={1.5} className="empty-cart-icon" />
            <p className="empty-cart-text">Your basket is empty</p>
            <p className="empty-cart-subtext">Tap items on the menu to add them!</p>
          </div>
        ) : (
          <div className="cart-items">
            {cart.map((item) => (
              <div key={item.id} className="cart-item">
                <img
                  src={item.image}
                  alt={item.name}
                  className="cart-item-image"
                />
                <div className="cart-item-details">
                  <span className="cart-item-name">{item.name}</span>
                  <span className="cart-item-price">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
                <div className="cart-item-controls">
                  <button
                    className="qty-btn"
                    onClick={() => onUpdateQty(item.id, -1)}
                    aria-label="Decrease"
                  >
                    <Minus size={18} strokeWidth={2.5} />
                  </button>
                  <span className="cart-item-qty">{item.quantity}</span>
                  <button
                    className="qty-btn"
                    onClick={() => onUpdateQty(item.id, 1)}
                    aria-label="Increase"
                  >
                    <Plus size={18} strokeWidth={2.5} />
                  </button>
                  <button
                    className="remove-btn"
                    onClick={() => onRemove(item.id)}
                    aria-label="Remove"
                  >
                    <Trash2 size={18} strokeWidth={2} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Sticky Order Button */}
      {cart.length > 0 && (
        <div className="sticky-order-bar">
          <div className="order-total-row">
            <span className="order-total-label">Total</span>
            <span className="order-total-amount">{formatPrice(total)}</span>
          </div>
          <button className="btn-primary order-btn" onClick={onOrder}>
            <CheckCircle size={22} strokeWidth={2.5} />
            <span>Place Order</span>
          </button>
        </div>
      )}
    </div>
  );
}

/* ════════════════════════════════════════ */
/*       CONFIRMATION SCREEN                */
/* ════════════════════════════════════════ */
function ConfirmationScreen({
  onNext,
  onBack,
}: {
  onNext: () => void;
  onBack: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 50);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(interval);
          return 100;
        }
        return p + 2;
      });
    }, 40);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (progress >= 100) {
      const t = setTimeout(onNext, 400);
      return () => clearTimeout(t);
    }
  }, [progress, onNext]);

  return (
    <div className={`screen confirmation-screen ${mounted ? 'mounted' : ''}`}>
      <button className="icon-btn back-btn-top" onClick={onBack} aria-label="Back">
        <ChevronLeft size={28} strokeWidth={2.5} />
      </button>

      <div className="confirmation-content">
        <div className="confirmation-icon-wrapper">
          <CheckCircle
            size={96}
            strokeWidth={1.5}
            className="confirmation-icon"
          />
        </div>
        <h2 className="confirmation-title">Order Placed!</h2>
        <p className="confirmation-subtitle">
          Your delicious meal is being prepared...
        </p>

        <div className="progress-bar-wrapper">
          <div className="progress-bar-bg">
            <div
              className="progress-bar-fill"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="confirmation-mascot-wrapper">
          <img
            src="/images/mascot.png"
            alt="Mascot"
            className="confirmation-mascot"
          />
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════ */
/*          GRAMMAR SCREEN                  */
/* ════════════════════════════════════════ */
function GrammarScreen({
  questions,
  setQuestions,
  onComplete,
  onBack,
}: {
  questions: GrammarQuestion[];
  setQuestions: React.Dispatch<React.SetStateAction<GrammarQuestion[]>>;
  onComplete: () => void;
  onBack: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  const [allCorrect, setAllCorrect] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 50);
    return () => clearTimeout(t);
  }, []);

  const handleSelect = (qIdx: number, answer: string) => {
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== qIdx) return q;
        const correct = answer.toLowerCase() === q.correctAnswer.toLowerCase();
        return { ...q, userAnswer: answer, isCorrect: correct };
      })
    );
  };

  const handleCheck = () => {
    const allAnswered = questions.every((q) => q.userAnswer !== null);
    if (!allAnswered) return;

    const correct = questions.every((q) => q.isCorrect);
    setAllCorrect(correct);
    if (correct) {
      setTimeout(onComplete, 800);
    }
  };

  const answeredCount = questions.filter((q) => q.userAnswer !== null).length;
  const progress = questions.length > 0 ? (answeredCount / questions.length) * 100 : 0;

  return (
    <div className={`screen grammar-screen ${mounted ? 'mounted' : ''}`}>
      {/* Header */}
      <header className="grammar-header">
        <button className="icon-btn" onClick={onBack} aria-label="Back">
          <RotateCcw size={24} strokeWidth={2.5} />
        </button>
        <h2 className="header-title">Grammar Practice</h2>
        <div style={{ width: 48 }} />
      </header>

      {/* Progress bar */}
      <div className="grammar-progress-wrapper">
        <div className="grammar-progress-bar">
          <div
            className="grammar-progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="grammar-progress-text">
          {answeredCount}/{questions.length}
        </span>
      </div>

      {/* Instruction */}
      <div className="grammar-instruction">
        <Sparkles size={20} />
        <span>Complete the sentences about your order!</span>
      </div>

      {/* Questions */}
      <div className="grammar-questions-wrapper">
        <div className="grammar-questions">
          {questions.map((q, idx) => (
            <div
              key={idx}
              className={`grammar-card ${
                q.isCorrect === false ? 'shake' : ''
              } ${q.isCorrect === true ? 'correct' : ''}`}
            >
              <div className="grammar-card-image-row">
                <img
                  src={q.item.image}
                  alt={q.item.name}
                  className="grammar-card-image"
                />
                <div className="grammar-sentence">
                  {q.sentence.split('___').map((part, pIdx) => (
                    <span key={pIdx}>
                      {part}
                      {pIdx === 0 && (
                        <span
                          className={`blank ${
                            q.userAnswer
                              ? q.isCorrect
                                ? 'blank-correct'
                                : 'blank-wrong'
                              : 'blank-empty'
                          }`}
                        >
                          {q.userAnswer ?? '___'}
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grammar-options">
                {q.options.map((opt) => {
                  const isSelected = q.userAnswer === opt;
                  const showCorrect =
                    q.isCorrect === false && opt === q.correctAnswer;
                  return (
                    <button
                      key={opt}
                      className={`grammar-pill ${
                        isSelected
                          ? q.isCorrect
                            ? 'pill-correct'
                            : 'pill-wrong'
                          : ''
                      } ${showCorrect ? 'pill-reveal' : ''}`}
                      onClick={() => handleSelect(idx, opt)}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Check Button */}
      {answeredCount === questions.length && (
        <div className="sticky-check-bar">
          {!allCorrect && (
            <p className="check-hint">Some answers are wrong. Try again!</p>
          )}
          <button
            className={`btn-primary check-btn ${allCorrect ? 'success-pulse' : ''}`}
            onClick={handleCheck}
          >
            {allCorrect ? (
              <>
                <CheckCircle size={22} strokeWidth={2.5} />
                <span>All Correct!</span>
              </>
            ) : (
              <>
                <Sparkles size={22} strokeWidth={2.5} />
                <span>Check Answers</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}

/* ════════════════════════════════════════ */
/*          SUCCESS SCREEN                  */
/* ════════════════════════════════════════ */
function SuccessScreen({
  onNewOrder,
  onBackToMenu,
}: {
  onNewOrder: () => void;
  onBackToMenu: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 50);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className={`screen success-screen ${mounted ? 'mounted' : ''}`}>
      <div className="success-content">
        <div className="success-icon-wrapper">
          <Trophy size={80} strokeWidth={1.5} className="success-icon" />
          <div className="success-stars">
            <Star size={28} className="star-1" />
            <Star size={22} className="star-2" />
            <Star size={32} className="star-3" />
            <Star size={20} className="star-4" />
          </div>
        </div>

        <h2 className="success-title">Great Job!</h2>
        <p className="success-subtitle">
          You completed all the grammar exercises perfectly!
        </p>

        <div className="success-reward-card">
          <div className="reward-header">
            <Sparkles size={20} />
            <span>Grammar Star Earned</span>
          </div>
          <p className="reward-text">
            You practiced using <strong>a / an / some</strong> and <strong>numbers</strong>
            correctly!
          </p>
        </div>

        <div className="success-buttons">
          <button className="btn-primary" onClick={onNewOrder}>
            <RotateCcw size={20} strokeWidth={2.5} />
            <span>New Order</span>
          </button>
          <button className="btn-secondary" onClick={onBackToMenu}>
            <Home size={20} strokeWidth={2.5} />
            <span>Back to Menu</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════ */
/*         BOTTOM SHEET                     */
/* ════════════════════════════════════════ */
function BottomSheet({
  open,
  onClose,
  item,
  quantity,
  onQtyChange,
  onAdd,
}: {
  open: boolean;
  onClose: () => void;
  item: MenuItem | null;
  quantity: number;
  onQtyChange: (q: number) => void;
  onAdd: () => void;
}) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const startY = useRef(0);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const handleTouchStart = (e: React.TouchEvent) => {
    startY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const endY = e.changedTouches[0].clientY;
    if (endY - startY.current > 80) {
      onClose();
    }
  };

  if (!open || !item) return null;

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div
        ref={sheetRef}
        className="sheet-container"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="sheet-handle" />

        <button className="sheet-close" onClick={onClose} aria-label="Close">
          <X size={24} strokeWidth={2.5} />
        </button>

        <div className="sheet-content">
          <img
            src={item.image}
            alt={item.name}
            className="sheet-image"
          />
          <h3 className="sheet-name">{item.name}</h3>
          <p className="sheet-price">{formatPrice(item.price)}</p>

          <div className="sheet-qty-row">
            <span className="sheet-qty-label">Quantity</span>
            <div className="sheet-qty-controls">
              <button
                className="qty-btn large"
                onClick={() => onQtyChange(Math.max(1, quantity - 1))}
                aria-label="Decrease"
              >
                <Minus size={22} strokeWidth={2.5} />
              </button>
              <span className="sheet-qty-value">{quantity}</span>
              <button
                className="qty-btn large"
                onClick={() => onQtyChange(quantity + 1)}
                aria-label="Increase"
              >
                <Plus size={22} strokeWidth={2.5} />
              </button>
            </div>
          </div>

          <button className="btn-primary sheet-add-btn" onClick={onAdd}>
            <ShoppingCart size={20} strokeWidth={2.5} />
            <span>Add to Basket — {formatPrice(item.price * quantity)}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
