import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== 'seller')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const { status, trackingNumber, estimatedDelivery } = await request.json();

    // Update order item status
    const { error: updateError } = await supabase
      .from('order_items')
      .update({
        status: status,
        tracking_number: trackingNumber || null,
        estimated_delivery: estimatedDelivery || null,
        updated_at: new Date()
      })
      .eq('id', parseInt(id));

    if (updateError) throw updateError;

    // Add status history
    const { error: historyError } = await supabase
      .from('order_status_history')
      .insert({
        order_item_id: parseInt(id),
        status: status,
        note: 'Status updated by seller'
      });

    if (historyError) throw historyError;

    return NextResponse.json({ success: true, message: 'Order status updated' });

  } catch (error) {
    console.error('Error updating order status:', error);
    return NextResponse.json({ error: 'Failed to update order' }, { status: 500 });
  }
}