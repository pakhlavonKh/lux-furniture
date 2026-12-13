// backend/src/services/telegram_service.js
import axios from 'axios';

const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const formatMoney = (value) => {
  const numericValue = Number(value || 0);
  return new Intl.NumberFormat('en-US').format(numericValue);
};

class TelegramService {
  constructor() {
    this.bot_token = process.env.TELEGRAM_BOT_TOKEN;
    this.group_chat_id = process.env.TELEGRAM_GROUP_CHAT_ID;
    this.api_url = `https://api.telegram.org/bot${this.bot_token}`;
  }

  /**
   * Check if Telegram bot is configured
   */
  isConfigured() {
    return !!this.bot_token && !!this.group_chat_id;
  }

  /**
   * Send a message to the configured group
   * @param {string} message - The message text
   * @param {object} options - Additional options (parse_mode, etc)
   * @returns {Promise<object>} - API response
   */
  async sendMessage(message, options = {}) {
    try {
      if (!this.isConfigured()) {
        console.warn('Telegram bot not configured');
        return null;
      }

      const response = await axios.post(`${this.api_url}/sendMessage`, {
        chat_id: options.chat_id || options.chatId || this.group_chat_id,
        text: message,
        parse_mode: options.parse_mode || 'HTML',
        disable_web_page_preview:
          options.disable_web_page_preview ?? true,
        reply_markup: options.reply_markup,
      });

      return response.data;
    } catch (error) {
      console.error('Telegram API error:', error.message);
      return null;
    }
  }

  async editMessageText(chatId, messageId, message, options = {}) {
    try {
      if (!this.isConfigured()) {
        console.warn('Telegram bot not configured');
        return null;
      }

      const response = await axios.post(`${this.api_url}/editMessageText`, {
        chat_id: chatId,
        message_id: messageId,
        text: message,
        parse_mode: options.parse_mode || 'HTML',
        disable_web_page_preview:
          options.disable_web_page_preview ?? true,
        reply_markup: options.reply_markup,
      });

      return response.data;
    } catch (error) {
      console.error('Telegram editMessageText error:', error.message);
      return null;
    }
  }

  async answerCallbackQuery(callbackQueryId, text = '') {
    try {
      if (!this.isConfigured()) {
        return null;
      }

      const response = await axios.post(
        `${this.api_url}/answerCallbackQuery`,
        {
          callback_query_id: callbackQueryId,
          text,
        }
      );

      return response.data;
    } catch (error) {
      console.error('Telegram answerCallbackQuery error:', error.message);
      return null;
    }
  }

  async setWebhook(webhookUrl, options = {}) {
    try {
      if (!this.bot_token) {
        return {
          success: false,
          message: 'Bot token not configured',
        };
      }

      const response = await axios.post(`${this.api_url}/setWebhook`, {
        url: webhookUrl,
        allowed_updates: options.allowed_updates || ['message', 'callback_query'],
        secret_token: options.secret_token,
        drop_pending_updates: options.drop_pending_updates ?? false,
      });

      return {
        success: !!response.data.ok,
        message: response.data.ok ? 'Webhook configured' : 'Webhook setup failed',
        result: response.data.result,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
      };
    }
  }

  async deleteWebhook(options = {}) {
    try {
      if (!this.bot_token) {
        return {
          success: false,
          message: 'Bot token not configured',
        };
      }

      const response = await axios.post(`${this.api_url}/deleteWebhook`, {
        drop_pending_updates: options.drop_pending_updates ?? false,
      });

      return {
        success: !!response.data.ok,
        message: response.data.ok ? 'Webhook removed' : 'Webhook removal failed',
        result: response.data.result,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
      };
    }
  }

  buildAdminKeyboard() {
    return {
      inline_keyboard: [
        [
          { text: '📊 Statistics', callback_data: 'lf:stats' },
          { text: '👥 Users', callback_data: 'lf:users:1' },
        ],
        [
          { text: '🛍️ Orders', callback_data: 'lf:orders:1' },
          { text: '🔄 Refresh', callback_data: 'lf:refresh' },
        ],
      ],
    };
  }

  buildPaginationKeyboard(type, page, totalPages) {
    const buttons = [];

    if (page > 1) {
      buttons.push({
        text: '◀️ Previous',
        callback_data: `lf:${type}:${page - 1}`,
      });
    }

    buttons.push({
      text: `Page ${page}/${totalPages}`,
      callback_data: 'lf:refresh',
    });

    if (page < totalPages) {
      buttons.push({
        text: 'Next ▶️',
        callback_data: `lf:${type}:${page + 1}`,
      });
    }

    return {
      inline_keyboard: [buttons, [{ text: '🏠 Menu', callback_data: 'lf:menu' }]],
    };
  }

  /**
   * Format order notification message
   */
  formatOrderMessage(orderData) {
    const {
      orderId,
      customerName,
      customerEmail,
      customerPhone,
      amount,
      currency,
      products,
      items,
      paymentMethod,
      deliveryAddress,
      orderStatus,
      isGuest,
    } = orderData;

    const orderItems = items || products || [];

    const productList = orderItems.length
      ? orderItems
          .map((p) => {
            const name = escapeHtml(
              p.name || p.nameSnapshot || p.productName || 'Item'
            );
            const quantity = Number(p.quantity || 1);
            const price =
              p.totalItemPrice ?? p.price ?? p.priceSnapshot ?? 0;

            return `  • <b>${name}</b> - ${quantity}x ${formatMoney(price)} ${escapeHtml(currency || 'UZS')}`;
          })
          .join('\n')
      : '  • No items provided';

    const addressLines = deliveryAddress
      ? [
          deliveryAddress.fullName,
          deliveryAddress.phone,
          deliveryAddress.city,
          deliveryAddress.address,
        ]
          .filter(Boolean)
          .map((line) => escapeHtml(line))
          .join('\n')
      : null;

    return `
<b>🛍️ New Order Placed</b>

<b>Order ID:</b> #${escapeHtml(orderId)}
<b>Customer:</b> ${escapeHtml(customerName)}${isGuest ? ' (guest checkout, no account)' : ''}
${customerEmail ? `<b>Email:</b> ${escapeHtml(customerEmail)}\n` : ''}<b>Phone:</b> ${escapeHtml(customerPhone)}

<b>Products:</b>
${productList}

<b>Total:</b> ${formatMoney(amount)} ${escapeHtml(currency)}
<b>Payment Method:</b> ${escapeHtml(paymentMethod)}
<b>Order Status:</b> ${escapeHtml(orderStatus || 'created')}

${addressLines ? `<b>Delivery:</b>\n${addressLines}\n` : ''}

<b>Status:</b> Pending confirmation
<b>Time:</b> ${new Date().toLocaleString()}
    `.trim();
  }

  /**
   * Format contact form message
   */
  formatContactMessage(contactData) {
    const { name, email, phone, subject, message } = contactData;

    return `
<b>📧 New Contact Form Submission</b>

<b>Name:</b> ${name}
<b>Email:</b> ${email}
<b>Phone:</b> ${phone || 'Not provided'}

<b>Subject:</b> ${subject}

<b>Message:</b>
${message}

<b>Received:</b> ${new Date().toLocaleString()}
    `.trim();
  }

  /**
   * Format payment notification message
   */
  formatPaymentMessage(paymentData) {
    const { transactionId, amount, currency, status, method, userId } = paymentData;
    const statusLabel = String(status || 'pending').toUpperCase();

    return `
<b>💳 Payment ${statusLabel}</b>

<b>Transaction ID:</b> <code>${escapeHtml(transactionId)}</code>
<b>Amount:</b> ${formatMoney(amount)} ${escapeHtml(currency)}
<b>Method:</b> ${escapeHtml(method)}
<b>Status:</b> ${escapeHtml(status)}
<b>User ID:</b> ${escapeHtml(userId)}

<b>Time:</b> ${new Date().toLocaleString()}
    `.trim();
  }

  /**
   * Format user registration message
   */
  formatUserRegistrationMessage(userData) {
    const { email, phone, name, isAdmin } = userData;
    const contacts = [
      phone ? `<b>Phone:</b> ${escapeHtml(phone)}` : null,
      email ? `<b>Email:</b> ${escapeHtml(email)}` : null,
    ].filter(Boolean).join('\n');

    return `
<b>👤 New User Registration</b>

${contacts}
<b>Name:</b> ${escapeHtml(name)}
<b>Role:</b> ${isAdmin ? '🔑 Admin' : 'User'}

<b>Registered:</b> ${new Date().toLocaleString()}
    `.trim();
  }

  formatStatisticsMessage(stats) {
    return `
<b>📊 Lux Furniture Statistics</b>

<b>Total Users:</b> ${formatMoney(stats.totalUsers)}
<b>New Users (24h):</b> ${formatMoney(stats.newUsers24h)}
<b>Total Orders:</b> ${formatMoney(stats.totalOrders)}
<b>New Orders (24h):</b> ${formatMoney(stats.newOrders24h)}
<b>Paid Orders:</b> ${formatMoney(stats.paidOrders)}
<b>Pending Orders:</b> ${formatMoney(stats.pendingOrders)}
<b>Completed Revenue:</b> ${formatMoney(stats.totalRevenue)} ${escapeHtml(stats.currency || 'UZS')}

<b>Last Update:</b> ${new Date().toLocaleString()}
    `.trim();
  }

  formatUsersMessage({ users, page, totalPages, totalUsers }) {
    const startPosition = (page - 1) * 10 + 1;
    const lines = users.length
      ? users
          .map((user, index) => {
            const position = startPosition + index;
            const role = user.is_admin || user.role === 'admin' ? 'Admin' : 'User';
            const phone = user.phone ? `\n    Phone: ${escapeHtml(user.phone)}` : '';

            return `
${position}. <b>${escapeHtml(user.name)}</b>
    Email: ${escapeHtml(user.email)}
    Role: ${escapeHtml(role)}${phone}
    Joined: ${new Date(user.createdAt).toLocaleDateString()}`.trim();
          })
          .join('\n\n')
      : 'No users found';

    return `
<b>👥 Users</b>

<b>Total:</b> ${formatMoney(totalUsers)}
<b>Page:</b> ${page}/${totalPages}

${lines}
    `.trim();
  }

  formatOrdersMessage({ orders, page, totalPages, totalOrders }) {
    const startPosition = (page - 1) * 10 + 1;
    const lines = orders.length
      ? orders
          .map((order, index) => {
            const position = startPosition + index;
            const customer = order.user?.name || order.user?.email || 'Unknown customer';
            const status = `${order.paymentStatus || 'pending'} / ${order.orderStatus || 'created'}`;

            return `
${position}. <b>#${escapeHtml(order.orderNumber || order._id)}</b>
    Customer: ${escapeHtml(customer)}
    Amount: ${formatMoney(order.grandTotal)} ${escapeHtml(order.currency || 'UZS')}
    Status: ${escapeHtml(status)}
    Date: ${new Date(order.createdAt).toLocaleDateString()}`.trim();
          })
          .join('\n\n')
      : 'No orders found';

    return `
<b>🛍️ Orders</b>

<b>Total:</b> ${formatMoney(totalOrders)}
<b>Page:</b> ${page}/${totalPages}

${lines}
    `.trim();
  }

  /**
   * Format inventory alert message
   */
  formatInventoryAlertMessage(productData) {
    const { productId, productName, currentStock, threshold } = productData;

    return `
<b>⚠️ Low Inventory Alert</b>

<b>Product:</b> ${productName}
<b>Product ID:</b> ${productId}
<b>Current Stock:</b> ${currentStock} units
<b>Threshold:</b> ${threshold} units

<b>Alert:</b> Stock is running low!
<b>Time:</b> ${new Date().toLocaleString()}
    `.trim();
  }

  /**
   * Send order notification
   */
  async notifyOrder(orderData, options = {}) {
    const message = this.formatOrderMessage(orderData);
    return this.sendMessage(message, options);
  }

  /**
   * Send contact form notification
   */
  async notifyContactForm(contactData, options = {}) {
    const message = this.formatContactMessage(contactData);
    return this.sendMessage(message, options);
  }

  /**
   * Send payment notification
   */
  async notifyPayment(paymentData, options = {}) {
    const message = this.formatPaymentMessage(paymentData);
    return this.sendMessage(message, options);
  }

  /**
   * Send user registration notification
   */
  async notifyUserRegistration(userData, options = {}) {
    const message = this.formatUserRegistrationMessage(userData);
    return this.sendMessage(message, options);
  }

  /**
   * Send inventory alert
   */
  async alertInventory(productData, options = {}) {
    const message = this.formatInventoryAlertMessage(productData);
    return this.sendMessage(message, options);
  }

  /**
   * Test connection to Telegram bot
   */
  async testConnection() {
    try {
      if (!this.bot_token) {
        return {
          success: false,
          message: 'Bot token not configured',
        };
      }

      const response = await axios.get(`${this.api_url}/getMe`);

      if (response.data.ok) {
        return {
          success: true,
          message: 'Bot connected successfully',
          bot: response.data.result,
        };
      }

      return {
        success: false,
        message: 'Failed to connect to bot',
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
      };
    }
  }
}

export default new TelegramService();
