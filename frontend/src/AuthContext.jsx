import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from './supabaseClient';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Helper to fetch user profile from Supabase users table
  const fetchUserProfile = async (userId) => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('id, name, phone, role')
        .eq('id', userId)
        .single();
      
      if (error) {
        console.warn('Error fetching user profile from users table:', error.message);
        return null;
      }
      return data;
    } catch (err) {
      console.error('Fetch user profile exception:', err);
      return null;
    }
  };

  // Sync auth state
  useEffect(() => {
    const getInitialSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          const profile = await fetchUserProfile(session.user.id);
          setUser({
            id: session.user.id,
            email: session.user.email,
            ...profile,
          });
        } else {
          setUser(null);
        }
      } catch (err) {
        console.error('Error getting initial session:', err);
      } finally {
        setLoading(false);
      }
    };

    getInitialSession();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      setLoading(true);
      if (session?.user) {
        const profile = await fetchUserProfile(session.user.id);
        setUser({
          id: session.user.id,
          email: session.user.email,
          ...profile,
        });
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const signUpUser = async (email, password, name, phone, role) => {
    // 1. Sign up the user with Supabase Auth
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });
    
    if (error) throw error;
    
    // 2. Insert into custom "users" table ONLY after a session is successfully returned
    if (data.session && data.user) {
      const { error: profileError } = await supabase
        .from('users')
        .insert([{ id: data.user.id, name, phone, role }]);
      
      if (profileError) {
        console.error('Error creating profile entry in users table:', profileError);
        throw profileError;
      }
    } else {
      // If email confirmation is enabled, a session won't be returned immediately.
      // We log a warning if session is not returned, as per user's specific instruction.
      console.warn('Signup completed but session not returned. Profile insert skipped until confirmation.');
    }
    
    return data;
  };

  const signInUser = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    return data;
  };

  const signOutUser = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  return (
    <AuthContext.Provider value={{ user, loading, signUpUser, signInUser, signOutUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
