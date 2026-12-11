import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

// Generate unique order number
function generateOrderNumber(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `ORD-${timestamp}-${random}`;
}

// Create new order
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { items, shippingAddress, phone, notes, totalAmount } = await request.json();

    if (!items || items.length === 0) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 });
    }

    if (!shippingAddress) {
      return NextResponse.json({ error: 'Shipping address required' }, { status: 400 });
    }

    const orderNumber = generateOrderNumber();

    // Create order
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        order_number: orderNumber,
        user_id: user.id,
        user_name: user.name,
        user_email: user.email,
        total_amount: totalAmount,
        shipping_address: shippingAddress,
        phone: phone || null,
        notes: notes || null
      })
      .select()
      .single();

    if (orderError || !order) throw orderError;

    // Create order items - Get seller_id from the product
    for (const item of items) {
      // First, get the product's seller_id
      const { data: product, error: productError } = await supabase
        .from('products')
        .select('seller_id')
        .eq('id', item.id)
        .single();
      
      const sellerId = product?.seller_id || 1;
      
      const { error: itemError } = await supabase
        .from('order_items')
        .insert({
          order_id: order.id,
          product_id: item.id,
          product_name: item.name,
          product_image: item.image,
          quantity: item.quantity,
          price: item.price,
          seller_id: sellerId,
          status: 'pending'
        });

      if (itemError) throw itemError;
    }

    return NextResponse.json({ 
      success: true, 
      order: order,
      message: 'Order placed successfully!' 
    });

  } catch (error) {
    console.error('Error creating order:', error);
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
  }
}

// Get user's orders
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get orders
    const { data: orders, error: ordersError } = await supabase
      .from('orders')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (ordersError) throw ordersError;

    // Get order items for each order
    const ordersWithItems = await Promise.all(
      (orders || []).map(async (order) => {
        const { data: items, error: itemsError } = await supabase
          .from('order_items')
          .select('*')
          .eq('order_id', order.id)
          .order('id', { ascending: true });

        if (itemsError) throw itemsError;

        return {
          ...order,
          items: items || []
        };
      })
    );

    return NextResponse.json(ordersWithItems || []);

  } catch (error) {
    console.error('Error fetching orders:', error);
    return NextResponse.json([]);
  }
}