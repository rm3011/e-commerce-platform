import { NextResponse } from 'next/server';
import { supabase } from '@/lib/db';

export async function GET() {
  const results: any = {};
  
  try {
    // Test 1: Check if supabase client is initialized
    results.supabaseClient = !!supabase;
    
    // Test 2: Try to fetch from users table
    const { data: users, error: usersError } = await supabase
      .from('users')
      .select('count')
      .limit(1);
    
    results.usersTable = {
      exists: !usersError,
      error: usersError?.message,
      data: users
    };
    
    // Test 3: Try to fetch from products table
    const { data: products, error: productsError } = await supabase
      .from('products')
      .select('count')
      .limit(1);
    
    results.productsTable = {
      exists: !productsError,
      error: productsError?.message,
      data: products
    };
    
    // Test 4: Check environment variables (without exposing values)
    results.env = {
      hasUrl: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
      hasServiceKey: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
      urlPrefix: process.env.NEXT_PUBLIC_SUPABASE_URL?.substring(0, 20) + '...'
    };
    
    return NextResponse.json(results);
  } catch (error) {
    return NextResponse.json({ 
      error: error instanceof Error ? error.message : String(error),
      results 
    }, { status: 500 });
  }
}