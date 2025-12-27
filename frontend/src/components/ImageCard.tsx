import React from 'react';

export default function ImageCard() {
    return (
        <div className="w-full h-full relative overflow-hidden bg-stone-200">
            <img
                src="https://images.unsplash.com/photo-1544816155-12df9643f363?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80"
                alt="Vintage Desk"
                className="w-full h-full object-cover opacity-80 sepia hover:sepia-0 transition-all duration-700 hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent pointer-events-none"></div>
            <div className="absolute bottom-4 left-4 text-white font-serif italic text-lg z-10 drop-shadow-md">
                "The ink that writes history."
            </div>
        </div>
    );
}
