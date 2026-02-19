import { useEffect, useState, useRef } from 'react';

export default function AnimatedCounter({ value, duration = 1500, prefix = '', suffix = '' }) {
    const [display, setDisplay] = useState(0);
    const ref = useRef(null);
    const hasAnimated = useRef(false);

    useEffect(() => {
        if (hasAnimated.current) { setDisplay(value); return; }
        hasAnimated.current = true;
        let start = 0;
        const increment = value / (duration / 16);
        const timer = setInterval(() => {
            start += increment;
            if (start >= value) { setDisplay(value); clearInterval(timer); }
            else setDisplay(Math.floor(start));
        }, 16);
        return () => clearInterval(timer);
    }, [value, duration]);

    return <span>{prefix}{display.toLocaleString()}{suffix}</span>;
}
