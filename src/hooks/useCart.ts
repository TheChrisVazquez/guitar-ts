import { useState, useEffect } from "react"
import { db } from "../data/db"
import { useMemo } from "react"
import type { Guitar, CartItem } from "../types"

export const useCart = () => {

    const initialCart = (): CartItem[] => {
        const localStorageCart = localStorage.getItem('cart')
        return localStorageCart ? JSON.parse(localStorageCart) : []
    }

    const [data, setData] = useState<Guitar[]>([])
    const [cart, setCart] = useState(initialCart)

    const MAX_ITEMS = 5

    function addToCart(item: Guitar) {
        const itemExist = cart.findIndex((guitar) => guitar.id === item.id)
        if (itemExist >= 0) {
            if (cart[itemExist].quantity >= MAX_ITEMS) return

            const updatedCart = [...cart]
            updatedCart[itemExist].quantity++
            setCart(updatedCart)
        } else {
            const newItem: CartItem = { ...item, quantity: 1 }
            setCart(prevCart => [...prevCart, newItem])
        }
    }

    function removeFromCart(id: Guitar['id']) {
        setCart(prevCart => prevCart.filter(guitar => guitar.id !== id))
    }

    function increaseQuantity(id: Guitar['id']) {
        setCart(prevCart => prevCart.map(item => item.id === id && item.quantity < MAX_ITEMS ? { ...item, quantity: item.quantity + 1 } : item))
    }

    function decreaseQuantity(id: Guitar['id']) {
        setCart(prevCart => prevCart.map(item => item.id === id && item.quantity > 1 ? { ...item, quantity: item.quantity - 1 } : item))
    }

    function clearCart() {
        setCart([])
    }

    useEffect(() => {
        localStorage.setItem('cart', JSON.stringify(cart))
    }, [cart])

    useEffect(() => {
        setData(db)
    }, [])

    const isEmpty = useMemo(() => cart.length === 0, [cart])
    const cartTotal = useMemo(() => cart.reduce((total, item) => total + (item.quantity * item.price), 0), [cart])

    return {
        data,
        cart,
        addToCart,
        removeFromCart,
        increaseQuantity,
        decreaseQuantity,
        clearCart,
        isEmpty,
        cartTotal
    }
}