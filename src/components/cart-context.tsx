import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

import { foods } from "./foods";

type Food = (typeof foods)[number];

export type CartItem = Food & {
  quantity: number;
};

type CartContextType = {
  cart: CartItem[];
  cartCount: number;
  cartTotal: number;
  addToCart: (food: Food) => void;
  decreaseQuantity: (foodId: string) => void;
  removeFromCart: (foodId: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextType | undefined>(
  undefined
);

export function CartProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [cart, setCart] = useState<CartItem[]>([]);

  function addToCart(food: Food) {
    setCart((current) => {
      const existingItem = current.find(
        (item) => item.id === food.id
      );

      if (existingItem) {
        return current.map((item) =>
          item.id === food.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...current, { ...food, quantity: 1 }];
    });
  }

  function decreaseQuantity(foodId: string) {
    setCart((current) =>
      current
        .map((item) =>
          item.id === foodId
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function removeFromCart(foodId: string) {
    setCart((current) =>
      current.filter((item) => item.id !== foodId)
    );
  }

  function clearCart() {
    setCart([]);
  }

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const cartTotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        cartCount,
        cartTotal,
        addToCart,
        decreaseQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCart precisa ser utilizado dentro de CartProvider."
    );
  }

  return context;
}