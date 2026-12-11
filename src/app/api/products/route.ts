import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

// GET all products (public)
export async function GET() {
  try {
    const { data: products, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Supabase error:', error);
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json(products || []);
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST - Create new product
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    
    if (!user || (user.role !== 'seller' && user.role !== 'admin')) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    const body = await request.json();
    const { name, description, price, originalPrice, category, images, stock, isNew } = body;
    
    // Validate
    if (!name || !price || !category) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }
    
    const { data: product, error: insertError } = await supabase
      .from('products')
      .insert({
        name,
        description: description || null,
        price: parseFloat(price),
        original_price: originalPrice ? parseFloat(originalPrice) : null,
        category,
        images: images || [],
        stock: stock || 0,
        is_new: isNew || false,
        seller_id: user.id,
      })
      .select()
      .single();
    
    if (insertError) {
      console.error('Insert error:', insertError);
      return NextResponse.json(
        { error: 'Failed to create product', details: insertError.message },
        { status: 500 }
      );
    }
    
    return NextResponse.json({ 
      success: true, 
      product,
      message: 'Product created successfully' 
    }, { status: 201 });
    
  } catch (error) {
    console.error('POST error:', error);
    return NextResponse.json(
      { error: 'Invalid request data' },
      { status: 400 }
    );
  }
}

// PUT - Update product
export async function PUT(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    
    if (!user || (user.role !== 'seller' && user.role !== 'admin')) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json(
        { error: 'Product ID required' },
        { status: 400 }
      );
    }
    
    const body = await request.json();
    const { name, description, price, originalPrice, category, images, stock, isNew } = body;
    
    // Check if product exists and belongs to seller
    const { data: existing, error: checkError } = await supabase
      .from('products')
      .select('seller_id')
      .eq('id', parseInt(id))
      .single();
    
    if (checkError || !existing) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }
    
    if (existing.seller_id !== user.id && user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized to edit this product' },
        { status: 401 }
      );
    }
    
    const { data: product, error: updateError } = await supabase
      .from('products')
      .update({
        name,
        description: description || null,
        price: parseFloat(price),
        original_price: originalPrice ? parseFloat(originalPrice) : null,
        category,
        images: images || [],
        stock: stock || 0,
        is_new: isNew || false,
        updated_at: new Date()
      })
      .eq('id', parseInt(id))
      .select()
      .single();
    
    if (updateError) {
      console.error('Update error:', updateError);
      return NextResponse.json(
        { error: 'Failed to update product' },
        { status: 500 }
      );
    }
    
    return NextResponse.json({ 
      success: true, 
      product,
      message: 'Product updated successfully' 
    });
    
  } catch (error) {
    console.error('PUT error:', error);
    return NextResponse.json(
      { error: 'Invalid request data' },
      { status: 400 }
    );
  }
}

// DELETE - Delete product
export async function DELETE(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    
    if (!user || (user.role !== 'seller' && user.role !== 'admin')) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json(
        { error: 'Product ID required' },
        { status: 400 }
      );
    }
    
    // Check if product belongs to seller
    const { data: existing, error: checkError } = await supabase
      .from('products')
      .select('seller_id')
      .eq('id', parseInt(id))
      .single();
    
    if (checkError || !existing) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }
    
    if (existing.seller_id !== user.id && user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized to delete this product' },
        { status: 401 }
      );
    }
    
    const { error: deleteError } = await supabase
      .from('products')
      .delete()
      .eq('id', parseInt(id));
    
    if (deleteError) {
      console.error('Delete error:', deleteError);
      return NextResponse.json(
        { error: 'Failed to delete product' },
        { status: 500 }
      );
    }
    
    return NextResponse.json({ 
      success: true, 
      message: 'Product deleted successfully' 
    });
    
  } catch (error) {
    console.error('DELETE error:', error);
    return NextResponse.json(
      { error: 'Invalid request' },
      { status: 400 }
    );
  }
}