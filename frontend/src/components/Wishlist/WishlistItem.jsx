import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useWishlist } from '../../Context/WishlistContext';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import DeleteIcon from '@mui/icons-material/Delete';
import './WishlistItem.css';

const WishlistItem = ({ item }) => {
    const navigate = useNavigate();
    const { removeFromWishlist } = useWishlist();
    const { product } = item;

    const handleRemove = async (e) => {
        e.stopPropagation();
        await removeFromWishlist(product._id);
    };

    const handleClick = () => {
        navigate(`/product/${product._id}`);
    };

    // Get the image URL from the product
    const imageUrl = product.image_url || (product.images && product.images[0]);
    const fullImageUrl = imageUrl ? (imageUrl.startsWith('http') ? imageUrl : `http://localhost:5000${imageUrl}`) : '/placeholder.jpg';

    return (
        
        <Card className="wishlist-item" onClick={handleClick}>
            <CardMedia
                component="img"
                height="200"
                image={fullImageUrl}
                alt={product.name}
                onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = '/placeholder.jpg';
                }}
                sx={{ objectFit: 'contain', padding: '1rem' }}
            />
            <CardContent>
                <div className="wishlist-item-header">
                    <Typography variant="h6" component="h2" noWrap sx={{ fontWeight: 'bold', color: '#1e293b' }}>
                        {product.name}
                    </Typography>
                    <IconButton 
                        onClick={handleRemove}
                        size="small"
                        color="error"
                        className="remove-button"
                        sx={{ mt: -0.5 }}
                    >
                        <DeleteIcon />
                    </IconButton>
                </div>
                <Typography variant="body2" color="text.secondary" noWrap sx={{ mb: 1 }}>
                    {product.description}
                </Typography>
                
                {product.size && (
                    <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1 }}>
                        Size: {product.size.breadth}x{product.size.height} {product.unit?.name || ''}
                    </Typography>
                )}

                <div className="wishlist-item-price-row" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Typography variant="h6" color="primary" sx={{ fontWeight: 'bold', color: '#10b981' }}>
                        ₹{product.new_price || product.price}
                    </Typography>
                    {product.old_price && (
                        <Typography variant="body2" color="text.secondary" sx={{ textDecoration: 'line-through' }}>
                            ₹{product.old_price}
                        </Typography>
                    )}
                </div>
            </CardContent>
        </Card>
    );
};

export default WishlistItem;
