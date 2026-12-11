import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const orderItemId = parseInt(id);

    // Get order item details with join data
    const { data: orderItem, error: orderError } = await supabase
      .from('order_items')
      .select(`
        *,
        orders!inner (
          order_number,
          user_name,
          user_email,
          shipping_address,
          created_at
        )
      `)
      .eq('id', orderItemId)
      .single();

    if (orderError || !orderItem) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    // Check authorization
    const { data: orderCheck } = await supabase
      .from('orders')
      .select('user_id')
      .eq('id', orderItem.order_id)
      .single();

    if (orderCheck?.user_id !== user.id && orderItem.seller_id !== user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get status history
    const { data: history, error: historyError } = await supabase
      .from('order_status_history')
      .select('*')
      .eq('order_item_id', orderItemId)
      .order('created_at', { ascending: false });

    if (historyError) throw historyError;

    return NextResponse.json({ 
      order: orderItem, 
      history: history || [] 
    });

  } catch (error) {
    console.error('Error tracking order:', error);
    return NextResponse.json({ error: 'Failed to track order' }, { status: 500 });
  }
}