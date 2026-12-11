import { NextResponse } from 'next/server';
import { supabase } from '@/lib/db';

export async function GET() {
  try {
    // Test connection
    const { data, error } = await supabase
      .from('users')
      .select('count')
      .limit(1);
    
    if (error) {
      return NextResponse.json({ 
        status: 'error', 
        message: error.message,
        details: error 
      }, { status: 500 });
    }
    
    // Check if products table exists
    const { data: products, error: productsError } = await supabase
      .from('products')
      .select('count')
      .limit(1);
    
    return NextResponse.json({ 
      status: 'ok', 
      message: 'Supabase connected successfully',
      usersTableExists: !error,
      productsTableExists: !productsError,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    return NextResponse.json({ 
      status: 'error', 
      message: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}