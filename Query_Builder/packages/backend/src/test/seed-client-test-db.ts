/**
 * Seed script for client test database
 * Populates the test database with sample data for schema introspection tests
 */

import { PrismaClient } from '../generated/client-client';

const clientDb = new PrismaClient({
  datasources: {
    db: {
      url: process.env.CLIENT_DATABASE_URL || 'postgresql://qb_test_user:qb_test_password@localhost:5432/query_builder_client_test'
    }
  }
});

async function seedClientTestDatabase() {
  try {
    console.log('🌱 Seeding client test database...');

    // Create categories
    const electronics = await clientDb.category.create({
      data: {
        name: 'Electronics',
        description: 'Electronic devices and gadgets'
      }
    });

    const clothing = await clientDb.category.create({
      data: {
        name: 'Clothing',
        description: 'Apparel and accessories'
      }
    });

    // Create products
    const laptop = await clientDb.product.create({
      data: {
        name: 'Gaming Laptop',
        description: 'High-performance gaming laptop',
        price: 1299.99,
        sku: 'LAPTOP-001',
        stockLevel: 10,
        categoryId: electronics.id
      }
    });

    const tshirt = await clientDb.product.create({
      data: {
        name: 'Cotton T-Shirt',
        description: 'Comfortable cotton t-shirt',
        price: 29.99,
        sku: 'TSHIRT-001',
        stockLevel: 50,
        categoryId: clothing.id
      }
    });

    // Create customers
    const customer1 = await clientDb.customer.create({
      data: {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        phone: '+1-555-0123',
        address: '123 Main St',
        city: 'New York',
        state: 'NY',
        zipCode: '10001',
        dateOfBirth: new Date('1990-01-15')
      }
    });

    const customer2 = await clientDb.customer.create({
      data: {
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'jane.smith@example.com',
        phone: '+1-555-0456',
        address: '456 Oak Ave',
        city: 'Los Angeles',
        state: 'CA',
        zipCode: '90210'
      }
    });

    // Create orders
    const order1 = await clientDb.order.create({
      data: {
        customerId: customer1.id,
        status: 'DELIVERED',
        totalAmount: 1329.98,
        shippingAddress: '123 Main St, New York, NY 10001',
        billingAddress: '123 Main St, New York, NY 10001'
      }
    });

    const order2 = await clientDb.order.create({
      data: {
        customerId: customer2.id,
        status: 'PROCESSING',
        totalAmount: 59.98,
        shippingAddress: '456 Oak Ave, Los Angeles, CA 90210',
        billingAddress: '456 Oak Ave, Los Angeles, CA 90210'
      }
    });

    // Create order items
    await clientDb.orderItem.create({
      data: {
        orderId: order1.id,
        productId: laptop.id,
        quantity: 1,
        unitPrice: 1299.99,
        totalPrice: 1299.99
      }
    });

    await clientDb.orderItem.create({
      data: {
        orderId: order1.id,
        productId: tshirt.id,
        quantity: 1,
        unitPrice: 29.99,
        totalPrice: 29.99
      }
    });

    await clientDb.orderItem.create({
      data: {
        orderId: order2.id,
        productId: tshirt.id,
        quantity: 2,
        unitPrice: 29.99,
        totalPrice: 59.98
      }
    });

    // Create payments
    await clientDb.payment.create({
      data: {
        orderId: order1.id,
        amount: 1329.98,
        paymentMethod: 'CREDIT_CARD',
        status: 'COMPLETED',
        transactionId: 'TXN-001'
      }
    });

    await clientDb.payment.create({
      data: {
        orderId: order2.id,
        amount: 59.98,
        paymentMethod: 'PAYPAL',
        status: 'PENDING',
        transactionId: 'TXN-002'
      }
    });

    // Create employees
    const manager = await clientDb.employee.create({
      data: {
        firstName: 'Alice',
        lastName: 'Johnson',
        email: 'alice.johnson@company.com',
        phone: '+1-555-0789',
        position: 'Manager',
        department: 'Sales',
        salary: 75000.00,
        hireDate: new Date('2020-01-15')
      }
    });

    await clientDb.employee.create({
      data: {
        firstName: 'Bob',
        lastName: 'Wilson',
        email: 'bob.wilson@company.com',
        phone: '+1-555-0987',
        position: 'Sales Associate',
        department: 'Sales',
        salary: 45000.00,
        hireDate: new Date('2022-03-01'),
        managerId: manager.id
      }
    });

    // Create suppliers
    await clientDb.supplier.create({
      data: {
        name: 'Tech Supplies Inc',
        contactName: 'Mike Chen',
        email: 'mike@techsupplies.com',
        phone: '+1-555-1234',
        address: '789 Industrial Blvd',
        city: 'San Francisco',
        state: 'CA',
        zipCode: '94105'
      }
    });

    await clientDb.supplier.create({
      data: {
        name: 'Fashion Wholesale',
        contactName: 'Sarah Davis',
        email: 'sarah@fashionwholesale.com',
        phone: '+1-555-5678',
        address: '321 Fashion Ave',
        city: 'Miami',
        state: 'FL',
        zipCode: '33101'
      }
    });

    console.log('✅ Client test database seeded successfully!');
    console.log('📊 Created:');
    console.log('  - 2 categories');
    console.log('  - 2 products');
    console.log('  - 2 customers');
    console.log('  - 2 orders');
    console.log('  - 3 order items');
    console.log('  - 2 payments');
    console.log('  - 2 employees');
    console.log('  - 2 suppliers');

  } catch (error) {
    console.error('❌ Error seeding client test database:', error);
    throw error;
  } finally {
    await clientDb.$disconnect();
  }
}

// Run the seed function if this script is executed directly
if (require.main === module) {
  seedClientTestDatabase()
    .then(() => {
      console.log('🎉 Seeding completed successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Seeding failed:', error);
      process.exit(1);
    });
}

export { seedClientTestDatabase };