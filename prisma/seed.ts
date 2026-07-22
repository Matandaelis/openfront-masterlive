import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  try {
    // Create countries
    const countries = await Promise.all([
      prisma.country.upsert({
        where: { iso2: 'US' },
        update: {},
        create: {
          name: 'United States',
          iso2: 'US',
          iso3: 'USA',
          numCode: 840,
        },
      }),
      prisma.country.upsert({
        where: { iso2: 'GB' },
        update: {},
        create: {
          name: 'United Kingdom',
          iso2: 'GB',
          iso3: 'GBR',
          numCode: 826,
        },
      }),
      prisma.country.upsert({
        where: { iso2: 'CA' },
        update: {},
        create: {
          name: 'Canada',
          iso2: 'CA',
          iso3: 'CAN',
          numCode: 124,
        },
      }),
      prisma.country.upsert({
        where: { iso2: 'AU' },
        update: {},
        create: {
          name: 'Australia',
          iso2: 'AU',
          iso3: 'AUS',
          numCode: 36,
        },
      }),
    ]);

    console.log(`✅ Created ${countries.length} countries`);

    // Create currencies
    const currencies = await Promise.all([
      prisma.currency.upsert({
        where: { code: 'USD' },
        update: {},
        create: {
          code: 'USD',
          name: 'US Dollar',
          symbol: '$',
          symbolNative: '$',
        },
      }),
      prisma.currency.upsert({
        where: { code: 'GBP' },
        update: {},
        create: {
          code: 'GBP',
          name: 'British Pound',
          symbol: '£',
          symbolNative: '£',
        },
      }),
      prisma.currency.upsert({
        where: { code: 'CAD' },
        update: {},
        create: {
          code: 'CAD',
          name: 'Canadian Dollar',
          symbol: 'C$',
          symbolNative: '$',
        },
      }),
      prisma.currency.upsert({
        where: { code: 'AUD' },
        update: {},
        create: {
          code: 'AUD',
          name: 'Australian Dollar',
          symbol: 'A$',
          symbolNative: '$',
        },
      }),
    ]);

    console.log(`✅ Created ${currencies.length} currencies`);

    // Create regions with tax rates
    const regions = await Promise.all([
      prisma.region.upsert({
        where: { code: 'NA' },
        update: {},
        create: {
          name: 'North America',
          code: 'NA',
          currencyId: currencies[0].id, // USD
          taxRate: 0.0875, // 8.75%
          taxCode: 'US_SALES_TAX',
          giftCardsTaxable: true,
          automaticTaxes: true,
          countries: {
            connect: [
              { iso2: 'US' },
              { iso2: 'CA' },
            ],
          },
        },
      }),
      prisma.region.upsert({
        where: { code: 'EU' },
        update: {},
        create: {
          name: 'Europe',
          code: 'EU',
          currencyId: currencies[1].id, // GBP
          taxRate: 0.2, // 20%
          taxCode: 'UK_VAT',
          giftCardsTaxable: true,
          automaticTaxes: true,
          countries: {
            connect: [
              { iso2: 'GB' },
            ],
          },
        },
      }),
      prisma.region.upsert({
        where: { code: 'APAC' },
        update: {},
        create: {
          name: 'Asia Pacific',
          code: 'APAC',
          currencyId: currencies[3].id, // AUD
          taxRate: 0.1, // 10%
          taxCode: 'AU_GST',
          giftCardsTaxable: true,
          automaticTaxes: true,
          countries: {
            connect: [
              { iso2: 'AU' },
            ],
          },
        },
      }),
    ]);

    console.log(`✅ Created ${regions.length} regions`);

    // Create product categories
    const categories = await Promise.all([
      prisma.productCategory.upsert({
        where: { handle: 'electronics' },
        update: {},
        create: {
          title: 'Electronics',
          handle: 'electronics',
          isActive: true,
        },
      }),
      prisma.productCategory.upsert({
        where: { handle: 'clothing' },
        update: {},
        create: {
          title: 'Clothing',
          handle: 'clothing',
          isActive: true,
        },
      }),
      prisma.productCategory.upsert({
        where: { handle: 'home' },
        update: {},
        create: {
          title: 'Home & Garden',
          handle: 'home',
          isActive: true,
        },
      }),
    ]);

    console.log(`✅ Created ${categories.length} product categories`);

    // Create products
    const products = await Promise.all([
      prisma.product.upsert({
        where: { handle: 'wireless-headphones' },
        update: {},
        create: {
          title: 'Wireless Headphones',
          handle: 'wireless-headphones',
          description: JSON.stringify([
            {
              type: 'paragraph',
              children: [
                {
                  text: 'Premium noise-cancelling wireless headphones with 30-hour battery life',
                },
              ],
            },
          ]),
          isGiftcard: false,
          discountable: true,
          status: 'published',
          productCategories: {
            connect: [{ id: categories[0].id }],
          },
        },
      }),
      prisma.product.upsert({
        where: { handle: 'cotton-tshirt' },
        update: {},
        create: {
          title: 'Cotton T-Shirt',
          handle: 'cotton-tshirt',
          description: JSON.stringify([
            {
              type: 'paragraph',
              children: [
                {
                  text: 'Comfortable 100% organic cotton t-shirt, available in multiple colors',
                },
              ],
            },
          ]),
          isGiftcard: false,
          discountable: true,
          status: 'published',
          productCategories: {
            connect: [{ id: categories[1].id }],
          },
        },
      }),
      prisma.product.upsert({
        where: { handle: 'desk-lamp' },
        update: {},
        create: {
          title: 'LED Desk Lamp',
          handle: 'desk-lamp',
          description: JSON.stringify([
            {
              type: 'paragraph',
              children: [
                {
                  text: 'Energy-efficient LED desk lamp with adjustable brightness and color temperature',
                },
              ],
            },
          ]),
          isGiftcard: false,
          discountable: true,
          status: 'published',
          productCategories: {
            connect: [{ id: categories[2].id }],
          },
        },
      }),
    ]);

    console.log(`✅ Created ${products.length} products`);

    // Create product variants with inventory
    const variants = [
      await prisma.productVariant.create({
        data: {
          productId: products[0].id,
          title: 'Black',
          sku: 'HEADPHONE-BLK-001',
          barcode: '1234567890001',
          originCountry: 'US',
          inventoryQuantity: 50,
          manageInventory: true,
          allowBackorder: false,
          hsCode: '8517.62',
          prices: {
            create: [
              {
                amount: 19900,
                currencyId: currencies[0].id, // USD
                regionId: regions[0].id,
              },
              {
                amount: 15990,
                currencyId: currencies[1].id, // GBP
                regionId: regions[1].id,
              },
            ],
          },
        },
      }),
      await prisma.productVariant.create({
        data: {
          productId: products[1].id,
          title: 'Medium Gray',
          sku: 'TSHIRT-M-GRY-001',
          barcode: '1234567890002',
          originCountry: 'US',
          inventoryQuantity: 200,
          manageInventory: true,
          allowBackorder: true,
          hsCode: '6109.10',
          prices: {
            create: [
              {
                amount: 2999,
                currencyId: currencies[0].id, // USD
                regionId: regions[0].id,
              },
              {
                amount: 2399,
                currencyId: currencies[1].id, // GBP
                regionId: regions[1].id,
              },
            ],
          },
        },
      }),
      await prisma.productVariant.create({
        data: {
          productId: products[2].id,
          title: 'White',
          sku: 'LAMP-LED-WH-001',
          barcode: '1234567890003',
          originCountry: 'US',
          inventoryQuantity: 75,
          manageInventory: true,
          allowBackorder: false,
          hsCode: '9405.40',
          prices: {
            create: [
              {
                amount: 4999,
                currencyId: currencies[0].id, // USD
                regionId: regions[0].id,
              },
              {
                amount: 3999,
                currencyId: currencies[1].id, // GBP
                regionId: regions[1].id,
              },
            ],
          },
        },
      }),
    ];

    console.log(`✅ Created ${variants.length} product variants with pricing`);

    // Create shipping options for each region
    const shippingOptions = [
      await prisma.shippingOption.upsert({
        where: { uniqueKey: 'std-ship-na-001' },
        update: {
          name: 'Standard Shipping - North America',
          amount: 999,
          data: JSON.stringify({ carrier: 'USPS', delivery: '5-7 business days' }),
        },
        create: {
          name: 'Standard Shipping - North America',
          uniqueKey: 'std-ship-na-001',
          regionId: regions[0].id,
          amount: 999, // $9.99
          priceType: 'flat_rate',
          data: JSON.stringify({ carrier: 'USPS', delivery: '5-7 business days' }),
        },
      }),
      await prisma.shippingOption.upsert({
        where: { uniqueKey: 'exp-ship-na-001' },
        update: {
          name: 'Express Shipping - North America',
          amount: 1999,
          data: JSON.stringify({ carrier: 'FedEx', delivery: '2-3 business days' }),
        },
        create: {
          name: 'Express Shipping - North America',
          uniqueKey: 'exp-ship-na-001',
          regionId: regions[0].id,
          amount: 1999, // $19.99
          priceType: 'flat_rate',
          data: JSON.stringify({ carrier: 'FedEx', delivery: '2-3 business days' }),
        },
      }),
      await prisma.shippingOption.upsert({
        where: { uniqueKey: 'std-ship-eu-001' },
        update: {
          name: 'Standard Shipping - Europe',
          amount: 1299,
          data: JSON.stringify({ carrier: 'Royal Mail', delivery: '5-7 business days' }),
        },
        create: {
          name: 'Standard Shipping - Europe',
          uniqueKey: 'std-ship-eu-001',
          regionId: regions[1].id,
          amount: 1299, // £12.99
          priceType: 'flat_rate',
          data: JSON.stringify({ carrier: 'Royal Mail', delivery: '5-7 business days' }),
        },
      }),
    ];

    console.log(`✅ Created ${shippingOptions.length} shipping options`);

    // Create a test user with address
    // Password hash for "password123"
    const passwordHash = '$2b$10$K7L1OJ45/4Y2nIvhRVpCe.sSrv7DRZAsV7r0LacJLcHMu8S1/XeNW';
    
    const user = await prisma.user.upsert({
      where: { email: 'customer@example.com' },
      update: { name: 'John Doe' },
      create: {
        email: 'customer@example.com',
        name: 'John Doe',
        password: passwordHash,
      },
    });

    console.log(`✅ Created test customer: ${user.email}`);

    // Create admin user
    const adminUser = await prisma.user.upsert({
      where: { email: 'admin@example.com' },
      update: { name: 'Admin User' },
      create: {
        email: 'admin@example.com',
        name: 'Admin User',
        password: passwordHash,
      },
    });

    console.log(`✅ Created admin user: ${adminUser.email}`);

    // Create tax rates
    const taxRates = [
      await prisma.taxRate.create({
        data: {
          name: 'US Standard Sales Tax',
          rate: 0.0875,
          regionId: regions[0].id,
        },
      }),
      await prisma.taxRate.create({
        data: {
          name: 'UK Standard VAT',
          rate: 0.2,
          regionId: regions[1].id,
        },
      }),
      await prisma.taxRate.create({
        data: {
          name: 'AU Standard GST',
          rate: 0.1,
          regionId: regions[2].id,
        },
      }),
    ];

    console.log(`✅ Created ${taxRates.length} tax rates`);

    console.log('\n🎉 Database seeding completed successfully!');
    console.log('\n📊 Seeded Data Summary:');
    console.log(`   • Countries: ${countries.length}`);
    console.log(`   • Currencies: ${currencies.length}`);
    console.log(`   • Regions: ${regions.length}`);
    console.log(`   • Product Categories: ${categories.length}`);
    console.log(`   • Products: ${products.length}`);
    console.log(`   • Product Variants: ${variants.length}`);
    console.log(`   • Shipping Options: ${shippingOptions.length}`);
    console.log(`   • Tax Rates: ${taxRates.length}`);
    console.log(`   • Users: 2`);
    console.log('\n✨ Test Credentials:');
    console.log(`   Customer: customer@example.com / password123`);
    console.log(`   Admin: admin@example.com / password123`);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

main().finally(async () => {
  await prisma.$disconnect();
});
