// src/App.tsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { CartProvider, useCart } from './context/CartContext';
import { CartDrawer } from './components/CartDrawer';

interface Product {
    id: string;
    name: string;
    price: number;
    category: string;
    description: string;
        imageUrl: string;
        imageUrls?: string[];
}

const StorefrontContent: React.FC = () => {
    const [currentTab, setCurrentTab] = useState<'home' | 'catalogue' | 'profile' | 'contact'>('home');
    const [selectedProductPage, setSelectedProductPage] = useState<Product | null>(null);

    const [products, setProducts] = useState<Product[]>([]);
    const [cartOpen, setCartOpen] = useState(false);
    const [isAdminOpen, setIsAdminOpen] = useState(false);
    const [categoryFilter, setCategoryFilter] = useState('All');
    const { cart, addToCart } = useCart();

    const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});
    const [popupMessage, setPopupMessage] = useState<string | null>(null);
    const [activeImageIndex, setActiveImageIndex] = useState<number>(0);

    // Admin Form States
    const [newName, setNewName] = useState('');
    const [newPrice, setNewPrice] = useState('');
    const [newCategory, setNewCategory] = useState('Hoodies');
    const [newDescription, setNewDescription] = useState('');
    const [newImagesString, setNewImagesString] = useState('');

    // Contact Form States
    const [contactName, setContactName] = useState('');
    const [contactEmail, setContactEmail] = useState('');
    const [contactMessage, setContactMessage] = useState('');

    const BRAND_WHATSAPP = "2349160357115"; 
    const MY_EMAIL = "davididowu85@gmail.com";
    const ADMIN_PASSWORD = "ZONE66_CREATOR"; 
    useEffect(() => {
    fetchCatalog();
}, []);
    const fetchCatalog = () => {
        axios.get('http://localhost:5000/api/products')
            .then(res => setProducts(res.data))
            .catch(err => console.error("Database error:", err));
    };

    const handleDeleteProduct = async (id: string, name: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (!window.confirm(`Remove "${name}" from the ZONE_66 catalog?`)) return;
        try {
            await axios.delete(`http://localhost:5000/api/products/${id}`);
            setPopupMessage(`🗑️ Removed: ${name}`);
            setTimeout(() => setPopupMessage(null), 2500);
            if (selectedProductPage?.id === id) setSelectedProductPage(null);
            fetchCatalog();
        } catch (err) {
            console.error(err);
        }
    };

    const handleAddWithDetails = (product: Product) => {
        const size = selectedSizes[product.id];
        if (product.category !== 'Accessories' && !size) {
            alert(`⚠️ Please select a size for "${product.name}" before adding to your bag.`);
            return;
        }
        const itemDetails = {
            ...product,
            name: product.category === 'Accessories' ? product.name : `${product.name} (${size})`
        };
        addToCart(itemDetails);
        setPopupMessage(`✨ Added to Bag: ${product.name}`);
        setTimeout(() => setPopupMessage(null), 2500);
    };

   const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // ⚡ Safely splits by comma, trims spaces, and fixes raw spaces for URL compliance
    const urlsArray = newImagesString
        .split(',')
        .map(url => url.trim().replace(/\s+/g, '%20'))
        .filter(url => url !== '');

    if (urlsArray.length === 0) {
        alert("Please provide at least one valid image URL link.");
        return;
    }

    try {
        await axios.post('http://localhost:5000/api/products', {
            name: newName, 
            price: parseFloat(newPrice), 
            category: newCategory, 
            description: newDescription, 
            imageUrls: urlsArray // ⚡ Sends it out as a perfect array
        });
        
        // 🔄 Clear out form states completely
        setNewName(''); 
        setNewPrice(''); 
        setNewDescription(''); 
        setNewImagesString('');
        
        fetchCatalog(); // Refresh the grid view data array
        setIsAdminOpen(false); // Close out panel view
        setCurrentTab('catalogue'); // Jump straight to lookbook grid
        
        setPopupMessage("✨ New multi-view piece published successfully!");
        setTimeout(() => setPopupMessage(null), 3000);
    } catch (err) {
        console.error("Publishing failed:", err);
        alert("❌ Failed to connect to backend server. Make sure node server.js is running!");
    }
};

    const handleContactSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const subject = encodeURIComponent(`ZONE_66 Query from ${contactName}`);
        const body = encodeURIComponent(`Hello ZONE_66 Team,\n\n${contactMessage}\n\nFrom,\n${contactName}\nReply: ${contactEmail}`);
        window.location.href = `mailto:${MY_EMAIL}?subject=${subject}&body=${body}`;
    };

    const renderSizingControls = (product: Product) => {
        if (product.category === 'Accessories') return <p style={{ color: '#888', fontSize: '13px', fontStyle: 'italic', margin: '10px 0' }}>One Size</p>;
        let sizeArray = (product.category === 'Hoodies' || product.category === 'Tops') ? ['S', 'M', 'L', 'XL', 'XXL'] : ['S (L36)', 'M (L38)', 'L (L40)', 'XL (L42)'];
        const currentSelection = selectedSizes[product.id] || '';
        return (
            <div style={{ marginBottom: '25px' }}>
                <span style={{ fontSize: '11px', textTransform: 'uppercase', color: '#aaa', letterSpacing: '1px', display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Select Sizing:</span>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {sizeArray.map(size => (
                        <button key={size} type="button" onClick={() => setSelectedSizes(prev => ({ ...prev, [product.id]: size }))} style={{ padding: '8px 14px', border: '1px solid #111', background: currentSelection === size ? '#111' : '#fff', color: currentSelection === size ? '#fff' : '#111', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}>
                            {size}
                        </button>
                    ))}
                </div>
            </div>
        );
    };

    const categories = ['All', 'Hoodies', 'Tops', 'Pants', 'Accessories'];
    const filteredProducts = categoryFilter === 'All' ? products : products.filter(p => p.category === categoryFilter);

    return (
        <div style={{ fontFamily: '"Helvetica Neue", Arial, sans-serif', color: '#111', background: '#fafafa', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            
            {popupMessage && (
                <div style={{ position: 'fixed', top: '30px', right: '30px', background: '#111', color: '#fff', padding: '16px 30px', borderRadius: '4px', zIndex: 1000, fontSize: '14px', fontWeight: '600' }}>
                    {popupMessage}
                </div>
            )}

            <div style={{ background: '#111', color: '#fff', textAlign: 'center', padding: '8px', fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase' }}>
                Free Shipping on All Local Orders Over $150 • ZONE_66 Drop Live
            </div>

            <nav style={{ background: '#fff', padding: '15px 5%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #eee', position: 'sticky', top: 0, zIndex: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '40px' }}>
                    {/* Admin element completely stripped out from here */}
                    <h1 style={{ margin: 0, fontSize: '24px', letterSpacing: '3px', fontWeight: '900', cursor: 'pointer' }} onClick={() => { setCurrentTab('home'); setSelectedProductPage(null); }}>
                        ZONE_66
                    </h1>
                    
                    <div style={{ display: 'flex', gap: '25px' }}>
                        {['home', 'catalogue', 'profile', 'contact'].map((tab) => (
                            <button key={tab} onClick={() => { setCurrentTab(tab as any); setSelectedProductPage(null); }} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '5px 0', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '1px', color: currentTab === tab ? '#111' : '#888', fontWeight: currentTab === tab ? 'bold' : '500', borderBottom: currentTab === tab ? '2px solid #111' : '2px solid transparent' }}>
                                {tab}
                            </button>
                        ))}
                    </div>
                </div>

                <button onClick={() => setCartOpen(true)} style={{ background: '#111', color: '#fff', border: 'none', padding: '10px 20px', fontSize: '13px', letterSpacing: '1px', textTransform: 'uppercase', cursor: 'pointer', fontWeight: '600' }}>
                    Shopping Bag ({cart.reduce((sum, i) => sum + i.quantity, 0)})
                </button>
            </nav>

            {isAdminOpen && (
                <div style={{ background: '#fff', borderBottom: '2px solid #111', padding: '30px 5%', maxWidth: '600px', margin: '20px auto', borderRadius: '4px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                    <h2 style={{ fontSize: '16px', textTransform: 'uppercase', letterSpacing: '1px', margin: '0 0 20px 0' }}>Add New Clothing Item</h2>
                    <form onSubmit={handleAddProduct} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <input type="text" placeholder="Product Name" value={newName} onChange={e => setNewName(e.target.value)} required style={{ padding: '10px', border: '1px solid #ccc' }} />
                        <div style={{ display: 'flex', gap: '15px' }}>
                            <input type="number" placeholder="Price ($)" value={newPrice} onChange={e => setNewPrice(e.target.value)} required style={{ padding: '10px', border: '1px solid #ccc', flex: 1 }} />
                            <select value={newCategory} onChange={e => setNewCategory(e.target.value)} style={{ padding: '10px', border: '1px solid #ccc', background: '#fff', flex: 1 }}>
                                <option value="Hoodies">Hoodies</option>
                                <option value="Tops">Tops</option>
                                <option value="Pants">Pants</option>
                                <option value="Accessories">Accessories</option>
                            </select>
                        </div>
        <textarea 
    placeholder="Image URL Addresses (Separate multiple links with commas. E.g: front.jpg, back.jpg)" 
    value={newImagesString} 
    onChange={e => setNewImagesString(e.target.value)} 
    required 
    rows={3}
    style={{ padding: '10px', border: '1px solid #ccc', fontFamily: 'inherit' }} 
/>
                        <button type="submit" style={{ background: '#111', color: '#fff', border: 'none', padding: '12px', cursor: 'pointer', fontWeight: 'bold', textTransform: 'uppercase' }}>Publish Piece</button>
                    </form>
                </div>
            )}

            <div style={{ flex: 1 }}>
                {selectedProductPage ? (
                    <div style={{ maxWidth: '1100px', margin: '40px auto', padding: '0 5%', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '50px', alignItems: 'start' }}>
                        <div>
                            <button onClick={() => setSelectedProductPage(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '20px', fontWeight: 'bold' }}>← Back to Catalogue</button>
                            <img 
    src={selectedProductPage.imageUrls && selectedProductPage.imageUrls.length > 0 ? selectedProductPage.imageUrls[0] : (selectedProductPage as any).imageUrl || ''} 
    alt={selectedProductPage.name} 
    style={{ width: '100%', maxHeight: '550px', objectFit: 'cover' }} 
/>
                        </div>
                        {/* 🎛️ Add this row of clickable thumbnails underneath your main product view image */}
{selectedProductPage.imageUrls && selectedProductPage.imageUrls.length > 1 && (
    <div style={{ display: 'flex', gap: '10px', marginTop: '12px', overflowX: 'auto' }}>
        {selectedProductPage.imageUrls.map((url, index) => (
            <img
                key={index}
                src={url}
                alt={`View ${index + 1}`}
                onClick={() => setActiveImageIndex(index)}
                style={{
                    width: '70px',
                    height: '70px',
                    objectFit: 'cover',
                    cursor: 'pointer',
                    borderRadius: '4px',
                    border: activeImageIndex === index ? '2px solid #111' : '1px solid #eee',
                    opacity: activeImageIndex === index ? 1 : 0.6
                }}
            />
        ))}
    </div>
)}
                        <div style={{ padding: '40px 0' }}>
                            <span style={{ fontSize: '12px', textTransform: 'uppercase', color: '#888', letterSpacing: '2px' }}>{selectedProductPage.category}</span>
                            <h2 style={{ fontSize: '32px', margin: '5px 0 15px 0', letterSpacing: '1px', textTransform: 'uppercase' }}>{selectedProductPage.name}</h2>
                            <div style={{ fontSize: '22px', fontWeight: '600', marginBottom: '25px' }}>${selectedProductPage.price}</div>
                            <p style={{ color: '#444', fontSize: '15px', lineHeight: '1.7', margin: '0 0 30px 0' }}>{selectedProductPage.description}</p>
                            {renderSizingControls(selectedProductPage)}
                            <button onClick={() => handleAddWithDetails(selectedProductPage)} style={{ background: '#111', color: '#fff', border: 'none', width: '100%', padding: '16px', fontSize: '14px', letterSpacing: '1px', textTransform: 'uppercase', cursor: 'pointer', fontWeight: 'bold' }}>Add to Bag</button>
                        </div>
                    </div>
                ) : (
                    <>
                        {currentTab === 'home' && (
                            <div style={{ position: 'relative', height: '70vh', background: 'linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.4)), url("https://images.pexels.com/photos/1838903/pexels-photo-1838903.jpeg") center/cover no-repeat', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', color: '#fff', textAlign: 'center', padding: '0 20px' }}>
                                <h2 style={{ fontSize: '55px', fontWeight: 'bold', margin: '0 0 10px 0', letterSpacing: '4px', textTransform: 'uppercase' }}>GEN-66 ARCHIVE</h2>
                                <p style={{ fontSize: '18px', margin: '0 0 30px 0', maxWidth: '600px', fontWeight: '300' }}>Premium minimalist essentials designed for modern streetwear functionality.</p>
                                <button onClick={() => setCurrentTab('catalogue')} style={{ background: '#fff', color: '#111', border: 'none', padding: '15px 35px', fontSize: '14px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '2px', cursor: 'pointer' }}>Explore Collection</button>
                            </div>
                        )}

                        {currentTab === 'catalogue' && (
                            <div>
                                <div style={{ padding: '30px 5% 0 5%', display: 'flex', gap: '10px', justifyContent: 'center' }}>
                                    {categories.map(cat => (
                                        <button key={cat} onClick={() => setCategoryFilter(cat)} style={{ padding: '8px 18px', background: categoryFilter === cat ? '#111' : '#fff', color: categoryFilter === cat ? '#fff' : '#111', border: '1px solid #111', cursor: 'pointer', borderRadius: '20px', fontSize: '13px' }}>{cat}</button>
                                    ))}
                                </div>
                                <main style={{ padding: '40px 5%' }}>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '40px' }}>
                                       {filteredProducts.map((product: Product) => (
    <div
        key={product.id}
        onClick={() => {
            setSelectedProductPage(product);
            setActiveImageIndex(0);
        }}
        style={{ display: 'flex', flexDirection: 'column', gap: '10px', cursor: 'pointer', position: 'relative' }}
    >
        {isAdminOpen && (
            <button onClick={(e) => handleDeleteProduct(product.id, product.name, e)} style={{ position: 'absolute', top: '15px', right: '15px', background: '#D9534F', color: '#fff', border: 'none', padding: '8px 12px', fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase', cursor: 'pointer', zIndex: 5 }}>✕ Delete Item</button>
        )}
        <div style={{ width: '100%', height: '380px', overflow: 'hidden' }}>
            <img
                src={
                    product.imageUrls && product.imageUrls.length > 0
                        ? product.imageUrls[0]
                        : (product as any).imageUrl || ''
                }
                alt={product.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
        </div>
        <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '8px' }}>
                <h3 style={{ margin: 0, fontSize: '15px', fontWeight: '600', textTransform: 'uppercase' }}>{product.name}</h3>
                <strong style={{ fontSize: '16px' }}>${product.price}</strong>
            </div>
            <span style={{ fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase', marginTop: 'auto', borderBottom: '1px solid #111', width: 'fit-content' }}>View Garment →</span>
        </div>
    </div>
))}
                                    </div>
                                </main>
                            </div>
                        )}
                    </>
                )}

                {currentTab === 'profile' && (
                    <div style={{ maxWidth: '500px', margin: '60px auto', background: '#fff', padding: '40px', border: '1px solid #eee' }}>
                        <h2 style={{ margin: 0, fontSize: '20px', textAlign: 'center' }}>@Idowu_66</h2>
                        <p style={{ color: '#888', fontSize: '13px', textAlign: 'center', margin: '5px 0 20px 0' }}>Founder & Creator</p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', fontSize: '14px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Brand Email:</span><strong>{MY_EMAIL}</strong></div>
                        </div>
                    </div>
                )}

                {currentTab === 'contact' && (
                    <div style={{ maxWidth: '500px', margin: '60px auto', background: '#fff', padding: '40px', border: '1px solid #eee' }}>
                        <h2 style={{ fontSize: '20px', textTransform: 'uppercase', letterSpacing: '1px', margin: '0 0 10px 0', textAlign: 'center' }}>Contact Operations</h2>
                        <form onSubmit={handleContactSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            <input type="text" placeholder="Full Name" value={contactName} onChange={e => setContactName(e.target.value)} required style={{ padding: '12px', border: '1px solid #ccc' }} />
                            <input type="email" placeholder="Email Address" value={contactEmail} onChange={e => setContactEmail(e.target.value)} required style={{ padding: '12px', border: '1px solid #ccc' }} />
                            <textarea placeholder="Write message..." value={contactMessage} onChange={e => setContactMessage(e.target.value)} required rows={5} style={{ padding: '12px', border: '1px solid #ccc', fontFamily: 'inherit' }} />
                            <button type="submit" style={{ background: '#111', color: '#fff', border: 'none', padding: '14px', fontWeight: 'bold', textTransform: 'uppercase' }}>Send Message</button>
                        </form>
                    </div>
                )}
            </div>

            <footer style={{ background: '#fff', borderTop: '1px solid #eee', padding: '25px 5%', textAlign: 'center', color: '#aaa', fontSize: '12px' }}>
                © {new Date().getFullYear()} ZONE_66 CLOTHING CO. ALL RIGHTS RESERVED.
            </footer>

            <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} whatsappNumber={BRAND_WHATSAPP} />
        </div>
    );
};

export default function App() {
    return (
        <CartProvider>
            <StorefrontContent />
        </CartProvider>
    );
}