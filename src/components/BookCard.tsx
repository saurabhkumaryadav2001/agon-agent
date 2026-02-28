import { ShoppingCart, Heart, BookOpen } from 'lucide-react';
import type { Book } from '../context/AppContext';
import { useApp } from '../context/AppContext';

interface BookCardProps {
  book: Book;
}

export default function BookCard({ book }: BookCardProps) {
  const { addToCart, cart, apiUrl } = useApp();
  const inCart = cart.some((item) => item.book.id === book.id);

  const imageUrl = book.image
    ? book.image.startsWith('/uploads/') ? `${apiUrl.replace('/api', '')}${book.image}` : book.image
    : '';

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 group">
      {/* Image */}
      <div className="relative h-56 overflow-hidden bg-gray-100">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={book.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <BookOpen className="w-16 h-16 text-gray-300" />
          </div>
        )}
        
        {/* Condition Badge */}
        {book.condition && (
          <div className="absolute top-3 left-3">
            <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
              book.condition === 'New' ? 'bg-emerald-100 text-emerald-700' :
              book.condition === 'Like New' ? 'bg-blue-100 text-blue-700' :
              book.condition === 'Good' ? 'bg-amber-100 text-amber-700' :
              'bg-gray-100 text-gray-700'
            }`}>
              {book.condition}
            </span>
          </div>
        )}

        {/* Wishlist Button */}
        <button className="absolute top-3 right-3 w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-red-50 transition-colors">
          <Heart className="w-4 h-4 text-gray-600 hover:text-red-500" />
        </button>

        {/* Quick Add Overlay */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <button
            onClick={() => addToCart(book)}
            disabled={inCart}
            className={`px-6 py-2 rounded-full font-medium transition-all ${
              inCart
                ? 'bg-emerald-500 text-white'
                : 'bg-white text-gray-900 hover:bg-emerald-500 hover:text-white'
            }`}
          >
            {inCart ? 'Added to Cart' : 'Add to Cart'}
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        {/* Category */}
        <span className="text-xs font-medium text-emerald-600 uppercase tracking-wide">
          {book.category}
        </span>

        {/* Title */}
        <h3 className="text-lg font-bold text-gray-900 mt-1 mb-1 line-clamp-2">
          {book.title}
        </h3>

        {/* Author */}
        <p className="text-sm text-gray-500 mb-3">by {book.author}</p>

        {/* Seller */}
        {book.seller && (
          <p className="text-xs text-gray-400 mb-3">
            Sold by <span className="text-emerald-600">{book.seller}</span>
          </p>
        )}

        {/* Rating */}
        <div className="flex items-center space-x-1 mb-4">
          {[...Array(5)].map((_, i) => (
            <svg
              key={i}
              className={`w-4 h-4 ${i < Math.floor(book.rating) ? 'text-amber-400 fill-amber-400' : 'text-gray-300'}`}
              viewBox="0 0 20 20"
            >
              <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
            </svg>
          ))}
          <span className="text-sm text-gray-500 ml-1">({book.rating})</span>
        </div>

        {/* Price & Cart */}
        <div className="flex items-center justify-between">
          <div className="flex items-baseline space-x-2">
            <span className="text-xl font-bold text-gray-900">
              ₹{book.price}
            </span>
            {book.originalPrice && (
              <span className="text-sm text-gray-400 line-through">
                ₹{book.originalPrice}
              </span>
            )}
          </div>
          
          <button
            onClick={() => addToCart(book)}
            disabled={inCart}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
              inCart
                ? 'bg-emerald-100 text-emerald-600'
                : 'bg-emerald-600 text-white hover:bg-emerald-700'
            }`}
          >
            <ShoppingCart className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
