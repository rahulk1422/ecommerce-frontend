import { useState } from "react";
import { Search, Heart, ShoppingCart, User, Menu, X } from "lucide-react";
import { Link } from "react-router-dom";
import { useCartStore } from "../../store/cartStore";
import { useAuthStore } from "../../store/authStore";
import { useWishlistStore } from "../../store/wishlistStore";

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const items = useCartStore((state) => state.items);

  let cartCount = 0;

  const wishlistCount = useWishlistStore((state) => state.ids.length);

  for (const item of items) {
    cartCount = cartCount + item.quantity;
  }

  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  return (
    <nav className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">

        {/* Logo */}
        <Link to="/" className="text-2xl font-bold text-primary">
          ShopEasy
        </Link>

        {/* Desktop Menu - mobile pe hide hoga */}
        <div className="hidden md:flex gap-6 text-dark font-medium">
          <Link to="/">Home</Link>
          <Link to="/shop">Shop</Link>
          <Link to="/categories">Categories</Link>
          <Link to="/deals">Deals</Link>
          <Link to="/contact">Contact</Link>
        </div>

        {/* Search bar - mobile pe hide hoga */}
        <div className="hidden md:flex items-center border border-gray-300 rounded-xl px-3 py-2 w-64">
          <Search size={18} className="text-gray-400" />
          <input
            type="text"
            placeholder="Search products..."
            className="ml-2 outline-none w-full text-sm"
          />
        </div>

        {/* Right icons */}
        <div className="flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-3">
              <span className="hidden md:block text-sm font-medium">Hi, {user.name}</span>
              <Link to="/orders" className="hidden md:block text-sm font-medium">
                My Orders
              </Link>

              {user.role === "ADMIN" && (
                <Link to="/admin" className="text-sm text-primary font-medium">
                  Admin
                </Link>
              )}

              <button onClick={logout} className="text-sm text-primary font-medium">
                Logout
              </button>
            </div>
          ) : (
            <Link to="/login">
              <User />
            </Link>
          )}
          <Link to="/wishlist" className="relative">
            <Heart />
            {
              wishlistCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-danger text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {wishlistCount}
                </span>
              )
            }
          </Link>

          <Link to="/cart" className="relative cursor-pointer">
            <ShoppingCart />
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-danger text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Link>

          {/* Hamburger - sirf mobile pe dikhega */}
          <button
            className="md:hidden"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X /> : <Menu />}
          </button>
        </div>

      </div>

      {/* Mobile menu - isOpen true hone par hi dikhega */}
      {isMenuOpen && (
        <div className="md:hidden flex flex-col gap-3 px-4 pb-4 text-dark font-medium">
          <a href="/">Home</a>
          <a href="/shop">Shop</a>
          <a href="/categories">Categories</a>
          <a href="/deals">Deals</a>
          <a href="/contact">Contact</a>
        </div>
      )}
    </nav>
  );
}

export default Navbar;