import React from 'react';

const Card = ({ children, className = '' }) => (
    <div className={`bg-slate-800/80 backdrop-blur border border-slate-700/50 rounded-xl shadow-lg p-6 ${className}`}>
        {children}
    </div>
);

export default Card;
