// src/components/CartDrawer.tsx
import React from 'react';
import { useCart } from '../context/CartContext';

interface CartDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    whatsappNumber: string;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ isOpen, onClose, whatsappNumber }) => {
    // 🔥 Destructured the brand-new engine state triggers here:
    const { cart, removeFromCart, updateQuantity } = useCart();

    if (!isOpen) return null;

    const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const handleCheckout = () => {
        if (cart.length === 0) {
            alert("Your Shopping Bag is empty!");
            return;
        }

        let message = `Hello ZONE_66 Operations! 🛒\nI want to place an order for:\n\n`;
        cart.forEach((item, index) => {
            message += `${index + 1}. ${item.name} x${item.quantity} — $${item.price * item.quantity}\n`;
        });
        message += `\n🔹 Total Order Sum: $${totalPrice}\n\nPlease confirm availability!`;

        const encodedMessage = encodeURIComponent(message);
        window.open(`https://wa.me/${whatsappNumber}?text=${encodedMessage}`, '_blank');
    };

    return (
        <div style={{ position: 'fixed', top: 0, right: 0, width: '400px', height: '100vh', background: '#fff', boxShadow: '-5px 0 25px rgba(0,0,0,0.15)', zIndex: 100, display: 'flex', flexDirection: 'column', fontFamily: '"Helvetica Neue", Arial, sans-serif' }}>
            
            {/* Drawer Header Layout */}
            <div style={{ padding: '25px 30px', borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ margin: 0, fontSize: '16px', letterSpacing: '2px', textTransform: 'uppercase', fontWeight: 'bold' }}>Your Bag</h2>
                <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', fontWeight: '300' }}>✕</button>
            </div>

            {/* Scrollable Items Container */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '30px' }}>
                {cart.length === 0 ? (
                    <p style={{ color: '#888', textAlign: 'center', marginTop: '40px', fontSize: '14px', letterSpacing: '0.5px' }}>Your shopping bag is empty.</p>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
                        {cart.map((item) => (
                            <div key={item.id} style={{ display: 'flex', gap: '15px', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #fcfcfc', paddingBottom: '15px' }}>
                                
                                <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                                    <img src={item.imageUrl} alt={item.name} style={{ width: '70px', height: '90px', objectFit: 'cover', borderRadius: '2px' }} />
                                    <div>
                                        <h4 style={{ margin: '0 0 6px 0', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: '600', maxWidth: '190px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</h4>
                                        <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#111', marginBottom: '8px' }}>${item.price} each</div>
                                        
                                        {/* ➕ / ➖ QUANTITY CONTROLS */}
                                        <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #e1e1e1', width: 'fit-content', borderRadius: '2px' }}>
                                            <button 
                                                onClick={() => updateQuantity(item.id, -1)}
                                                style={{ background: 'none', border: 'none', width: '28px', height: '24px', cursor: 'pointer', fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#555' }}
                                            >
                                                −
                                            </button>
                                            <span style={{ fontSize: '12px', fontWeight: '600', minWidth: '20px', textAlign: 'center', color: '#111' }}>
                                                {item.quantity}
                                            </span>
                                            <button 
                                                onClick={() => updateQuantity(item.id, 1)}
                                                style={{ background: 'none', border: 'none', width: '28px', height: '24px', cursor: 'pointer', fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#555' }}
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>
                                </div>
                                
                                {/* 🗑️ TRASH ICON REMOVE BUTTON */}
                                <button 
                                    onClick={() => removeFromCart(item.id)}
                                    title="remove item"
                                    style={{ 
                                        background: 'none', 
                                        border: 'none', 
                                        cursor: 'pointer', 
                                        padding: '12px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: '#aaa',
                                        transition: 'color 0.2s ease'
                                    }}
                                    onMouseEnter={(e) => e.currentTarget.style.color = '#ff4d4d'}
                                    onMouseLeave={(e) => e.currentTarget.style.color = '#aaa'}
                                >
                                    <svg width="16" height="18" viewBox="0 0 14 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M1 3.8h12M4.6 3.8V2c0-.5.4-.9.9-.9h3c.5 0 .9.4.9.9v1.8M11.8 3.8v10.4c0 .5-.4.9-.9.9H3.1c-.5 0-.9-.4-.9-.9V3.8h9.6zM5.2 7.4v4.6M8.8 7.4v4.6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                </button>
                                
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Total Section Layout & Actions */}
            <div style={{ padding: '30px', borderTop: '1px solid #eee', background: '#fafafa' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', fontSize: '15px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px' }}>
                    <span>Subtotal:</span>
                    <span>${totalPrice}</span>
                </div>
                <button onClick={handleCheckout} style={{ width: '100%', background: '#111', color: '#fff', border: 'none', padding: '16px', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '2px', fontWeight: 'bold', cursor: 'pointer' }}>
                    Dispatch Order via WhatsApp
                </button>
            </div>
        </div>
    );
};