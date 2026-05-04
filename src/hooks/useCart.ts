import { useReducer, useCallback } from 'react';
import type { CartItem } from '@/types/pos';

type CartAction =
  | { type: 'ADD_ITEM'; payload: Omit<CartItem, 'tempId' | 'subtotal'> }
  | { type: 'REMOVE_ITEM'; payload: string }
  | { type: 'UPDATE_QTY'; payload: { tempId: string; quantity: number } }
  | { type: 'UPDATE_PRICE'; payload: { tempId: string; unit_price: number } }
  | { type: 'CLEAR_CART' }
  | { type: 'SET_CART'; payload: CartItem[] };

interface CartState {
  items: CartItem[];
  subtotal: number;
}

const initialState: CartState = {
  items: [],
  subtotal: 0,
};

const calculateSubtotal = (items: CartItem[]) => {
  return items.reduce((acc, item) => acc + item.subtotal, 0);
};

function cartReducer(state: CartState, action: CartAction): CartState {
  let newItems: CartItem[];

  switch (action.type) {
    case 'ADD_ITEM': {
      const existingItemIndex = state.items.findIndex(
        (item) =>
          item.item_type === action.payload.item_type &&
          (item.service_id === action.payload.service_id &&
            item.spare_part_id === action.payload.spare_part_id &&
            item.fnb_item_id === action.payload.fnb_item_id &&
            item.item_name === action.payload.item_name)
      );

      if (existingItemIndex > -1) {
        newItems = [...state.items];
        newItems[existingItemIndex].quantity += action.payload.quantity;
        newItems[existingItemIndex].subtotal =
          newItems[existingItemIndex].quantity * newItems[existingItemIndex].unit_price;
      } else {
        const newItem: CartItem = {
          ...action.payload,
          tempId: crypto.randomUUID(),
          subtotal: action.payload.quantity * action.payload.unit_price,
        };
        newItems = [...state.items, newItem];
      }
      return { items: newItems, subtotal: calculateSubtotal(newItems) };
    }

    case 'REMOVE_ITEM':
      newItems = state.items.filter((item) => item.tempId !== action.payload);
      return { items: newItems, subtotal: calculateSubtotal(newItems) };

    case 'UPDATE_QTY':
      newItems = state.items.map((item) => {
        if (item.tempId === action.payload.tempId) {
          const qty = Math.max(1, action.payload.quantity);
          return { ...item, quantity: qty, subtotal: qty * item.unit_price };
        }
        return item;
      });
      return { items: newItems, subtotal: calculateSubtotal(newItems) };

    case 'UPDATE_PRICE':
      newItems = state.items.map((item) => {
        if (item.tempId === action.payload.tempId) {
          return { ...item, unit_price: action.payload.unit_price, subtotal: item.quantity * action.payload.unit_price };
        }
        return item;
      });
      return { items: newItems, subtotal: calculateSubtotal(newItems) };

    case 'CLEAR_CART':
      return initialState;

    case 'SET_CART':
      return { items: action.payload, subtotal: calculateSubtotal(action.payload) };

    default:
      return state;
  }
}

export const useCart = () => {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  const addItem = useCallback((item: Omit<CartItem, 'tempId' | 'subtotal'>) => {
    dispatch({ type: 'ADD_ITEM', payload: item });
  }, []);

  const removeItem = useCallback((tempId: string) => {
    dispatch({ type: 'REMOVE_ITEM', payload: tempId });
  }, []);

  const updateQty = useCallback((tempId: string, quantity: number) => {
    dispatch({ type: 'UPDATE_QTY', payload: { tempId, quantity } });
  }, []);

  const updatePrice = useCallback((tempId: string, unit_price: number) => {
    dispatch({ type: 'UPDATE_PRICE', payload: { tempId, unit_price } });
  }, []);

  const clearCart = useCallback(() => {
    dispatch({ type: 'CLEAR_CART' });
  }, []);

  return {
    items: state.items,
    subtotal: state.subtotal,
    addItem,
    removeItem,
    updateQty,
    updatePrice,
    clearCart,
  };
};
