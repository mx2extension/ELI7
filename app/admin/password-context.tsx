'use client';
import { createContext, useContext } from 'react';
export const AdminPasswordContext = createContext('');
export function useAdminPassword() { return useContext(AdminPasswordContext); }
export function adminPasswordHeader(password: string) { return encodeURIComponent(password); }
