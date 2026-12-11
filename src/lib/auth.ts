import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import { supabase } from './db';

const JWT_SECRET = process.env.JWT_SECRET!;

if (!JWT_SECRET) {
  throw new Error('JWT_SECRET is required');
}

export interface UserPayload {
  id: number;
  email: string;
  name: string;
  role: 'user' | 'seller';
}

export function signToken(user: UserPayload): string {
  return jwt.sign(user, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token: string): UserPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as UserPayload;
  } catch (error) {
    console.error('Token verification failed:', error);
    return null;
  }
}

export async function getCurrentUser(): Promise<UserPayload | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('aura_token')?.value;
    
    if (!token) return null;
    
    const user = verifyToken(token);
    if (!user) return null;
    
    // Verify user still exists in database
    const { data: dbUser, error } = await supabase
      .from('users')
      .select('id')
      .eq('id', user.id)
      .single();
    
    if (error || !dbUser) return null;
    
    return user;
  } catch (error) {
    console.error('Error getting current user:', error);
    return null;
  }
}

export async function getUserRole(): Promise<string> {
  const user = await getCurrentUser();
  return user?.role || 'guest';
}

export async function isAuthenticated(): Promise<boolean> {
  const user = await getCurrentUser();
  return user !== null;
}

export async function isSeller(): Promise<boolean> {
  const user = await getCurrentUser();
  return user?.role === 'seller';
}

export async function isAdmin(): Promise<boolean> {
  const user = await getCurrentUser();
  return user?.role === 'admin';
}