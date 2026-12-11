import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

// GET - Fetch seller's products
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    
    if (!user || user.role !== 'seller') {
      return NextResponse.json(
        { error: 'Unauthorized. Seller access required.' },
        { status: 401 }
      );
    }
    
    const { data: products, error } = await supabase
      .from('products')
      .select('*')
      .eq('seller_id', user.id)
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Error fetching seller products:', error);
      return NextResponse.json(
        { error: 'Failed to fetch products' },
        { status: 500 }
      );
    }
    
    return NextResponse.json(products || []);
  } catch (error) {
    console.error('Unexpected error:', error);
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
    
    if (!user || user.role !== 'seller') {
      return NextResponse.json(
        { error: 'Unauthorized. Seller access required.' },
        { status: 401 }
      );
    }
    
    const body = await request.json();
    const { name, description, price, originalPrice, category, images, stock, isNew } = body;
    
    // Validate required fields
    if (!name || !price || !category) {
      return NextResponse.json(
        { error: 'Missing required fields: name, price, and category are required' },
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
        rating: 0,
        reviews: 0
      })
      .select()
      .single();
    
    if (insertError) {
      console.error('Error creating product:', insertError);
      return NextResponse.json(
        { error: 'Failed to create product: ' + insertError.message },
        { status: 500 }
      );
    }
    
    return NextResponse.json(
      { success: true, product, message: 'Product created successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error in POST:', error);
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
    
    if (!user || user.role !== 'seller') {
      return NextResponse.json(
        { error: 'Unauthorized. Seller access required.' },
        { status: 401 }
      );
    }
    
    const body = await request.json();
    const { id, name, description, price, originalPrice, category, images, stock, isNew } = body;
    
    if (!id) {
      return NextResponse.json(
        { error: 'Product ID is required' },
        { status: 400 }
      );
    }
    
    // Verify product belongs to seller
    const { data: existingProduct, error: checkError } = await supabase
      .from('products')
      .select('seller_id')
      .eq('id', id)
      .single();
    
    if (checkError || !existingProduct) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }
    
    if (existingProduct.seller_id !== user.id) {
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
      .eq('id', id)
      .select()
      .single();
    
    if (updateError) {
      console.error('Error updating product:', updateError);
      return NextResponse.json(
        { error: 'Failed to update product' },
        { status: 500 }
      );
    }
    
    return NextResponse.json(
      { success: true, product, message: 'Product updated successfully' }
    );
  } catch (error) {
    console.error('Error in PUT:', error);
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
    
    if (!user || user.role !== 'seller') {
      return NextResponse.json(
        { error: 'Unauthorized. Seller access required.' },
        { status: 401 }
      );
    }
    
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json(
        { error: 'Product ID is required' },
        { status: 400 }
      );
    }
    
    // Verify product belongs to seller
    const { data: existingProduct, error: checkError } = await supabase
      .from('products')
      .select('seller_id')
      .eq('id', parseInt(id))
      .single();
    
    if (checkError || !existingProduct) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }
    
    if (existingProduct.seller_id !== user.id) {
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
      console.error('Error deleting product:', deleteError);
      return NextResponse.json(
        { error: 'Failed to delete product' },
        { status: 500 }
      );
    }
    
    return NextResponse.json(
      { success: true, message: 'Product deleted successfully' }
    );
  } catch (error) {
    console.error('Error in DELETE:', error);
    return NextResponse.json(
      { error: 'Invalid request' },
      { status: 400 }
    );
  }
}