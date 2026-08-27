import React, { createContext, useContext, useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { useIsPresent } from 'framer-motion';

const HeaderContext = createContext();

export function HeaderProvider({ children }) {
    const [hasPageSearch, setHasPageSearch] = useState(false);

    return (
        <HeaderContext.Provider value={{ hasPageSearch, setHasPageSearch }}>
            {children}
        </HeaderContext.Provider>
    );
}

export const useHeaderContext = () => useContext(HeaderContext);

export const HeaderLeft = ({ children }) => {
    const el = document.getElementById('header-left-portal');
    const isPresent = useIsPresent();
    const [mounted, setMounted] = useState(false);
    useEffect(() => { setMounted(true); }, []);
    if (!mounted || !el || !isPresent) return null;
    return ReactDOM.createPortal(children, el);
};

export const HeaderCenter = ({ children }) => {
    const el = document.getElementById('header-center-portal');
    const { setHasPageSearch } = useHeaderContext();
    const isPresent = useIsPresent();
    const [mounted, setMounted] = useState(false);
    
    useEffect(() => { 
        if (isPresent) {
            setMounted(true); 
            setHasPageSearch(true);
            return () => setHasPageSearch(false);
        }
    }, [setHasPageSearch, isPresent]);
    
    if (!mounted || !el || !isPresent) return null;
    return ReactDOM.createPortal(children, el);
};

export const HeaderRight = ({ children }) => {
    const el = document.getElementById('header-right-portal');
    const isPresent = useIsPresent();
    const [mounted, setMounted] = useState(false);
    useEffect(() => { setMounted(true); }, []);
    if (!mounted || !el || !isPresent) return null;
    return ReactDOM.createPortal(children, el);
};
