import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/features/keystone/lib';

export async function POST(request: NextRequest) {
  try {
    const { productId, variantId, quantity, promoCode } = await request.json();
    const userId = request.headers.get('x-user-id');

    // Validate input
    if (!productId || !quantity || quantity < 1) {
      return NextResponse.json(
        { error: 'Invalid product or quantity' },
        { status: 400 }
      );
    }

    // Verify product exists
    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: { variants: true },
    });

    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    // Verify variant exists if specified
    if (variantId) {
      const variant = product.variants.find((v) => v.id === variantId);
      if (!variant) {
        return NextResponse.json(
          { error: 'Product variant not found' },
          { status: 404 }
        );
      }
    }

    // Get or create cart for user
    let cart = null;
    if (userId) {
      cart = await prisma.cart.findFirst({
        where: { userId, completedAt: null },
      });

      if (!cart) {
        cart = await prisma.cart.create({
          data: { userId },
        });
      }
    } else {
      // For anonymous users, create a temporary cart
      cart = await prisma.cart.create({
        data: { userId: null },
      });
    }

    // Create line item
    const lineItem = await prisma.lineItem.create({
      data: {
        cartId: cart.id,
        productVariantId: variantId || null,
        quantity,
        metadata: {
          addedFromStream: true,
          promoCode: promoCode || null,
          timestamp: new Date().toISOString(),
        },
      },
    });

    // Apply promo if provided
    if (promoCode) {
      // Verify promo code is valid and applicable
      const promo = await prisma.liveStreamPromotion.findFirst({
        where: {
          code: promoCode,
          isActive: true,
          startsAt: { lte: new Date() },
          OR: [
            { expiresAt: null },
            { expiresAt: { gt: new Date() } },
          ],
        },
      });

      if (!promo) {
        console.warn('[v0] Invalid or expired promo code:', promoCode);
      } else {
        // Update promo usage
        await prisma.liveStreamPromotion.update({
          where: { id: promo.id },
          data: { currentUses: promo.currentUses + 1 },
        });
      }
    }

    return NextResponse.json(
      {
        success: true,
        cartId: cart.id,
        lineItemId: lineItem.id,
        message: 'Item added to cart successfully',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('[v0] Error adding to cart from stream:', error);
    return NextResponse.json(
      { error: 'Failed to add item to cart' },
      { status: 500 }
    );
  }
}
