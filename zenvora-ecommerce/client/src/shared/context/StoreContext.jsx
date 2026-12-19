import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, setAuthToken } from '../api/client.js';
import { readStorage, writeStorage } from '../lib/storage.js';
import { useToast } from './ToastContext.jsx';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [catalogLoading, setCatalogLoading] = useState(true);

  const [token, setToken] = useState(() => readStorage('zv_token', ''));
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(Boolean(readStorage('zv_token', '')));

  const [cart, setCart] = useState(() => readStorage('zv_cart', []));
  const [guestWishlist, setGuestWishlist] = useState(() => readStorage('zv_wish', []));
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [pendingBuy, setPendingBuy] = useState(null);
  const handledPending = useRef(false);

  useEffect(() => writeStorage('zv_cart', cart), [cart]);
  useEffect(() => writeStorage('zv_wish', guestWishlist), [guestWishlist]);

  const applyToken = useCallback((nextToken) => {
    setAuthToken(nextToken);
    setToken(nextToken || '');
    writeStorage('zv_token', nextToken || null);
  }, []);

  const refreshCatalog = useCallback(async () => {
    try {
      const [prodRes, catRes] = await Promise.all([api.getProducts(), api.getCategories()]);
      setProducts(prodRes.products || []);
      setCategories(catRes.categories || []);
    } catch (error) {
      showToast(error.message || 'Could not load store catalog.', 'error');
    } finally {
      setCatalogLoading(false);
    }
  }, [showToast]);

  const refreshSession = useCallback(async () => {
    if (!token) {
      setAuthToken('');
      setSession(null);
      setAuthLoading(false);
      return null;
    }
    try {
      setAuthToken(token);
      const { user } = await api.getMe(token);
      setSession(user);
      return user;
    } catch {
      applyToken('');
      setSession(null);
      return null;
    } finally {
      setAuthLoading(false);
    }
  }, [token, applyToken]);

  useEffect(() => {
    refreshCatalog();
  }, [refreshCatalog]);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const wishlist = session ? session.wishlist || [] : guestWishlist;

  const addItem = useCallback(
    (product, qtyToAdd = 1, { openDrawer = true } = {}) => {
      const qty = Math.max(1, Number(qtyToAdd || 1));
      const existing = cart.find((item) => item.id === product.id);
      const nextQuantity = (existing?.qty || 0) + qty;
      if (nextQuantity > Number(product.stock || 0)) {
        showToast('The requested quantity is not available in stock.', 'error');
        return false;
      }

      setCart((current) => {
        const currentItem = current.find((item) => item.id === product.id);
        return currentItem
          ? current.map((item) =>
              item.id === product.id ? { ...item, qty: item.qty + qty } : item
            )
          : [...current, { ...product, qty }];
      });
      showToast(`${product.name} added to your bag.`, 'success');
      if (openDrawer) {
        setCartDrawerOpen(true);
      }
      return true;
    },
    [cart, showToast]
  );

  const addToCart = useCallback(
    (product, qtyToAdd = 1) => {
      if (Number(product.stock || 0) < 1) {
        showToast('This product is currently out of stock.', 'error');
        return;
      }
      if (!session) {
        handledPending.current = false;
        setPendingBuy({ product, qty: qtyToAdd });
        showToast('Please sign in or create an account to add items to your bag.', 'info');
        navigate('/account?next=%2Fcart');
        return;
      }
      addItem(product, qtyToAdd);
    },
    [session, addItem, navigate, showToast]
  );

  useEffect(() => {
    if (session && pendingBuy && !handledPending.current) {
      handledPending.current = true;
      addItem(pendingBuy.product, pendingBuy.qty, { openDrawer: false });
      setPendingBuy(null);
      navigate('/cart', { replace: true });
    }
  }, [session, pendingBuy, addItem, navigate]);

  const toggleWishlist = useCallback(
    async (id) => {
      if (session) {
        try {
          const { wishlist: nextWishlist } = await api.toggleWishlist(id);
          setSession((old) => (old ? { ...old, wishlist: nextWishlist } : old));
          const added = nextWishlist.includes(id);
          showToast(added ? 'Saved to your wishlist.' : 'Removed from your wishlist.', 'info');
        } catch (error) {
          showToast(error.message || 'Could not update wishlist.', 'error');
        }
      } else {
        setGuestWishlist((current) => {
          const exists = current.includes(id);
          showToast(exists ? 'Removed from wishlist.' : 'Saved to wishlist.', 'info');
          return exists ? current.filter((item) => item !== id) : [...current, id];
        });
      }
    },
    [session, showToast]
  );

  const login = useCallback(
    async (email, password) => {
      const res = await api.login({ email, password });
      applyToken(res.token);
      setSession(res.user);
      return res;
    },
    [applyToken]
  );

  const register = useCallback(
    async (payload) => {
      const res = await api.register(payload);
      applyToken(res.token);
      setSession(res.user);
      return res;
    },
    [applyToken]
  );

  const logout = useCallback(() => {
    applyToken('');
    setSession(null);
    showToast('You have signed out.', 'info');
  }, [applyToken, showToast]);

  const value = {
    products,
    setProducts,
    categories,
    setCategories,
    catalogLoading,
    refreshCatalog,
    cart,
    setCart,
    cartDrawerOpen,
    setCartDrawerOpen,
    quickViewProduct,
    setQuickViewProduct,
    wishlist,
    toggleWishlist,
    addToCart,
    session,
    setSession,
    authLoading,
    token,
    login,
    register,
    logout,
    refreshSession
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const value = useContext(StoreContext);
  if (!value) throw new Error('useStore must be used inside StoreProvider');
  return value;
}
