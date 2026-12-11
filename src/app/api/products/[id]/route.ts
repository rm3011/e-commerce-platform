import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const productId = parseInt(id);
    
    if (isNaN(productId)) {
      return NextResponse.json(
        { error: 'Invalid product ID' },
        { status: 400 }
      );
    }
    
    // Fetch product with seller info
    const { data: product, error } = await supabase
      .from('products')
      .select(`
        *,
        seller:users!seller_id (
          name,
          email
        )
      `)
      .eq('id', productId)
      .single();
    
    if (error) {
      console.error('Supabase error:', error);
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }
    
    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }
    
    // Format the response
    const formattedProduct = {
      id: product.id,
      name: product.name,
      description: product.description || '',
      price: parseFloat(product.price),
      original_price: product.original_price ? parseFloat(product.original_price) : null,
      category: product.category,
      images: product.images || [],
      stock: product.stock || 0,
      is_new: product.is_new || false,
      rating: product.rating || 0,
      reviews: product.reviews || 0,
      seller_id: product.seller_id,
      seller_name: product.seller?.name || 'Seller',
      created_at: product.created_at
    };
    
    return NextResponse.json(formattedProduct);
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}