import { NextResponse } from 'next/server';
import { supabase } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function GET() {
  try {
    const user = await getCurrentUser();
    
    if (!user || (user.role !== 'seller' && user.role !== 'admin')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let query = supabase
      .from('order_items')
      .select(`
        *,
        orders!inner (
          order_number,
          user_name,
          user_email,
          shipping_address,
          phone,
          created_at
        ),
        products!inner (
          name,
          images,
          price
        )
      `);
    
    if (user.role !== 'admin') {
      // Seller only sees their own products' orders
      query = query.eq('seller_id', user.id);
    }
    
    const { data: orders, error } = await query.order('created_at', { ascending: false });
    
    if (error) throw error;

    // Transform the data to match what the frontend expects
    const transformedOrders = (orders || []).map((order) => ({
      id: order.id,
      order_number: order.orders.order_number,
      product_name: order.products.name,
      product_images: order.products.images || [],
      quantity: order.quantity,
      price: order.price,
      status: order.status || 'pending',
      tracking_number: order.tracking_number,
      estimated_delivery: order.estimated_delivery,
      user_name: order.orders.user_name,
      user_email: order.orders.user_email,
      shipping_address: order.orders.shipping_address,
      phone: order.orders.phone,
      created_at: order.orders.created_at,
    }));

    return NextResponse.json(transformedOrders);

  } catch (error) {
    console.error('Error fetching seller orders:', error);
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
  }
}