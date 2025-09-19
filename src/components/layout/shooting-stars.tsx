"use client"

import React, { useEffect, useState } from 'react';

const ShootingStars = () => {
    const [stars, setStars] = useState<any[]>([]);

    useEffect(() => {
        const generateStars = () => {
            const newStars = Array.from({ length: 15 }, (_, i) => {
                const style = {
                    top: `${Math.random() * 100}%`,
                    left: `${Math.random() * 100}%`,
                    animationDelay: `${Math.random() * 5}s`,
                    animationDuration: `${2 + Math.random() * 3}s`,
                };
                return <div key={i} className="shooting-star" style={style}></div>;
            });
            setStars(newStars);
        };

        generateStars();
    }, []);

    return <>{stars}</>;
};

export default ShootingStars;
