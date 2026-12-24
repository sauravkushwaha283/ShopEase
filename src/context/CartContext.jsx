
import {
  createContext,
  useContext,
  useState,
  useEffect
} from 'react'

import { supabase } from '../lib/supabaseClient'
import { useAuth } from './AuthContext'

const CartContext = createContext()

export function CartProvider({ children }) {
  const { user, loading: authLoading } = useAuth()

  const [cartItems, setCartItems] = useState([])
  const [cartLoading, setCartLoading] = useState(true)

  // Load user's cart from Supabase
  useEffect(() => {
    async function fetchCart() {
      if (authLoading) return

      if (!user) {
        setCartItems([])
        setCartLoading(false)
        return
      }

      setCartLoading(true)

      const { data, error } = await supabase
        .from('cart_items')
        .select(`
          product_id,
          quantity,
          products (
            id,
            name,
            description,
            price,
            image_url,
            stock,
            categories (name)
          )
        `)
        .eq('user_id', user.id)

      if (error) {
        console.error('Cart loading error:', error.message)
      } else {
        const formattedItems = data
          .filter((item) => item.products)
          .map((item) => ({
            ...item.products,
            image: item.products.image_url,
            category: item.products.categories?.name || 'Uncategorized',
            quantity: item.quantity
          }))

        setCartItems(formattedItems)
      }

      setCartLoading(false)
    }

    fetchCart()
  }, [user, authLoading])

  // Add product to cart
  const addToCart = async (product) => {
    const existingProduct = cartItems.find(
      (item) => item.id === product.id
    )

    if (existingProduct) {
      if (existingProduct.quantity >= product.stock) {
        return false
      }

      const newQuantity = existingProduct.quantity + 1

      setCartItems((prevItems) =>
        prevItems.map((item) =>
          item.id === product.id
            ? { ...item, quantity: newQuantity }
            : item
        )
      )

      if (user) {
        const { error } = await supabase
          .from('cart_items')
          .upsert({
            user_id: user.id,
            product_id: product.id,
            quantity: newQuantity
          }, {
            onConflict: 'user_id,product_id'
          })

        if (error) {
          console.error('Cart update error:', error.message)
          return false
        }
      }

    } else {
      if (product.stock <= 0) {
        return false
      }

      setCartItems((prevItems) => [
        ...prevItems,
        { ...product, quantity: 1 }
      ])

      if (user) {
        const { error } = await supabase
          .from('cart_items')
          .upsert({
            user_id: user.id,
            product_id: product.id,
            quantity: 1
          }, {
            onConflict: 'user_id,product_id'
          })

        if (error) {
          console.error('Cart insert error:', error.message)
          return false
        }
      }
    }

    return true
  }

  // Increase quantity
  const increaseQuantity = async (id) => {
    const item = cartItems.find((product) => product.id === id)

    if (!item || item.quantity >= item.stock) return

    const newQuantity = item.quantity + 1

    setCartItems((prevItems) =>
      prevItems.map((product) =>
        product.id === id
          ? { ...product, quantity: newQuantity }
          : product
      )
    )

    if (user) {
      const { error } = await supabase
        .from('cart_items')
        .update({ quantity: newQuantity })
        .eq('user_id', user.id)
        .eq('product_id', id)

      if (error) console.error('Quantity update error:', error.message)
    }
  }

  // Decrease quantity
  const decreaseQuantity = async (id) => {
    const item = cartItems.find((product) => product.id === id)

    if (!item) return

    const newQuantity = item.quantity - 1

    setCartItems((prevItems) =>
      prevItems
        .map((product) =>
          product.id === id
            ? { ...product, quantity: newQuantity }
            : product
        )
        .filter((product) => product.quantity > 0)
    )

    if (user) {
      if (newQuantity <= 0) {
        const { error } = await supabase
          .from('cart_items')
          .delete()
          .eq('user_id', user.id)
          .eq('product_id', id)

        if (error) console.error('Cart delete error:', error.message)
      } else {
        const { error } = await supabase
          .from('cart_items')
          .update({ quantity: newQuantity })
          .eq('user_id', user.id)
          .eq('product_id', id)

        if (error) console.error('Quantity update error:', error.message)
      }
    }
  }

  // Remove product
  const removeFromCart = async (id) => {
    setCartItems((prevItems) =>
      prevItems.filter((item) => item.id !== id)
    )

    if (user) {
      const { error } = await supabase
        .from('cart_items')
        .delete()
        .eq('user_id', user.id)
        .eq('product_id', id)

      if (error) console.error('Remove cart error:', error.message)
    }
  }

  // Clear cart
  const clearCart = async () => {
    setCartItems([])

    if (user) {
      const { error } = await supabase
        .from('cart_items')
        .delete()
        .eq('user_id', user.id)

      if (error) console.error('Clear cart error:', error.message)
    }
  }

  // Total number of items
  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  )

  // Total price
  const cartTotal = cartItems.reduce(
    (total, item) =>
      total + Number(item.price) * item.quantity,
    0
  )

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartLoading,
        addToCart,
        increaseQuantity,
        decreaseQuantity,
        removeFromCart,
        clearCart,
        cartCount,
        cartTotal
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  return useContext(CartContext)
}
