class OrderService {
  calculateSubtotal(items) {
    if (!Array.isArray(items) || items.length === 0) {
      throw new Error('Cart items cannot be empty');
    }
    return items.reduce((sum, item) => {
      if (item.price < 0 || item.quantity <= 0) {
        throw new Error('Invalid item price or quantity');
      }
      return sum + item.price * item.quantity;
    }, 0);
  }

  calculateShipping(distanceKm) {
    if (typeof distanceKm !== 'number' || distanceKm < 0) {
      throw new Error('Invalid distance');
    }
    if (distanceKm <= 2) {
      return 5000;
    }
    if (distanceKm <= 5) {
      return 10000;
    }
    return 15000 + Math.ceil(distanceKm - 5) * 2000;
  }

  applyDiscount(subtotal, voucherCode) {
    if (subtotal < 0) {
      throw new Error('Subtotal cannot be negative');
    }
    if (!voucherCode) {
      return 0;
    }
    const normalized = voucherCode.trim().toUpperCase();
    if (normalized === 'DJAJAN10' && subtotal >= 50000) {
      return Math.round(subtotal * 0.1);
    }
    if (normalized === 'ONGKIR5K') {
      return Math.min(5000, subtotal);
    }
    return 0;
  }

  calculateGrandTotal(items, distanceKm, voucherCode = null) {
    const subtotal = this.calculateSubtotal(items);
    const shipping = this.calculateShipping(distanceKm);
    const discount = this.applyDiscount(subtotal, voucherCode);
    return subtotal + shipping - discount;
  }

  validatePaymentStatus(status) {
    const allowed = ['pending', 'settlement', 'expire', 'cancel', 'deny'];
    if (!allowed.includes(status)) {
      throw new Error('Invalid payment status');
    }
    return status === 'settlement' ? 'PAID' : 'UNPAID';
  }
}

module.exports = { OrderService };
