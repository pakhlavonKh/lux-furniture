import { isValidId } from "../config/prisma.js";
import { Payment } from "../models/payment_model.js";
import Order from "../models/order.model.js";
import { HttpError } from "../middleware/error_handler.js";
import { updateOrderStatus } from "./order.service.js";

import payme_service from "../payments/templates/payme_service.js";
import click_service from "../payments/templates/click_service.js";
import uzum_service from "../payments/templates/uzum_service.js";

const PAYMENT_STATUS = {
  PENDING: "pending",
  COMPLETED: "completed",
  FAILED: "failed",
  REFUNDED: "refunded",
};

const PAYMENT_METHOD = {
  PAYME: "payme",
  CLICK: "click",
  UZUM: "uzum",
};

const PROVIDERS = {
  [PAYMENT_METHOD.PAYME]: payme_service,
  [PAYMENT_METHOD.CLICK]: click_service,
  [PAYMENT_METHOD.UZUM]: uzum_service,
};

/**
 * Online methods must be switched on explicitly (PAYMENTS_ENABLED=payme,click)
 * AND have credentials. The provider templates in payments/templates have not
 * been verified against the real Payme/Click/Uzum protocols, so nothing is
 * enabled by default and checkout falls back to "manager confirms the order".
 */
const enabledMethods = () =>
  new Set(
    String(process.env.PAYMENTS_ENABLED || "")
      .split(",")
      .map((m) => m.trim().toLowerCase())
      .filter(Boolean)
  );

/** A paid new order is confirmed; one already in production or shipped keeps its status. */
const markOrderPaid = async (order_id) => {
  const order = await Order.findById(order_id);
  if (!order) return;
  await Order.findByIdAndUpdate(order_id, {
    paymentStatus: "paid",
    ...(order.orderStatus === "created" ? { orderStatus: "confirmed" } : {}),
  });
};

class PaymentService {
  is_method_available(method) {
    const provider = PROVIDERS[method];
    return Boolean(provider && enabledMethods().has(method) && provider.isConfigured());
  }

  get_available_methods() {
    return Object.keys(PROVIDERS).filter((method) => this.is_method_available(method));
  }

  /* ===========================
     CREATE PAYMENT
  ============================ */

  /**
   * Starts an online payment for an existing order of this user.
   * The amount always comes from the order in the database, never from the client.
   */
  async create_payment(user_id, order_ref, method, return_url, phone, idempotency_key) {
    if (!this.is_method_available(method)) {
      throw new HttpError(400, "This payment method is not available", "METHOD_UNAVAILABLE");
    }

    const order = await Order.findOne(
      isValidId(order_ref) ? { id: order_ref } : { orderNumber: order_ref }
    );

    const orderUserId = order?.user?._id ?? order?.user?.id ?? order?.userId ?? order?.user;
    if (!order || String(orderUserId) !== String(user_id)) {
      throw new HttpError(404, "Order not found");
    }

    if (order.paymentStatus === "paid") {
      throw new HttpError(409, "Order is already paid");
    }

    if (order.orderStatus === "cancelled") {
      throw new HttpError(409, "Order is cancelled");
    }

    const amount = order.grandTotal;
    if (!(amount > 0)) {
      throw new HttpError(400, "Order total must be greater than zero");
    }

    const payment = await Payment.create({
      user: user_id,
      order: order._id,
      amount,
      currency: "UZS",
      method,
      status: PAYMENT_STATUS.PENDING,
      idempotency_key,
    });

    const description = `Order ${order.orderNumber}`;
    let payment_data;

    switch (method) {
      case PAYMENT_METHOD.PAYME:
        payment_data = await payme_service.create_payment(
          amount,
          order.orderNumber,
          description,
          return_url,
          phone || ""
        );
        break;

      case PAYMENT_METHOD.CLICK:
        payment_data = await click_service.create_payment(
          amount,
          order.orderNumber,
          description,
          return_url
        );
        break;

      case PAYMENT_METHOD.UZUM:
        payment_data = await uzum_service.create_payment(
          amount,
          order.orderNumber,
          description,
          return_url
        );
        break;

      default:
        throw new HttpError(400, `Unknown payment method: ${method}`);
    }

    await Payment.findByIdAndUpdate(payment._id, {
      transaction_id: payment_data.transaction_id,
    });

    await Order.findByIdAndUpdate(order._id, {
      payment: payment._id,
      paymentMethod: method,
    });

    return { ...payment_data, amount };
  }

  /* ===========================
     HANDLE CALLBACK
  ============================ */

  async handle_callback(method, callback_data) {
    if (!this.is_method_available(method)) {
      throw new HttpError(503, "Payment method is not enabled");
    }

    let callback_result;

    switch (method) {
      case PAYMENT_METHOD.PAYME:
        callback_result = await payme_service.process_callback(callback_data);
        break;

      case PAYMENT_METHOD.CLICK:
        callback_result = await click_service.process_callback(callback_data);
        break;

      default:
        throw new Error(`Unknown payment method: ${method}`);
    }

    if (!callback_result?.transaction_id) {
      // An empty filter would match an arbitrary payment.
      throw new HttpError(400, "Transaction id is missing");
    }

    const payment = await Payment.findOneAndUpdate(
      { transaction_id: callback_result.transaction_id, method },
      {
        status: callback_result.status,
        completed_at:
          callback_result.status === PAYMENT_STATUS.COMPLETED
            ? new Date()
            : null,
      },
      { new: true }
    );

    if (!payment) {
      throw new Error("Payment not found for transaction");
    }

    /* ===========================
       UPDATE ORDER AFTER PAYMENT
    ============================ */

    if (callback_result.status === PAYMENT_STATUS.COMPLETED) {
      await markOrderPaid(payment.order);
    }

    if (callback_result.status === PAYMENT_STATUS.FAILED) {
      await Order.findByIdAndUpdate(payment.order, {
        paymentStatus: "failed",
      });
    }

    return callback_result;
  }

  /* ===========================
     CHECK PAYMENT STATUS
  ============================ */

  async check_payment_status(method, transaction_id) {
    if (!this.is_method_available(method)) {
      throw new HttpError(400, "This payment method is not available");
    }

    let status;

    switch (method) {
      case PAYMENT_METHOD.PAYME: {
        const result =
          await payme_service.get_payment_status(transaction_id);
        status = result.status;
        break;
      }

      case PAYMENT_METHOD.CLICK:
        status = await click_service.check_payment_status(transaction_id);
        break;

      case PAYMENT_METHOD.UZUM:
        status = await uzum_service.check_payment_status(transaction_id);
        break;

      default:
        throw new Error(`Unknown payment method: ${method}`);
    }

    const payment = await Payment.findOneAndUpdate(
      { transaction_id },
      {
        status,
        completed_at:
          status === PAYMENT_STATUS.COMPLETED ? new Date() : null,
      },
      { new: true }
    );

    if (payment && status === PAYMENT_STATUS.COMPLETED) {
      await markOrderPaid(payment.order);
    }

    return status;
  }

  /* ===========================
     GET PAYMENT BY ID
  ============================ */

  async get_payment_by_id(payment_id) {
    const payment = await Payment.findById(payment_id);

    if (!payment) {
      return null;
    }

    return this.map_to_payment(payment);
  }

  /* ===========================
     GET PAYMENT BY TRANSACTION
  ============================ */

  async get_payment_by_transaction_id(transaction_id) {
    const payment = await Payment.findOne({ transaction_id });

    if (!payment) {
      return null;
    }

    return this.map_to_payment(payment);
  }

  /* ===========================
     GET USER PAYMENTS
  ============================ */

  async get_user_payments(user_id) {
    const payments = await Payment.find({ user: user_id });

    return payments.map((payment) => this.map_to_payment(payment));
  }

  /* ===========================
     REFUND PAYMENT
  ============================ */

  async refund_payment(payment_id) {
    const payment = await this.get_payment_by_id(payment_id);

    if (!payment) {
      throw new Error("Payment not found");
    }

    if (payment.status !== PAYMENT_STATUS.COMPLETED) {
      throw new Error("Only completed payments can be refunded");
    }

    if (!payment.transaction_id) {
      throw new Error("Transaction ID not found");
    }

    let refund_data;

    switch (payment.method) {
      case PAYMENT_METHOD.PAYME:
        refund_data = await payme_service.refund_payment(
          payment.transaction_id
        );
        break;

      case PAYMENT_METHOD.CLICK:
        throw new Error("CLICK refund not yet implemented");

      case PAYMENT_METHOD.UZUM:
        refund_data = {
          refund_id: payment.transaction_id,
          status: "initiated",
        };
        break;

      default:
        throw new Error(`Unknown payment method: ${payment.method}`);
    }

    await Payment.findByIdAndUpdate(payment_id, {
      status: PAYMENT_STATUS.REFUNDED,
    });

    // Through the order service: cancelling returns the reserved stock.
    await updateOrderStatus(payment.order_id, {
      paymentStatus: "refunded",
      orderStatus: "cancelled",
    });

    return refund_data;
  }

  map_to_payment(data) {
    return {
      id: (data.id || data._id)?.toString(),
      user_id: data.user || data.userId,
      order_id: data.order || data.orderId,
      amount: data.amount,
      currency: data.currency || "UZS",
      method: data.method,
      status: data.status,
      transaction_id: data.transaction_id,
      created_at: data.createdAt,
      updated_at: data.updatedAt,
      completed_at: data.completed_at,
    };
  }
}

export default new PaymentService();