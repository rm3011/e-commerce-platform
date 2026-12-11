import { NextResponse } from 'next/server';
import { supabase } from '@/lib/db';
import bcrypt from 'bcryptjs';

export async function GET() {
  try {
    // Check if we have any users
    const { count: userCount, error: userError } = await supabase
      .from('users')
      .select('*', { count: 'exact', head: true });

    if (userError) {
      return NextResponse.json({ 
        error: 'Database not initialized. Please run SQL schema first.',
        details: userError 
      }, { status: 500 });
    }

    // If no users, create default users
    if (userCount === 0) {
      const sellerPassword = await bcrypt.hash('seller123', 10);
      const userPassword = await bcrypt.hash('user123', 10);
      
      const { error: insertError } = await supabase
        .from('users')
        .insert([
          {
            email: 'seller@aura.com',
            password: sellerPassword,
            name: 'Demo Seller',
            role: 'seller'
          },
          {
            email: 'user@aura.com',
            password: userPassword,
            name: 'Demo User',
            role: 'user'
          }
        ]);
      
      if (insertError) {
        return NextResponse.json({ error: insertError.message }, { status: 500 });
      }
    }

    // Check if we have any products
    const { count: productCount, error: productError } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true });

    if (productError) {
      return NextResponse.json({ error: productError.message }, { status: 500 });
    }

    // If no products, add sample products
    if (productCount === 0) {
      const { data: seller } = await supabase
        .from('users')
        .select('id')
        .eq('email', 'seller@aura.com')
        .single();

      const sampleProducts = [
        {
          name: "Luxury Silk Scarf",
          description: "Beautiful handcrafted silk scarf",
          price: 89.99,
          original_price: 129.99,
          category: "Accessories",
          images: ["https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=400"],
          stock: 25,
          is_new: true,
          seller_id: seller?.id || 1,
          rating: 4.5,
          reviews: 128
        },
        {
          name: "Designer Handbag",
          description: "Premium leather handbag",
          price: 299.99,
          original_price: 499.99,
          category: "Bags",
          images: ["https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=400"],
          stock: 10,
          is_new: true,
          seller_id: seller?.id || 1,
          rating: 4.8,
          reviews: 245
        },
        {
          name: "Classic Watch",
          description: "Elegant timepiece",
          price: 199.99,
          original_price: 299.99,
          category: "Watches",
          images: ["https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=400"],
          stock: 15,
          is_new: false,
          seller_id: seller?.id || 1,
          rating: 4.7,
          reviews: 189
        }
      ];

      const { error: insertError } = await supabase
        .from('products')
        .insert(sampleProducts);

      if (insertError) {
        return NextResponse.json({ error: insertError.message }, { status: 500 });
      }
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Database initialized successfully',
      users_created: userCount === 0,
      products_created: productCount === 0
    });
  } catch (error) {
    console.error('Init error:', error);
    return NextResponse.json({ error: 'Initialization failed' }, { status: 500 });
  }
}