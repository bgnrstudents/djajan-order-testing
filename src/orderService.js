const SHIPPING_RATES = Object.freeze({
  SHORT_DISTANCE_KM: 2,
  MEDIUM_DISTANCE_KM: 5,
  SHORT_DISTANCE_FEE: 5000,
  MEDIUM_DISTANCE_FEE: 10000,
  EXTENDED_BASE_FEE: 15000,
  EXTRA_PER_KM: 2000,
});

const VOUCHER_RULES = Object.freeze({
  DJAJAN10: {
    minSubtotal: 50000,
    calculate: (subtotal) => Math.round(subtotal * 0.1),
  },
  ONGKIR5K: {
    minSubtotal: 0,
    calculate: (subtotal) => Math.min(5000, subtotal),
  },
});

class OrderService {
  /**
   * Menghitung subtotal dari daftar item keranjang belanja.
   *
   * @param {Array<{price: number, quantity: number}>} items - Daftar item pesanan.
   * @returns {number} Total subtotal sebelum ongkir dan diskon.
   * @throws {Error} Jika keranjang kosong atau item tidak valid.
   */
  calculateSubtotal(items) {
    if (!Array.isArray(items) || items.length === 0) {
      throw new Error('Cart items cannot be empty');
    }
    return items.reduce((accumulatedTotal, item) => {
      this._validateCartItem(item);
      return accumulatedTotal + item.price * item.quantity;
    }, 0);
  }

  /**
   * Memvalidasi satu item keranjang agar harga dan kuantitas berupa angka valid.
   *
   * @param {{price: number, quantity: number}} item - Objek item yang diperiksa.
   * @throws {Error} Jika objek item tidak valid, harga negatif, atau kuantitas <= 0.
   */
  _validateCartItem(item) {
    if (!item || typeof item !== 'object') {
      throw new Error('Invalid item price or quantity');
    }
    const isInvalidPrice =
      typeof item.price !== 'number' ||
      !Number.isFinite(item.price) ||
      item.price < 0;
    const isInvalidQuantity =
      typeof item.quantity !== 'number' ||
      !Number.isFinite(item.quantity) ||
      item.quantity <= 0;

    if (isInvalidPrice || isInvalidQuantity) {
      throw new Error('Invalid item price or quantity');
    }
  }

  /**
   * Menghitung biaya pengiriman berdasarkan jarak tempuh dalam kilometer.
   *
   * @param {number} distanceKm - Jarak pengiriman (>= 0).
   * @returns {number} Biaya pengiriman dalam rupiah.
   * @throws {Error} Jika jarak bukan angka finite atau bernilai negatif.
   */
  calculateShipping(distanceKm) {
    if (
      typeof distanceKm !== 'number' ||
      !Number.isFinite(distanceKm) ||
      distanceKm < 0
    ) {
      throw new Error('Invalid distance');
    }
    if (distanceKm <= SHIPPING_RATES.SHORT_DISTANCE_KM) {
      return SHIPPING_RATES.SHORT_DISTANCE_FEE;
    }
    if (distanceKm <= SHIPPING_RATES.MEDIUM_DISTANCE_KM) {
      return SHIPPING_RATES.MEDIUM_DISTANCE_FEE;
    }
    const extraKm = Math.ceil(distanceKm - SHIPPING_RATES.MEDIUM_DISTANCE_KM);
    return (
      SHIPPING_RATES.EXTENDED_BASE_FEE + extraKm * SHIPPING_RATES.EXTRA_PER_KM
    );
  }

  /**
   * Menghitung potongan harga berdasarkan subtotal dan kode voucher.
   *
   * @param {number} subtotal - Total harga barang (>= 0).
   * @param {string|null|undefined} voucherCode - Kode voucher opsional.
   * @returns {number} Nominal diskon dalam rupiah.
   * @throws {Error} Jika subtotal bukan angka finite atau bernilai negatif.
   */
  applyDiscount(subtotal, voucherCode) {
    if (
      typeof subtotal !== 'number' ||
      !Number.isFinite(subtotal) ||
      subtotal < 0
    ) {
      throw new Error('Subtotal cannot be negative');
    }
    if (!voucherCode || typeof voucherCode !== 'string') {
      return 0;
    }

    const normalizedVoucherCode = voucherCode.trim().toUpperCase();
    const rule = Object.hasOwn(VOUCHER_RULES, normalizedVoucherCode)
      ? VOUCHER_RULES[normalizedVoucherCode]
      : null;

    if (!rule || subtotal < rule.minSubtotal) {
      return 0;
    }
    return rule.calculate(subtotal);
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
