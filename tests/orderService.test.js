const { OrderService } = require('../src/orderService');

describe('OrderService', () => {
  let service;

  beforeEach(() => {
    service = new OrderService();
  });

  describe('calculateSubtotal', () => {
    test('should calculate subtotal correctly when valid items are given', () => {
      // Arrange
      const items = [
        { name: 'Kue Lumpur', price: 15000, quantity: 2 },
        { name: 'Es Kopi', price: 10000, quantity: 1 },
      ];

      // Act
      const subtotal = service.calculateSubtotal(items);

      // Assert
      expect(subtotal).toBe(40000);
    });

    test('should throw error when cart items array is empty', () => {
      // Arrange
      const items = [];

      // Act
      const action = () => service.calculateSubtotal(items);

      // Assert
      expect(action).toThrow('Cart items cannot be empty');
    });

    test('should throw error when cart items is not an array', () => {
      // Arrange
      const items = null;

      // Act
      const action = () => service.calculateSubtotal(items);

      // Assert
      expect(action).toThrow('Cart items cannot be empty');
    });

    test('should throw error when item price is negative', () => {
      // Arrange
      const items = [{ name: 'Risol', price: -5000, quantity: 1 }];

      // Act
      const action = () => service.calculateSubtotal(items);

      // Assert
      expect(action).toThrow('Invalid item price or quantity');
    });

    test('should throw error when item quantity is zero', () => {
      // Arrange
      const items = [{ name: 'Risol', price: 5000, quantity: 0 }];

      // Act
      const action = () => service.calculateSubtotal(items);

      // Assert
      expect(action).toThrow('Invalid item price or quantity');
    });
  });

  describe('calculateShipping', () => {
    test('should return 5000 when distance is within 2 km', () => {
      // Arrange
      const distance = 1.5;

      // Act
      const shipping = service.calculateShipping(distance);

      // Assert
      expect(shipping).toBe(5000);
    });

    test('should return 10000 when distance is between 2 and 5 km', () => {
      // Arrange
      const distance = 4;

      // Act
      const shipping = service.calculateShipping(distance);

      // Assert
      expect(shipping).toBe(10000);
    });

    test('should add 2000 per rounded km when distance exceeds 5 km', () => {
      // Arrange
      const distance = 7.2;

      // Act
      const shipping = service.calculateShipping(distance);

      // Assert
      expect(shipping).toBe(21000);
    });

    test('should throw error when distance is negative', () => {
      // Arrange
      const distance = -1;

      // Act
      const action = () => service.calculateShipping(distance);

      // Assert
      expect(action).toThrow('Invalid distance');
    });

    test('should throw error when distance is not a number', () => {
      // Arrange
      const distance = '3';

      // Act
      const action = () => service.calculateShipping(distance);

      // Assert
      expect(action).toThrow('Invalid distance');
    });
  });

  describe('applyDiscount', () => {
    test('should return 0 discount when no voucher code is provided', () => {
      // Arrange
      const subtotal = 50000;

      // Act
      const discount = service.applyDiscount(subtotal, null);

      // Assert
      expect(discount).toBe(0);
    });

    test('should apply 10 percent discount when DJAJAN10 meets minimum', () => {
      // Arrange
      const subtotal = 60000;

      // Act
      const discount = service.applyDiscount(subtotal, 'djajan10');

      // Assert
      expect(discount).toBe(6000);
    });

    test('should return 0 when DJAJAN10 subtotal is below 50000', () => {
      // Arrange
      const subtotal = 30000;

      // Act
      const discount = service.applyDiscount(subtotal, 'DJAJAN10');

      // Assert
      expect(discount).toBe(0);
    });

    test('should apply 5000 discount when voucher is ONGKIR5K', () => {
      // Arrange
      const subtotal = 20000;

      // Act
      const discount = service.applyDiscount(subtotal, 'ONGKIR5K');

      // Assert
      expect(discount).toBe(5000);
    });

    test('should return 0 when voucher code is unknown', () => {
      // Arrange
      const subtotal = 50000;

      // Act
      const discount = service.applyDiscount(subtotal, 'UNKNOWN');

      // Assert
      expect(discount).toBe(0);
    });

    test('should throw error when subtotal is negative', () => {
      // Arrange
      const subtotal = -1000;

      // Act
      const action = () => service.applyDiscount(subtotal, 'DJAJAN10');

      // Assert
      expect(action).toThrow('Subtotal cannot be negative');
    });
  });

  describe('calculateGrandTotal', () => {
    test('should calculate grand total correctly when voucher is applied', () => {
      // Arrange
      const items = [{ name: 'Nasi Goreng', price: 20000, quantity: 3 }];

      // Act
      const total = service.calculateGrandTotal(items, 3, 'DJAJAN10');

      // Assert
      expect(total).toBe(64000);
    });

    test('should calculate grand total correctly when no voucher is given', () => {
      // Arrange
      const items = [{ name: 'Teh Tarik', price: 10000, quantity: 2 }];

      // Act
      const total = service.calculateGrandTotal(items, 1);

      // Assert
      expect(total).toBe(25000);
    });
  });

  describe('validatePaymentStatus', () => {
    test('should return PAID when Midtrans status is settlement', () => {
      // Arrange
      const status = 'settlement';

      // Act
      const result = service.validatePaymentStatus(status);

      // Assert
      expect(result).toBe('PAID');
    });

    test('should return UNPAID when Midtrans status is pending', () => {
      // Arrange
      const status = 'pending';

      // Act
      const result = service.validatePaymentStatus(status);

      // Assert
      expect(result).toBe('UNPAID');
    });

    test('should throw error when payment status is invalid', () => {
      // Arrange
      const status = 'unknown';

      // Act
      const action = () => service.validatePaymentStatus(status);

      // Assert
      expect(action).toThrow('Invalid payment status');
    });
  });
});
