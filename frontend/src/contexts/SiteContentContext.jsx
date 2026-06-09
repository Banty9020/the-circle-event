import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const SiteContentContext = createContext();

export const useSiteContent = () => useContext(SiteContentContext);

export const SiteContentProvider = ({ children }) => {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchContent();
  }, []);

  const fetchContent = async () => {
    try {
      const response = await axios.get(`${process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000'}/api/public/content`);
      if (response.data.success) {
        setContent(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch site content:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SiteContentContext.Provider value={{ content, loading }}>
      {children}
    </SiteContentContext.Provider>
  );
};
